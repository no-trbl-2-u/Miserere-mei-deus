/**
 * The death rule.
 *
 * A player whose VITAE reaches 0 in a fight or on a hazard does not lose the
 * run the first time. `resolveDeath` brings them back on the node they walked
 * from (`MapState.arrivedFrom`) with 1 VITAE and `dying` set, and the node
 * they died on is made live again so it can be walked into and retried. A
 * death while dying ends the run: `runOverState`, the pre-run shell with no
 * character, the codex and rng kept. `clearDying` is what a rest's heal calls.
 *
 * Pure. It does not depend on how a lost fight settled the node: the revive
 * un-spends the death node itself, so it holds whether or not `END_COMBAT`
 * settled it on the defeat.
 */

import { clearVisitFight } from '../World/RestVisit/results-fight';
import type { GameState } from './types';
import type { MapState, NodeId } from '../World/types';
import { createStartingWorld } from '../World/starting-world';
import { emptyQuestLog } from '../World/quest.engine';
import { getMapDefinition } from '../World/map.registry';
import { revealAdjacent, syncMoveLists, unspendNode } from '../World/world.reducer';
import { getRng } from '../Utils/rng';
import { generateRunId } from './run-loop';
import { appendRunLog } from './run-log';
import type { Character } from '../Character/types';
import { createCharacter } from '../Character';
import { DEV_PRESET_LANE_IDS } from '../Character/presets';
import { FRESH_RUN_BASE_STATS } from '../Character/roster';

export type DeathCause = 'fight' | 'hazard';

export interface DeathResult {
    state: GameState;
    /** `'revived'`: back on the map, dying. `'run-over'`: the run has ended (`runOverState`). */
    outcome: 'revived' | 'run-over';
}

/**
 * The pre-run shell's player: an apprentice with no relic or cards and the dev
 * preset lanes as an explicit lane list, so even it has a reward pool.
 */
export function createShellPlayer(): Character {
    return {
        ...createCharacter({ name: 'Player', level: 1, baseStats: { ...FRESH_RUN_BASE_STATS } }),
        startingLaneIds: [...DEV_PRESET_LANE_IDS],
    };
}

/**
 * The state a run end leaves: the pre-run shell (what `createNewGameState()`
 * builds with no character) with the old `codex` and `rngState` carried and `runOver` set, so
 * a caller can tell "a run ended, pick a character" from "a save made before
 * characters". A fresh `runId` and world; the player, quests, flags, labyrinth,
 * run log and encounter are dropped (spelled out so a store merging this over the old
 * state drops them). `version` is carried from `state`; the reducer stamps its
 * own. The next run starts through `createNewGameState({ characterId, codex })`,
 * which carries no marker.
 */
export function runOverState(
    state: GameState,
    runId: string = generateRunId(() => getRng().random()),
): GameState {
    return {
        version: state.version,
        runId,
        player: createShellPlayer(),
        world: createStartingWorld(),
        quests: emptyQuestLog(),
        flags: [],
        rngState: state.rngState,
        codex: state.codex,
        runOver: true,
        currentEncounter: undefined,
        labyrinth: undefined,
        dying: undefined,
        runLog: [],
        owedCardReward: undefined,
        unpaidAnvil: undefined,
        visitors: undefined,
        boots: undefined,
        lastVillage: undefined,
    };
}

/**
 * The state `RESET_RUN` with `keepCharacter: true` gives (the dev control only): a fresh `runId` and
 * world, full VITAE, empty quests, flags and run log; the character, codex and rng
 * kept. `runOver` is cleared (spelled out, as `dying` is, so a store merging
 * this over a run-over state doesn't leave it stranded `true`). `version` is
 * carried from `state`; the reducer stamps its own.
 */
export function freshRunKeepingCharacter(
    state: GameState,
    runId: string = generateRunId(() => getRng().random()),
): GameState {
    return {
        version: state.version,
        runId,
        player: {
            ...state.player,
            health: state.player.maxHealth,
            effects: [],
        },
        world: createStartingWorld(),
        quests: emptyQuestLog(),
        flags: [],
        rngState: state.rngState,
        codex: state.codex,
        // Spelled out so a store merging this over the old state drops them.
        dying: undefined,
        runOver: undefined,
        runLog: [],
        owedCardReward: undefined,
        unpaidAnvil: undefined,
        visitors: undefined,
        boots: undefined,
        lastVillage: undefined,
    };
}

/** Where a revive stands the player: `arrivedFrom`, else the map's start. */
function returnNode(map: MapState): NodeId {
    const def = getMapDefinition(map.continent, map.name);
    const from = map.arrivedFrom;
    if (from && from !== map.currentNode && def.nodes.some(n => n.id === from)) return from;
    return def.startingNode.id;
}

/**
 * Resolves a death. `cause` names where it happened; the rule is the same
 * for both. A revive logs the fall, with its cause and the node died on; a
 * run end logs nothing, since the run and its log are gone.
 */
export function resolveDeath(state: GameState, cause: DeathCause): DeathResult {
    if (state.dying) {
        return { state: runOverState(state), outcome: 'run-over' };
    }

    const map = state.world.currentMap;
    const deathNode = map.currentNode;
    const back = returnNode(map);

    // A visitor's fight leaves the rest spent: the fall does not open it again.
    const nightFight = state.visitors?.fight?.visit.nodeId === deathNode;

    // Any other death node is live again whatever the defeat did to it.
    let revived: MapState = nightFight ? map : unspendNode(map, deathNode);
    if (back === deathNode && !nightFight) {
        // No previous node and the death node is the start: stay, with the
        // arrival owed, as a reload re-offers a fight.
        revived = { ...revived, pendingArrival: deathNode, arrivedFrom: null };
    } else if (back !== deathNode) {
        revived = revealAdjacent(
            { ...revived, currentNode: back, pendingArrival: null, arrivedFrom: null },
            back,
        );
    }
    // The move lists are read from where the player now stands.
    revived = syncMoveLists(revived);

    return {
        state: appendRunLog({
            ...clearVisitFight(state),
            player: { ...state.player, health: 1, effects: [] },
            world: { ...state.world, currentMap: revived },
            currentEncounter: undefined,
            dying: true,
        }, { kind: 'fall', cause, node: deathNode }),
        outcome: 'revived',
    };
}

/** Removes dying (a rest's heal). Identity-stable when not dying. */
export function clearDying(state: GameState): GameState {
    if (!state.dying) return state;
    return { ...state, dying: undefined };
}
