/**
 * The hazard road's drawing as numbers: where each step, lamp and marker lies
 * on a road running from his feet, at the foot of the picture, to the light at
 * its far end. Pure, so a test can count the pieces against the goal.
 *
 * Every length is in design points: the road is always `ROAD_WIDTH` wide here
 * and the component scales the whole drawing to the screen. A shorter road
 * keeps its width and squeezes along its length.
 */

import type { HazardPuzzleGoal } from '@mechanics';

import { rnd } from '@/theme/axm';

/** The width the road is drawn at; the component scales it to the screen. */
export const ROAD_WIDTH = 390;
/** The road's full height, and the shortest it is ever drawn. */
export const ROAD_HEIGHT = 430;
export const ROAD_MIN_HEIGHT = 303;

export type RoadKind = 'step' | 'lamp';

/**
 * How a piece shows: `laid` is earned, `gain` would be added by the gold half,
 * `loss` would be taken by it, `open` is still missing.
 */
export type RoadPieceState = 'laid' | 'gain' | 'loss' | 'open';

export interface RoadTotals {
    force: number;
    escape: number;
}

export interface RoadPiece {
    /** What lies there. On a road with one goal an open place is a step's mark. */
    kind: RoadKind;
    state: RoadPieceState;
    /** 0-based place, from his feet for a step and from the nearest lamp for a lamp. */
    index: number;
    x: number;
    y: number;
    scale: number;
    /** Degrees; a step points along the road. */
    turn: number;
    /** The left foot is the right one mirrored. */
    mirrored: boolean;
}

/** A point owed: a crossed-out step or lamp at the roadside. */
export interface RoadDebt {
    kind: RoadKind;
    state: Exclude<RoadPieceState, 'open'>;
    x: number;
    y: number;
}

interface Point {
    x: number;
    y: number;
}

// ---------------------------------------------------------------------------
// The road's line
// ---------------------------------------------------------------------------

/** The road's middle at full height, from his feet to the light. */
const LINE: readonly (readonly [number, number])[] = [[195, 418], [192, 342], [201, 262], [194, 187], [197, 130]];
/** Samples per stretch of the line. */
const SAMPLES = 24;
/** The part of the line the steps and lamps use. */
const FIRST = 0.1;
const LAST = 0.98;
/** How fast the pieces close up toward the light. */
const PERSPECTIVE = 1.42;
const STEP_MAX_SCALE = 1.75;
/** A step's drawn length, so two never touch. */
const STEP_LENGTH = 19;

export interface RoadLine {
    /** The line itself, sampled. */
    points: readonly Point[];
    length: number;
    /** Height against the full road, 0 to 1. */
    squeeze: number;
}

const catmullRom = (a: number, b: number, c: number, d: number, t: number): number =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** The road's line at a height, clamped to what the road can be drawn at. */
export function roadLine(height: number): RoadLine {
    const squeeze = Math.min(ROAD_HEIGHT, Math.max(ROAD_MIN_HEIGHT, height)) / ROAD_HEIGHT;
    const pts = LINE.map(([x, y]) => ({ x, y: y * squeeze }));
    const padded = [pts[0]!, ...pts, pts[pts.length - 1]!];
    const points: Point[] = [];
    for (let i = 1; i < padded.length - 2; i++) {
        const [a, b, c, d] = [padded[i - 1]!, padded[i]!, padded[i + 1]!, padded[i + 2]!];
        for (let k = 0; k < SAMPLES; k++) {
            const t = k / SAMPLES;
            points.push({ x: catmullRom(a.x, b.x, c.x, d.x, t), y: catmullRom(a.y, b.y, c.y, d.y, t) });
        }
    }
    points.push(pts[pts.length - 1]!);
    let length = 0;
    for (let i = 1; i < points.length; i++) length += Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y);
    return { points, length, squeeze };
}

/** The point a share `v` (0 to 1) of the way along the line, and the way it heads. */
export function pointOnRoad(line: RoadLine, v: number): Point & { heading: number } {
    const { points } = line;
    let left = Math.min(1, Math.max(0, v)) * line.length;
    for (let i = 1; i < points.length; i++) {
        const a = points[i - 1]!;
        const b = points[i]!;
        const stretch = Math.hypot(b.x - a.x, b.y - a.y);
        if (left <= stretch || i === points.length - 1) {
            const f = stretch === 0 ? 0 : Math.min(1, left / stretch);
            return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, heading: Math.atan2(b.y - a.y, b.x - a.x) };
        }
        left -= stretch;
    }
    return { ...points[0]!, heading: -Math.PI / 2 };
}

/** Half the road's width a share `v` of the way along. */
export const roadHalfWidth = (v: number): number => 126 - 98 * Math.pow(Math.min(1, Math.max(0, v)), 0.78);

