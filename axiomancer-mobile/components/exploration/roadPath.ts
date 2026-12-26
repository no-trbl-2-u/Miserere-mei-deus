/**
 * The line a road is drawn on: straight between its two places, or bent
 * through the points its map layout names (`MapLayout.bends`) so it stays
 * clear of a place it does not join. Pure geometry, in sheet units.
 *
 * A bent road is one smooth curve through its points: a cubic segment between
 * each pair, with the tangent at a point set by its neighbours, so the road
 * leans round a place and never kinks. `points` samples the drawn line, for
 * anything that has to sit on the road or measure how near it passes.
 */

export interface RoadPoint { x: number; y: number }

/** One drawn road. */
export interface RoadPath {
    /** Cubic segments, end to end; empty for a straight road. */
    segments: readonly { from: RoadPoint; c1: RoadPoint; c2: RoadPoint; to: RoadPoint }[];
    /** The drawn line, sampled in order from the road's start to its end. */
    points: readonly RoadPoint[];
    /** The drawn line's length. */
    length: number;
}

/** Samples taken on each cubic segment: a sheet unit apart or finer on any Act 1 road. */
const SAMPLES = 48;

const distance = (a: RoadPoint, b: RoadPoint): number => Math.hypot(b.x - a.x, b.y - a.y);

function lengthOf(points: readonly RoadPoint[]): number {
    let total = 0;
    for (let i = 1; i < points.length; i++) total += distance(points[i - 1]!, points[i]!);
    return total;
}

/**
 * The road from `a` to `b` through `bends`, in order from `a`.
 *
 * @param bends - the points the road passes through; none draws it straight.
 */
export function roadPathOf(a: RoadPoint, b: RoadPoint, bends: readonly RoadPoint[] = []): RoadPath {
    if (bends.length === 0) return { segments: [], points: [a, b], length: distance(a, b) };
    const p = [a, ...bends, b];
    const last = p.length - 1;
    const d = p.slice(1).map((q, i) => distance(p[i]!, q));
    // The tangent at each point, per unit of distance: at a bend, the slopes on
    // its two sides weighed by the nearer; at an end, whatever leaves the end
    // of the curve unbent.
    const slope = (i: number, k: 'x' | 'y') => (p[i + 1]![k] - p[i]![k]) / d[i]!;
    const at = (k: 'x' | 'y'): number[] => {
        const m = p.map((_, i) => (i === 0 || i === last
            ? 0
            : (slope(i - 1, k) * d[i]! + slope(i, k) * d[i - 1]!) / (d[i - 1]! + d[i]!)));
        m[0] = (3 * slope(0, k) - m[1]!) / 2;
        m[last] = (3 * slope(last - 1, k) - m[last - 1]!) / 2;
        return m;
    };
    const mx = at('x');
    const my = at('y');
    const segments = d.map((len, i) => ({
        from: p[i]!,
        c1: { x: p[i]!.x + (mx[i]! * len) / 3, y: p[i]!.y + (my[i]! * len) / 3 },
        c2: { x: p[i + 1]!.x - (mx[i + 1]! * len) / 3, y: p[i + 1]!.y - (my[i + 1]! * len) / 3 },
        to: p[i + 1]!,
    }));
    const points: RoadPoint[] = [a];
    for (const s of segments) {
        for (let j = 1; j <= SAMPLES; j++) {
            const u = j / SAMPLES;
            const w = 1 - u;
            const blend = (k: 'x' | 'y') =>
                w * w * w * s.from[k] + 3 * w * w * u * s.c1[k] + 3 * w * u * u * s.c2[k] + u * u * u * s.to[k];
            points.push({ x: blend('x'), y: blend('y') });
        }
    }
    return { segments, points, length: lengthOf(points) };
}

/** The point `fraction` (0 to 1) of the way along the drawn road, by length. */
export function pointAlong(road: RoadPath, fraction: number): RoadPoint {
    let left = Math.min(1, Math.max(0, fraction)) * road.length;
    for (let i = 1; i < road.points.length; i++) {
        const a = road.points[i - 1]!;
        const b = road.points[i]!;
        const step = distance(a, b);
        if (left <= step && step > 0) {
            const t = left / step;
            return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        }
        left -= step;
    }
    return road.points[road.points.length - 1]!;
}

/** How near the drawn road passes to `place`. */
export function clearanceFrom(road: RoadPath, place: RoadPoint): number {
    let nearest = Infinity;
    for (let i = 1; i < road.points.length; i++) {
        const a = road.points[i - 1]!;
        const b = road.points[i]!;
        const len2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
        const t = len2 === 0 ? 0 : Math.min(1, Math.max(0, ((place.x - a.x) * (b.x - a.x) + (place.y - a.y) * (b.y - a.y)) / len2));
        nearest = Math.min(nearest, Math.hypot(a.x + (b.x - a.x) * t - place.x, a.y + (b.y - a.y) * t - place.y));
    }
    return nearest;
}
