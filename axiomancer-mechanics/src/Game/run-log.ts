/**
 * The run log: what happened in this run, in order. It lives on
 * `GameState.runLog`, an optional field, so a save written before it loads
 * with none and the first logged event creates it. Every run start and run
 * end empties it.
 */

import type { GameState, RunLogEntry } from './types';

type LoggedState = Pick<GameState, 'runLog'>;

/** `state` with `entry` added at the end of the run's log (created when absent). */
export function appendRunLog(state: GameState, entry: RunLogEntry): GameState {
    return { ...state, runLog: [...(state.runLog ?? []), entry] };
}

/** The run's log, oldest first; empty for a save that has none. */
export function runLogEntries(state: LoggedState): readonly RunLogEntry[] {
    return state.runLog ?? [];
}

/**
 * How many fights this run has won, spared foes included. A save with no log
 * reads 0; a caller that must tell "none won" from "not recorded" checks
 * `state.runLog`.
 */
export function runLogFightsWon(state: LoggedState): number {
    return runLogEntries(state).filter(e => e.kind === 'fight').length;
}

/** How many deaths the player has come back from in this run. */
export function runLogFalls(state: LoggedState): number {
    return runLogEntries(state).filter(e => e.kind === 'fall').length;
}