/** The size of a roadside thing a share `v` of the way along, on this line. */
export const roadScale = (line: RoadLine, v: number): number =>
    (1.6 - Math.pow(Math.min(1, Math.max(0, v)), 0.75)) * Math.max(0.72, line.squeeze);

/** The share of the line at a share `q` (0 to 1) of the goal: places close up toward the light. */
export const roadShare = (q: number): number =>
    FIRST + (1 - Math.pow(1 - Math.min(1, Math.max(0, q)), PERSPECTIVE)) * (LAST - FIRST);

/** Where he stands having walked a share `walked` (0 to 1) of the road: at its foot, then up it. */
export function roadStand(line: RoadLine, walked: number): Point {
    const w = Math.min(1, Math.max(0, walked));
    const { x, y } = pointOnRoad(line, roadShare(w) - FIRST * Math.pow(1 - w, 8));
    return { x, y };
}

// ---------------------------------------------------------------------------
// The pieces
// ---------------------------------------------------------------------------

/** One goal for both, or FORCE and ESCAPE apart. */
export const roadGoals = (goal: HazardPuzzleGoal): { steps: number; lamps: number; shared: boolean } =>
    typeof goal === 'number' ? { steps: goal, lamps: goal, shared: true } : { steps: goal[0], lamps: goal[1], shared: false };

function stepAt(line: RoadLine, i: number, need: number): Omit<RoadPiece, 'kind' | 'state' | 'index'> {
    const v = roadShare((i + 0.5) / need);
    const at = pointOnRoad(line, v);
    const room = line.length * (roadShare((i + 1) / need) - roadShare(i / need));
    const scale = Math.min(STEP_MAX_SCALE, (room / STEP_LENGTH) * 1.3);
    const right = i % 2 === 1;
    const aside = Math.min(roadHalfWidth(v) * 0.42, 15 * scale);
    return { x: at.x + (right ? aside : -aside), y: at.y, scale, turn: (at.heading * 180) / Math.PI + 90, mirrored: right };
}

/** A roadside lamp: nearest first, left then right. */
function lampAt(line: RoadLine, j: number, need: number): Omit<RoadPiece, 'kind' | 'state' | 'index'> {
    const v = roadShare((j + 0.5) / need);
    const at = pointOnRoad(line, v);
    const scale = 1.12 * roadScale(line, v);
    const side = j % 2 === 1 ? 1 : -1;
    const out = roadHalfWidth(v) - 6 * roadScale(line, v);
    return { x: at.x + side * out, y: at.y - 18 * Math.max(0.8, line.squeeze) * scale, scale, turn: 0, mirrored: false };
}

/** A lamp standing on the road itself, where one goal takes both. */
function lampOnRoad(line: RoadLine, place: number, need: number): Omit<RoadPiece, 'kind' | 'state' | 'index'> {
    const at = pointOnRoad(line, roadShare((place + 0.5) / need));
    const room = line.length * (roadShare((place + 1) / need) - roadShare(place / need));
    return { x: at.x, y: at.y, scale: Math.min(1, Math.max(0.3, room / 20)), turn: 0, mirrored: false };
}

/** One track's piece states: `now` earned, `next` with the gold half in. */
function trackStates(need: number, now: number, next: number): RoadPieceState[] {
    const a = Math.min(need, Math.max(0, now));
    const b = Math.min(need, Math.max(0, next));
    return Array.from({ length: need }, (_, i) => (i < a && i < b ? 'laid' : i < b ? 'gain' : i < a ? 'loss' : 'open'));
}

/**
 * What fills each place of a one-goal road, from his feet: steps from the near
 * end, lamps from the far one. A total below zero takes from the other, so the
 * road is whole exactly when the two add up to the goal.
 */
function sharedFill(need: number, { force, escape }: RoadTotals): (RoadKind | null)[] {
    const steps = Math.min(need, Math.max(0, escape < 0 ? force + escape : force));
    const lamps = Math.min(need - steps, Math.max(0, force < 0 ? escape + force : escape));
    return Array.from({ length: need }, (_, i) => (i < steps ? 'step' : i >= need - lamps ? 'lamp' : null));
}

/**
 * Every piece on the road, near to far: one per point of each goal, whether it
 * is there, would come, would go, or is still missing.
 */
