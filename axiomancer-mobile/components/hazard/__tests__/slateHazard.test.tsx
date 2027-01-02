/**
 * The hazard screens in slate (349.10): with the switch on, each one draws the
 * theme's stone in place of its boxes and its vellum, keeps its test ids and
 * words, paints no gold but on what is to be tapped, and prints every hazard
 * colour readably. With the switch off, no stone is drawn.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

import { confirmHazardPuzzle, createHazardPuzzleSession } from '@mechanics';

import { STONES } from '@/assets/images/slate';
import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { SlateYes } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import { handColumns, selectHazardHandVM } from '@/state/presenters/hazard-hand.engine';
import { selectHazardPuzzleOutcomeVM } from '@/state/presenters/hazard-puzzle.engine';
import { hazardPuzzleStakesGoalParts } from '@/state/presenters/hazard-puzzle.copy';
import type { HazardCardVM, HazardViewModel } from '@/state/presenters/hazard.engine';
import { HUE } from '@/theme/axm';
import { contrastOf } from '@/theme/palette';
import { forceSlate } from '@/theme/slate';
import { THEMES, THEME_ORDER } from '@/theme/themes';

import { HazardBoard } from '../HazardBoard';
import { HazardCard } from '../HazardCard';
import { CardDetailOverlay, DiceRollOverlay, OutcomeOverlay, ResolveFlashOverlay } from '../HazardOverlays';
import { HazardPuzzleOutcomePanel } from '../puzzle/HazardPuzzleOutcomePanel';
import { HAND_CASES } from '../hand/hand.cases';
import { HazardHand } from '../hand/HazardHand';
import { handFit } from '../hand/hand.geometry';
import { RIM } from '../hand/HandCard';
import type { DragController } from '../hazardDrop';
import { DEBT_ACCENT, HZ, TYPE_ACCENT } from '../palette';
import { RewardsOverlay } from '../RewardsOverlay';
import { RouteSelect } from '../RouteSelect';
import { useHazardSlate } from '../slate';
import { StakesCard } from '../StakesCard';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/lib/platform/audio', () => ({ playEffect: jest.fn() }));
jest.mock('react-native-reanimated', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Reanimated = require('react-native-reanimated/mock');
    Reanimated.default.call = () => {};
    Reanimated.useReducedMotion = () => false;
    return Reanimated;
});
jest.mock('react-native-gesture-handler', () => {
    const chainable = () => {
        const gesture: Record<string, unknown> = {};
        for (const method of ['minDistance', 'maxDistance', 'enabled', 'onStart', 'onUpdate', 'onEnd', 'onFinalize']) gesture[method] = () => gesture;
        return gesture;
    };
    return {
        Gesture: { Pan: chainable, Tap: chainable, Exclusive: (first: unknown) => first },
        GestureDetector: ({ children }: { children: React.ReactNode }) => children,
    };
});

const THEME = THEMES['slate-on-paper'];
const drag = { active: null, begin: jest.fn(), move: jest.fn(), end: jest.fn() } as unknown as DragController;
const nothing = () => undefined;

beforeEach(() => forceSlate('slate-on-paper'));
afterEach(() => forceSlate(null));

const CARD: HazardCardVM = {
    uid: 'c1', cardId: 'strike', name: 'Strike', kind: 'red', rarity: 'common', dead: false, utility: false,
    free: { force: 2, escape: 0 }, powered: { force: 4, escape: 0 },
    freeEffects: [], poweredEffects: [], freeEffectLabel: '', poweredEffectLabel: '',
    flavor: 'x', keywords: [], dieAvailable: true, poweredByDieId: null, applied: false, salvageLabel: null,
};

const VM = {
    active: true, phase: 'playing', title: 'River meadow', scenario: 'The ledge sheds.', boardHeadline: 'THE LEDGE GIVES',
    boardNote: 'clear both', roundLabel: 'ROUND I / III', roundRoman: 'I', totalRounds: 3, marks: ['pending'], routeKey: 'risk',
    routeLabel: 'RISK ROUTE', hand: [CARD], play: [{ ...CARD, uid: 'c2' }], dice: [], diceReady: 0, hexCount: 0, deckCount: 9, discardCount: 0,
    thresholdLadder: [{ key: 'force', label: 'FORCE', values: [9] }], resolveEnabled: true, resolveLabel: 'PLAY', resolveSubLabel: 'RESOLVE',
    meters: [{ key: 'force', label: 'FORCE', value: 1, need: 9, valueLabel: '1', met: false, debt: false }],
    bothRequired: false, meterDetail: null, momentumNote: null, subtitle: null,
    routeChoices: [{
        key: 'risk', name: 'THE LEAP', badge: 'BETTER REWARD', badgeTone: 'sulfur', description: 'Both.', dual: true,
        ladder: [{ key: 'force', label: 'FORCE', values: [9] }], rewardLabel: 'A card', penaltyLabel: '-3', ctaLabel: 'LEAP ›',
    }],
} as unknown as HazardViewModel;

/** The stone files drawn: every painted image on screen that is a piece of the theme's stone. */
const stones = () => {
    const files = new Set<number>(Object.values(STONES[THEME.stone.set]));
    return screen.UNSAFE_queryAllByType(Image).filter((i) => files.has(i.props.source as number));
};
const noOldPiece = () => expect(screen.UNSAFE_queryAllByType(KitBackdrop)).toHaveLength(0);
const flat = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style) ?? {};

