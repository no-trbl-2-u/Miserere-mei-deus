/**
 * The removed story's node blurbs (177.12, A13): every node blurb of the
 * Beacon Crags and the Lantern Deep reads its place's `[content] <place>.`
 * placeholder, exactly. The Charcoal Wood's blurbs are written.
 */

import { describe, expect, it } from '@jest/globals';
import { getMapLayout } from '../index';

describe('Chapters 3 and 4 node blurbs are placeholders', () => {
    for (const mapId of ['beacon-crags', 'lantern-deep'] as const) {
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

describe('the Charcoal Wood node blurbs are written', () => {
    it('reads no placeholder and keeps every blurb to 18 words', () => {
        for (const node of getMapLayout('charcoal-wood')!.nodes) {
            expect(node.description).not.toMatch(/\[content\]/);
            expect(node.description.trim().split(/\s+/).length).toBeLessThanOrEqual(18);
        }
    });
});
