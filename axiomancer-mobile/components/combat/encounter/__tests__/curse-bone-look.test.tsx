/**
 * The Bone look: a Curse is black ink on a bone card, its painting in a dark
 * window, in the hand, opened, on the Deck tab and on the defeat screen. A
 * grey card beside it keeps the black face.
 */

import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';
import { StyleSheet, type ViewStyle, type TextStyle } from 'react-native';

import { BARNACLE_ID, cardLibrary, type CombatEncounterState, type CombatTurnRecord } from '@mechanics';
import { CombatBoard, CombatCardFace, type DragController } from '@/components/combat/encounter/CombatBoard';
import { DefeatScreen } from '@/components/combat/encounter/DefeatScreen';
import { DeckLedger } from '@/components/deck/DeckLedger';
import { buildCombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { selectDeckViewModel } from '@/state/presenters/deck.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { HUE } from '@/theme/hue';

jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => true }));

const GREY = 'grey-strike';
const CURSES = cardLibrary.filter((c) => c.cardType === 'curse').map((c) => c.id).concat(BARNACLE_ID);

const flat = (node: { props: { style?: unknown } }) => StyleSheet.flatten(node.props.style as ViewStyle & TextStyle) as ViewStyle & TextStyle;

/** WCAG contrast of two `#rrggbb` colours. */
function contrast(a: string, b: string): number {
    const lum = (hex: string) => {
        const [r, g, bl] = [1, 3, 5].map((i) => {
            const c = parseInt(hex.slice(i, i + 2), 16) / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
    };
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
}

function hand() {
    const { store, combat } = startRealFight(REAL_FIGHT_FIXTURE, { player: { knownCards: [GREY] }, seed: 16 });
    const s = {
        ...combat,
        hand: [...CURSES.map((cardId, i) => ({ uid: `c${i}`, cardId })), { uid: 'g', cardId: GREY }],
    } as CombatEncounterState;
    return { store, vm: buildCombatViewModel(s) };
}

const groundOf = (testID: string) => flat(screen.getByTestId(testID)).backgroundColor;

describe('the tokens', () => {
    it('ink on bone passes contrast for body text', () => {
        expect(contrast(HUE.curseInk, HUE.curseBone)).toBeGreaterThanOrEqual(4.5);
    });

    it('both Curses are covered', () => {
        expect(CURSES).toContain('barnacle');
        expect(new Set(CURSES).size).toBe(2);
    });
});

describe('the card face, in the hand and opened', () => {
    it('in the hand every Curse is bone and the grey card beside it is not', () => {
        const { store, vm } = hand();
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        const noop = () => undefined;
        render(withAllProviders(
            <CombatBoard vm={vm} drag={drag} stagedUids={[]} onApply={noop} onStage={noop} onUnstage={noop} onDiscard={noop} onSignature={noop} onEndPhase={noop} onInspect={noop} />,
            { store },
        ).tree);
        CURSES.forEach((_, i) => {
            const card = within(screen.getByTestId(`combat-hand-c${i}`));
            expect(flat(card.getByTestId('combat-card-face-bone')).backgroundColor).toBe(HUE.curseBone);
        });
        const grey = within(screen.getByTestId('combat-hand-g'));
        expect(grey.queryByTestId('combat-card-face-bone')).toBeNull();
        expect(flat(grey.getByTestId('combat-card-face-ledger')).backgroundColor).toBe(HUE.black);
    });

    it.each([[120, false], [260, true]])('at %i wide (large: %s) a Curse prints ink on bone round a dark window, tag kept', (width, large) => {
        const { store, vm } = hand();
        for (const card of vm.hand.filter((c) => c.cardType === 'curse')) {
            const view = render(withAllProviders(<CombatCardFace card={card} width={width} height={Math.round(width * 1.43)} large={large} />, { store }).tree);
            for (const id of ['combat-card-face-bone', 'combat-card-face-band', 'combat-card-face-ledger', 'combat-card-face-art']) {
                expect(groundOf(id)).toBe(HUE.curseBone);
            }
            expect(flat(screen.getByTestId('combat-card-face-art')).paddingHorizontal).toBeGreaterThan(0);
            expect(flat(screen.getByTestId('combat-card-face-name')).color).toBe(HUE.curseInk);
            const line = within(screen.getByTestId('combat-card-face-paid-line')).getAllByText(/SACRIFICE|\d/);
            for (const run of line) expect(flat(run).color).toBe(HUE.curseInk);
            if (large) expect(flat(screen.getByTestId('combat-card-face-rarity')).color).toBe(HUE.curseInk);
            expect(screen.getByTestId('combat-card-face-type-tag')).toHaveTextContent('CURSE · NO SCRAP');
            view.unmount();
        }
    });

    it('a grey card keeps the black face', () => {
        const { store, vm } = hand();
        const card = vm.hand.find((c) => c.cardId === GREY)!;
        render(withAllProviders(<CombatCardFace card={card} width={260} height={372} large />, { store }).tree);
        expect(screen.queryByTestId('combat-card-face-bone')).toBeNull();
        for (const id of ['combat-card-face-band', 'combat-card-face-ledger']) expect(groundOf(id)).toBe(HUE.black);
        expect(flat(screen.getByTestId('combat-card-face-art')).paddingHorizontal).toBeUndefined();
        expect(flat(screen.getByTestId('combat-card-face-name')).color).not.toBe(HUE.curseInk);
    });
});

describe('on the Deck tab', () => {
    const player = () => ({ ...startRealFight(REAL_FIGHT_FIXTURE, {}).store.getState().player!, knownCards: [GREY, ...CURSES], combatRewardCards: [] });

    it('a Curse row is bone with ink words and its opened face is bone; a grey row is neither', () => {
        render(withAllProviders(<DeckLedger vm={selectDeckViewModel({ player: player() })} />).tree);
        for (const id of CURSES) {
            expect(groundOf(`deck-card-${id}`)).toBe(HUE.curseBone);
            expect(groundOf(`deck-thumb-${id}`)).toBe(HUE.curseBone);
            expect(flat(screen.getByTestId(`deck-no-die-${id}`)).color).toBe(HUE.curseInk);
        }
        expect(groundOf(`deck-card-${GREY}`)).toBeUndefined();
        expect(groundOf(`deck-thumb-${GREY}`)).toBe(HUE.black);
        expect(flat(screen.getByTestId(`deck-no-die-${GREY}`)).color).not.toBe(HUE.curseInk);

        fireEvent.press(screen.getByTestId(`deck-card-${BARNACLE_ID}`));
        expect(within(screen.getByTestId('deck-detail-face')).getByTestId('combat-card-face-bone')).toBeTruthy();
    });
});

describe('on the defeat screen', () => {
    it('each counted Curse is drawn on bone', () => {
        const record: CombatTurnRecord = {
            turn: 3, move: { name: 'Communion', kind: 'attack' }, vitaeStart: 32, vitaeEnd: 0, healed: 0,
            losses: [{ source: 'foe', name: 'Communion', amount: 32, blocked: 0 }],
            cursesCounted: [BARNACLE_ID, BARNACLE_ID], barnaclesGained: 0,
        };
        render(withAllProviders(
            <DefeatScreen
                headline="Defeat"
                defeat={{ foeName: 'The Saint Beneath', turn: 3, foeVitae: 1, foeMaxVitae: 2, playerMaxVitae: 32, records: [record], cause: 'vitae' }}
                foeArt={1}
                onClose={() => undefined}
            />,
        ).tree);
        for (const i of [0, 1]) expect(groundOf(`defeat-last-curse-card-${i}`)).toBe(HUE.curseBone);
    });
});
