/**
 * Hermetic E2E — fights and hazards ask for their sound effects.
 *
 * Real fights (the Breakwater's bw-w2) are played on the mounted panel through
 * the board's own handlers, and a real hazard node (bw-h4) is failed and solved
 * on the mounted hazard screen. Each effect is asserted at its moment, once per
 * step, and a fight or hazard that is only mounted or re-rendered is silent.
 */

import React from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
    playHazardPuzzleMove,
    resolveThreatPhase,
    rollEncounterDice,
    solveHazardPuzzleSession,
    type CombatEncounterState,
    type CombatEvent,
} from '@mechanics';

import HazardScreen from '@/app/hazard/index';
import type { CombatBoardProps } from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { HazardBoard } from '@/components/hazard/HazardBoard';
import { fightRecorder } from '@/lib/fightRecorder';
import { playEffect } from '@/lib/platform/audio';
import { createAppActions } from '@/state/actions';
import { combatStepSounds, useCombatSounds } from '@/state/combat/useCombatSounds';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { settledBreakwater } from '@/test-utils/settledBreakwater';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ back: jest.fn(), push: jest.fn(), replace: jest.fn(), canGoBack: () => true }),
}));

// Nothing is laid out under jest: every drop rect contains the drop point.
jest.mock('@/components/hazard/hazardDrop', () => ({
    ...(jest.requireActual('@/components/hazard/hazardDrop') as object),
    measureRect: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
}));

const CARDS = ['grey-strike', 'grey-strike', 'grey-strike', 'grey-strike', 'grey-strike'];

const asked = () => jest.mocked(playEffect).mock.calls.map(([id]) => id);
const clear = () => jest.mocked(playEffect).mockClear();

beforeEach(() => {
    jest.useFakeTimers();
    globalThis.__AXM_HAZARD_SEED__ = 11;
    devSettingsStore.set({ forceMercyCheck: false, playLogging: false });
    clear();
});

afterEach(() => {
    devSettingsStore.set({ forceMercyCheck: false, playLogging: true });
    delete (globalThis as { __AXM_HAZARD_SEED__?: number }).__AXM_HAZARD_SEED__;
    void fightRecorder.end('retreat');
    jest.useRealTimers();
    jest.restoreAllMocks();
});

/** The board's props, read fresh after each commit. */
function board(): CombatBoardProps {
    return screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;
}

/** Mount a live fight and enter it. */
function enterFight({ foeHealth, health = 160 }: { foeHealth?: number; health?: number } = {}) {
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health, maxHealth: 160 },
    });
    const foe = foeHealth === undefined ? enemy : { ...enemy, health: foeHealth };
    const { tree } = withAllProviders(
        <CombatEncounterPanel
            enemy={foe} bootstrapPlayer={store.getState().player} deck={CARDS} seed={7}
            persistOutcome onExit={() => undefined}
        />,
        { store },
    );
    const view = render(tree);
    const mounted = asked();
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    act(() => { jest.advanceTimersByTime(5000); });
    return { view, tree, mounted };
}

function play(powered: boolean) {
    const card = board().vm.hand[0]!;
    act(() => { board().onStage(card.uid); });
    const die = powered ? board().vm.dice.find((d) => !d.isX && !d.spent && d.face !== 'miss') : undefined;
    if (powered) expect(die).toBeDefined();
    clear();
    act(() => { board().onApply(card.uid, die?.id ?? null, powered); });
}

describe('a played fight', () => {
    it('is silent on mounting, rolling and staging', () => {
        const { mounted } = enterFight();
        act(() => { board().onStage(board().vm.hand[0]!.uid); });
        expect(mounted).toEqual([]);
        expect(asked()).toEqual([]);
    });

    it('asks for card and hit on a free strike, and nothing again on a re-render', () => {
        const { view, tree } = enterFight();
        play(false);
        expect(asked()).toEqual(['card', 'hit']);
        clear();
        view.rerender(tree);
        act(() => { jest.advanceTimersByTime(2000); });
        expect(asked()).toEqual([]);
    });

    it('asks for die when a die pays for a card', () => {
        enterFight();
        play(true);
        expect(asked().filter((id) => id === 'card')).toHaveLength(1);
        expect(asked().filter((id) => id === 'die')).toHaveLength(1);
    });

    it('asks for win, then reward as the victory screen opens', () => {
        enterFight({ foeHealth: 1 });
        play(false);
        act(() => { jest.advanceTimersByTime(2000); });
        if (screen.queryByTestId('combat-mercy')) {
            act(() => { fireEvent.press(screen.getByTestId('combat-mercy-finish')); });
        }
        expect(screen.getByTestId('combat-victory')).toBeTruthy();
        expect(asked().filter((id) => id === 'win')).toHaveLength(1);
        expect(asked().filter((id) => id === 'reward')).toHaveLength(1);
        expect(asked().indexOf('win')).toBeLessThan(asked().indexOf('reward'));
    });

    it('asks for fall when the player falls, with no win or reward', () => {
        enterFight({ health: 1 });
        clear();
        for (let turn = 0; turn < 12 && !screen.queryByTestId('combat-summary'); turn += 1) {
            act(() => { board().onEndPhase(); });
            act(() => { jest.advanceTimersByTime(2000); });
        }
        expect(screen.getByTestId('combat-summary')).toBeTruthy();
        expect(asked().filter((id) => id === 'fall')).toHaveLength(1);
        expect(asked()).toContain('hit');
        expect(asked()).not.toContain('win');
        expect(asked()).not.toContain('reward');
    });
});

