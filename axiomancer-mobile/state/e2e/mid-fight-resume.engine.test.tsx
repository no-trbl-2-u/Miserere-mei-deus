/**
 * Trim-the-fat Tier 0 item 6 — a chronicle continued mid-fight.
 *
 * The live fight's dice, hand and HP live in the combat panel's local state,
 * so a restart keeps only the engine's `currentEncounter` (the foe). Continue
 * lands on the map, and `<CombatGate>` routes the still-staged fight to
 * `/combat-encounter`, which restarts it against the saved foe.
 *
 * The restarted fight says so: one line above the board for its first turn.
 * A reload here is a fresh store booted from what was saved, nothing else.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

const mockPush = jest.fn();
jest.mock('@/lib/platform/router', () => ({
    onNavigation: () => () => undefined,
    useRouter: () => ({ replace: jest.fn(), dismissTo: jest.fn(), push: mockPush, back: jest.fn(), canGoBack: () => false }),
}));

import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { createAppActions } from '@/state/actions';
import { fightRecorder } from '@/lib/fightRecorder';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { withAllProviders } from '@/test-utils/withAllProviders';
import CombatEncounterScreen from '@/app/combat-encounter';
import type { CombatBoardProps } from '@/components/combat/encounter/CombatBoard';
import { RESTART_NOTICE_COPY } from '@/components/combat/encounter/restart-notice.copy';
import { PLAY_HINT_COPY } from '@/components/combat/encounter/play-hint.copy';
import ExplorationScreen from '@/app/(tabs)/exploration';
import { CombatGate } from '@/components/CombatGate';

beforeEach(() => {
    jest.useFakeTimers();
    devSettingsStore.set({ forceMercyCheck: false, playLogging: false });
});

afterEach(() => {
    devSettingsStore.set({ forceMercyCheck: false, playLogging: true });
    void fightRecorder.end('retreat');
    jest.useRealTimers();
    jest.clearAllMocks();
});

/** A store whose player owns a real deck, as `beginHazardEncounter` guarantees. */
function makeStore(): AppStore {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const p = store.getState().player;
    store.setState({
        player: {
            ...p,
            knownCards: Array.from(new Set([
                ...(p.knownCards ?? []),
                'slippery-slope', 'recurring-symptom', 'brace-for-impact',
            ])),
        },
    });
    return store;
}

function mountExploration(store: AppStore) {
    const tree = render(
        <CombatModeProvider>
            <GameStoreProvider store={store}>
                <ExplorationScreen />
                <CombatGate />
            </GameStoreProvider>
        </CombatModeProvider>,
    );
    act(() => { jest.advanceTimersByTime(1); });
    return tree;
}

describe('continuing a chronicle saved mid-fight', () => {
    it('the gate routes the saved fight to /combat-encounter', () => {
        const { store } = startRealFight();

        const tree = mountExploration(store);

        expect(mockPush).toHaveBeenCalledWith('/combat-encounter');
        // The map is the map; the fight is drawn on its own route.
        expect(tree.queryByTestId('combat-reveal')).toBeNull();
        // The restarted fight is the real, persisted one — the encounter the
        // save carried is still the one on the books.
        expect(store.getState().currentEncounter).toBeDefined();
    });

    it('a chronicle saved outside a fight opens on the plain map', () => {
        const store = makeStore();

        const tree = mountExploration(store);

        expect(mockPush).not.toHaveBeenCalled();
        expect(tree.queryByTestId('map-canvas-wrapper')).not.toBeNull();
    });
});

const OPEN_FLAG = 'ui:fight-open:bw-w2';
const CARDS = ['grey-strike', 'grey-strike', 'grey-strike', 'grey-strike', 'grey-strike'];

/** A live fight staged at the Breakwater's bw-w2, with a player who lasts. */
function liveFight() {
    return startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
    });
}

/** Mount the live fight route over `store`, on its reveal. */
function openRoute(store: AppStore) {
    const view = render(withAllProviders(<CombatEncounterScreen />, { store }).tree);
    act(() => { jest.advanceTimersByTime(5000); });
    return view;
}

