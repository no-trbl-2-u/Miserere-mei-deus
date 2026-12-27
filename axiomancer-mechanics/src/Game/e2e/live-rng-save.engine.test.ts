/**
 * Hermetic E2E: a save writes the live random state, not the one the run was
 * born with, and holds the state from before a place that is still owed.
 *
 *   - every write (an autosave and `save()`) carries the live state, so a load
 *     rolls what an unbroken run would have rolled next
 *   - while an arrival is owed the held state is written instead; answering or
 *     settling it goes back to the live one, and so does moving on
 *   - the hold itself is never written
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createGameStore } from '../store';
import { createNewGameState } from '../game.reducer';
import { holdArrivalRng, savedRngState } from '../arrival-rng';
import type { GameState } from '../types';
import type { PersistenceAdapter } from '../persistence/types';
import { getRng, setRng, setSeed } from '../../Utils/rng';
import { arriveAtNode } from '../../World/world.reducer';
import { answerUnsettledArrival } from '../../World/MapEvents/resolve-map-event';

const originalRng = getRng();

beforeEach(() => setSeed('live-rng-save'));
afterEach(() => setRng(originalRng));

/** An adapter that keeps the bytes, as a slot does. */
function slot(): PersistenceAdapter & { saved(): GameState } {
    let bytes: string | null = null;
    return {
        load: () => (bytes === null ? null : JSON.parse(bytes) as GameState),
        save: (state) => { bytes = JSON.stringify(state); },
        saved: () => JSON.parse(bytes!) as GameState,
    };
}

const roll = (n: number): number[] => Array.from({ length: n }, () => getRng().random());

/** `state` with the player just arrived, owed, on bw-w2. */
const owedAt = (state: GameState): GameState['world'] =>
    ({ ...state.world, currentMap: arriveAtNode(state.world.currentMap, 'bw-w2') });

describe('a save carries the live random state', () => {
    it('save, roll, save, load: the next roll is the one an unbroken run gives', () => {
        const adapter = slot();
        const store = createGameStore(adapter, createNewGameState());
        const born = store.getState().rngState;
        store.getState().save();
        roll(500);
        store.getState().save();
        expect(adapter.saved().rngState).not.toBe(born);
        const unbroken = roll(5);

        setSeed('some other session');
        createGameStore(adapter);
        expect(roll(5)).toEqual(unbroken);
    });

    it('an autosave carries it too', () => {
        const adapter = slot();
        const store = createGameStore(adapter, createNewGameState());
        roll(3);
        const live = getRng().getState();
        store.getState().unlockCodexEntry('some-entry');
        expect(adapter.saved().rngState).toBe(live);
    });

    it('loads made at two points of a run do not roll the same', () => {
        const adapter = slot();
        const store = createGameStore(adapter, createNewGameState());
        store.getState().save();
        createGameStore(adapter);
        const first = roll(4);
        store.getState().save();
        createGameStore(adapter);
        expect(roll(4)).not.toEqual(first);
    });
});

describe('a place still owed holds the state from before it opened', () => {
    it('writes the held state until the arrival is answered, then the live one, and never the hold', () => {
        const adapter = slot();
        const store = createGameStore(adapter, createNewGameState());
        const world = owedAt(store.getState());
        store.setState({ world, arrivalRng: holdArrivalRng(world) });
        const before = getRng().getState();
        roll(20);
        store.getState().save();
        expect(adapter.saved().rngState).toBe(before);
        expect(adapter.saved()).not.toHaveProperty('arrivalRng');

        store.setState({ world: answerUnsettledArrival(store.getState()).world });
        store.getState().save();
        expect(adapter.saved().rngState).toBe(getRng().getState());
        expect(adapter.saved().rngState).not.toBe(before);
    });

    it('holds nothing when nothing is owed, and a hold for another node is not used', () => {
        const state = createNewGameState();
        expect(holdArrivalRng(state.world)).toBeUndefined();
        expect(holdArrivalRng(undefined)).toBeUndefined();
        const stale = { world: owedAt(state), arrivalRng: { nodeId: 'bw-w3', rngState: 11 } };
        expect(savedRngState(stale)).toBe(getRng().getState());
        expect(savedRngState({ ...stale, arrivalRng: { nodeId: 'bw-w2', rngState: 11 } })).toBe(11);
    });
});
