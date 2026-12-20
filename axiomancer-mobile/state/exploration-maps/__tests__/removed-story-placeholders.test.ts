/**
 * The removed story's node blurbs (177.12, A13): every node blurb of the
 * Charcoal Wood and the Beacon Crags reads its place's `[content] <place>.`
 * placeholder, exactly, until its lines are written. The Lantern Deep's are
 * written: none is a placeholder, and each is within the blurb cap.
 */

import { describe, expect, it } from '@jest/globals';
import { getMapLayout } from '../index';

describe('Chapters 2 to 4 node blurbs are placeholders', () => {
    for (const mapId of ['charcoal-wood', 'beacon-crags'] as const) {
        it(`reads every ${mapId} blurb as its label in a placeholder`, () => {
            const layout = getMapLayout(mapId)!;
            expect(layout.nodes.length).toBeGreaterThan(0);
            for (const node of layout.nodes) {
                expect(node.description).toBe(`[content] ${node.label}.`);
            }
        });
    }

    it('reads a blurb word for word', () => {
        expect(getMapLayout('charcoal-wood')!.nodes[0]!.description).toBe('[content] The River Bridge.');
    });
});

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
