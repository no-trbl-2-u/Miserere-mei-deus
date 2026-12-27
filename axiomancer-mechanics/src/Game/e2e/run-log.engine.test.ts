/**
 * The run log: a won fight, a survived fall and a finished errand each append
 * one entry to `GameState.runLog`; every run start and run end empties it; it
 * rides the save, and a save with none loads unchanged.
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';

import { createGameStore } from '../store';
import { createNewGameState, GAME_STATE_VERSION, gameReducer } from '../game.reducer';
import { migrate, seedFoesLedger } from '../game.migrate';
import { runLogEntries, runLogFalls, runLogFightsWon } from '../run-log';
import type { GameState, RunLogEntry } from '../types';
import type { PersistenceAdapter } from '../persistence/types';
import { FloatEye, QuayCrab } from '../../Enemy/enemy.library';
import { createMapState } from '../../World/map.registry';
import { startQuest } from '../../World/quest.engine';
import { winQuestItems } from '../../World/questline';
import type { Quest } from '../../World/types';
import { resolveMapEvent } from '../../World/MapEvents/resolve-map-event';
import { walkRoadTo } from '../../World/world.reducer';
import { mockSequentialRng } from '../../test-utils/rng';
import {
    registerQuestChainFixture, QUEST_CHAIN_DEF, MAIN_LINE, SIDE_LINE, MAIN_STEP_1, MAIN_STEP_2, SIDE_STEP_1,
} from '../fixtures/quest-chain.fixture';

beforeAll(registerQuestChainFixture);
beforeEach(() => { mockSequentialRng(0.5); });
afterEach(() => vi.restoreAllMocks());

/** A disk in memory holding the save as the JSON text a real adapter writes. */
function textDisk(initial?: string): PersistenceAdapter & { text: () => string } {
    let text = initial ?? '';
    return {
        load: () => (text ? JSON.parse(text) as GameState : null),
        save: (state) => { text = JSON.stringify(state); },
        text: () => text,
    };
}

function newStore() {
    return createGameStore(textDisk());
}

type Store = ReturnType<typeof newStore>;

const here = (store: Store) => store.getState().world.currentMap.currentNode;

function win(store: Store, foe: typeof FloatEye, spared = false) {
    store.getState().startCombat(foe);
    store.getState().endCombat('victory', undefined, spared ? { spared: true } : undefined);
}

function withoutLog(state: GameState): GameState {
    const { runLog: _log, ...rest } = state;
    return rest;
}

// ─── The errand walk ──────────────────────────────────────────────────────────

function arrive(state: GameState, nodeId: string): GameState {
    return resolveMapEvent({ ...state, world: walkRoadTo(state.world, nodeId) }, () => 0.5).state;
}

function fightAt(state: GameState, nodeId: string): GameState {
    const { state: owed, event } = resolveMapEvent({ ...state, world: walkRoadTo(state.world, nodeId) }, () => 0.5);
    if (event.kind !== 'encounter') throw new Error(`expected a fight at ${nodeId}, got ${event.kind}`);
    const fighting = gameReducer(owed, { type: 'START_COMBAT', payload: { target: event.encounter } });
    return gameReducer(fighting, { type: 'END_COMBAT', payload: { outcome: 'victory' } });
}

function chainStart(): GameState {
    const base = createNewGameState();
    return { ...base, world: { ...base.world, currentMap: createMapState(QUEST_CHAIN_DEF) } };
}

const accept = (s: GameState, questline: string, step: number) =>
    gameReducer(s, { type: 'ACCEPT_QUEST_STEP', payload: { questline, step } });
const turnIn = (s: GameState, questline: string, step: number) =>
    gameReducer(s, { type: 'TURN_IN_QUEST_STEP', payload: { questline, step } });
const errands = (s: GameState) => runLogEntries(s).filter(e => e.kind === 'errand');

