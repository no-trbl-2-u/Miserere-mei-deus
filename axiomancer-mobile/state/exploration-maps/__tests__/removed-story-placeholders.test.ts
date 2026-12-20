/**
 * The removed story's node blurbs (177.12, A13): every node blurb of the
 * Lantern Deep reads its place's `[content] <place>.` placeholder, exactly.
 * The Charcoal Wood's and the Beacon Crags' blurbs are written.
 */

import { describe, expect, it } from '@jest/globals';
import { getMapLayout } from '../index';

describe('Chapter 4 node blurbs are placeholders', () => {
    for (const mapId of ['lantern-deep'] as const) {
        it(`reads every ${mapId} blurb as its label in a placeholder`, () => {
            const layout = getMapLayout(mapId)!;
            expect(layout.nodes.length).toBeGreaterThan(0);
            for (const node of layout.nodes) {
                expect(node.description).toBe(`[content] ${node.label}.`);
            }
        });
    }

    it('reads a blurb word for word', () => {
        expect(getMapLayout('lantern-deep')!.nodes.find((n) => n.id === 'ld-15')!.description).toBe('[content] The Vault Door.');
    });
});

describe('the Charcoal Wood and Beacon Crags node blurbs are written', () => {
    for (const mapId of ['charcoal-wood', 'beacon-crags'] as const) {
        it(`reads no placeholder in ${mapId} and keeps every blurb to 18 words`, () => {
            for (const node of getMapLayout(mapId)!.nodes) {
                expect(node.description).not.toMatch(/\[content\]/);
                expect(node.description.trim().split(/\s+/).length).toBeLessThanOrEqual(18);
            }
        });
    }
});

describe('the Charcoal Wood blurbs, word for word', () => {
    it('reads the river bridge and the wayside cross as written', () => {
        const wood = getMapLayout('charcoal-wood')!;
        expect(wood.nodes.find((n) => n.id === 'cw-1')!.description).toBe('Two hundred and twelve paces from the chain into the smoke.');
        expect(wood.nodes.find((n) => n.id === 'cw-17')!.description).toBe('The oldest kiln, under the cross. What he buried in its ash is yours to carry out.');
    });
});
