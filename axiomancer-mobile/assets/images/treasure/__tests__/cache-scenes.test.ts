/**
 * The cache scene table: one row per Breakwater cache, each a real scene, and
 * no row for a node that is no cache.
 */

import { describe, expect, it } from '@jest/globals';

import { BREAKWATER_CHAPTER_KINDS } from '@mechanics/World/MapEvents/content';
import { CUTSCENE_SCENES } from '@/assets/images/cutscenes';
import { CACHE_SCENE_BY_NODE, cacheScene } from '@/assets/images/treasure/cache-scenes';

const BREAKWATER_CACHES = Object.entries(BREAKWATER_CHAPTER_KINDS)
    .filter(([, v]) => v.kind === 'loot')
    .map(([id]) => id)
    .sort();

describe('the cache scene table', () => {
    it('gives each of the Breakwater\'s five caches the scene T asked for', () => {
        expect(BREAKWATER_CACHES).toEqual(['bw-d2', 'bw-d5', 'bw-h8', 'bw-m3', 'bw-p3']);
        expect(CACHE_SCENE_BY_NODE).toEqual({
            'bw-h8': 'harbour-quay',
            'bw-d2': 'harbour-quay',
            'bw-m3': 'river-bridge',
            'bw-d5': 'old-watchtower',
            'bw-p3': 'high-pass',
        });
        for (const node of BREAKWATER_CACHES) {
            expect(cacheScene(node)).toBe(CUTSCENE_SCENES[CACHE_SCENE_BY_NODE[node]].source);
        }
    });

    it.each(Object.keys(CACHE_SCENE_BY_NODE))('%s is a Breakwater cache node', (node) => {
        expect(BREAKWATER_CACHES).toContain(node);
    });

    it.each(Object.entries(CACHE_SCENE_BY_NODE))('%s names a scene that exists (%s)', (node, sceneId) => {
        expect(CUTSCENE_SCENES[sceneId]).toBeDefined();
        expect(cacheScene(node)).not.toBeNull();
    });

    it('has no row for a node that is no cache, and none for a node it does not know', () => {
        expect(cacheScene('bw-d3')).toBeNull();
        expect(cacheScene('cw-6')).toBeNull();
        expect(cacheScene(null)).toBeNull();
    });
});
