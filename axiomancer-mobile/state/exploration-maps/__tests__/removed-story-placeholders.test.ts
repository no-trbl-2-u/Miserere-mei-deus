/**
 * The removed story's node blurbs (177.12, A13): the Charcoal Wood, Beacon
 * Crags and Lantern Deep blurbs are all written. None is a placeholder, and
 * each is within the blurb cap.
 */

import { describe, expect, it } from '@jest/globals';
import { getMapLayout } from '../index';

describe('the Lantern Deep blurbs are written', () => {
    it('has no placeholder and no blurb over 18 words', () => {
        const layout = getMapLayout('lantern-deep')!;
        expect(layout.nodes).toHaveLength(18);
        for (const node of layout.nodes) {
            expect(node.description).not.toMatch(/\[(?:content|NPC Content Needed)\]/);
            expect(node.description.split(/\s+/).length).toBeLessThanOrEqual(18);
        }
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
