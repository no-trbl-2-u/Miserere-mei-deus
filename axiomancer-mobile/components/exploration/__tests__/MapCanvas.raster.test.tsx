/**
 * The map's SVG raster budget.
 *
 * `react-native-svg` on Android rasterises every `<Svg>` into one ARGB_8888
 * bitmap the size of the view (`SvgView.drawOutput`), so an SVG costs
 * `width px × height px × 4` bytes whatever it draws. The Act 1 sheets are
 * 2400dp square: one SVG across that canvas was a 207MB bitmap at density 3,
 * mounted under every screen for the whole session. These tests render each
 * real Act 1 map with its real roads and hold the total under a budget.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import Svg, { Path } from 'react-native-svg';
import { createStartingWorld, type MapName } from '@mechanics';

import { MapCanvas, canvasSizeOf, edgeStripOf, edgeStroke } from '../MapCanvas';
import { pointAlong, roadPathOf } from '../roadPath';
import { ALL_MAP_LAYOUTS, roadBends } from '@/state/exploration-maps';
import { FALLBACK_SHEET } from '@/state/exploration-maps/sheet';
import type { ExplorationEdge, ExplorationNode } from '@/state/presenters/exploration.engine';
import { selectExplorationViewModel } from '@/state/presenters/exploration.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

/** A dense phone screen; the budget is stated at this density. */
const DENSITY = 3;
const BYTES_PER_PX = 4;
const MB = 1024 * 1024;

/** Everything the pannable canvas rasterises for one map, roads and halos together. */
const CANVAS_SVG_BUDGET_MB = 24;

const PALETTE = { parchment: '#fff', ash: '#888', bone: '#ccc' };

function svgRasterBytes(root: ReturnType<typeof render>): { total: number; largest: number; count: number } {
    const canvas = root.getByTestId('map-canvas');
    let total = 0;
    let largest = 0;
    let count = 0;
    for (const svg of canvas.findAllByType(Svg)) {
        const { width, height } = svg.props as { width: number; height: number };
        const bytes = width * DENSITY * height * DENSITY * BYTES_PER_PX;
        total += bytes;
        largest = Math.max(largest, bytes);
        count += 1;
    }
    return { total, largest, count };
}

describe('MapCanvas: SVG raster budget on the Act 1 sheets', () => {
    it.each(ALL_MAP_LAYOUTS.map((layout) => [layout.mapId] as const))(
        '%s draws its roads within the budget',
        (mapId) => {
            const store = createAppStore({
                adapter: createMemoryAdapter(),
                overrides: { world: createStartingWorld(mapId as MapName) },
            });
            const vm = selectExplorationViewModel(store.getState());
            expect(vm.mapId).toBe(mapId);
            expect(vm.edges.length).toBeGreaterThan(0);

            const root = render(
                <MapCanvas nodes={vm.nodes} edges={vm.edges} sheet={vm.sheet}>
                    <></>
                </MapCanvas>,
            );
            const raster = svgRasterBytes(root);
            const canvas = canvasSizeOf(vm.sheet);
            const wholeCanvasBytes = canvas.w * DENSITY * canvas.h * DENSITY * BYTES_PER_PX;

            // Every road is drawn...
            expect(root.getAllByTestId('map-edge')).toHaveLength(vm.edges.length);
            // ...no SVG spans the canvas...
            expect(raster.largest).toBeLessThan(wholeCanvasBytes / 20);
            // ...and the lot fits the budget.
            expect(raster.total / MB).toBeLessThan(CANVAS_SVG_BUDGET_MB);
        },
    );
});

