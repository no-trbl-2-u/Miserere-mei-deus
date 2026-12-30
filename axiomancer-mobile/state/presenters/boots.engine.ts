/**
 * What the map, the ask panel and the finding panel read about the boots. Which
 * pair is worn, where pairs stand and what a pair does are the engine's
 * (`World/boots.ts`).
 */

import {
    BOOTS_FINDINGS, BOOTS_PAIRS, ENEMY_REGISTRY, bootsAt, canWalkPast, leftBoots, walkPastTerms, wornBoots,
    type BootsId, type BootsPairId, type GameState, type MapName,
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

export function bootsMarks(state: Pick<GameState, 'boots'>, map: MapName): BootsMarks {
    const worn = wornBoots(state);
    return {
        worn: worn === 'own' ? null : worn,
        left: new Map(leftBoots(state).filter((b) => b.map === map).map((b) => [b.nodeId, b.boots])),
    };
}

/**
 * True when the worn pair could act on a stop the player has not spent: the
 * engine is asked about the run as it would stand on arriving there.
 */
export function bootsActsAt(state: Pick<GameState, 'boots' | 'world'>, nodeId: string): boolean {
    const currentMap = { ...state.world.currentMap, currentNode: nodeId, pendingArrival: nodeId };
    return canWalkPast({ boots: state.boots, world: { ...state.world, currentMap } });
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
    if (standing === 'own') return { name: bootsName(standing), finding: null, benefit: null, price: null };
    const pair = BOOTS_PAIRS[standing];
    const atSource = pair.source.kind === 'node'
        && pair.source.map === map.name && pair.source.nodeId === map.currentNode;
    return {
        name: pair.name,
        finding: atSource ? BOOTS_FINDINGS[standing] ?? null : null,
        benefit: pair.benefit,
        price: pair.price,
    };
}
