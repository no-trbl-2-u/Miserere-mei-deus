/**
 * Every screen after a fight in the slate look: stone parts drawn, no brass or
 * vellum piece left, gold only on the one answer that goes forward, the XP bar
 * in bone, and the level-up sheet's rows the height its layout counts. With the
 * switch off each screen draws no slate part.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';
import type { CombatSummary } from '@mechanics';

import ChapterCompleteScreen from '@/app/chapter-complete/index';
import DeathReturnScreen from '@/app/death-return/index';
import GameOverScreen from '@/app/game-over/index';
import ItemRewardScreen from '@/app/item-reward/index';
import { CombatRewardsOverlay } from '@/components/combat/encounter/CombatRewardsOverlay';
import { CombatSummaryModal } from '@/components/combat/encounter/CombatSummaryModal';
import { DefeatScreen } from '@/components/combat/encounter/DefeatScreen';
import { VictoryScreen } from '@/components/combat/encounter/VictoryScreen';
import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { LevelUpModal } from '@/components/levelup/LevelUpModal';
import { StatArch } from '@/components/levelup/StatArch';
import { SlateNo, SlatePiece, SlateRow, SlateYes } from '@/components/slate';
import { armDeathReturn, clearDeathReturn } from '@/state/death-return';
import { armGameOver, clearGameOver } from '@/state/game-over';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { cardUpgradeRowsVM } from '@/state/presenters/card-upgrade.engine';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { fightPaidFrom } from '@/state/presenters/fight-end.engine';
import { spareGiftVM } from '@/state/presenters/spare-reward.engine';
import { settingsStore } from '@/state/settings';
import { SPARED_GIFTS } from '@/state/dev/spared-gifts';
import { createAppStore } from '@/state/store';
import { createFixtureStore } from '@/test-utils/fixtureStore';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { forceSlate } from '@/theme/slate';
import { THEMES } from '@/theme/themes';
import { resolvePastScene } from '../../test-utils/pastScene';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), dismissTo: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => ({}),
}));

const THEME = THEMES['slate-on-paper'];
const OFFERS = ['grey-strike', 'grey-ward', 'grey-word'];

beforeEach(() => { jest.useFakeTimers(); forceSlate('slate-on-paper'); });
afterEach(() => {
    forceSlate(null);
    settingsStore.set({ textScale: 1 });
    clearDeathReturn();
    clearGameOver();
    jest.useRealTimers();
});

const flat = (style: unknown): Record<string, number | string | undefined> =>
    (StyleSheet.flatten(typeof style === 'function' ? style({ pressed: false }) : style) ?? {}) as never;

/** No brass or vellum piece is drawn. */
function expectSlate() {
    expect(screen.UNSAFE_root.findAllByType(KitBackdrop)).toHaveLength(0);
}
const stones = () => screen.UNSAFE_root.findAllByType(SlatePiece).length;
/** The test ids of every gold block on the screen. */
const ids = (type: React.ElementType) => screen.UNSAFE_root.findAllByType(type).map((n: { props: { testID?: string } }) => n.props.testID);
const gold = () => ids(SlateYes);
const underlined = () => ids(SlateNo);
const rows = () => ids(SlateRow);

const show = (ui: React.ReactElement) => render(withAllProviders(ui).tree);

const victory = (over: Partial<React.ComponentProps<typeof VictoryScreen>> = {}) => (
    <VictoryScreen
        headline="Victory" paid={fightPaidFrom({ experience: 0, level: 1 }, { experience: 40, level: 1 }, 15)}
        chapter="BREAKWATER" purse={41} arena={1} foeArt={2} foeName="Quay-Crab" offers={rewardCardVMs(OFFERS)} deck={[]}
        onPick={() => undefined} onContinue={() => undefined} settled {...over}
    />
);