describe('MapCanvas: a bent road on the map screen', () => {
    /** The points one drawn road passes through, start to end, read off its rendered strip and put back on the sheet. */
    function drawnThrough(strip: ReturnType<ReturnType<typeof render>['getByTestId']>, scale: number): { x: number; y: number }[] {
        const style = StyleSheet.flatten(strip.props.style) as {
            left: number; top: number; transformOrigin: string; transform: [{ rotate: string }];
        };
        const [ox, oy] = style.transformOrigin.split(' ').map((v) => parseFloat(v) / scale) as [number, number];
        const turn = (parseFloat(style.transform[0].rotate) * Math.PI) / 180;
        // Every command ends on a point of the road: `M x y`, `L x y`, `C .. .. x y`.
        const d = (strip.findAllByType(Path)[0]!.props as { d: string }).d;
        return d.split(/(?=[MLC])/).map((command) => {
            const [x, y] = command.match(/-?[\d.]+(?:e-?\d+)?/g)!.slice(-2).map(Number) as [number, number];
            return {
                x: style.left / scale + ox + (x - ox) * Math.cos(turn) - (y - oy) * Math.sin(turn),
                y: style.top / scale + oy + (x - ox) * Math.sin(turn) + (y - oy) * Math.cos(turn),
            };
        });
    }

    it.each(ALL_MAP_LAYOUTS.filter((layout) => layout.bends).map((layout) => [layout.mapId, layout] as const))(
        '%s draws every road through the points its layout names',
        (mapId, layout) => {
            const store = createAppStore({
                adapter: createMemoryAdapter(),
                overrides: { world: createStartingWorld(mapId as MapName) },
            });
            const vm = selectExplorationViewModel(store.getState());
            const root = render(
                <MapCanvas nodes={vm.nodes} edges={vm.edges} sheet={vm.sheet}>
                    <></>
                </MapCanvas>,
            );
            const strips = root.getAllByTestId('map-edge');
            const place = new Map(vm.nodes.map((n) => [n.id, n]));
            let bent = 0;
            vm.edges.forEach((e, i) => {
                const named = roadBends(layout, e.fromId, e.toId);
                if (named.length > 0) bent += 1;
                const expected = [place.get(e.fromId)!, ...named, place.get(e.toId)!];
                const drawn = drawnThrough(strips[i]!, vm.sheet!.scale);
                expect(drawn).toHaveLength(expected.length);
                drawn.forEach((p, j) => {
                    expect(p.x).toBeCloseTo(expected[j]!.x, 3);
                    expect(p.y).toBeCloseTo(expected[j]!.y, 3);
                });
            });
            expect(bent).toBe(Object.keys(layout.bends!).length);
        },
    );
});

describe('MapCanvas: SVG raster budget on the fallback sheet', () => {
    const at = (id: string, x: number, y: number): ExplorationNode => ({ id, x, y }) as unknown as ExplorationNode;
    const nodes = [at('a', 40, 60), at('b', 200, 120), at('c', 300, 340), at('d', 60, 330)];
    const edges: ExplorationEdge[] = [
        { fromId: 'a', toId: 'b', traveled: true, locked: false, lateral: false },
        { fromId: 'b', toId: 'c', traveled: false, locked: false, lateral: false },
        { fromId: 'a', toId: 'd', traveled: false, locked: true, lateral: true },
    ];

    it('draws no SVG across the canvas and no chart texture', () => {
        const root = render(
            <MapCanvas nodes={nodes} edges={edges} sheet={FALLBACK_SHEET}>
                <></>
            </MapCanvas>,
        );
        const raster = svgRasterBytes(root);
        const canvas = canvasSizeOf(FALLBACK_SHEET);
        const wholeCanvasBytes = canvas.w * DENSITY * canvas.h * DENSITY * BYTES_PER_PX;

        expect(root.queryByTestId('map-chart-texture')).toBeNull();
        expect(root.getAllByTestId('map-edge')).toHaveLength(edges.length);
        expect(raster.largest).toBeLessThan(wholeCanvasBytes / 20);
        expect(raster.total / MB).toBeLessThan(CANVAS_SVG_BUDGET_MB);
    });
});

