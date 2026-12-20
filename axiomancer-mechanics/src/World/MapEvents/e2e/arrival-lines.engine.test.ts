/**
 * ET1a: the Breakwater's encounter arrival lines and tier reads, and the later
 * maps' fight lines on the same card.
 */
import { describe, it, expect } from 'vitest';
import {
    BREAKWATER_ARRIVAL_LINES, BREAKWATER_ENCOUNTER_NODES, LATER_MAP_ARRIVAL_LINES, arrivalCardPanel, arrivalLineAt,
    breakwaterEncounterTier, heldRoadPlaceAt, isPlaceholderLine,
} from '../arrival-lines';
import { BC_ENCOUNTER_FOES, CW_ENCOUNTER_FOES, LD_ENCOUNTER_FOES } from '../content';

/** The arrival line's word cap (NARRATOR.md rule 2). */
const ARRIVAL_CAP = 32;

describe('ET1a: arrival lines', () => {
    it('holds a written line for each of the 18 Breakwater encounter nodes, and for no other node', () => {
        expect(BREAKWATER_ENCOUNTER_NODES).toHaveLength(18);
        expect(Object.keys(BREAKWATER_ARRIVAL_LINES).sort()).toEqual([...BREAKWATER_ENCOUNTER_NODES].sort());
        for (const id of BREAKWATER_ENCOUNTER_NODES) {
            const line = BREAKWATER_ARRIVAL_LINES[id]!;
            expect(isPlaceholderLine(line), id).toBe(false);
            expect(line, id).not.toContain('[content]');
            expect(line.split(/\s+/).length, id).toBeLessThanOrEqual(ARRIVAL_CAP);
        }
    });

    it('gives every encounter node an arrival card, and an elite its road line on it', () => {
        for (const id of BREAKWATER_ENCOUNTER_NODES) {
            const panel = arrivalCardPanel(id);
            expect(panel, id).toBeDefined();
            expect(panel!.startsWith(BREAKWATER_ARRIVAL_LINES[id]!), id).toBe(true);
            const held = breakwaterEncounterTier(id) === 'elite' ? heldRoadPlaceAt(id) : undefined;
            expect(panel!.includes('\nHolds the road to '), id).toBe(held !== undefined);
        }
    });

    it('plays each later map\'s fight line on the arrival card, the door fights naming their lords', () => {
        const tables = [CW_ENCOUNTER_FOES, BC_ENCOUNTER_FOES, LD_ENCOUNTER_FOES];
        const written = tables.flatMap(t => Object.entries(t)).filter(([, foe]) => foe.description);
        expect(Object.keys(LATER_MAP_ARRIVAL_LINES).sort()).toEqual(written.map(([id]) => id).sort());
        for (const [id, foe] of written) {
            expect(arrivalCardPanel(id), id).toBe(foe.description);
            expect(isPlaceholderLine(foe.description!), id).toBe(false);
        }
        expect(arrivalCardPanel('cw-17')).toContain('Absalom Tarr, the Collier');
        expect(arrivalCardPanel('bc-15')).toContain('Silas Penhallow, the Beaconward');
        expect(arrivalCardPanel('ld-16')).toContain('Creditor');
    });

    it('gives a node with no line none', () => {
        expect(arrivalLineAt('bw-w1')).toBeUndefined();
        expect(arrivalLineAt('bw-h4')).toBeUndefined();
        expect(arrivalLineAt(undefined)).toBeUndefined();
    });
});

describe('ET1a: tier reads', () => {
    it('reads the elites, the boss and a plain fight from the node list', () => {
        expect(breakwaterEncounterTier('bw-w5')).toBe('elite');
        expect(breakwaterEncounterTier('bw-c1')).toBe('elite');
        expect(breakwaterEncounterTier('bw-l4')).toBe('elite');
        expect(breakwaterEncounterTier('bw-k2')).toBe('boss');
        expect(breakwaterEncounterTier('bw-w2')).toBe('fight');
        expect(breakwaterEncounterTier('bw-h4')).toBeUndefined();
    });

    it('names the place each elite holds the road to', () => {
        expect(heldRoadPlaceAt('bw-w5')).toBe('Keep gate');
        expect(heldRoadPlaceAt('bw-c1')).toBe("Fishermen's camp");
        expect(heldRoadPlaceAt('bw-l4')).toBe('Lighthouse');
        expect(heldRoadPlaceAt('bw-w2')).toBeUndefined();
        expect(heldRoadPlaceAt('bw-k2')).toBeUndefined();
    });
});