describe('victory and the offers, slate on', () => {
    it('sets the headline on a slab, the foe in its own colours, and a bone XP bar on the ground', () => {
        show(victory({ headline: 'Victory — the enemy falls' }));
        expectSlate();
        expect(screen.getByTestId('victory-slab').findAllByType(SlatePiece).length).toBeGreaterThan(0);
        expect(screen.getByTestId('combat-victory-headline').props.accessibilityLabel).toBe('Victory — the enemy falls');
        expect(screen.getByText('Victory —')).toBeTruthy();
        expect(screen.getByText('the enemy falls')).toBeTruthy();
        expect(screen.getByTestId('combat-victory-paid').props.children).toBe('Shillings +15\nXP +40');
        expect(flat(screen.getByTestId('combat-victory-foe').props.style).filter).toBeUndefined();
        expect(flat(screen.getByTestId('combat-victory-foe').props.style).opacity).toBeUndefined();
        expect(flat(screen.getByTestId('victory-xp-fill').props.style).backgroundColor).toBe(THEME.bars.xp);
        expect(screen.getByTestId('victory-level-panel').findAllByType(SlatePiece)).toHaveLength(0);
        expect(gold()).toEqual(['combat-reward-confirm']);
        expect(underlined()).toEqual(['combat-reward-skip']);
    });

    it('gives each offer one frame, and the picked card a gold edge', () => {
        show(victory());
        for (const id of OFFERS) expect(flat(screen.getByTestId(`combat-reward-${id}`).props.style).borderWidth).toBe(0);
        expect(screen.queryByTestId('combat-reward-edge-grey-ward')).toBeNull();
        fireEvent.press(screen.getByTestId('combat-reward-grey-ward'));
        expect(flat(screen.getByTestId('combat-reward-edge-grey-ward').props.style).borderColor).toBe(THEME.gold.fill);
        expect(screen.queryByTestId('combat-reward-edge-grey-strike')).toBeNull();
    });

    it('golds CONTINUE when there is no offer', () => {
        show(victory({ offers: [] }));
        expectSlate();
        expect(gold()).toEqual(['combat-victory-continue']);
    });

    it('opens a card on stone, with BACK underlined and CHOOSE THIS gold', () => {
        show(victory({ upgradeRows: cardUpgradeRowsVM(null, ['grey-strike'], ['grey-strike']), onUpgrade: () => undefined }));
        expect(rows()).toEqual(['combat-reward-upgrade-open']);
        fireEvent.press(screen.getByTestId('combat-reward-grey-strike'));
        fireEvent.press(screen.getByTestId('combat-reward-grey-strike'));
        expect(underlined()).toContain('combat-reward-preview-close');
        expect(gold()).toEqual(['combat-reward-confirm', 'combat-reward-preview-select']);
        expectSlate();
        fireEvent.press(screen.getByTestId('combat-reward-preview-close'));
        fireEvent.press(screen.getByTestId('combat-reward-upgrade-open'));
        expect(underlined()).toEqual(['combat-reward-upgrade-back']);
        expectSlate();
    });

    it('stands an offer off the ground on a stone panel', () => {
        show(<CombatRewardsOverlay offers={rewardCardVMs(OFFERS)} deck={[]} onPick={() => undefined} />);
        expectSlate();
        expect(stones()).toBeGreaterThan(0);
        expect(screen.getByTestId('combat-rewards-panel').findAllByType(SlatePiece).length).toBeGreaterThan(0);
        expect(gold()).toEqual(['combat-reward-confirm']);
    });
});

const SUMMARY: CombatSummary = {
    outcome: 'mercy', headline: 'Mercy', rows: [], totalDotDamage: 0, directDamage: 31, bestCard: 'Blow',
};

describe('defeat, the spared end and the summary, slate on', () => {
    it('frames the last blow in stone and golds only CONTINUE', () => {
        show(
            <DefeatScreen
                headline="Defeat" foeArt={1} settled onClose={() => undefined}
                defeat={{
                    foeName: 'The Saint Beneath', turn: 2, foeVitae: 143, foeMaxVitae: 640, playerMaxVitae: 220, cause: 'vitae',
                    records: [1, 2].map((turn) => ({
                        turn, move: { name: 'Communion', kind: 'attack' }, vitaeStart: 100 - (turn - 1) * 50, vitaeEnd: 100 - turn * 50,
                        healed: 0, losses: [{ source: 'foe' as const, name: 'Communion', amount: 50, blocked: 0 }], cursesCounted: [], barnaclesGained: 0,
                    })),
                }}
            />,
        );
        expectSlate();
        expect(screen.getByTestId('defeat-last-stone').findAllByType(SlatePiece).length).toBeGreaterThan(0);
        expect(flat(screen.getByTestId('defeat-row-1-bar-left').props.style).backgroundColor).toBe(THEME.bars.player);
        expect(gold()).toEqual(['combat-summary-close']);
    });

    it('stands what mercy gave on stone', () => {
        show(<CombatSummaryModal summary={SUMMARY} spareGift={spareGiftVM(SPARED_GIFTS.shillings, { difficulty: 'normal' })} settled onClose={() => undefined} />);
        expectSlate();
        expect(screen.getByTestId('spared-stone').findAllByType(SlatePiece).length).toBeGreaterThan(0);
        expect(gold()).toEqual(['combat-summary-close']);
    });

    it('stands any other summary on a stone panel', () => {
        show(<CombatSummaryModal summary={{ ...SUMMARY, outcome: 'retreat' }} onClose={() => undefined} />);
        expectSlate();
        expect(screen.getByTestId('combat-summary-stone').findAllByType(SlatePiece).length).toBeGreaterThan(0);
        expect(gold()).toEqual(['combat-summary-close']);
    });
});

