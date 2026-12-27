/**
 * An icon as a grid of ink, for tests that compare shapes and not colours.
 *
 * Path data is flattened to straight edges and sampled inside each pixel, so a
 * mask holds how much of the pixel the mark covers (0 to 1): what the icon
 * looks like in one ink at that size. Every path command is read, so a sign
 * swapped for any drawn or library icon can still be measured.
 */

type Point = readonly [number, number];

const ARITY: Readonly<Record<string, number>> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
/** Straight pieces per curve: far finer than a pixel at any size an icon is drawn. */
const STEPS = 16;
/** Sample points per pixel side. */
const SAMPLES = 8;

/** Path data as `[command, numbers]` rows, an implied repeat written out. */
function commands(d: string): [string, number[]][] {
    const out: [string, number[]][] = [];
    let at = 0;
    const skip = () => { while (at < d.length && /[\s,]/.test(d[at])) at += 1; };
    const read = (pattern: RegExp): string => {
        skip();
        const hit = pattern.exec(d.slice(at));
        if (hit === null) throw new Error(`path data not understood at ${at}: "${d.slice(at, at + 12)}"`);
        at += hit[0].length;
        return hit[0];
    };
    let command = '';
    for (skip(); at < d.length; skip()) {
        if (/[a-z]/i.test(d[at])) {
            command = d[at];
            at += 1;
        } else if (command === 'M' || command === 'm') {
            command = command === 'M' ? 'L' : 'l';
        } else if (command === '' || /z/i.test(command)) {
            throw new Error(`path data has a number and no command at ${at}`);
        }
        const arity = ARITY[command.toUpperCase()];
        if (arity === undefined) throw new Error(`path command not understood: "${command}"`);
        const args: number[] = [];
        for (let i = 0; i < arity; i += 1) {
            // An arc's two flags may be written with nothing between them.
            const flag = arity === 7 && (i === 3 || i === 4);
            args.push(Number(read(flag ? /^[01]/ : /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i)));
        }
        out.push([command, args]);
    }
    return out;
}

/** An arc's points, from the end-point form path data uses (SVG 1.1, F.6.5). */
function arc(from: Point, args: readonly number[], to: Point): Point[] {
    const [rawX, rawY, turn, large, sweep] = args;
    let rx = Math.abs(rawX);
    let ry = Math.abs(rawY);
    if (rx === 0 || ry === 0) return [to];
    const cos = Math.cos((turn * Math.PI) / 180);
    const sin = Math.sin((turn * Math.PI) / 180);
    const dx = (from[0] - to[0]) / 2;
    const dy = (from[1] - to[1]) / 2;
    const x = cos * dx + sin * dy;
    const y = cos * dy - sin * dx;
    const grow = Math.sqrt(Math.max(1, (x / rx) ** 2 + (y / ry) ** 2));
    rx *= grow;
    ry *= grow;
    const under = (rx * y) ** 2 + (ry * x) ** 2;
    const reach = under === 0 ? 0 : Math.sqrt(Math.max(0, (rx * ry) ** 2 / under - 1)) * (large === sweep ? -1 : 1);
    const cx = (reach * rx * y) / ry;
    const cy = (-reach * ry * x) / rx;
    const start = Math.atan2((y - cy) / ry, (x - cx) / rx);
    let swept = Math.atan2((-y - cy) / ry, (-x - cx) / rx) - start;
    if (sweep === 1 && swept < 0) swept += 2 * Math.PI;
    if (sweep === 0 && swept > 0) swept -= 2 * Math.PI;
    const midX = (from[0] + to[0]) / 2;
    const midY = (from[1] + to[1]) / 2;
    return Array.from({ length: STEPS }, (_, i): Point => {
        const angle = start + (swept * (i + 1)) / STEPS;
        const ax = cx + rx * Math.cos(angle);
        const ay = cy + ry * Math.sin(angle);
        return [midX + cos * ax - sin * ay, midY + sin * ax + cos * ay];
    });
}