describe('A1: what the run log records', () => {
    it('a new run opens with an empty log', () => {
        expect(createNewGameState().runLog).toEqual([]);
    });

    it('a won fight logs the foe, its name, the node and whether it was spared; two wins over one kind count two', () => {
        const store = newStore();
        const node = here(store);
        win(store, FloatEye);
        win(store, FloatEye);
        win(store, QuayCrab, true);
        const felled: RunLogEntry = { kind: 'fight', foe: 'enemy-float-eye', foeName: FloatEye.name, node, spared: false };
        expect(store.getState().runLog).toEqual([
            felled, felled,
            { kind: 'fight', foe: 'enemy-quay-crab', foeName: QuayCrab.name, node, spared: true },
        ]);
        expect(runLogFightsWon(store.getState())).toBe(3);
        expect(runLogFalls(store.getState())).toBe(0);
    });

    it('a flee, and a defeat before the death rule runs, log nothing', () => {
        const store = newStore();
        store.getState().startCombat(FloatEye);
        store.getState().endCombat('flee');
        store.getState().startCombat(FloatEye);
        store.getState().endCombat('defeat');
        expect(store.getState().runLog).toEqual([]);
    });

    it.each(['fight', 'hazard'] as const)('a survived %s death logs one fall, with its cause and the node died on', (cause) => {
        const start = arrive(chainStart(), 'cave');
        const store = createGameStore(textDisk(), start);
        expect(store.getState().playerDied(cause)).toBe('revived');
        expect(here(store)).toBe('start');
        expect(store.getState().runLog).toEqual([{ kind: 'fall', cause, node: 'cave' }]);
        expect(runLogFalls(store.getState())).toBe(1);
        expect(runLogFightsWon(store.getState())).toBe(0);
    });

    it('turning in a one-step questline logs the errand once, after the fight that filled it', () => {
        let s = accept(arrive(chainStart(), 'side1'), SIDE_LINE, 1);
        s = arrive(fightAt(s, 'w1'), 'side2');
        expect(errands(s)).toEqual([]);
        s = turnIn(s, SIDE_LINE, 1);
        expect(s.quests.completed).toContain(SIDE_STEP_1);
        expect(s.runLog?.map(e => e.kind)).toEqual(['fight', 'errand']);
        expect(errands(s)).toEqual([{ kind: 'errand', quest: SIDE_STEP_1 }]);
        // A second turn-in is refused and logs nothing more.
        expect(errands(turnIn(s, SIDE_LINE, 1))).toHaveLength(1);
    });

    it('every step logs its errand: one turned in, then one paid by the fight that won it', () => {
        let s = accept(chainStart(), MAIN_LINE, 1);
        s = fightAt(arrive(s, 'cave'), 'elite1');
        expect(errands(s)).toEqual([]);
        s = turnIn(arrive(s, 'qA'), MAIN_LINE, 1);
        expect(errands(s)).toEqual([{ kind: 'errand', quest: MAIN_STEP_1 }]);

        s = accept(s, MAIN_LINE, 2);
        s = fightAt(fightAt(s, 'e2'), 'boss');
        expect(s.quests.completed).toContain(MAIN_STEP_2);
        // The fight that paid the step comes before the errand it finished.
        expect(s.runLog?.slice(-2).map(e => e.kind)).toEqual(['fight', 'errand']);
        expect(errands(s)).toEqual([
            { kind: 'errand', quest: MAIN_STEP_1 }, { kind: 'errand', quest: MAIN_STEP_2 },
        ]);
    });

    it('a quest of no questline logs no errand when it is paid', () => {
        const base = createNewGameState();
        const quest: Quest = {
            name: 'A Loose Quest', description: 'Kill one.', mapName: base.world.currentMap.name, reward: 'quest', status: 'available',
            objectives: [{ id: 'kill', type: 'kill', target: FloatEye.name, description: 'One.', requiredCount: 1, currentCount: 0 }],
        };
        const store = createGameStore(textDisk(), { ...base, quests: startQuest(base.quests, quest) });
        win(store, FloatEye);
        expect(store.getState().quests.completed).toContain('A Loose Quest');
        expect(store.getState().runLog?.map(e => e.kind)).toEqual(['fight']);
    });

    it('working out what a win would pay logs nothing', () => {
        const s = accept(arrive(chainStart(), 'side1'), SIDE_LINE, 1);
        const { state: owed, event } = resolveMapEvent({ ...s, world: walkRoadTo(s.world, 'w1') }, () => 0.5);
        if (event.kind !== 'encounter') throw new Error(`expected a fight, got ${event.kind}`);
        const fighting = gameReducer(owed, { type: 'START_COMBAT', payload: { target: event.encounter } });
        const log = fighting.runLog;
        winQuestItems(fighting);
        expect(fighting.runLog).toBe(log);
        expect(errands(fighting)).toEqual([]);
    });

    it('a death that ends the run leaves an empty log, on the disk too', () => {
        const disk = textDisk();
        const store = createGameStore(disk);
        win(store, FloatEye);
        store.getState().playerDied('fight');
        expect(store.getState().runLog).toHaveLength(2);
        expect(store.getState().playerDied('hazard')).toBe('run-over');
        expect(store.getState().runLog).toEqual([]);
        expect(disk.load()?.runLog).toEqual([]);
    });

    it.each([true, false])('RESET_RUN (keepCharacter: %s) leaves an empty log', (keepCharacter) => {
        const store = newStore();
        win(store, FloatEye);
        store.getState().resetRun({ keepCharacter });
        expect(store.getState().runLog).toEqual([]);
    });
});

describe('A2: the log and the save', () => {
    it('a log survives save, load and save again byte for byte', () => {
        const disk = textDisk();
        const store = createGameStore(disk);
        win(store, QuayCrab, true);
        store.getState().playerDied('hazard');
        store.getState().save();
        const written = disk.text();
        expect(JSON.parse(written).runLog).toHaveLength(2);

        const again = textDisk(written);
        const reloaded = createGameStore(again);
        expect(reloaded.getState().runLog).toEqual(store.getState().runLog);
        reloaded.getState().save();
        expect(again.text()).toBe(written);
    });

    it('a save written before the log loads at the same version, unchanged and with no log', () => {
        const old = seedFoesLedger(withoutLog(createNewGameState()));
        expect(old.version).toBe(GAME_STATE_VERSION);
        const text = JSON.stringify(old);
        expect(migrate(JSON.parse(text), GAME_STATE_VERSION)).toEqual(old);

        const disk = textDisk(text);
        const store = createGameStore(disk);
        expect(store.getState().runLog).toBeUndefined();
        expect(runLogEntries(store.getState())).toEqual([]);
        expect(runLogFightsWon(store.getState())).toBe(0);
        expect(runLogFalls(store.getState())).toBe(0);
        store.getState().save();
        expect(JSON.parse(disk.text())).toEqual(JSON.parse(text));
    });

    it('the first event after such a save creates its log', () => {
        const store = createGameStore(textDisk(JSON.stringify(withoutLog(createNewGameState()))));
        win(store, FloatEye);
        expect(runLogFightsWon(store.getState())).toBe(1);
    });
});