describe('edgeStripOf: a road in its own strip', () => {
    const road = edgeStroke({ fromId: 'a', toId: 'b', traveled: true, locked: false, lateral: false }, PALETTE);
    const rib = edgeStroke({ fromId: 'a', toId: 'b', traveled: false, locked: false, lateral: true }, PALETTE);

    it('is as long as the road and only as tall as its ink', () => {
        const strip = edgeStripOf({ x: 100, y: 100 }, { x: 400, y: 500 }, road, true, 2.4);
        expect(strip.length).toBe(500);
        expect(strip.width).toBeCloseTo((500 + strip.pad * 2) * 2.4);
        expect(strip.height).toBeCloseTo(strip.pad * 2 * 2.4);
        expect(strip.height).toBeLessThan(24);
    });

    it('pivots on the road start, so the rotated strip ends on the far node', () => {
        const A = { x: 100, y: 100 };
        const B = { x: 400, y: 500 };
        const scale = 2.4;
        const strip = edgeStripOf(A, B, road, true, scale);
        // The road's start sits `pad` in from the strip's corner.
        expect(strip.left + strip.pad * scale).toBeCloseTo(A.x * scale);
        expect(strip.top + strip.pad * scale).toBeCloseTo(A.y * scale);
        const rad = (strip.angle * Math.PI) / 180;
        expect(A.x + strip.length * Math.cos(rad)).toBeCloseTo(B.x);
        expect(A.y + strip.length * Math.sin(rad)).toBeCloseTo(B.y);
    });

    it('leaves room for the casing, the round caps and the travelled bead', () => {
        const strip = edgeStripOf({ x: 0, y: 0 }, { x: 10, y: 0 }, road, true, 1);
        expect(strip.pad).toBeGreaterThan((road.width + 3) / 2);
        expect(strip.pad).toBeGreaterThan(2.5);
    });

    it('a bent road keeps its ends on their nodes and all its ink inside the strip', () => {
        const A = { x: 586, y: 680 };
        const B = { x: 305, y: 665 };
        const bends = [{ x: 495, y: 699 }];
        const scale = 2.4;
        const strip = edgeStripOf(A, B, road, true, scale, bends);
        const line = roadPathOf(A, B, bends);
        const rad = (strip.angle * Math.PI) / 180;
        // The strip's own coordinates of a sheet point, through the same turn the view makes.
        const inside = (p: { x: number; y: number }) => ({
            x: strip.start.x + (p.x - A.x) * Math.cos(rad) + (p.y - A.y) * Math.sin(rad),
            y: strip.start.y + (p.y - A.y) * Math.cos(rad) - (p.x - A.x) * Math.sin(rad),
        });
        expect(strip.left + strip.start.x * scale).toBeCloseTo(A.x * scale);
        expect(strip.top + strip.start.y * scale).toBeCloseTo(A.y * scale);
        for (const p of line.points) {
            const q = inside(p);
            expect(q.x).toBeGreaterThanOrEqual(strip.pad - 1e-6);
            expect(q.y).toBeGreaterThanOrEqual(strip.pad - 1e-6);
            expect(q.x).toBeLessThanOrEqual(strip.width / scale - strip.pad + 1e-6);
            expect(q.y).toBeLessThanOrEqual(strip.height / scale - strip.pad + 1e-6);
        }
        // The path drawn starts and ends on the two nodes, and the bead sits on the line.
        const drawn = strip.d.match(/-?[\d.]+(?:e-?\d+)?/g)!.map(Number);
        expect(drawn[0]).toBeCloseTo(inside(A).x);
        expect(drawn[1]).toBeCloseTo(inside(A).y);
        expect(drawn[drawn.length - 2]).toBeCloseTo(inside(B).x);
        expect(drawn[drawn.length - 1]).toBeCloseTo(inside(B).y);
        const bead = inside(pointAlong(line, 0.5));
        expect(strip.middle.x).toBeCloseTo(bead.x);
        expect(strip.middle.y).toBeCloseTo(bead.y);
        expect(strip.length).toBeCloseTo(line.length);
    });

    it('gives an uncased rib a thinner strip than a road', () => {
        const a = { x: 0, y: 0 };
        const b = { x: 10, y: 0 };
        expect(edgeStripOf(a, b, rib, false, 1).height).toBeLessThan(edgeStripOf(a, b, road, false, 1).height);
    });
});
