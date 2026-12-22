/**
 * The node plate picks (plan 146.7): the nodes whose fights open on a plate
 * other than their region's default. Every other node keeps the default.
 *
 * Pinned both ways: a pick dropped from a layout fails, and a node that names
 * a plate without being listed here fails. A plate is only seen in a fight, so
 * every node that names one must hold a fight.
 */

import { describe, expect, it } from '@jest/globals';

import {
    BC_ENCOUNTER_FOES,
    BREAKWATER_CHAPTER_KINDS,
    CW_ENCOUNTER_FOES,
    LD_ENCOUNTER_FOES,
} from '@mechanics/World/MapEvents/content';
import type { ArenaPlateId } from '@/assets/images/combat';
import { ALL_MAP_LAYOUTS, nodeArenaFor } from '../index';

const PICKS: Readonly<Record<string, ArenaPlateId>> = {
    'bw-w2': 'arena-breakwater-kuste-bei-mondschein',
    'bw-w3': 'arena-breakwater-mondscheinnacht-ruegen',
    'bw-w5': 'arena-breakwater-kuste-bei-mondschein',
    'bw-c1': 'arena-breakwater-kuste-bei-mondschein',
    'bw-l1': 'arena-breakwater-mondscheinnacht-ruegen',
    'bw-l4': 'arena-breakwater-mondscheinnacht-ruegen',
    'bw-d3': 'arena-breakwater-mondscheinnacht-ruegen',
    'cw-10': 'arena-charcoal-wood-pheasantry',
    'cw-12': 'arena-charcoal-wood-pheasantry',
    'cw-16': 'arena-charcoal-wood-eldena',
    'bc-8': 'arena-charcoal-wood-eldena',
    'bc-11': 'arena-beacon-crags-rocky-mountains-storm',
    'bc-13': 'arena-beacon-crags-rocky-mountains-storm',
    'bc-15': 'arena-beacon-crags-riesengebirge',
    'ld-5': 'arena-lantern-deep-pandemonium',
    'ld-13': 'arena-lantern-deep-pandemonium',
    'ld-16': 'arena-lantern-deep-great-day-of-wrath',
};

/** Whether a node holds a fight: a fight, elite or boss on the Breakwater, a pinned foe elsewhere. */
function holdsFight(nodeId: string): boolean {
    const bw = BREAKWATER_CHAPTER_KINDS[nodeId];
    if (bw) return bw.kind === 'fight' || bw.kind === 'elite' || bw.kind === 'boss';
    return nodeId in CW_ENCOUNTER_FOES || nodeId in BC_ENCOUNTER_FOES || nodeId in LD_ENCOUNTER_FOES;
}

describe('node plate picks', () => {
    const named: Record<string, ArenaPlateId> = {};
    for (const layout of ALL_MAP_LAYOUTS) {
        for (const node of layout.nodes) {
            if (node.arena !== undefined) named[node.id] = node.arena;
        }
    }

    it('the layouts name exactly the picks', () => {
        expect(named).toEqual(PICKS);
    });

    it('every node that names a plate holds a fight', () => {
        expect(Object.keys(named).filter((id) => !holdsFight(id))).toEqual([]);
    });

    it('a fight reaches its node plate through nodeArenaFor', () => {
        for (const layout of ALL_MAP_LAYOUTS) {
            for (const node of layout.nodes) {
                expect(nodeArenaFor(layout.region, node.id)).toEqual(PICKS[node.id]);
            }
        }
    });
});
