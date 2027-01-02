/**
 * The altarpiece's measures: how the Character screen shares its height out,
 * the shape of the big arch, where the pilgrim stands in it, and which of the
 * experience beads round it are lit. Numbers only, no drawing.
 */

import type { PlayerPortraitEntry } from '@/assets/images/portraits';

/** Beads round the arch: half up each side. */
export const BEAD_COUNT = 36;
export const BEAD_RADIUS = 4;
/** How far outside the arch's edge the beads run, and the room they need beside it. */
const BEAD_OFFSET = 11;
export const BEAD_MARGIN = 18;

/** The level medallion, and how much of it hangs into the arch's point. */
export const MEDALLION = 46;
const MEDALLION_OVERLAP = 9;

/** The name and the experience line at the arch's foot. */
export const NAME_BAND = 58;
/** Air kept between the figure and the gold edge. */
const FIGURE_AIR = 4;
/** A standing figure's feet, above the arch's foot. */
const FEET = 8;

/** Fixed rows, in points; the screen draws each at exactly this height. */
export const ROWS = {
    padTop: 6,
    gap: 10,
    vitae: 38,
    stats: 94,
    ascend: 44,
    chips: 28,
    padBottom: 6,
} as const;

/** The tab dock's height, for the one frame before the page is measured. */
export const DOCK_ROOM = 76;
/** The same for the slate bar, which stands taller. */
export const SLATE_DOCK_ROOM = 82;
/** The scroll view's own foot under the page's last row (`ScreenBg`). */
export const SCROLL_FOOT = 20;
/** The two lines of type a small arch stacks, in points at the designed text size. */
const STAT_TYPE = 48;
/** Slate's VITAE line of type, its Ascend label's line and the block's room round it (pt). */
const SLATE_VITAE_TYPE = 19;
const SLATE_ASCEND_LINE = 22;
const SLATE_ASCEND_PAD = 16;
/** The gap between two small arches. */
export const STAT_GAP = 8;

const WIDEST = 320;
const LEAST_HEIGHT = 200;
/** The arch is never taller than this times its width, nor squatter than the other. */
const TALLEST = 1.36;
const SQUATTEST = 1.15;

export interface Rect { x: number; y: number; width: number; height: number }

export interface AltarpieceRoom {
    /** The page: the window above the dock. */
    width: number;
    height: number;
    insetTop: number;
    /** The player's text size step (1 when absent). */
    textScale?: number;
    /** Whether an affliction or a blessing needs a row of chips. */
    hasEffects: boolean;
    /** True in slate, whose VITAE line and Ascend block grow with the text. */
    slate?: boolean;
}

export interface AltarpieceLayout {
    /** The width of the VITAE bar, the row of small arches and the Ascend bar. */
    column: number;
    archWidth: number;
    archHeight: number;
    /** The arch's top edge below the medallion's top. */
    archTop: number;
    statWidth: number;
    /** The three small arches, in the page's own coordinates, unscrolled. */
    stats: readonly Rect[];
    /** Everything drawn, top inset and foot included, before any second row of chips. */
    total: number;
}

/**
 * How the screen shares its height. The rows under the arch are fixed and the
 * arch takes what is left, so a phone shows the whole of it without scrolling.
 * The Ascend bar's room is kept when it is absent, so the arch does not change
 * size the moment a point is spent.
 */
export function altarpieceLayout({ width, height, insetTop, hasEffects, textScale = 1, slate = false }: AltarpieceRoom): AltarpieceLayout {
    // The small arches grow by what their type grows, so a large text size stays inside them.
    const grown = Math.max(0, textScale - 1);
    const r: Record<keyof typeof ROWS, number> = { ...ROWS, stats: ROWS.stats + Math.ceil(STAT_TYPE * grown) };
    if (slate && grown > 0) {
        r.vitae = ROWS.vitae + Math.ceil(SLATE_VITAE_TYPE * grown);
        // Larger words break the Ascend block onto a second line.
        r.ascend = 2 * Math.ceil(SLATE_ASCEND_LINE * textScale) + SLATE_ASCEND_PAD;
    }
    const column = Math.floor(Math.min(WIDEST, width - (BEAD_MARGIN + 10) * 2));
    const archTop = MEDALLION - MEDALLION_OVERLAP;
    const fixed = insetTop + r.padTop + archTop + r.gap + r.vitae + r.gap + r.stats + r.gap + r.ascend
        + (hasEffects ? r.gap + r.chips : 0) + r.padBottom + SCROLL_FOOT;
    const archHeight = Math.max(LEAST_HEIGHT, Math.min(Math.floor(column * TALLEST), Math.floor(height - fixed)));
    const archWidth = Math.min(column, Math.floor(archHeight / SQUATTEST));
    const statWidth = Math.floor((column - STAT_GAP * 2) / 3);
    const statsTop = insetTop + r.padTop + archTop + archHeight + r.gap + r.vitae + r.gap;
    const statsLeft = (width - (statWidth * 3 + STAT_GAP * 2)) / 2;
    return {
        column,
        archWidth,
        archHeight,
        archTop,
        statWidth,
        stats: [0, 1, 2].map((i) => ({ x: statsLeft + i * (statWidth + STAT_GAP), y: statsTop, width: statWidth, height: r.stats })),
        total: fixed + archHeight,
    };
}

/** How far below its point the arch's curve meets its straight sides. */
export const bigArchRise = (width: number): number => width * 0.42;

/** The left curve as a cubic, from the shoulder to the point. */
function leftCurve(width: number): readonly [number, number][] {
    const rise = bigArchRise(width);
    return [[0, rise], [0, rise * 0.7], [width * 0.12, rise * 0.42], [width / 2, 0]];
}

