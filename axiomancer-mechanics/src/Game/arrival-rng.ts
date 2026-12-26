/**
 * The random state a save carries.
 *
 * A save normally writes the live state, so a load goes on from where the run
 * was. While the player still owes the place they stand on (a fight, a chest, a
 * hazard, a rest, a quest: `MapState.pendingArrival`), the save writes the state
 * from just before that place opened: a reload opens the place again, deals it
 * the same way, and a bad roll cannot be rolled again by closing the game.
 *
 * The host holds the state at the arrival and again just before it resolves the
 * place (`holdArrivalRng`), and every save asks `savedRngState`. Settling or
 * answering the arrival ends the hold by itself, because the hold names its node.
 */

import type { GameState } from './types';
import { getRng } from '../Utils/rng';

/** The node whose arrival the player still owes, or null when they owe none. */
function owedNode(world: GameState['world'] | undefined): string | null {
    const map = world?.currentMap;
    const owed = map?.pendingArrival ?? null;
    return owed !== null && owed === map?.currentNode ? owed : null;
}

/**
 * The hold to write on the state for an arrival in `world`: the live random
 * state, tied to the owed node. `undefined` when nothing is owed, which drops
 * any earlier hold.
 */
export function holdArrivalRng(world: GameState['world'] | undefined): GameState['arrivalRng'] {
    const nodeId = owedNode(world);
    return nodeId === null ? undefined : { nodeId, rngState: getRng().getState() };
}

/** The random state a save of `state` writes: the held one while its place is still owed, else the live one. */
export function savedRngState(state: Pick<GameState, 'world' | 'arrivalRng'>): number {
    const held = state.arrivalRng;
    return held !== undefined && held.nodeId === owedNode(state.world) ? held.rngState : getRng().getState();
}
