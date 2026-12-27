/**
 * A chest, a hazard or a rest reached on the map: the place stays unspent and
 * its arrival owed while its screen is open, so closing the game brings the
 * screen back (`resolveCurrentMapEvent` opens it, the engine's
 * `openHostedPlace`), and finishing it spends the place in the same write that
 * pays it.
 *
 * The slice of an open place names its node (`arrival`). One opened with no
 * arrival behind it (the dev menu, a labyrinth trap) names none and spends
 * nothing.
 */

import { settleHostedPlace, type GameState, type HostedPlaceKind } from '@mechanics';

/** The part of the state that settling a place can move. */
export type SettledPlace = Pick<GameState, 'player' | 'quests' | 'world' | 'runLog'>;

/**
 * `state` with the place at `arrival` finished and spent, as the patch to write
 * with the reward. With no arrival the fields come back as they were.
 */
export function settledPlace(
    state: GameState,
    kind: HostedPlaceKind,
    arrival: string | null | undefined,
): SettledPlace {
    const { player, quests, world, runLog } = arrival ? settleHostedPlace(state, arrival, kind) : state;
    return { player, quests, world, runLog };
}