/** A live state with its dice rolled, as the engine builds it. */
function rolled(): CombatEncounterState {
    const { combat } = startRealFight(REAL_FIGHT_FIXTURE, { deck: CARDS, seed: 7 });
    return rollEncounterDice(combat).state;
}

describe('a step of the engine', () => {
    it('asks for block, not hit, when GUARD takes the whole of the foe\'s move', () => {
        const before = { ...rolled(), guard: 999 };
        const after = resolveThreatPhase(before).state;
        expect(after.lastThreatFullyBlocked).toBe(true);
        expect(combatStepSounds(before, after)).toEqual(['block']);
    });

    it('asks for hit, not block, when the move gets through', () => {
        const before = rolled();
        const after = resolveThreatPhase(before).state;
        expect(combatStepSounds(before, after)).toEqual(['hit']);
    });

    it('asks for hit once for a multi-hit step', () => {
        const before = rolled();
        const hit: CombatEvent = { kind: 'damage-dealt', cardId: 'grey-strike', target: 'enemy', amount: 2 };
        const after = { ...before, log: [...before.log, hit, hit, hit] };
        expect(combatStepSounds(before, after)).toEqual(['hit']);
    });

    it('replays nothing for a fight mounted part-way, however often it renders', () => {
        const before = rolled();
        const restored = resolveThreatPhase(before).state;
        expect(restored.log.length).toBeGreaterThan(0);
        const { rerender } = renderHook(() => useCombatSounds({ ...restored, finalOutcome: 'victory' }, true));
        clear();
        rerender({});
        rerender({});
        expect(asked()).toEqual([]);
    });
});

/** The hazard board's props; the board is memoised, the rendered node is the wrapped function. */
function hazardBoard() {
    const inner = (HazardBoard as unknown as { type: React.ComponentType<unknown> }).type;
    return screen.UNSAFE_getByType(inner).props as React.ComponentProps<typeof HazardBoard>;
}

/** The wreck (`bw-h4`), faced: its puzzle board is up. */
function openWreck() {
    const store = createAppStore({ adapter: createMemoryAdapter(), overrides: { world: settledBreakwater('bw-h4') } });
    const { tree } = withAllProviders(<HazardScreen />, { store });
    render(tree);
    const actions = createAppActions(store);
    act(() => { actions.beginHazard(); });
    act(() => { fireEvent.press(screen.getByTestId('hazard-stakes-face')); });
    act(() => { jest.advanceTimersByTime(5000); });
    return { store, actions };
}

describe('a hazard', () => {
    it('asks for die when a die is dropped on a staged card that takes it', async () => {
        openWreck();
        const { vm } = hazardBoard();
        const pairs = vm.hand.flatMap((card) => vm.dice
            .filter((d) => d.state === 'available' && (d.kind === card.kind || d.kind === 'gold'))
            .map((die) => ({ card, die })));
        const { card, die } = pairs[0]!;
        act(() => { hazardBoard().onStage(card.uid); });
        clear();
        const drag = hazardBoard().drag as unknown as { resolveDrop: (p: unknown, x: number, y: number) => Promise<void> };
        await act(async () => { await drag.resolveDrop({ type: 'die', dieId: die.id, die }, 10, 10); });
        expect(asked()).toEqual(['die']);
    });

    it('asks for fall when it is failed, once', () => {
        const { store } = openWreck();
        clear();
        act(() => { hazardBoard().onResolve(); });
        expect(store.getState().hazard.puzzle?.session.result?.cleared).toBe(false);
        act(() => { jest.advanceTimersByTime(2000); });
        expect(asked()).toEqual(['fall']);
    });

    it('asks for win when it is solved', () => {
        const { store, actions } = openWreck();
        const start = store.getState().hazard.puzzle!.session;
        const line = solveHazardPuzzleSession(start).winningLine!;
        expect(line.length).toBeGreaterThan(0);
        act(() => { actions.moveHazardPuzzleNode((s) => line.reduce((board, m) => playHazardPuzzleMove(board, m), s)); });
        clear();
        act(() => { hazardBoard().onResolve(); });
        expect(store.getState().hazard.puzzle?.session.result?.cleared).toBe(true);
        expect(asked()).toEqual(['win']);
    });
});
