/**
 * The hazard road as numbers: one place per point of the goal, steps and lamps
 * that meet exactly when one goal is reached, points owed at the roadside, and
 * nothing drawn off the road's own picture.
 */

import { describe, expect, it } from '@jest/globals';
import { BREAKWATER_HAZARD_NODES, type HazardPuzzleGoal } from '@mechanics';

import { breakwaterRoadGoal } from '../road.cases';
import {
    ROAD_HEIGHT,
    ROAD_MIN_HEIGHT,
    ROAD_WIDTH,
    pointOnRoad,
    roadCobbles,
    roadDebts,
    roadHalfWidth,
    roadLight,
    roadLine,
    roadPieces,
    roadShape,
    roadStand,
    roadStop,
    type RoadPiece,
    type RoadTotals,
} from '../road.geometry';

const LINE = roadLine(ROAD_HEIGHT);
const GOALS = BREAKWATER_HAZARD_NODES.map((id): [string, HazardPuzzleGoal] => [id, breakwaterRoadGoal(id)]);
const count = (ps: readonly RoadPiece[], kind: RoadPiece['kind'], state: RoadPiece['state']) =>
    ps.filter((p) => p.kind === kind && p.state === state).length;
const at = (force: number, escape: number): RoadTotals => ({ force, escape });

describe('the road and its goals (341 A8)', () => {
    it('the seven goals are the ones the plan drew', () => {
        expect(GOALS).toEqual([
            ['bw-h4', 27], ['bw-m2', [18, 10]], ['bw-p1', 19], ['bw-m4', 13], ['bw-t5', [18, 4]], ['bw-l2', [19, 1]], ['bw-d4', 17],
        ]);
    });

    it.each(GOALS)('%s: the places on the road equal the goal, empty and full', (_, goal) => {
        const [steps, lamps] = typeof goal === 'number' ? [goal, 0] : goal;
        const empty = roadPieces(LINE, goal, at(0, 0));
        expect(empty.every((p) => p.state === 'open')).toBe(true);
        expect(count(empty, 'step', 'open')).toBe(steps);
        expect(count(empty, 'lamp', 'open')).toBe(lamps);
        const full = roadPieces(LINE, goal, typeof goal === 'number' ? at(goal, 0) : at(goal[0], goal[1]));
        expect(full).toHaveLength(steps + lamps);
        expect(full.every((p) => p.state === 'laid')).toBe(true);
    });

    it.each(GOALS)('%s: the road is whole exactly when the goal is reached', (_, goal) => {
        for (let force = -6; force <= 32; force++) {
            for (let escape = -6; escape <= 32; escape++) {
                const reached = typeof goal === 'number' ? force + escape >= goal : force >= goal[0] && escape >= goal[1];
                const whole = roadPieces(LINE, goal, at(force, escape)).every((p) => p.state === 'laid');
                expect([force, escape, whole]).toEqual([force, escape, reached]);
            }
        }
    });

    it('two goals: steps and lamps each count their own total, and stop at their goal', () => {
        const ps = roadPieces(LINE, [18, 10], at(6, 13));
        expect([count(ps, 'step', 'laid'), count(ps, 'step', 'open')]).toEqual([6, 12]);
        expect([count(ps, 'lamp', 'laid'), count(ps, 'lamp', 'open')]).toEqual([10, 0]);
    });

    it('one goal: steps run up from his feet, lamps down from the light, and they meet', () => {
        const ps = roadPieces(LINE, 13, at(6, 4));
        expect(ps.map((p) => (p.state === 'open' ? '.' : p.kind[0])).join('')).toBe('ssssss...llll');
        expect(roadPieces(LINE, 13, at(9, 4)).map((p) => p.kind[0]).join('')).toBe('ssssssssssssslll'.slice(0, 9) + 'llll');
        // Past the goal the road is only full: steps keep their ground, lamps give way.
        expect(roadPieces(LINE, 13, at(11, 9)).map((p) => p.kind[0]).join('')).toBe('sssssssssssll');
    });

    it('one goal: a total below zero takes from the other', () => {
        const ps = roadPieces(LINE, 19, at(11, -2));
        expect(count(ps, 'step', 'laid')).toBe(9);
        expect(count(ps, 'lamp', 'laid')).toBe(0);
        expect(count(roadPieces(LINE, 19, at(-3, 8)), 'lamp', 'laid')).toBe(5);
        expect(roadPieces(LINE, 19, at(-3, 2)).every((p) => p.state === 'open')).toBe(true);
    });
});

