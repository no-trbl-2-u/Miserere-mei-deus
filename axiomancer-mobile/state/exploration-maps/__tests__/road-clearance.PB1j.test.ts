/**
 * Roads stay clear of the places they do not join.
 *
 * On every Act 1 map, no drawn road passes within 30 sheet units of a place
 * that is not one of its two ends. A road that would is bent round it
 * (`MapLayout.bends`); no place moves and no road is added, so the places and
 * the roads are pinned here too.
 */

import { describe, expect, it } from '@jest/globals';
import { createHash } from 'crypto';

import { createStartingWorld, getMapDefinition, type MapName } from '@mechanics';

import { clearanceFrom, pointAlong, roadPathOf } from '@/components/exploration/roadPath';
import { ALL_MAP_LAYOUTS, roadBends } from '@/state/exploration-maps';
import { selectExplorationViewModel } from '@/state/presenters/exploration.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

/** The nearest a drawn road may pass to a place it does not join, in sheet units. */
const CLEAR = 30;

/** Where every place stood before any road was bent (`<id>@<x>,<y>`, in layout order), hashed per map. */
const PLACES: Readonly<Record<string, string>> = {
    'breakwater': 'b7fe4ff5efac38c7',
    'charcoal-wood': 'c0d5b3cabe8312ad',
    'beacon-crags': 'cb68a72785732137',
    'lantern-deep': 'c66283456c1e6a1b',
};

const vmOf = (mapId: string) => selectExplorationViewModel(createAppStore({
    adapter: createMemoryAdapter(),
    overrides: { world: createStartingWorld(mapId as MapName) },
}).getState());

describe.each(ALL_MAP_LAYOUTS.map((l) => [l.mapId, l] as const))('%s', (mapId, layout) => {
    it('no drawn road passes near a place it does not join', () => {
        const vm = vmOf(mapId);
        const byId = new Map(vm.nodes.map((n) => [n.id, n]));
        const near = vm.edges.flatMap((e) => {
            const road = roadPathOf(byId.get(e.fromId)!, byId.get(e.toId)!, e.bends);
            return vm.nodes
                .filter((n) => n.id !== e.fromId && n.id !== e.toId && clearanceFrom(road, n) < CLEAR)
                .map((n) => `${e.fromId}|${e.toId} passes ${n.id} at ${clearanceFrom(road, n).toFixed(1)}`);
        });
        expect(vm.edges.length).toBeGreaterThan(0);
        expect(near).toEqual([]);
    });

    it('every bend names a road of the map, needs to, and stays on the sheet', () => {
        const vm = vmOf(mapId);
        const byId = new Map(vm.nodes.map((n) => [n.id, n]));
        for (const [key, points] of Object.entries(layout.bends ?? {})) {
            const [from, to] = key.split('|') as [string, string];
            const edge = vm.edges.find((e) => (e.fromId === from && e.toId === to) || (e.fromId === to && e.toId === from));
            expect({ key, found: edge !== undefined }).toEqual({ key, found: true });
            expect(points.length).toBeGreaterThan(0);
            // Drawn straight it would pass too near: a bend is never decoration.
            const straight = roadPathOf(byId.get(from)!, byId.get(to)!);
            expect({ key, needed: vm.nodes.some((n) => n.id !== from && n.id !== to && clearanceFrom(straight, n) < CLEAR) })
                .toEqual({ key, needed: true });
            for (const p of roadPathOf(byId.get(from)!, byId.get(to)!, points).points) {
                expect(p.x).toBeGreaterThan(0);
                expect(p.y).toBeGreaterThan(0);
                expect(p.x).toBeLessThan(layout.sheet.width);
                expect(p.y).toBeLessThan(layout.sheet.height);
            }
        }
    });

    it('no place has moved and no road was added', () => {
        const places = layout.nodes.map((n) => `${n.id}@${n.x},${n.y}`).join(' ');
        expect(createHash('sha256').update(places).digest('hex').slice(0, 16)).toBe(PLACES[mapId]);
        const continent = createStartingWorld(mapId as MapName).currentMap.continent;
        const roads = new Set(getMapDefinition(continent, mapId as MapName).nodes
            .flatMap((n) => n.connectedNodes.map((t) => [n.id, t].sort().join('|'))));
        expect(new Set(vmOf(mapId).edges.map((e) => [e.fromId, e.toId].sort().join('|')))).toEqual(roads);
    });
});

describe('a bent road', () => {
    const a = { x: 0, y: 0 };
    const b = { x: 100, y: 0 };

    it('passes through its points, starts and ends on its places, and reads the same from either end', () => {
        const bends = [{ x: 30, y: 20 }, { x: 70, y: -20 }];
        const road = roadPathOf(a, b, bends);
        for (const p of [a, ...bends, b]) expect(clearanceFrom(road, p)).toBeLessThan(1e-6);
        expect(road.length).toBeGreaterThan(100);
        const back = roadPathOf(b, a, [...bends].reverse());
        expect(back.length).toBeCloseTo(road.length);
        expect(pointAlong(back, 0.25).x).toBeCloseTo(pointAlong(road, 0.75).x);
        expect(pointAlong(back, 0.25).y).toBeCloseTo(pointAlong(road, 0.75).y);
    });

    it('is found whichever way round the road is named', () => {
        const bends = [{ x: 1, y: 2 }, { x: 3, y: 4 }];
        const layout = { bends: { 'a|b': bends } };
        expect(roadBends(layout, 'a', 'b')).toEqual(bends);
        expect(roadBends(layout, 'b', 'a')).toEqual([...bends].reverse());
        expect(roadBends(layout, 'a', 'c')).toEqual([]);
        expect(roadBends({}, 'a', 'b')).toEqual([]);
    });

    it('with no points is the straight road', () => {
        expect(roadPathOf(a, b)).toEqual({ segments: [], points: [a, b], length: 100 });
        expect(pointAlong(roadPathOf(a, b), 0.5)).toEqual({ x: 50, y: 0 });
    });
});