describe('the routes after a fight, slate on', () => {
    const inStore = (ui: React.ReactElement, store = createAppStore({ adapter: createMemoryAdapter() })) =>
        render(<GameStoreProvider store={store}>{ui}</GameStoreProvider>);

    it('death return: a slate VITAE bar and a gold CONTINUE', () => {
        armDeathReturn();
        inStore(<DeathReturnScreen />);
        expectSlate();
        expect(flat(screen.getByTestId('death-return-vitae-bar-fill').props.style).backgroundColor).toBe(THEME.bars.player);
        expect(gold()).toEqual(['death-return-continue']);
    });

    it('game over: a gold NEW CHARACTER', () => {
        armGameOver();
        show(<GameOverScreen />);
        expectSlate();
        expect(screen.getByTestId('slate-scene-reward')).toBeTruthy();
        expect(gold()).toEqual(['game-over-new-character']);
    });

    it('chapter complete: the stats on stone and a gold CONTINUE', () => {
        const handle = createFixtureStore(
            { id: 'slate-chapter', seed: 'slate-chapter', world: { continent: 'coastal-continent', map: 'breakwater', node: 'bw-b2' } },
            { adapter: createMemoryAdapter() },
        );
        resolvePastScene(handle.store, handle.actions, 'travel');
        handle.actions.takeTravel();
        inStore(<ChapterCompleteScreen />, handle.store);
        expectSlate();
        expect(screen.getByTestId('chapter-complete-stats').findAllByType(SlatePiece).length).toBeGreaterThan(0);
        expect(gold()).toEqual(['chapter-complete-continue']);
    });

    it('item reward: the item on stone, WEAR gold and the satchel a stone row', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        store.setState({
            itemReward: {
                queue: [{
                    source: null,
                    settleFlags: [],
                    item: {
                        id: 'relic-crimson-circlet', name: 'Crimson Circlet', description: 'Worn.', category: 'equipment', slot: 'relic',
                        statModifiers: [{ stat: 'body', value: 5 }], grantsSignature: 'sig-crimson-circlet',
                    },
                }],
            },
        } as never);
        inStore(<ItemRewardScreen />, store);
        expectSlate();
        expect(screen.getByTestId('item-reward-card').findAllByType(SlatePiece).length).toBeGreaterThan(0);
        expect(gold()).toEqual(['item-reward-equip']);
        expect(rows()).toEqual(['item-reward-confirm']);
    });

    it('item reward with nothing to wear: the satchel button is the gold one', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        store.setState({
            itemReward: {
                queue: [{ source: null, settleFlags: [], item: { id: 'slate-keepsake', name: 'Keepsake', description: 'Kept.', category: 'quest-item' } }],
            },
        } as never);
        inStore(<ItemRewardScreen />, store);
        expectSlate();
        expect(screen.queryByTestId('item-reward-equip')).toBeNull();
        expect(gold()).toEqual(['item-reward-confirm']);
        expect(rows()).toEqual([]);
    });
});

const LEVEL = {
    characterName: 'Grief-for-No-One', fromLevel: 6, toLevel: 7, totalPoints: 3, summary: '1 level gained',
    current: { heart: 11, body: 13, mind: 9 }, onCommit: () => undefined, onCancel: () => undefined,
};