describe('what the gold half would do', () => {
    it('two goals: outlined steps to come, struck lamps to go', () => {
        const ps = roadPieces(LINE, [18, 10], at(9, 6), at(6, -3));
        expect([count(ps, 'step', 'laid'), count(ps, 'step', 'gain'), count(ps, 'step', 'loss')]).toEqual([9, 6, 0]);
        expect([count(ps, 'lamp', 'laid'), count(ps, 'lamp', 'gain'), count(ps, 'lamp', 'loss')]).toEqual([3, 0, 3]);
    });

    it('never shows more than the goal holds', () => {
        expect(count(roadPieces(LINE, [18, 4], at(16, 0), at(9, 0)), 'step', 'gain')).toBe(2);
    });

    it('one goal: a gained step and a gained lamp keep their own ends', () => {
        const ps = roadPieces(LINE, 13, at(2, 1), at(3, 2));
        expect(ps.map((p) => ({ laid: 'x', gain: '+', loss: '-', open: '.' })[p.state]).join('')).toBe('xx+++.....++x');
        expect(ps.filter((p) => p.state === 'gain').map((p) => p.kind)).toEqual(['step', 'step', 'step', 'lamp', 'lamp']);
    });

    it('one goal: a half that takes strikes what it takes', () => {
        const ps = roadPieces(LINE, 13, at(5, 4), at(0, -2));
        expect(ps.map((p) => ({ laid: 'x', gain: '+', loss: '-', open: '.' })[p.state]).join('')).toBe('xxxxx....--xx');
    });
});

describe('points owed', () => {
    it.each([ROAD_MIN_HEIGHT, 360, ROAD_HEIGHT])('stand clear of the counts at the foot of a road %i tall', (tall) => {
        const [counts, half] = [29, 10.4];
        for (const d of roadDebts(roadLine(tall), at(-7, -7))) expect(d.y + half).toBeLessThan(tall - counts);
    });

    it('one crossed piece per point below zero, lamps left and steps right', () => {
        const owed = roadDebts(LINE, at(-2, -4));
        expect(owed.map((d) => d.kind)).toEqual(['lamp', 'lamp', 'lamp', 'lamp', 'step', 'step']);
        expect(owed.filter((d) => d.kind === 'lamp').every((d) => d.x < ROAD_WIDTH / 4)).toBe(true);
        expect(owed.filter((d) => d.kind === 'step').every((d) => d.x > (ROAD_WIDTH * 3) / 4)).toBe(true);
        expect(new Set(owed.map((d) => `${d.x},${d.y}`)).size).toBe(6);
        expect(roadDebts(LINE, at(0, 3))).toEqual([]);
    });

    it('the gold half shows what it would pay back and what it would add', () => {
        expect(roadDebts(LINE, at(-2, -1), at(1, -2)).map((d) => [d.kind, d.state])).toEqual([
            ['lamp', 'laid'], ['lamp', 'gain'], ['lamp', 'gain'], ['step', 'laid'], ['step', 'loss'],
        ]);
    });
});

