/**
 * The fight in the slate look: every part of the board is cut from the theme's
 * stone, none of the old kit pieces is drawn, a staged card says it is armed on
 * all five stones, and with the switch off nothing of slate is there.
 */

import React from 'react';
import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { rollEncounterDice, type CombatEncounterState } from '@mechanics';

import { CombatBoard, type CombatBoardProps, type DragController } from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { fightRecorder } from '@/lib/fightRecorder';
import { buildCombatViewModel, type CombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { tapCombatDie } from '@/test-utils/tapCombatDie';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { HUE } from '@/theme/hue';
import { contrastOf } from '@/theme/palette';
import { forceSlate } from '@/theme/slate';
import { THEMES, THEME_ORDER } from '@/theme/themes';

const INSETS = { top: 47, bottom: 34, left: 0, right: 0 };
const noopDrag = (): DragController =>
    ({ begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);
const UID = 'gs';

afterEach(() => forceSlate(null));

const flat = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style) as ViewStyle & TextStyle;

/** A rolled turn with one grey Strike in hand and gold dice. */
function fight() {
    const { combat, store } = startRealFight(REAL_FIGHT_FIXTURE, { seed: 16 });
    const state: CombatEncounterState = {
        ...rollEncounterDice(combat).state,
        hand: [{ uid: UID, cardId: 'grey-strike' }],
        dice: ['a', 'b'].map((id) => ({ id, color: 'wild', face: 'mana', state: 'available', temporary: false })),
    };
    return { state, store };
}

function renderBoard({ staged = [] as string[], shape = (vm: CombatViewModel) => vm } = {}) {
    const { state, store } = fight();
    const props: CombatBoardProps = {
        vm: shape(buildCombatViewModel(state)), drag: noopDrag(), stagedUids: staged,
        onApply: jest.fn(), onStage: jest.fn(), onUnstage: jest.fn(), onDiscard: jest.fn(),
        onSignature: jest.fn(), onEndPhase: jest.fn(), onInspect: jest.fn(),
    };
    const tree = (vm: CombatViewModel) => withAllProviders(
        <SafeAreaInsetsContext.Provider value={INSETS}><CombatBoard {...props} vm={vm} /></SafeAreaInsetsContext.Provider>,
        { store },
    ).tree;
    const view = render(tree(props.vm));
    return { reshape: (next: (vm: CombatViewModel) => CombatViewModel) => view.rerender(tree(next(props.vm))) };
}

/** Every brass or vellum piece drawn anywhere on screen, by name. */
const oldPieces = () => screen.UNSAFE_root
    .findAll((n: { props: { piece?: unknown } }) => typeof n.props.piece === 'string' && !/^k[1-5]-/.test(n.props.piece as string))
    .map((n: { props: { piece?: unknown } }) => n.props.piece);

const BOARD_PARTS = [
    'slate-foe-head', 'slate-foe-crest', 'slate-foe-track', 'combat-arena-light', 'slate-conviction',
    'slate-momentum', 'slate-momentum-info', 'slate-dock', 'slate-vitae', 'slate-end',
];

describe.each(THEME_ORDER)('the board in %s', (id) => {
    const theme = THEMES[id];

    it('is cut from stone, with no old piece left', () => {
        forceSlate(id);
        renderBoard();
        for (const part of BOARD_PARTS) expect(screen.getByTestId(part)).toBeTruthy();
        expect(screen.queryByTestId(/^slate-intent-(disc|sign)$/)).toBeTruthy();
        expect(oldPieces()).toEqual([]);
        expect(flat('combat-board').backgroundColor).toBe(theme.ground.fight);
        expect(flat('combat-rail').borderTopColor).toBe('transparent');
        expect(flat('combat-end-phase').borderColor).toBe('transparent');
        expect(flat('combat-conviction').borderColor).toBe('transparent');
        expect(flat('combat-enemy-name').color).toBe(theme.inks.stone.title);
    });

    it('rings an armed card in gold and gives its APPLY the gold block; an unarmed one has neither', async () => {
        forceSlate(id);
        renderBoard({ staged: [UID] });
        expect(screen.queryByTestId('combat-armed-ring')).toBeNull();
        expect(screen.getByTestId('slate-apply-stone')).toBeTruthy();
        expect(screen.queryByTestId('slate-apply-gold')).toBeNull();

        await tapCombatDie('a');

        const ring = flat('combat-armed-ring-gold');
        expect(ring.borderColor).toBe(theme.gold.fill);
        expect(Number(ring.borderWidth)).toBeGreaterThanOrEqual(3);
        // Black lines either side, so the ring reads on a pale stone too.
        expect(flat('combat-armed-ring').borderColor).toBe(HUE.black);
        expect(contrastOf(String(ring.borderColor), HUE.black)).toBeGreaterThanOrEqual(3);
        expect(screen.getByTestId('slate-apply-gold')).toBeTruthy();
        expect(screen.queryByTestId('slate-apply-stone')).toBeNull();
    });
});

it('takes the gold ring off an armed card whose APPLY is refused', async () => {
    forceSlate('slate-on-paper');
    const { reshape } = renderBoard({ staged: [UID] });
    await tapCombatDie('a');
    expect(screen.getByTestId('combat-armed-ring')).toBeTruthy();

    // The line turns unplayable under the die: the card stays armed, refused.
    reshape((vm) => ({ ...vm, hand: vm.hand.map((c) => ({ ...c, play: { ...c.play, paidBlock: 'Refused', freeBlock: null } as never })) }));
    expect(screen.getByTestId(`combat-apply-${UID}`).props.accessibilityLabel).toBe('Cannot apply: Refused');
    expect(screen.queryByTestId('combat-armed-ring')).toBeNull();
});

it('draws nothing of slate while the switch is off', async () => {
    forceSlate('off');
    renderBoard({ staged: [UID] });
    await tapCombatDie('a');
    expect(screen.queryByTestId(/^slate-/)).toBeNull();
    expect(screen.queryByTestId('combat-armed-ring')).toBeNull();
    expect(screen.queryByTestId('combat-arena-light')).toBeNull();
});

it.each(['off', 'slate-on-paper'] as const)('draws END and the info sign as pictures, not typed glyphs (%s)', (request) => {
    forceSlate(request);
    renderBoard();
    expect(screen.getByTestId('combat-end-glyph')).toBeTruthy();
    expect(screen.queryByText('⧗')).toBeNull();
    expect(screen.queryByText('ⓘ')).toBeNull();
});

it('wears stone on the guard tile and the Global chips', () => {
    forceSlate('slate-on-paper');
    renderBoard({
        shape: (vm) => ({
            ...vm,
            player: { ...vm.player, guard: 4 },
            globals: [{ uid: 'g1', name: 'A Global', turnsLabel: '2', stanceColor: '#d8503f', a11y: 'A Global', card: null }] as never,
        }),
    });
    expect(screen.getByTestId('slate-guard')).toBeTruthy();
    expect(screen.getByTestId('slate-global-g1')).toBeTruthy();
    expect(flat('combat-global-g1').borderColor).toBe('transparent');
});

describe('the panel around the board', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        devSettingsStore.set({ forceMercyCheck: false, playLogging: false });
    });
    afterEach(() => {
        devSettingsStore.set({ playLogging: true });
        void fightRecorder.end('retreat');
        jest.useRealTimers();
    });

    function mount(elite = false) {
        const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {});
        render(withAllProviders(
            <CombatEncounterPanel
                enemy={elite ? { ...enemy, difficulty: 'boss' } : enemy} bootstrapPlayer={store.getState().player}
                deck={Array<string>(5).fill('grey-strike')} seed={7} persistOutcome onExit={() => undefined} onWithdraw={() => undefined}
            />,
            { store },
        ).tree);
    }
    const enter = () => {
        act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
        act(() => { jest.advanceTimersByTime(5000); });
    };

    it('the reveal: the gold block to go in, underlined words to leave', () => {
        forceSlate('slate-on-paper');
        mount();
        expect(screen.getByTestId('slate-enter')).toBeTruthy();
        expect(flat('slate-withdraw').textDecorationLine).toBe('underline');
        expect(flat('combat-reveal').backgroundColor).toBe(THEMES['slate-on-paper'].ground.fight);
        expect(oldPieces()).toEqual([]);
    });

    it('drops the log box\'s dark fill, so the stone is behind its ink', () => {
        forceSlate('pale-stone');
        mount();
        enter();
        act(() => { fireEvent.press(screen.getByTestId('combat-player-medallion')); });
        act(() => { fireEvent.press(screen.getByTestId('combat-pilgrim-log')); });
        expect(flat('combat-log-scroll').backgroundColor).toBe('transparent');
    });

    it('the momentum plaque and the pilgrim sheet are stone panels with no brackets', () => {
        forceSlate('pale-stone');
        mount();
        enter();
        act(() => { fireEvent.press(screen.getByTestId('combat-momentum-v2')); });
        expect(screen.getByTestId('slate-tip')).toBeTruthy();
        expect(screen.getByTestId('slate-tip-badge')).toBeTruthy();
        act(() => { fireEvent.press(screen.getByTestId('combat-momentum-info')); });
        act(() => { fireEvent.press(screen.getByTestId('combat-player-medallion')); });
        expect(screen.getByTestId('slate-pilgrim')).toBeTruthy();
        expect(screen.getByTestId('slate-pilgrim-close')).toBeTruthy();
        expect(screen.getByTestId('slate-stat-HEART')).toBeTruthy();
    });
});
