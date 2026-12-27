/**
 * The lit way on the map canvas: its roads, the raster budget
 * and the camera, on every real map and the real Breakwater errand.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import Svg from 'react-native-svg';
import { createStartingWorld, wayTo, type MapName } from '@mechanics';

import {
    MapCanvas, paneInsets, pullBackTo, recentreScale, computeFocusTransformIn, wayPathsOf, type LitWay,
} from '../MapCanvas';
import { clearCameraMemory } from '../mapCameraMemory';
import { clearanceFrom, roadPathOf } from '../roadPath';
import { ALL_MAP_LAYOUTS, roadBends } from '@/state/exploration-maps';
import { selectExplorationViewModel } from '@/state/presenters/exploration.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

const mockReduced = { value: true };
/** Set, a timing never gets off the line: the lamps stay where the animation starts. */
const mockFrozen = { value: false };
jest.mock('react-native-reanimated', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Reanimated = require('react-native-reanimated/mock');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { useRef } = require('react');
    return {
        ...Reanimated,
        useSharedValue: <V,>(init: V) => useRef({ value: init }).current,
        withTiming: (to: number) => (mockFrozen.value ? 0 : to),
        useReducedMotion: () => mockReduced.value,
    };
});

beforeEach(() => {
    clearCameraMemory();
    mockReduced.value = true;
    mockFrozen.value = false;
});

function vmOf(mapId: string, at?: string) {
    const world = createStartingWorld(mapId as MapName);
    const placed = at === undefined ? world : { ...world, currentMap: { ...world.currentMap, currentNode: at } };
    const store = createAppStore({ adapter: createMemoryAdapter(), overrides: { world: placed } });
    return { vm: selectExplorationViewModel(store.getState()), map: placed.currentMap };
}

/** The longest way from where the player stands on this map. */
function longestWay(map: ReturnType<typeof vmOf>['map'], ids: readonly string[]): LitWay {
    return ids
        .map((goal) => ({ goal, steps: wayTo(map, goal).steps }))
        .reduce((best, w) => (w.steps.length > best.steps.length ? w : best));
}

const PANE = { w: 340, h: 640 };
const INSETS = { top: 126, bottom: 120 };

function mount(vm: ReturnType<typeof vmOf>['vm'], way: LitWay | null) {
    const el = (w: LitWay | null) => (
        <MapCanvas nodes={vm.nodes} edges={vm.edges} sheet={vm.sheet} insets={INSETS} way={w}><></></MapCanvas>
    );
    const r = render(el(null));
    fireEvent(r.getByTestId('map-canvas-wrapper'), 'layout', { nativeEvent: { layout: { width: PANE.w, height: PANE.h } } });
    r.rerender(el(way));
    r.rerender(el(way));
    return { r, light: (w: LitWay | null) => { r.rerender(el(w)); r.rerender(el(w)); } };
}

type Tree = ReturnType<typeof render>;
const lampsIn = (r: Tree) => r.queryAllByTestId('way-lamp');
const groupsIn = (r: Tree) => r.queryAllByTestId(/^way-step-/).map((g) => g.props.testID as string);
const cameraOf = (r: Tree) => {
    const flat = StyleSheet.flatten(r.getByTestId('map-canvas').props.style) as { transform: Record<string, number>[] };
    const [{ translateX: tx }, { translateY: ty }, { scale }] = flat.transform as [
        { translateX: number }, { translateY: number }, { scale: number },
    ];
    return { scale, tx, ty };
};

