/**
 * What the map and the ask panel read about the boots. Which pair is worn,
 * where pairs stand and what a pair does are the engine's (`World/boots.ts`).
 */

import {
    BOOTS_PAIRS, ENEMY_REGISTRY, canWalkPast, leftBoots, walkPastTerms, wornBoots,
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
