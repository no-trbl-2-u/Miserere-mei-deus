/** The lamps' geometry: on the drawn road, in order, dashed and leaning on a passage. */

import { roadPathOf, clearanceFrom, pointAlong } from '../roadPath';
import {
    LAMP_GAP, PASSAGE_DASH, lampCounterScale, lampSharesOf, lampStrength, lampsOf, passageArc, type WayPath,
} from '../WayLamps';

const A = { x: 100, y: 100 };
const B = { x: 400, y: 100 };
const C = { x: 400, y: 420 };
const road: WayPath = { from: 'a', to: 'b', passage: false, road: roadPathOf(A, B, [{ x: 250, y: 160 }]) };
const cave: WayPath = { from: 'b', to: 'c', passage: true, road: passageArc(B, C) };

describe('lampsOf', () => {
    it('hangs every lamp on its drawn line, bends followed', () => {
        const [onRoad, onCave] = lampsOf([road, cave]);
        expect(onRoad!.length).toBe(Math.round(road.road.length / LAMP_GAP));
        for (const l of onRoad!) expect(clearanceFrom(road.road, l)).toBeLessThan(1e-6);
        for (const l of onCave!) expect(clearanceFrom(cave.road, l)).toBeLessThan(1e-6);
        // The bend is followed: the middle lamps are off the straight line.
        expect(Math.max(...onRoad!.map((l) => l.y))).toBeGreaterThan(150);
    });

    it('lights them in walking order, the second step after the first', () => {
        const at = lampsOf([road, cave]).flat().map((l) => l.at);
        expect([...at].sort((a, b) => a - b)).toEqual(at);
        expect(at[0]).toBeGreaterThan(0);
        expect(at[at.length - 1]).toBeLessThan(1);
        const share = road.road.length / (road.road.length + cave.road.length);
        expect(lampsOf([road, cave])[1]![0]!.at).toBeGreaterThan(share);
    });

    it('never leaves a short road dark, and lights nothing for no way', () => {
        const short: WayPath = { ...road, road: roadPathOf(A, { x: 104, y: 100 }) };
        expect(lampsOf([short])[0]).toHaveLength(1);
        expect(lampsOf([])).toEqual([]);
    });
});

describe('a passage', () => {
    it('leans off the straight line and keeps its ends on its two places', () => {
        const arc = passageArc(B, C);
        for (const [share, end] of [[0, B], [1, C]] as const) {
            expect(pointAlong(arc, share).x).toBeCloseTo(end.x, 6);
            expect(pointAlong(arc, share).y).toBeCloseTo(end.y, 6);
        }
        expect(Math.abs(pointAlong(arc, 0.5).x - B.x)).toBeGreaterThan(30);
    });

    it('is dashed: a gap after every few lamps, where a road has none', () => {
        const gaps = (p: WayPath) => {
            const s = lampSharesOf(p);
            return s.slice(1).map((v, i) => v - s[i]!);
        };
        const caveGaps = gaps(cave);
        const step = Math.min(...caveGaps);
        caveGaps.forEach((g, i) => expect(g / step).toBeCloseTo((i + 1) % PASSAGE_DASH === 0 ? 2 : 1, 5));
        const roadGaps = gaps(road);
        roadGaps.forEach((g) => expect(g).toBeCloseTo(roadGaps[0]!, 9));
    });
});

describe('lampStrength and lampCounterScale', () => {
    it('is dark before its turn and whole after it', () => {
        expect(lampStrength(0, 0.5)).toBe(0);
        expect(lampStrength(0.5, 0.5)).toBe(0);
        expect(lampStrength(0.51, 0.5)).toBeCloseTo(0.5);
        expect(lampStrength(1, 0.5)).toBe(1);
    });

    it('holds a lamp up when the camera is far, and lets it grow when it is near', () => {
        expect(lampCounterScale(1)).toBe(1);
        expect(lampCounterScale(0.15) * 0.15 * 20).toBeCloseTo(7);
    });
});
