/**
 * ET1a: the Breakwater's encounter arrival lines and tier reads.
 */
import { describe, it, expect } from 'vitest';
import {
    BREAKWATER_ARRIVAL_LINES, BREAKWATER_ENCOUNTER_NODES, arrivalCardPanel, arrivalLineAt, breakwaterEncounterTier,
    heldRoadPlaceAt, isPlaceholderLine,
} from '../arrival-lines';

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
