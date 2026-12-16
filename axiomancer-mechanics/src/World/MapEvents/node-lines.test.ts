// guard-test: main's content already authors every village and quest line; this pins that no node may drop one now the fallbacks are gone (177.22), so it passes on the parent by design
/**
 * A23 (NV1v): no Chapter 1 screen reads a `[content]` fallback. Every village
 * and quest node in every registered pool authors its own description (a quest
 * node its locked line too); the presenters carry no fallback for a missing one.
 */

import { describe, expect, it } from 'vitest';

import './content';
import { listRegisteredMapEventPools } from './resolve-map-event';

const pools = listRegisteredMapEventPools();
const payloads = pools.flatMap(pool => pool.entries.map(entry => ({ pool: pool.id, payload: entry.payload })));
const filled = (s: string | undefined): boolean => typeof s === 'string' && s.trim().length > 0;

describe('A23: village and quest nodes author their own lines', () => {
    it('registers village and quest nodes to check', () => {
        expect(payloads.some(p => p.payload.kind === 'village')).toBe(true);
        expect(payloads.some(p => p.payload.kind === 'quest')).toBe(true);
    });

    it('gives every village node a description', () => {
        const bad = payloads.flatMap(({ pool, payload }) =>
            payload.kind === 'village' && !filled(payload.description) ? [pool] : []);
        expect(bad).toEqual([]);
    });

    it('gives every quest node a description and a locked line', () => {
        const bad = payloads.flatMap(({ pool, payload }) =>
            payload.kind === 'quest' && !(filled(payload.description) && filled(payload.lockedLine)) ? [pool] : []);
        expect(bad).toEqual([]);
    });
});