const handCase = HAND_CASES[0]!;
const session = () => createHazardPuzzleSession(handCase.layout, handCase.layout.route);
const Table = () => {
    const live = session();
    return (
        <HazardHand
            vm={selectHazardHandVM(live, handColumns(handCase.layout, []), null)} goal={live.goal} title={handCase.title} place={null}
            clock={{ label: '1:00', urgent: false }} confirmLabel="CONFIRM" open drag={drag} opened={null} refused={null}
            onTouch={nothing} onHold={nothing} onDropDie={nothing} onConfirm={nothing}
        />
    );
};

const Hand = () => withAllProviders(<Table />).tree;

const STAKES = { place: 'River meadow', goalLine: 'Goal: Force 18', goalParts: hazardPuzzleStakesGoalParts([18, 10]), timeLine: 'Time: 60 secs', cta: 'Face it' };
const REWARDS = {
    tier: 'complete', rewards: [{ id: 'r', icon: 'vitae', name: 'Vitae', desc: 'd' }], consequences: [], consequencesLabel: '',
    offerCards: [CARD], offerSubLabel: 'one', reserveNote: null, penaltyNote: null, sparedNote: null, canSkip: true, asksBoots: false,
} as never;

const outcomeVM = () => {
    const done = confirmHazardPuzzle(session());
    return selectHazardPuzzleOutcomeVM(done.result!, { xp: 5, items: [], shillings: 0, vitaeLoss: 2, scar: 0 } as never, false);
};

const SCREENS: [string, React.ReactElement, string[]][] = [
    ['the stakes card', <StakesCard key="s" stakes={STAKES as never} onFace={nothing} />, ['hazard-stakes-face']],
    ['the route select', <RouteSelect key="r" vm={VM} onPick={nothing} />, ['hazard-route-risk']],
    ['the board', <HazardBoard key="b" vm={VM} drag={drag} onStage={nothing} onUnstage={nothing} onPower={nothing} onApply={nothing} onDiscard={nothing} onResolve={nothing} onInspect={nothing} />,
        ['hazard-play-button', 'hazard-trash', 'hazard-apply-c2', 'hazard-play-area', 'hazard-meters']],
    ['the two-column hand', <Hand key="h" />, ['hazard-play-button', 'hazard-post', 'hazard-puzzle-clock']],
    ['the round stamp', <ResolveFlashOverlay key="f" flash={{ cleared: false, roundRoman: 'I', verdict: 'FALLEN', carryNote: null, stats: [{ key: 'force', label: 'FORCE', got: 1, need: 9, ok: false }] }} onDone={nothing} />, ['hazard-resolve-flash']],
    ['the card detail', <CardDetailOverlay key="d" card={CARD} onClose={nothing} />, ['hazard-card-detail', 'hazard-stat-key']],
    ['the rewards ledger', <RewardsOverlay key="w" rewards={REWARDS} onConfirm={nothing} />, ['hazard-rewards-confirm', 'hazard-rewards-skip', 'hazard-reward-r']],
];

describe.each(SCREENS)('%s', (_name, element, ids) => {
    it('wears stone in slate and no old piece', () => {
        render(element);
        expect(stones().length).toBeGreaterThan(0);
        noOldPiece();
        for (const id of ids) expect(screen.getAllByTestId(id).length).toBeGreaterThan(0);
    });

    it('draws no stone with the switch off', () => {
        forceSlate('off');
        render(element);
        expect(stones()).toHaveLength(0);
    });
});

