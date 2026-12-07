/**
 * NV1v: no `[content]` fallback reaches a Chapter 1 screen. Every village node
 * authors its own description, and every quest node its own description and
 * locked line, so the app has no placeholder to fall back on.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { _clearMapEventPoolRegistry, listRegisteredMapEventPools } from '../resolve-map-event';
import { registerMapEventContent } from '../content';

beforeEach(() => {
    _clearMapEventPoolRegistry();
    registerMapEventContent();
});

const blank = (s: unknown): boolean => typeof s !== 'string' || s.trim().length === 0;

describe('NV1v: village and quest nodes author their own words', () => {
    const payloads = () => listRegisteredMapEventPools().flatMap(p => p.entries.map(e => ({ pool: p.id, payload: e.payload })));

    it('covers at least one village and one quest node', () => {
        const kinds = new Set(payloads().map(p => p.payload.kind));
        expect(kinds.has('village')).toBe(true);
        expect(kinds.has('quest')).toBe(true);
    });

    it('gives every village node a description', () => {
        const missing = payloads()
            .filter(({ payload }) => payload.kind === 'village' && blank(payload.description))
            .map(p => p.pool);
        expect(missing).toEqual([]);
    });

    it('gives every quest node a description and a locked line', () => {
        const missing = payloads()
            .filter(({ payload }) => payload.kind === 'quest' && (blank(payload.description) || blank(payload.lockedLine)))
            .map(p => p.pool);
        expect(missing).toEqual([]);
    });
});
