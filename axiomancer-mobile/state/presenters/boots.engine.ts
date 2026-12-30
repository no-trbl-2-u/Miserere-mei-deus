/**
 * What the map, the ask panel and the finding panel read about the boots.
 */

import {
    BOOTS_FINDINGS, BOOTS_PAIRS, bootsAt, leftBoots, wornBoots,
    type BootsId, type BootsPairId, type GameState, type MapName,
} from '@mechanics';

import { BOOTS_OWN_NAME, OWN_BOOTS_NAME } from './boots.copy';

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

/** The finding panel's view model: the pair standing on the player's node, when it is not the one worn. */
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
    if (standing === 'own') return { name: BOOTS_OWN_NAME, finding: null, benefit: null, price: null };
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
