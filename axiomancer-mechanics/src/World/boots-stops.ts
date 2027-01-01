/**
 * What the Pass, Warden's and Patron's Boots do to a hazard, a camp, a wage
 * and a cache. Every function is pure; the worn pair and its uses are
 * `World/boots.ts`.
 */

import type { GameState } from '../Game/types';
import { unspendNodes } from './elite-respawn';
import type { HazardOutcome } from './Hazard/hazard.types';
import type { HazardPuzzleOutcome } from './Hazard/puzzle/hazard-puzzle.outcome';
import { getNodePrimaryEventKind, openHostedPlace } from './MapEvents/resolve-map-event';
import { bootsUseLeft, isWearingBoots, PATRON_BOOTS_FEE, spendBootsUse } from './boots';

/** True when the Pass Boots would still make a failed hazard on this map cost nothing. */
export function passBootsCanSpare(state: Pick<GameState, 'boots' | 'world'>): boolean {
    return bootsUseLeft(state, 'pass');
}

/** False in the Pass Boots: no hazard pays XP while they are worn. */
export function hazardPaysXp(state: Pick<GameState, 'boots'>): boolean {
    return !isWearingBoots(state, 'pass');
}

/**
 * The three-round board's outcome as the worn pair takes it: a failed hazard
 * loses its penalty and consequences. `spared` says the map's use is owed.
 */
export function hazardOutcomeInBoots(
    state: Pick<GameState, 'boots' | 'world'>,
    outcome: HazardOutcome,
): { outcome: HazardOutcome; spared: boolean } {
    const costs = outcome.consequences.length > 0 || outcome.penaltyVitae > 0;
    if (outcome.tier !== 'failure' || !costs || !passBootsCanSpare(state)) return { outcome, spared: false };
    return { outcome: { ...outcome, consequences: [], penaltyVitae: 0 }, spared: true };
}

/**
 * The puzzle board's outcome as the worn pair takes it; short of the goal is a
 * failure. `spare: false` is the player keeping the failure and the use.
 */
export function hazardPuzzleOutcomeInBoots(
    state: Pick<GameState, 'boots' | 'world'>,
    outcome: HazardPuzzleOutcome,
    spare = true,
): { outcome: HazardPuzzleOutcome; spared: boolean } {
    const paid = hazardPaysXp(state) ? outcome : { ...outcome, xp: 0 };
    const costs = outcome.vitaeLoss > 0 || outcome.scar > 0;
    if (!spare || outcome.completed || !costs || !passBootsCanSpare(state)) return { outcome: paid, spared: false };
    return { outcome: { ...paid, vitaeLoss: 0, scar: 0 }, spared: true };
}

/** True on a used camp while the Warden's Boots still have this map's rest. */
export function wardenBootsCanRest(state: Pick<GameState, 'boots' | 'world'>): boolean {
    const map = state.world.currentMap;
    const node = map.currentNode;
    return bootsUseLeft(state, 'warden')
        && (map.pendingArrival ?? null) === null
        && (map.consumedNodes.includes(node) || map.completedNodes.includes(node))
        && getNodePrimaryEventKind(map.continent, map.name, node) === 'rest';
}

/**
 * Opens the used camp underfoot again, with a whole rest to claim, and owes the
 * price: the next won fight pays no wage. Same reference when it cannot.
 */
export function restByWardenBoots<S extends GameState>(state: S): S {
    if (!wardenBootsCanRest(state)) return state;
    const spent = spendBootsUse(state, 'warden');
    const boots = spent.boots!;
    const currentMap = unspendNodes(spent.world.currentMap, new Set([spent.world.currentMap.currentNode]));
    return openHostedPlace({
        ...spent,
        boots: { ...boots, unpaidWins: (boots.unpaidWins ?? 0) + 1 },
        world: { ...spent.world, currentMap },
    }) as S;
}

/** True when the Warden's Boots' price falls on the next won fight. */
export function wageForfeit(state: Pick<GameState, 'boots'>): boolean {
    return (state.boots?.unpaidWins ?? 0) > 0;
}

/** Clears one won fight from the price. Same reference when none is owed. */
export function payWageForfeit<S extends Pick<GameState, 'boots'>>(state: S): S {
    const boots = state.boots;
    if (!boots?.unpaidWins) return state;
    return { ...state, boots: { ...boots, unpaidWins: boots.unpaidWins - 1 } };
}

/** What the Patron's Boots ask for both offers of a cache, or `null`: not worn, or the purse is short. */
export function patronBootsFee(state: Pick<GameState, 'boots'> & { player: { currency: number } }): number | null {
    return isWearingBoots(state, 'patron') && state.player.currency >= PATRON_BOOTS_FEE ? PATRON_BOOTS_FEE : null;
}