describe('A3: the lamps on the first errand', () => {
    const { vm, map } = vmOf('breakwater');
    const way: LitWay = { goal: 'bw-c2', steps: wayTo(map, 'bw-c2').steps };

    it('lights every step of the way and no other', () => {
        const { r } = mount(vm, way);
        expect(groupsIn(r)).toEqual(way.steps.map((s) => `way-step-${s.from}-${s.to}`));
        for (const { from, to } of way.steps) {
            expect(r.getByTestId(`way-step-${from}-${to}`).findAllByProps({ testID: 'way-lamp' }).length).toBeGreaterThan(0);
        }
    });

    it('draws each road from place to place, through the bends its layout names', () => {
        const byId = new Map(vm.nodes.map((n) => [n.id, n]));
        const layout = ALL_MAP_LAYOUTS.find((l) => l.mapId === 'breakwater')!;
        const bent: string[] = [];
        for (const goal of ['bw-c2', 'bw-k1']) {
            for (const p of wayPathsOf({ goal, steps: wayTo(map, goal).steps }, byId, vm.edges)) {
                const [a, b] = [byId.get(p.from)!, byId.get(p.to)!];
                expect(p.road.points[0]).toMatchObject({ x: a.x, y: a.y });
                expect(p.road.points[p.road.points.length - 1]).toMatchObject({ x: b.x, y: b.y });
                for (const bend of roadBends(layout, p.from, p.to)) {
                    bent.push(`${p.from}-${p.to}`);
                    expect(clearanceFrom(p.road, bend)).toBeLessThan(0.5);
                }
            }
        }
        expect(bent).toEqual(['bw-w2-bw-w4']);
    });

    it('follows a bend the same way from either end', () => {
        const bends = [{ x: 60, y: 90 }, { x: 140, y: 70 }];
        const nodes = new Map([['a', { x: 0, y: 0 }], ['b', { x: 200, y: 0 }]]);
        const edges = [{ fromId: 'a', toId: 'b', traveled: false, locked: false, lateral: false, bends }];
        const [out] = wayPathsOf({ goal: 'b', steps: [{ from: 'a', to: 'b', passage: false }] }, nodes, edges);
        const [back] = wayPathsOf({ goal: 'a', steps: [{ from: 'b', to: 'a', passage: false }] }, nodes, edges);
        const drawn = roadPathOf(nodes.get('a')!, nodes.get('b')!, bends);
        expect(out!.road.points).toEqual(drawn.points);
        for (const p of back!.road.points) expect(clearanceFrom(drawn, p)).toBeLessThan(0.05);
    });

    it('lights every lamp at once under reduced motion, and leaves them dark while motion is on', () => {
        const opacityOf = (l: ReturnType<typeof lampsIn>[number]) =>
            (StyleSheet.flatten(l.props.style) as { opacity: number }).opacity;
        mockFrozen.value = true;
        const still = lampsIn(mount(vm, way).r);
        expect(still.length).toBeGreaterThan(0);
        for (const l of still) expect(opacityOf(l)).toBe(1);
        mockReduced.value = false;
        clearCameraMemory();
        const moving = lampsIn(mount(vm, way).r);
        expect(moving.length).toBe(still.length);
        for (const l of moving) expect(opacityOf(l)).toBe(0);
    });

    it('marks the goal, and draws nothing with no way', () => {
        const { r, light } = mount(vm, way);
        const goal = vm.nodes.find((n) => n.id === 'bw-c2')!;
        const flat = StyleSheet.flatten(r.getByTestId('way-goal').props.style) as { left: number; top: number; width: number };
        expect(flat.left + flat.width / 2).toBeCloseTo(goal.x * vm.sheet.scale);
        expect(flat.top + flat.width / 2).toBeCloseTo(goal.y * vm.sheet.scale);
        light(null);
        expect(r.queryByTestId('way-lamps')).toBeNull();
        expect(lampsIn(r)).toHaveLength(0);
    });
});

describe('A4: the raster budget with the lamps lit', () => {
    it.each(ALL_MAP_LAYOUTS.map((l) => [l.mapId] as const))('%s: the longest way adds no bitmap, and no view across the canvas', (mapId) => {
        const { vm, map } = vmOf(mapId);
        const way = longestWay(map, vm.nodes.map((n) => n.id));
        expect(way.steps.length).toBeGreaterThan(3);
        const dark = mount(vm, null).r.getByTestId('map-canvas').findAllByType(Svg).length;
        const { r } = mount(vm, way);
        expect(r.getByTestId('map-canvas').findAllByType(Svg)).toHaveLength(dark);
        const lamps = r.getByTestId('way-lamps');
        expect(lamps.findAllByType(Svg)).toHaveLength(0);
        const painted = lamps.findAllByType(View)
            .map((v: { props: { style?: unknown } }) => StyleSheet.flatten(v.props.style as never) as { backgroundColor?: string; width?: number })
            .filter((s: { backgroundColor?: string } | undefined) => s?.backgroundColor !== undefined);
        expect(painted.length).toBeGreaterThan(way.steps.length);
        for (const s of painted) expect(s.width!).toBeLessThan(100);
    });
});