export function roadPieces(line: RoadLine, goal: HazardPuzzleGoal, now: RoadTotals, gain: RoadTotals = { force: 0, escape: 0 }): RoadPiece[] {
    const next = { force: now.force + gain.force, escape: now.escape + gain.escape };
    const need = roadGoals(goal);
    if (!need.shared) {
        return [
            ...trackStates(need.steps, now.force, next.force)
                .map((state, i): RoadPiece => ({ kind: 'step', state, index: i, ...stepAt(line, i, need.steps) })),
            ...trackStates(need.lamps, now.escape, next.escape)
                .map((state, j): RoadPiece => ({ kind: 'lamp', state, index: j, ...lampAt(line, j, need.lamps) })),
        ];
    }
    const before = sharedFill(need.steps, now);
    const after = sharedFill(need.steps, next);
    return before.map((had, i): RoadPiece => {
        const will = after[i]!;
        const kind = will ?? had ?? 'step';
        const state: RoadPieceState = will === null ? (had === null ? 'open' : 'loss') : will === had ? 'laid' : 'gain';
        return {
            kind,
            state,
            index: kind === 'step' ? i : need.steps - 1 - i,
            ...(kind === 'step' ? stepAt(line, i, need.steps) : lampOnRoad(line, i, need.steps)),
        };
    });
}

/** How many owed pieces stand in one roadside row. */
const DEBT_ROW = 3;
/** How far the lowest row stands above the road's foot, clear of the counts there. */
const DEBT_FOOT = 48;

/** One crossed-out piece per point owed: lamps on the left of his feet, steps on the right. */
export function roadDebts(line: RoadLine, now: RoadTotals, gain: RoadTotals = { force: 0, escape: 0 }): RoadDebt[] {
    const owed = (total: number, change: number, kind: RoadKind): RoadDebt[] => {
        const a = Math.max(0, -total);
        const b = Math.max(0, -(total + change));
        return Array.from({ length: Math.max(a, b) }, (_, i): RoadDebt => {
            const aside = 15 + (i % DEBT_ROW) * 24;
            return {
                kind,
                state: i < a && i < b ? 'laid' : i < b ? 'gain' : 'loss',
                x: kind === 'lamp' ? aside : ROAD_WIDTH - aside,
                y: ROAD_HEIGHT * line.squeeze - DEBT_FOOT - Math.floor(i / DEBT_ROW) * 28,
            };
        });
    };
    return [...owed(now.escape, gain.escape, 'lamp'), ...owed(now.force, gain.force, 'step')];
}

// ---------------------------------------------------------------------------
// How far he gets
// ---------------------------------------------------------------------------

/**
 * How far up the road he walks once it is confirmed, 0 at his feet to 1 at the
 * light: to the light when the goal is met, else to where his steps end or the
 * first dark lamp, whichever is nearer. With one goal for both that is where
 * the steps stop and the gap begins.
 */
export function roadStop(goal: HazardPuzzleGoal, totals: RoadTotals): number {
    const need = roadGoals(goal);
    if (need.shared) {
        const places = sharedFill(need.steps, totals);
        return places.includes(null) ? places.filter((kind) => kind === 'step').length / need.steps : 1;
    }
    const steps = Math.min(need.steps, Math.max(0, totals.force));
    const lit = Math.min(need.lamps, Math.max(0, totals.escape));
    const firstDark = lit < need.lamps ? (lit + 0.5) / need.lamps : 1;
    return Math.min(steps / need.steps, firstDark);
}

// ---------------------------------------------------------------------------
// The ground
// ---------------------------------------------------------------------------

const p1 = (n: number): string => n.toFixed(1);

/** The road's own shape: wide at his feet, narrow at the light. */
export function roadShape(line: RoadLine): string {
    const edge = (side: 1 | -1): string[] =>
        Array.from({ length: 31 }, (_, i) => {
            const v = i / 30;
            const at = pointOnRoad(line, v);
            return `${p1(at.x + side * roadHalfWidth(v))} ${p1(at.y)}`;
        });
    return `M${edge(-1).join('L')}L${edge(1).reverse().join('L')}Z`;
}

/** The cobbles, one path so the whole road is a handful of nodes. The same road every time. */
export function roadCobbles(line: RoadLine, count = 130): string {
    let k0 = 0;
    const roll = (): number => rnd(k0++, 11);
    let d = '';
    for (let i = 0; i < count; i++) {
        const v = roll();
        const at = pointOnRoad(line, v);
        const x = at.x + (roll() * 2 - 1) * (roadHalfWidth(v) - 6);
        const k = roadScale(line, v);
        const rx = 5 * k;
        const ry = 2.8 * k;
        d += `M${p1(x - rx)} ${p1(at.y)}a${p1(rx)} ${p1(ry)} 0 1 0 ${p1(2 * rx)} 0a${p1(rx)} ${p1(ry)} 0 1 0 ${p1(-2 * rx)} 0`;
    }
    return d;
}

/** The light at the road's end. */
export const roadLight = (line: RoadLine): Point & { r: number } => ({
    ...line.points[line.points.length - 1]!,
    r: 34 * Math.max(0.8, line.squeeze),
});
