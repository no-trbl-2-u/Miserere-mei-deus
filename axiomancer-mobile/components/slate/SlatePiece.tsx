/**
 * One painted piece of the theme's stone, filling the box it is put in.
 *
 * It draws behind: give it a positioned parent and put the words after it. It
 * learns its size from layout, so a box under 100 points gets smaller corners on
 * the next frame; pass `width` and `height` where they are known and the first
 * frame is right too.
 *
 * Inputs: `piece`, `scale` (points per pixel, when the piece's own is wrong for
 * the place), `bleed` (points the stone runs past the box on each side, for a
 * header whose ends hang off the screen), `width`, `height`, `testID`.
 * Output: nine images and no words, silent to a screen reader and to touch.
 */

import React, { useState } from 'react';
import { PixelRatio, StyleSheet, View, type DimensionValue } from 'react-native';

import { STONES, type PaintedPiece } from '@/assets/images/slate';
import { Image } from '@/lib/platform/image';
import { useTheme } from '@/theme/slate';
import { scaleIn, sliceOf, type Insets } from './pieces';

/** Points every strip runs on past its joint, so a tilted or half-pixel joint shows stone and not the ground. */
const LAP = 1;

/** One of an axis's three strips: where its cell lies along the axis, and where the whole image lies in that cell. */
interface Strip { near?: number; far?: number; length?: number; size: DimensionValue; offset: DimensionValue }

function strips(start: number, end: number, whole: number, k: number): readonly [Strip, Strip, Strip] {
    const near = PixelRatio.roundToNearestPixel(start * k);
    const far = PixelRatio.roundToNearestPixel(end * k);
    const middle = whole - start - end;
    return [
        { near: 0, length: near + LAP, size: whole * k, offset: 0 },
        { near, far, size: `${(whole / middle) * 100}%`, offset: `${(-start / middle) * 100}%` },
        { far: 0, length: far + LAP, size: whole * k, offset: far + LAP - whole * k },
    ];
}

/** Row and column of each strip, the middle first and the corners last: each lies over the lap of the one before. */
const CELLS = [[1, 1], [0, 1], [2, 1], [1, 0], [1, 2], [0, 0], [0, 2], [2, 0], [2, 2]] as const;

const lapped = (edge: number | undefined, strip: Strip): number | undefined => (edge === undefined || strip.length !== undefined ? edge : edge - LAP);

export function SlatePiece({ piece, scale, bleed, width, height, testID }: {
    piece: PaintedPiece;
    scale?: number;
    bleed?: Partial<Insets>;
    width?: number;
    height?: number;
    testID?: string;
}) {
    const source = STONES[useTheme().stone.set][piece];
    const [seen, setSeen] = useState<{ width: number; height: number } | null>(null);
    const art = sliceOf(piece);
    const k = scaleIn(piece, seen ?? { width, height }, scale);
    const rows = strips(art.top, art.bottom, art.h, k);
    const columns = strips(art.left, art.right, art.w, k);
    return (
        <View
            style={[
                StyleSheet.absoluteFill,
                bleed && { top: -(bleed.top ?? 0), right: -(bleed.right ?? 0), bottom: -(bleed.bottom ?? 0), left: -(bleed.left ?? 0) },
            ]}
            pointerEvents="none"
            testID={testID}
            onLayout={({ nativeEvent: { layout } }) => {
                setSeen((was) => (was && was.width === layout.width && was.height === layout.height ? was : { width: layout.width, height: layout.height }));
            }}
        >
            {CELLS.map(([r, c]) => {
                const y = rows[r];
                const x = columns[c];
                const inY = y.length === undefined ? LAP : 0;
                const inX = x.length === undefined ? LAP : 0;
                return (
                    <View
                        key={`${r}${c}`}
                        style={[styles.cell, { top: lapped(y.near, y), bottom: lapped(y.far, y), height: y.length, left: lapped(x.near, x), right: lapped(x.far, x), width: x.length }]}
                    >
                        <View style={{ position: 'absolute', top: inY, bottom: inY, left: inX, right: inX }}>
                            <Image
                                accessible={false}
                                importantForAccessibility="no"
                                source={source}
                                contentFit="fill"
                                transition={0}
                                style={{ position: 'absolute', width: x.size, left: x.offset, height: y.size, top: y.offset }}
                            />
                        </View>
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    cell: { position: 'absolute', overflow: 'hidden' },
});
