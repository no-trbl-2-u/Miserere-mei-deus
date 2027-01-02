/**
 * The card's stone frame, drawn in three parts behind the face's three rows
 * (name band, painting, PAID line), so the window's edge always lies round the
 * painting however tall the rows are. The kit's `SlatePiece` holds its window
 * at a fixed distance from the card's edges, which a face's rows do not.
 *
 * Inputs: `part`, and the face's `width` (the frame's thickness follows it).
 * Put it first inside a row: it fills the row and bleeds over the face's frame
 * line. Output: images and no words, silent to a screen reader and to touch.
 */

import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { PAINTED, STONES } from '@/assets/images/slate';
import { Image } from '@/lib/platform/image';
import { useTheme } from '@/theme/slate';
import { cardStoneScale, FACE_LINE } from './slate-face';

const { w: W, h: H } = PAINTED['k3-card'];
/** The width of the piece's own sides, in its pixels. */
const SIDE = 108;
/** Points a stretched strip runs on under its neighbours, so no joint shows. */
const LAP = 1;

export type SlabPart = 'head' | 'art' | 'foot';

/** A run of the piece's rows, and where it lies in its part: fixed at an end, or stretched between. */
interface Run { from: number; to: number; top?: number; bottom?: number; fixed: boolean }

/** The stretched runs come first, so the fixed ones cover their laps. */
function runs(part: SlabPart, k: number): readonly Run[] {
    const at = (from: number, to: number, edge: 'top' | 'bottom'): Run => ({ from, to, [edge]: 0, fixed: true });
    const between = (from: number, to: number, top: number, bottom: number): Run => ({ from, to, top: top * k - LAP, bottom: bottom * k - LAP, fixed: false });
    if (part === 'head') return [between(80, 165, 80, 0), at(0, 80, 'top')];
    if (part === 'art') return [between(215, 659, 50, 101), at(165, 215, 'top'), at(659, 760, 'bottom')];
    return [between(760, 770, 0, H - 770), at(770, H, 'bottom')];
}

const COLUMNS = [
    { from: SIDE, to: W - SIDE, side: 'middle' },
    { from: 0, to: SIDE, side: 'left' },
    { from: W - SIDE, to: W, side: 'right' },
] as const;

export function SlateCardSlab({ part, width }: { part: SlabPart; width: number }) {
    const source = STONES[useTheme().stone.set]['k3-card'];
    const k = cardStoneScale(width);
    return (
        <View style={[styles.slab, part === 'head' && styles.over, part === 'foot' && styles.under]} pointerEvents="none" testID={`card-slab-${part}`}>
            {runs(part, k).flatMap((run) => COLUMNS.map((column) => {
                const across: ViewStyle = column.side === 'left' ? { left: 0, width: SIDE * k }
                    : column.side === 'right' ? { right: 0, width: SIDE * k }
                        : { left: SIDE * k - LAP, right: SIDE * k - LAP };
                const down: ViewStyle = run.fixed ? { top: run.top, bottom: run.bottom, height: (run.to - run.from) * k } : { top: run.top, bottom: run.bottom };
                const cw = column.to - column.from;
                const rh = run.to - run.from;
                return (
                    <View key={`${run.from}-${column.side}`} style={[styles.cell, across, down]}>
                        <Image
                            accessible={false}
                            importantForAccessibility="no"
                            source={source}
                            contentFit="fill"
                            transition={0}
                            style={{
                                position: 'absolute',
                                width: `${(W / cw) * 100}%`, left: `${(-column.from / cw) * 100}%`,
                                height: `${(H / rh) * 100}%`, top: `${(-run.from / rh) * 100}%`,
                            }}
                        />
                    </View>
                );
            }))}
        </View>
    );
}

const styles = StyleSheet.create({
    slab: { position: 'absolute', top: 0, bottom: 0, left: -FACE_LINE, right: -FACE_LINE },
    over: { top: -FACE_LINE },
    under: { bottom: -FACE_LINE },
    cell: { position: 'absolute', overflow: 'hidden' },
});