/** The height the sheet's rows really take, read off the styles it applies. */
function applied(): number {
    const styleOf = (id: string) => flat(screen.getByTestId(id).props.style);
    const n = (v: unknown) => (typeof v === 'number' ? v : 0);
    const text = (id: string) => {
        if (!screen.queryByTestId(id)) return 0;
        const s = styleOf(id);
        return Math.max(n(s.lineHeight), n(s.minHeight), n(s.height));
    };
    const label = screen.getByText(`level ${LEVEL.fromLevel}`);
    const arch = screen.UNSAFE_root.findAllByType(StatArch)[0]!.props.height as number;
    const binder = Math.max(n(styleOf('levelup-modal-binder').minHeight), n(flat(screen.getByText(/✠ ✠/).props.style).lineHeight));
    return binder
        + n(styleOf('levelup-modal-body').paddingTop)
        + text('levelup-modal-eyebrow')
        + Math.max(n(styleOf('levelup-modal-level-row').minHeight), n(flat(label.props.style).lineHeight))
        + text('levelup-modal-summary')
        + text('levelup-modal-title-row')
        + text('levelup-modal-quote')
        + n(styleOf('levelup-modal-points-strip').height) + n(styleOf('levelup-modal-points-strip').marginTop)
        + n(styleOf('levelup-modal-triptych').marginTop) + arch
        + text('levelup-modal-vitae') + text('levelup-modal-reset-row')
        + n(styleOf('levelup-modal-foot').paddingTop) + n(styleOf('levelup-modal-actions').height)
        + text('levelup-modal-consolation') + n(styleOf('levelup-modal-foot').paddingBottom);
}

const PAGES = [
    { room: { width: 390, height: 780 }, textScale: 1 as const, eyebrow: true },
    { room: { width: 360, height: 676 }, textScale: 1.3 as const, eyebrow: true },
    // The shortest page at the largest text: THE LEDGER OPENS gives way.
    { room: { width: 360, height: 564 }, textScale: 1.3 as const, eyebrow: false },
];

describe('level up, slate on', () => {
    it.each(PAGES)('keeps every row the height the layout counts: %o', ({ room, textScale, eyebrow }) => {
        settingsStore.set({ textScale });
        forceSlate('off');
        const before = render(<LevelUpModal {...LEVEL} room={room} />);
        const off = applied();
        before.unmount();
        forceSlate('slate-on-paper');
        render(<LevelUpModal {...LEVEL} room={room} />);
        expect(screen.queryByTestId('levelup-modal-eyebrow') !== null).toBe(eyebrow);
        expect(applied()).toBe(off);
        expect(applied()).toBeLessThanOrEqual(room.height);
        for (const id of ['levelup-modal-commit', 'levelup-modal-deliberate']) {
            expect(flat(screen.getByTestId(id).props.style).height).toBe(48);
        }
    });

    it.each([1, 1.15, 1.3] as const)('keeps two lines of "keep deliberating" inside the foot row at text size %s', (textScale) => {
        settingsStore.set({ textScale });
        render(<LevelUpModal {...LEVEL} room={{ width: 360, height: 676 }} />);
        expect(2 * (flat(screen.getByText('keep deliberating').props.style).lineHeight as number)).toBeLessThanOrEqual(48);
    });

    it('draws stone arches and buttons, golds only COMMIT, and marks the arch a point went into', () => {
        render(<LevelUpModal {...LEVEL} />);
        expectSlate();
        for (const stat of ['heart', 'body', 'mind']) {
            for (const part of ['stone', 'inc-stone', 'dec-stone']) {
                expect(screen.getByTestId(`levelup-modal-row-${stat}-${part}`, { includeHiddenElements: true })).toBeTruthy();
            }
        }
        expect(gold()).toEqual(['levelup-modal-commit']);
        expect(flat(screen.getByTestId('levelup-modal-binder').props.style).borderBottomColor).toBe(THEME.inks.ground.line);
        expect(flat(screen.getByTestId('levelup-modal-foot').props.style).borderTopColor).toBe(THEME.inks.ground.line);
        expect(screen.queryByTestId('levelup-modal-row-body-lit')).toBeNull();
        fireEvent.press(screen.getByTestId('levelup-modal-inc-body'));
        expect(flat(screen.getByTestId('levelup-modal-row-body-lit', { includeHiddenElements: true }).props.style).backgroundColor).toBe(THEME.gold.fill);
        fireEvent.press(screen.getByTestId('levelup-modal-deliberate'));
        expect(screen.getByTestId('levelup-modal-discard-stone')).toBeTruthy();
        expect(underlined()).toContain('levelup-modal-discard-confirm');
        expect(gold()).toEqual(['levelup-modal-commit', 'levelup-modal-discard-cancel']);
    });
});

describe('with the switch off', () => {
    it('no screen after a fight draws a slate part', () => {
        forceSlate('off');
        armGameOver();
        for (const ui of [victory(), <LevelUpModal key="l" {...LEVEL} />, <GameOverScreen key="g" />]) {
            const tree = show(ui);
            expect(stones()).toBe(0);
            expect(gold()).toEqual([]);
            tree.unmount();
        }
    });
});
