/**
 * What the map, the ask panel and the finding panel read about the boots. Which
 * pair is worn, where pairs stand and what a pair does are the engine's
 * (`World/boots.ts`).
 */

import {
    BOOTS_FINDINGS, BOOTS_PAIRS, ENEMY_REGISTRY, bootsAt, canWalkPast, carrierCounters, gamblerCanRethrow,
    lamplighterSees, passBootsCanSpare, patronBootsFee, wardenBootsCanRest,
    hasComeByBoots, leftBoots, walkPastTerms, wornBoots,
    confirmHazardPuzzle, hazardPuzzleOutcome, hazardPuzzleOutcomeInBoots,
    type BootsId, type BootsPairId, type GameState, type HazardPuzzleLayout, type HazardPuzzleSession, type MapName,
} from '@mechanics';

import { OWN_BOOTS_NAME, bootsMissedFight } from './boots.copy';

export function bootsName(boots: BootsId): string {
    return boots === 'own' ? OWN_BOOTS_NAME : BOOTS_PAIRS[boots].name;
}

export interface BootsMarks {
    /** The pair on the figure, or null in the penitent's own. */
    worn: BootsPairId | null;
    /** The pairs left standing on `map`, by node id. */
    left: ReadonlyMap<string, BootsId>;
}

/**
 * `visited` names the stops the player has reached on `map`: a laid pair still
 * standing where it was first found is marked there too, and never on a stop
 * not yet reached (the finding is made on arrival).
 */
export function bootsMarks(
    state: Pick<GameState, 'boots'>,
    map: MapName,
    visited: ReadonlySet<string> = new Set(),
): BootsMarks {
    const worn = wornBoots(state);
    const left = new Map<string, BootsId>();
    for (const pair of Object.values(BOOTS_PAIRS)) {
        const { source } = pair;
        if (!pair.laid || source.kind !== 'node' || source.map !== map) continue;
        if (!visited.has(source.nodeId) || hasComeByBoots(state, pair.id)) continue;
        left.set(source.nodeId, pair.id);
    }
    for (const b of leftBoots(state)) if (b.map === map) left.set(b.nodeId, b.boots);
    return { worn: worn === 'own' ? null : worn, left };
}

/** A stop as the map knows it: its kind, and whether the player has spent it. */
export interface BootsStop {
    id: string;
    type: string;
    spent: boolean;
}

/**
 * True when the worn pair could act on `stop`: each pair's own engine question,
 * asked of the run as it would stand on that stop.
 */
export function bootsActsAt(state: Pick<GameState, 'boots' | 'world' | 'lastVillage' | 'player'>, stop: BootsStop): boolean {
    if (stop.spent) {
        // Only the Warden's Boots act on a spent stop: a used camp.
        const map = state.world.currentMap;
        const usedCamp = { ...map, currentNode: stop.id, pendingArrival: null, consumedNodes: [...(map.consumedNodes ?? []), stop.id] };
        return wardenBootsCanRest({ boots: state.boots, world: { ...state.world, currentMap: usedCamp } });
    }
    const currentMap = { ...state.world.currentMap, currentNode: stop.id, pendingArrival: stop.id };
    const there = { boots: state.boots, lastVillage: state.lastVillage, world: { ...state.world, currentMap } };
    return canWalkPast(there)
        || (stop.type === 'encounter' && gamblerCanRethrow(there, { offers: [stop.id], upgrade: null }))
        || (stop.type === 'treasure' && lamplighterSees(there))
        || (stop.type === 'rest' && carrierCounters(there) !== null)
        || (stop.type === 'hazard' && passBootsCanSpare(there))
        || (stop.type === 'treasure' && patronBootsFee({ boots: there.boots, player: state.player }) !== null);
}

/**
 * True when confirming this puzzle board now would be a failure the Pass Boots
 * can spare, so the player is asked first. The find's roll moves no cost, so
 * any seed answers.
 */
export function puzzleBootsCanSpare(
    state: Pick<GameState, 'boots' | 'world' | 'player'>,
    region: HazardPuzzleLayout['region'],
    session: HazardPuzzleSession,
): boolean {
    const resolved = confirmHazardPuzzle(session);
    if (!resolved.result) return false;
    const outcome = hazardPuzzleOutcome({
        route: resolved.route,
        result: { p: resolved.result.p },
        playerLevel: state.player.level,
        region,
        map: state.world.currentMap.name,
        seed: 0,
    });
    return hazardPuzzleOutcomeInBoots(state, outcome).spared;
}

/** What the ask panel says before a pair is used. */
export interface BootsAsk {
    pair: BootsPairId;
    name: string;
    benefit: string;
    price: string;
    /** What this use gives up here (XP, a fight), one line each. */
    missed: readonly string[];
}

export function bootsAsk(pair: BootsPairId, missed: readonly string[] = []): BootsAsk {
    const { name, benefit, price } = BOOTS_PAIRS[pair];
    return { pair, name, benefit, price, missed };
}

/** The ask before walking past the fight underfoot, or null when the boots cannot. */
export function walkPastAsk(state: Pick<GameState, 'boots' | 'world'>): BootsAsk | null {
    const terms = walkPastTerms(state);
    if (terms === null) return null;
    const foes = terms.enemySlugs.flatMap((slug) => ENEMY_REGISTRY[slug as keyof typeof ENEMY_REGISTRY]?.name ?? []);
    return bootsAsk('sea', [bootsMissedFight(foes)]);
}

/**
 * The finding panel's view model: the pair standing on the player's node, when
 * it is not the one worn. The finding line shows only where a pair first
 * stands; a pair left elsewhere has its name, gift and price alone.
 */
export interface BootsFindVM {
    boots: BootsId;
    name: string;
    finding: string | null;
    benefit: string | null;
    price: string | null;
}

export function selectBootsFindVM(state: Partial<Pick<GameState, 'boots' | 'world'>>): BootsFindVM | null {
    const map = state.world?.currentMap;
    if (!map) return null;
    const standing = bootsAt(state, map.name, map.currentNode);
    if (standing === null || standing === wornBoots(state)) return null;
    if (standing === 'own') return { boots: standing, name: bootsName(standing), finding: null, benefit: null, price: null };
    const pair = BOOTS_PAIRS[standing];
    const atSource = pair.source.kind === 'node'
        && pair.source.map === map.name && pair.source.nodeId === map.currentNode;
    return {
        boots: standing,
        name: pair.name,
        finding: atSource ? BOOTS_FINDINGS[standing] ?? null : null,
        benefit: pair.benefit,
        price: pair.price,
    };
}