function enterFight() {
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    act(() => { jest.advanceTimersByTime(5000); });
}

function board(): CombatBoardProps {
    return screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;
}

/** The app closes and is opened again: only the save survives, and the node's arrival is played again. */
function reload(adapter: ReturnType<typeof liveFight>['adapter']) {
    const next = createMemoryAdapter(adapter.load());
    const store = createAppStore({ adapter: next });
    const actions = createAppActions(store);
    actions.resolveCurrentMapEvent();
    expect(actions.beginHazardEncounter()).not.toBeNull();
    return { store, adapter: next };
}

describe('a restarted fight says it restarted', () => {
    it('A1: a fight entered fresh shows no restart line, and marks itself open in the save', () => {
        const { store, adapter } = liveFight();
        openRoute(store);
        enterFight();

        expect(screen.queryByText(RESTART_NOTICE_COPY)).toBeNull();
        expect(screen.getByTestId('combat-stage-hint')).toHaveTextContent(PLAY_HINT_COPY.stage);
        expect(adapter.load()?.flags).toContain(OPEN_FLAG);
    });

    it('A1: a reload at the reveal, before the fight begins, shows no restart line', () => {
        const fight = liveFight();
        openRoute(fight.store).unmount();
        fight.store.getState().save();

        openRoute(reload(fight.adapter).store);
        enterFight();

        expect(screen.queryByText(RESTART_NOTICE_COPY)).toBeNull();
    });

    it('A1/A2: entered again after a reload, the line stands in the hint\'s place for the first turn only', () => {
        const fight = liveFight();
        const view = openRoute(fight.store);
        enterFight();
        view.unmount();

        openRoute(reload(fight.adapter).store);
        enterFight();

        expect(screen.getByTestId('combat-restart-notice')).toHaveTextContent(RESTART_NOTICE_COPY);
        expect(screen.queryByText(PLAY_HINT_COPY.stage)).toBeNull();

        act(() => { board().onEndPhase(); });
        act(() => { jest.advanceTimersByTime(5000); });

        expect(board().vm).toBeDefined();
        expect(screen.queryByText(RESTART_NOTICE_COPY)).toBeNull();
        expect(screen.getByTestId('combat-stage-hint')).toHaveTextContent(PLAY_HINT_COPY.stage);

        act(() => { board().onEndPhase(); });
        act(() => { jest.advanceTimersByTime(5000); });
        expect(screen.queryByText(RESTART_NOTICE_COPY)).toBeNull();
    });

    it('A1: a won fight closes its mark, so the next one there shows no line', () => {
        const { store, adapter } = liveFight();
        // One VITAE left on the staged foe, so the first strike fells it.
        const encounter = store.getState().currentEncounter!;
        store.setState({
            currentEncounter: { ...encounter, enemies: [{ ...encounter.enemies[0]!, health: 1 }] },
        });
        openRoute(store);
        enterFight();
        expect(store.getState().flags).toContain(OPEN_FLAG);

        const card = board().vm.hand[0];
        act(() => { board().onStage(card.uid); });
        act(() => { board().onApply(card.uid, null, false); });
        act(() => { jest.advanceTimersByTime(2000); });
        if (screen.queryByTestId('combat-mercy')) {
            act(() => { fireEvent.press(screen.getByTestId('combat-mercy-finish')); });
        }

        expect(screen.getByTestId('combat-victory')).toBeTruthy();
        expect(store.getState().flags).not.toContain(OPEN_FLAG);
        store.getState().save();
        expect(adapter.load()?.flags).not.toContain(OPEN_FLAG);
    });

    it('A1: withdrawing from a restarted fight closes its mark', () => {
        const fight = liveFight();
        const view = openRoute(fight.store);
        enterFight();
        view.unmount();

        const again = reload(fight.adapter);
        openRoute(again.store);
        act(() => { fireEvent.press(screen.getByTestId('combat-withdraw')); });

        expect(again.store.getState().flags).not.toContain(OPEN_FLAG);
    });
});