describe('the drawing', () => {
    it.each([ROAD_HEIGHT, 380, ROAD_MIN_HEIGHT])('at %i high every piece lies inside the picture, off the counts, in order', (height) => {
        const line = roadLine(height);
        for (const [, goal] of GOALS) {
            const ps = roadPieces(line, goal, at(0, 0));
            for (const p of ps) {
                expect(p.x - 10 * p.scale).toBeGreaterThan(0);
                expect(p.x + 10 * p.scale).toBeLessThan(ROAD_WIDTH);
                expect(p.y).toBeLessThan(height - 29);
                expect(p.y).toBeGreaterThan(0);
                expect(p.scale).toBeGreaterThan(0);
            }
            for (const kind of ['step', 'lamp'] as const) {
                const ys = ps.filter((p) => p.kind === kind).map((p) => p.y);
                expect(ys).toEqual([...ys].sort((a, b) => b - a));
            }
        }
    });

    it('two steps of one foot never touch, and roadside lamps stand clear of the steps', () => {
        const ps = roadPieces(LINE, [18, 10], at(18, 10));
        const steps = ps.filter((p) => p.kind === 'step');
        for (let i = 2; i < steps.length; i++) {
            expect(steps[i - 2]!.y - steps[i]!.y).toBeGreaterThan(11 * (steps[i - 2]!.scale + steps[i]!.scale) * 0.9);
        }
        for (const lamp of ps.filter((p) => p.kind === 'lamp')) {
            for (const step of steps) expect(Math.hypot(lamp.x - step.x, lamp.y - step.y)).toBeGreaterThan(8 * (lamp.scale + step.scale));
        }
    });

    it('a road is clamped to its tallest and its shortest', () => {
        expect(roadLine(900)).toEqual(roadLine(ROAD_HEIGHT));
        expect(roadLine(10)).toEqual(roadLine(ROAD_MIN_HEIGHT));
        expect(roadLine(ROAD_MIN_HEIGHT).squeeze).toBeCloseTo(303 / 430);
    });

    it('he starts at its foot, walks up without turning back, and ends by the light', () => {
        const stands = Array.from({ length: 41 }, (_, i) => roadStand(LINE, i / 40));
        expect(stands[0]!.y).toBeCloseTo(LINE.points[0]!.y, 5);
        for (let i = 1; i < stands.length; i++) expect(stands[i]!.y).toBeLessThan(stands[i - 1]!.y);
        const light = roadLight(LINE);
        expect(stands[40]!.y - light.y).toBeLessThan(10);
        expect(roadStand(LINE, 3)).toEqual(roadStand(LINE, 1));
        expect(roadStand(LINE, -3)).toEqual(roadStand(LINE, 0));
    });

    it('the road narrows to the light and its ground is the same every time', () => {
        expect(roadHalfWidth(0)).toBe(126);
        expect(roadHalfWidth(1)).toBeCloseTo(28);
        expect(pointOnRoad(LINE, 1).y).toBeCloseTo(roadLight(LINE).y);
        expect(roadShape(LINE)).toMatch(/^M[\d. L-]+Z$/);
        expect(roadCobbles(LINE)).toBe(roadCobbles(roadLine(ROAD_HEIGHT)));
        expect(roadCobbles(LINE, 3).match(/M/g)).toHaveLength(3);
    });
});

describe('how far he walks (341 A16)', () => {
    it.each(GOALS)('%s: to the light on a full road, and not a step short of it', (_id, goal) => {
        const [f, e] = typeof goal === 'number' ? [goal, 0] : goal;
        expect(roadStop(goal, at(f, e))).toBe(1);
        expect(roadStop(goal, at(f + 4, e + 4))).toBe(1);
        expect(roadStop(goal, at(f - 1, e))).toBeLessThan(1);
        expect(roadStop(goal, at(0, 0))).toBe(0);
    });

    it('short of steps he stops where they end; short of lamps, at the first dark one', () => {
        expect(roadStop([18, 10], at(9, 10))).toBe(0.5);
        expect(roadStop([18, 10], at(18, 5))).toBe(0.55);
        // Whichever comes first, when both are short.
        expect(roadStop([18, 10], at(9, 8))).toBe(0.5);
        expect(roadStop([18, 10], at(16, 2))).toBe(0.25);
    });

    it('at the Clifftop chapel 15 steps and no lamp stop him by the lamp, not at the start', () => {
        const goal = breakwaterRoadGoal('bw-l2');
        expect(goal).toEqual([19, 1]);
        const lamp = roadPieces(LINE, goal, at(15, 0)).find((p) => p.kind === 'lamp')!;
        const stop = roadStop(goal, at(15, 0));
        expect(stop).toBeGreaterThan(0.3);
        // The lamp hangs on its post, above the ground it stands on.
        expect(Math.abs(roadStand(LINE, stop).y - lamp.y)).toBeLessThan(60);
    });

    it('with one goal he stops at the gap, and points owed pull him back', () => {
        expect(roadStop(20, at(10, 4))).toBe(0.5);
        expect(roadStop(20, at(10, -2))).toBe(0.4);
        expect(roadStop(20, at(-3, 12))).toBe(0);
        expect(roadStop([18, 4], at(-2, 4))).toBe(0);
    });
});
