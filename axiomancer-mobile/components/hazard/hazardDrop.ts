/**
 * Pure helpers for the Hazard board's drag-and-drop: the drag payload and
 * controller shapes, rect hit-testing, die/card colour fit, native rect
 * measurement and the fanned-hand arch geometry. Extracted from
 * `HazardBoard` with no change.
 */

import type React from 'react';
import type { View } from 'react-native';

import type { HazardCardVM, HazardDieVM } from '@/state/presenters/hazard.engine';
import { HAZARD_TUNING } from '@mechanics';

export type DragPayload =
    | { type: 'card'; from: 'hand' | 'play'; uid: string; card: HazardCardVM }
    | { type: 'die'; dieId: string; die: HazardDieVM };

export interface DragController {
    /** Begin tracking a drag; the screen renders the ghost. */
    begin: (payload: DragPayload, x: number, y: number) => void;
    move: (x: number, y: number) => void;
    /** End the drag at (x, y); the board's drop logic runs. */
    end: (x: number, y: number) => void;
    /** Currently dragged payload (React state from the screen). */
    active: DragPayload | null;
}

export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export function rectContains(rect: Rect | null, x: number, y: number, pad = 0): boolean {
    if (!rect) return false;
    return (
        x >= rect.x - pad &&
        x <= rect.x + rect.width + pad &&
        y >= rect.y - pad &&
        y <= rect.y + rect.height + pad
    );
}

/** Whether any part of `a` is inside `b`. */
export function rectsMeet(a: Rect, b: Rect): boolean {
    return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** A die of colour `dieKind` can power `card` when the die is the wild gold
 *  die or matches the card's colour. Mirrors `dieCanPowerCard` in the engine. */
export function dieFits(dieKind: HazardDieVM['kind'], card: HazardCardVM): boolean {
    return dieKind === 'gold' || dieKind === card.kind;
}

export type MeasurableRef = React.RefObject<View | null>;

export function measureRect(ref: MeasurableRef): Promise<Rect | null> {
    return new Promise((resolve) => {
        const node = ref.current;
        if (!node) {
            resolve(null);
            return;
        }
        // `measure`'s page coords share the root-view origin with the gesture's
        // absoluteX/Y. `measureInWindow` does not on Android edge-to-edge: it
        // reads a status bar's height too high, so the lower half of a staged
        // card missed every die drop.
        node.measure((_x, _y, width, height, pageX, pageY) => resolve({ x: pageX, y: pageY, width, height }));
    });
}

export interface HandFan {
    /** Negative left margin between neighbouring hand cards. */
    overlap: number;
    /** Index of the hand's centre (may be fractional). */
    mid: number;
    /** Vertical lift per step from the centre. */
    archLift: number;
    /** Rotation in degrees per step from the centre. */
    archRotate: number;
}

/** Fan geometry for a hand of `n` cards. Always arched so the hand never
 *  renders as a flat line; tightened a touch once the hand grows past the cap. */
export function handFan(n: number): HandFan {
    const ARCH = HAZARD_TUNING.hand;
    const archScale = n > ARCH.tightenAbove ? ARCH.tightenScale : 1;
    return {
        overlap: n > 6 ? 56 : n > 4 ? 42 : 24,
        mid: (n - 1) / 2,
        archLift: ARCH.archLiftPerStep * archScale,
        archRotate: ARCH.archRotatePerStep * archScale,
    };
}