describe('A4: the camera fits the whole way', () => {
    /** True when every point sits in the pane between the status card and the foot. */
    function shows(cam: { scale: number; tx: number; ty: number }, points: readonly { x: number; y: number }[], sheet: { scale: number }) {
        const free = paneInsets(INSETS);
        return points.every((p) => {
            const x = cam.tx + p.x * sheet.scale * cam.scale;
            const y = cam.ty + p.y * sheet.scale * cam.scale;
            return x >= 0 && x <= PANE.w && y >= free.top && y <= PANE.h - free.bottom;
        });
    }

    it.each(ALL_MAP_LAYOUTS.map((l) => [l.mapId] as const))('%s: from every place, to the far end of its longest way', (mapId) => {
        for (const { id } of vmOf(mapId).vm.nodes) {
            const { vm, map } = vmOf(mapId, id);
            const way = longestWay(map, vm.nodes.map((n) => n.id));
            const byId = new Map(vm.nodes.map((n) => [n.id, n]));
            const points = [byId.get(id)!, ...wayPathsOf(way, byId, vm.edges).flatMap((p) => p.road.points), byId.get(way.goal)!];
            const from = computeFocusTransformIn(vm.nodes, PANE, vm.sheet, paneInsets(INSETS));
            const over = pullBackTo(from, points, PANE, vm.sheet, paneInsets(INSETS));
            expect(over.scale).toBeLessThanOrEqual(from.scale);
            expect(shows(over, points, vm.sheet)).toBe(true);
        }
    });

    it('pulls back once as the lamps start, and a second render leaves the camera alone', () => {
        const { vm, map } = vmOf('breakwater');
        const way: LitWay = { goal: 'bw-c2', steps: wayTo(map, 'bw-c2').steps };
        const { r, light } = mount(vm, null);
        const before = cameraOf(r);
        expect(before.scale).toBeCloseTo(recentreScale({ w: PANE.w, h: PANE.h }, vm.sheet));
        light(way);
        const over = cameraOf(r);
        expect(over.scale).toBeLessThan(before.scale);
        // The canvas's own camera, not only the sum: the whole way and the player stand in the free part.
        const byId = new Map(vm.nodes.map((n) => [n.id, n]));
        const here = vm.nodes.find((n) => n.kind === 'current')!;
        const points = [here, ...wayPathsOf(way, byId, vm.edges).flatMap((p) => p.road.points), byId.get('bw-c2')!];
        expect(shows(before, points, vm.sheet)).toBe(false);
        expect(shows(over, points, vm.sheet)).toBe(true);
        fireEvent.press(r.getByTestId('map-recenter'));
        light(way);
        expect(cameraOf(r).scale).toBeCloseTo(before.scale);
    });

    it('a way that already shows leaves the camera where it is', () => {
        const cam = { scale: 0.5, tx: 10, ty: 200 };
        const size = { width: 1000, height: 1000, scale: 1 };
        expect(pullBackTo(cam, [{ x: 100, y: 100 }, { x: 300, y: 200 }], PANE, size, paneInsets(INSETS))).toEqual(cam);
        expect(pullBackTo(cam, [], PANE, size, paneInsets(INSETS))).toEqual(cam);
    });

    it('comes to the same camera with motion on', () => {
        const { vm, map } = vmOf('breakwater');
        const way: LitWay = { goal: 'bw-c2', steps: wayTo(map, 'bw-c2').steps };
        const still = cameraOf(mount(vm, way).r);
        mockReduced.value = false;
        clearCameraMemory();
        expect(cameraOf(mount(vm, way).r)).toEqual(still);
    });
});
