/**
 * The finding panel's view model: the pair standing on the player's node, when
 * it is not the one worn. The finding line shows only where a pair first
 * stands; a pair left elsewhere has its name, gift and price alone.
 */

import { BOOTS_FINDINGS, BOOTS_PAIRS, bootsAt, wornBoots, type GameState } from '@mechanics';

import { BOOTS_OWN_NAME } from './boots.copy';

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