describe('the buttons', () => {
    it.each([
        ['the stakes card', <StakesCard key="s" stakes={STAKES as never} onFace={nothing} />],
        ['the outcome', <OutcomeOverlay key="o" outcome={{ tier: 'perfect', word: 'PERFECT', sub: 's', line: 'l', marks: ['O'], ctaLabel: 'ONWARD' }} onContinue={nothing} />],
        ['the puzzle outcome', <HazardPuzzleOutcomePanel key="p" vm={outcomeVM()} onDone={nothing} />],
    ] as [string, React.ReactElement][])('%s has one gold yes', (_name, element) => {
        render(element);
        expect(screen.UNSAFE_getAllByType(SlateYes)).toHaveLength(1);
    });

    it('claims the puzzle outcome through it', () => {
        const done = jest.fn();
        render(<HazardPuzzleOutcomePanel vm={outcomeVM()} onDone={done} />);
        fireEvent.press(screen.getByTestId('hazard-puzzle-done'));
        expect(done).toHaveBeenCalledTimes(1);
    });

    it('keeps the road its own night, and keeps CONFIRM stone until the goal is reached', () => {
        render(<Hand />);
        expect(screen.UNSAFE_queryAllByType(SlateYes)).toHaveLength(0);
        expect(screen.getByTestId('hazard-confirm-stone')).toBeTruthy();
        expect(flat('hazard-hand-screen').backgroundColor).toBe(THEME.ground.other);
        expect(JSON.stringify(screen.toJSON())).toContain(HUE.roadNight);
    });

    it('frames every card, on the hand and in the detail', () => {
        render(<><HazardCard card={CARD} /><HazardCard card={CARD} mode="play" /><HazardCard card={CARD} mode="offer" /><HazardCard card={CARD} mode="detail" /></>);
        expect(screen.getAllByTestId('hazard-card-frame')).toHaveLength(4);
    });

    it('casts the dice on the theme ground', () => {
        render(<DiceRollOverlay dice={[]} routeLabel="RISK ROUTE" routeKey="risk" onDone={nothing} />);
        expect(flat('hazard-dice-roll').backgroundColor).toBe(THEME.ground.other);
    });
});

describe('one gold answer on the rewards, and faces that hide their rims', () => {
    it('keeps gold for the confirm: neither an opened boon nor the picked card takes it', () => {
        render(<RewardsOverlay rewards={REWARDS} onConfirm={nothing} />);
        const chipArt = () => screen.getByTestId('hazard-reward-r').findAllByType(Image)[0]!.props.source;
        const plain = chipArt();
        fireEvent.press(screen.getByTestId('hazard-reward-r'));
        expect(chipArt()).toEqual(plain);
        fireEvent.press(screen.getByTestId('hazard-offer-strike'));
        fireEvent.press(screen.getByTestId('hazard-preview-confirm'));
        const ring = screen.getByTestId('hazard-offer-strike').findAll((node: { props: { style?: unknown } }) => {
            const style = StyleSheet.flatten(node.props.style as never) as { borderColor?: string; padding?: number } | undefined;
            return style?.padding === 6 && style.borderColor !== undefined;
        });
        expect(ring.length).toBeGreaterThan(0);
        expect((StyleSheet.flatten(ring[0]!.props.style) as { borderColor: string }).borderColor).toBe(THEME.inks.ground.words);
        expect(screen.UNSAFE_getAllByType(SlateYes)).toHaveLength(1);
    });

    it('veils a dead card and leaves its face solid, so its rim does not show through', () => {
        render(<HazardCard card={{ ...CARD, dead: true }} mode="play" />);
        expect(screen.getByTestId('hazard-card-dead-veil')).toBeTruthy();
        const seeThrough = screen.root.findAll((node: { props: { style?: unknown } }) => (StyleSheet.flatten(node.props.style as never) as { opacity?: number } | undefined)?.opacity === 0.82);
        expect(seeThrough).toHaveLength(0);
    });

    it('gives a rim no more than half the gap between two cards', () => {
        const fit = handFit(390, 844, 4);
        expect(RIM * fit.scale * 2).toBeLessThanOrEqual(fit.gap);
    });
});

describe('a hazard colour in slate', () => {
    it.each(THEME_ORDER)('is readable on the stone, the ground and the track in %s', (id) => {
        forceSlate(id);
        const { result } = renderHook(() => useHazardSlate());
        const theme = THEMES[id];
        const faces = { stone: theme.stone.face, ground: theme.ground.other, track: theme.bars.track } as const;
        for (const hex of [TYPE_ACCENT.force, TYPE_ACCENT.escape, TYPE_ACCENT.passage, DEBT_ACCENT, HZ.acid, HZ.purple, '#b02a2a']) {
            for (const surface of ['stone', 'ground', 'track'] as const) {
                expect(contrastOf(result.current.read(hex, surface), faces[surface])).toBeGreaterThanOrEqual(4.5);
            }
        }
    });
});