/** A curve's points through its control points, by repeated halving of the hull. */
function curve(hull: readonly Point[]): Point[] {
    return Array.from({ length: STEPS }, (_, i) => {
        const t = (i + 1) / STEPS;
        let row = [...hull];
        while (row.length > 1) {
            row = row.slice(1).map(([x, y], j): Point => [row[j][0] + (x - row[j][0]) * t, row[j][1] + (y - row[j][1]) * t]);
        }
        return row[0];
    });
}

/** Path data as closed outlines of straight edges. */
export function pathOutlines(d: string): Point[][] {
    const outlines: Point[][] = [];
    let at: Point = [0, 0];
    let start: Point = [0, 0];
    // The last curve's second control point, which S and T mirror.
    let control: Point | null = null;
    let last = '';
    for (const [command, args] of commands(d)) {
        const kind = command.toUpperCase();
        const relative = command !== kind;
        const [ox, oy] = relative ? at : [0, 0];
        const pointAt = (i: number): Point => [args[i] + ox, args[i + 1] + oy];
        const mirror = (kinds: string): Point =>
            control !== null && kinds.includes(last) ? [2 * at[0] - control[0], 2 * at[1] - control[1]] : at;
        let points: Point[] = [];
        let next: Point | null = null;
        switch (kind) {
            case 'M':
                start = pointAt(0);
                outlines.push([]);
                points = [start];
                break;
            case 'L':
                points = [pointAt(0)];
                break;
            case 'H':
                points = [[args[0] + ox, at[1]]];
                break;
            case 'V':
                points = [[at[0], args[0] + oy]];
                break;
            case 'C':
                next = pointAt(2);
                points = curve([at, pointAt(0), next, pointAt(4)]);
                break;
            case 'S':
                next = pointAt(0);
                points = curve([at, mirror('CS'), next, pointAt(2)]);
                break;
            case 'Q':
                next = pointAt(0);
                points = curve([at, next, pointAt(2)]);
                break;
            case 'T':
                next = mirror('QT');
                points = curve([at, next, pointAt(0)]);
                break;
            case 'A':
                points = arc(at, args, pointAt(5));
                break;
            default:
                points = [start];
        }
        // A close may be followed by a draw with no move: it goes on from the start point.
        if (kind !== 'M' && last === 'Z') outlines.push([start]);
        outlines[outlines.length - 1].push(...points);
        at = points[points.length - 1];
        control = next;
        last = kind;
    }
    return outlines;
}

/** How much of each pixel the paths cover at `px` by `px`, row by row, under the nonzero rule. */
export function iconMask(icon: { readonly viewBox: string; readonly ds: readonly string[] }, px: number): number[] {
    const [left, top, width, height] = icon.viewBox.split(/[\s,]+/).map(Number);
    const paths = icon.ds.map((d) =>
        pathOutlines(d).flatMap((outline) =>
            outline.map((point, i): [Point, Point] => [point, outline[(i + 1) % outline.length]]),
        ),
    );
    const inside = (x: number, y: number) =>
        paths.some((edges) => {
            let winding = 0;
            for (const [[x1, y1], [x2, y2]] of edges) {
                if (y1 <= y === y2 <= y) continue;
                if (x1 + ((y - y1) / (y2 - y1)) * (x2 - x1) > x) winding += y2 > y1 ? 1 : -1;
            }
            return winding !== 0;
        });
    const grid = px * SAMPLES;
    const mask = new Array<number>(px * px).fill(0);
    for (let row = 0; row < grid; row += 1) {
        for (let col = 0; col < grid; col += 1) {
            if (inside(left + ((col + 0.5) / grid) * width, top + ((row + 0.5) / grid) * height)) {
                mask[Math.floor(row / SAMPLES) * px + Math.floor(col / SAMPLES)] += 1 / SAMPLES ** 2;
            }
        }
    }
    return mask;
}

const ink = (mask: readonly number[]) => mask.reduce((sum, value) => sum + value, 0);

/**
 * How far apart two masks of one size are: the ink that is in one and not the
 * other, as a share of the lighter mark's ink. 0 is the same shape; 1 is as
 * much difference as the lighter mark has ink.
 */
export function maskDistance(a: readonly number[], b: readonly number[]): number {
    return a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0) / Math.min(ink(a), ink(b));
}