function onCurve(p: readonly [number, number][], t: number): [number, number] {
    const u = 1 - t;
    const at = (k: 0 | 1) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k];
    return [at(0), at(1)];
}

/** The arch's outline as an SVG path, moved by `dx`, `dy`. */
export function bigArchPath(width: number, height: number, dx = 0, dy = 0): string {
    const [a, b, c, d] = leftCurve(width);
    const p = (x: number, y: number) => `${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}`;
    return [
        `M ${p(0, height)}`,
        `L ${p(a[0], a[1])}`,
        `C ${p(b[0], b[1])} ${p(c[0], c[1])} ${p(d[0], d[1])}`,
        `C ${p(width - c[0], c[1])} ${p(width - b[0], b[1])} ${p(width - a[0], a[1])}`,
        `L ${p(width, height)}`,
        'Z',
    ].join(' ');
}

/** Half the arch's inner width at a height `y` below its point (0 above it). */
export function archHalfWidth(width: number, y: number): number {
    if (y <= 0) return 0;
    if (y >= bigArchRise(width)) return width / 2;
    const curve = leftCurve(width);
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i += 1) {
        const mid = (low + high) / 2;
        if (onCurve(curve, mid)[1] > y) low = mid;
        else high = mid;
    }
    return width / 2 - onCurve(curve, (low + high) / 2)[0];
}

/**
 * The beads' centres, in the arch's own coordinates: from the foot of the left
 * side, up over the point (with a gap for the medallion) and down the right.
 */
export function beadPoints(width: number, height: number): readonly { x: number; y: number }[] {
    const curve = leftCurve(width);
    const line: [number, number][] = [[-BEAD_OFFSET, height - BEAD_RADIUS], [-BEAD_OFFSET, curve[0][1]]];
    const medallionY = MEDALLION_OVERLAP - MEDALLION / 2;
    const clear = MEDALLION / 2 + BEAD_RADIUS + 5;
    for (let i = 1; i <= 80; i += 1) {
        const [x, y] = onCurve(curve, i / 80);
        const [px, py] = onCurve(curve, (i - 1) / 80);
        const length = Math.hypot(x - px, y - py) || 1;
        // The outside of a line climbing rightward is up and to its left.
        const out: [number, number] = [x + ((y - py) / length) * BEAD_OFFSET, y - ((x - px) / length) * BEAD_OFFSET];
        if (Math.hypot(out[0] - width / 2, out[1] - medallionY) < clear) break;
        line.push(out);
    }
    const steps = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
    const whole = steps.reduce((a, b) => a + b, 0);
    const side = BEAD_COUNT / 2;
    const left = Array.from({ length: side }, (_, i) => {
        let ahead = (whole * i) / (side - 1);
        let at = 0;
        while (at < steps.length - 1 && ahead > steps[at]) {
            ahead -= steps[at];
            at += 1;
        }
        const share = Math.min(1, ahead / steps[at]);
        return {
            x: line[at][0] + (line[at + 1][0] - line[at][0]) * share,
            y: line[at][1] + (line[at + 1][1] - line[at][1]) * share,
        };
    });
    return [...left, ...left.map((p) => ({ x: width - p.x, y: p.y })).reverse()];
}

/** How many beads are lit: the share of the level earned, the last only when all of it is. */
export function beadsLit(xp: number, xpMax: number): number {
    if (!(xpMax > 0)) return 0;
    return Math.floor(Math.max(0, Math.min(1, xp / xpMax)) * BEAD_COUNT + 1e-9);
}

/** The picture's box in the arch: where its own corner goes, and its size. */
export type Placement = Rect;

/**
 * Where a portrait goes in an arch: as large as its box allows, resting by its
 * pose, and made smaller until no part of the figure crosses the arch's edge.
 */
export function placeFigure(portrait: Pick<PlayerPortraitEntry, 'pose' | 'figure'>, width: number, height: number): Placement {
    const { figure, pose } = portrait;
    const reach = figure.bands.filter((b): b is readonly [number, number] => b !== null);
    const left = Math.min(...reach.map((b) => b[0]));
    const right = Math.max(...reach.map((b) => b[1]));
    const tall = figure.bottom - figure.top;
    // The figure's box, in the design's proportions: 272 by 352 in an arch 280 by 370.
    const largest = Math.min((height * 352) / 370 / tall, (width * 272) / 280 / ((right - left) * figure.aspect));
    for (let size = largest; size > largest * 0.3; size -= largest * 0.01) {
        const pictureW = size * figure.aspect;
        const lowest = pose === 'standing' ? height - FEET - figure.bottom * size : height - NAME_BAND - figure.bottom * size;
        const middle = height * 0.5 - ((figure.top + figure.bottom) / 2) * size;
        // A flying figure may sink from the middle to find room under the point.
        const drop = pose === 'flying' ? Math.max(0, lowest - middle) : 0;
        const start = pose === 'flying' ? Math.min(middle, lowest) : lowest;
        for (let sunk = 0; sunk <= drop; sunk += 4) {
            const y = start + sunk;
            let from = -Infinity;
            let to = Infinity;
            figure.bands.forEach((band, i) => {
                if (!band) return;
                const half = archHalfWidth(width, y + (Math.max(figure.top, i / figure.bands.length)) * size) - FIGURE_AIR;
                from = Math.max(from, width / 2 - half - band[0] * pictureW);
                to = Math.min(to, width / 2 + half - band[1] * pictureW);
            });
            if (from <= to) {
                const centred = width / 2 - ((left + right) / 2) * pictureW;
                return { x: Math.min(to, Math.max(from, centred)), y, width: pictureW, height: size };
            }
        }
    }
    throw new Error('a portrait that fits no arch: its measures are not those of a cut-out figure');
}
