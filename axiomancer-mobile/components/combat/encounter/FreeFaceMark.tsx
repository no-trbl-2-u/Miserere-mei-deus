/**
 * The marks a FREE line wears in the card's top-left corner when one glyph and
 * one amount cannot say it. `freeFace` (`state/presenters/free-face.engine.ts`)
 * decides the mark; this file only draws it.
 *
 *   tile         two halves, left then right: dark with an ivory glyph, ivory
 *                with a dark glyph, the amount beside each
 *   hex          an ivory hexagon: one amount, or `n|m` for one or the other;
 *                two small ivory hexagons, one per amount, for both
 *   multiplier   the keyword's glyph with a small hexagon in the colour of the
 *                PAID line's boxed number
 *
 * On a stone face the mark stands on a small stone tag: the words' ink where it
 * was ivory on black, and the ivory half of a tile turned to that ink.
 *
 * No screen explains a mark beside the card: the rules glossary in Settings does.
 * Every mark says the FREE line word for word to a screen reader. A card whose
 * mark is none of these keeps the pill `CombatCardFace` draws.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Polygon } from 'react-native-svg';

import { compactFree } from './free-value';
import { legibleInk } from '@/components/card/slate-face';
import { glyphShapeFor } from '@/components/combat/glyphShapes';
import type { FreeFace, FreeFaceKey } from '@/state/presenters/free-face.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import type { Theme } from '@/theme/themes';
import { Stone, onStoneInk } from './SlateFightParts';

/** A mark this file draws: a tile, a hex, or a multiplier. */
export type DrawnFreeFace = Extract<FreeFace, { mark: 'tile' | 'hex' | 'multiplier' }>;

/** Narrows a face to the marks this file draws. */
export function drawnFreeFace(face: FreeFace | undefined): DrawnFreeFace | null {
    if (!face) return null;
    return face.mark === 'tile' || face.mark === 'multiplier' || face.mark === 'hex' ? face : null;
}

/** The corner mark's height, small and large face: the FREE pill's own. */
export const MARK_H = 26;
export const MARK_H_LARGE = 34;
/** How far the corner mark, the pill and the GLOBAL plate stand above a large face. */
export const MARK_OVERHANG_LARGE = 18;
/** The tile's width on the hand card; it grows only for a longer amount. */
export const TILE_W = 68;

const GLYPH = 15;
const AMOUNT = 11;
/** The amount's size when it is three characters or more (`25%`). */
const AMOUNT_LONG = 9;
/** A hexagon's point, per mark height. */
const POINT = 7 / MARK_H;

function Glyph({ keyword, size, color }: { keyword: FreeFaceKey; size: number; color: string }) {
    const shape = glyphShapeFor(keyword);
    return shape ? (
        <Svg width={size} height={size} viewBox="0 0 24 24" testID={`free-mark-glyph-${keyword}`}>
            <Path d={shape.d} fill={color} fillRule={shape.evenodd ? 'evenodd' : 'nonzero'} />
        </Svg>
    ) : (
        // CONVICTION has no silhouette: its mark is the board's diamond.
        <Text style={{ fontSize: size * 0.85, lineHeight: size, color }} allowFontScaling={false} testID={`free-mark-glyph-${keyword}`}>
            ◆
        </Text>
    );
}

function Amount({ text, size, color }: { text: string; size: number; color: string }) {
    return (
        <Text style={[styles.amount, { fontSize: size, lineHeight: size + 3, color }]} allowFontScaling={false} testID="combat-card-face-free-value">
            {text}
        </Text>
    );
}

/** A flat-topped hexagon pointed left and right, with its text centred on it. */
function Hexagon({ width, height, fill, ring, children }: { width: number; height: number; fill: string; ring: string; children: React.ReactNode }) {
    const p = height * POINT;
    const i = 0.75;
    const points = `${i},${height / 2} ${p},${i} ${width - p},${i} ${width - i},${height / 2} ${width - p},${height - i} ${p},${height - i}`;
    return (
        <View style={[styles.hexagon, { width, height }]} testID="free-mark-hexagon">
            <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
                <Polygon points={points} fill={fill} stroke={ring} strokeWidth={1.5} />
            </Svg>
            {children}
        </View>
    );
}

export function FreeFaceMark({ face, ink: cardInk, large, changed, changedInk, tag }: {
    face: DrawnFreeFace;
    /** The card's own colour: the mark's ring. */
    ink: string;
    large: boolean;
    /** The amounts an upgrade changed, by their order on the mark. */
    changed?: readonly number[];
    /** The ink a changed amount takes on a dark ground. */
    changedInk?: string;
    /** The theme while the face is cut from stone: the mark stands on a stone tag. */
    tag?: Theme | null;
}) {
    const h = large ? MARK_H_LARGE : MARK_H;
    const k = h / MARK_H;
    // On the tag, the card's colour and the upgrade's ink are moved until they read on the stone.
    const ink = tag ? onStoneInk(tag, cardInk, 3) : cardInk;
    const light = tag ? tag.inks.stone.words : HUE.markIvory;
    const dark = tag ? tag.stone.face : HUE.medallionBg;
    const amountInk = (i: number, onIvory: boolean, plain: string): string => {
        if (!changedInk || !changed?.includes(i)) return plain;
        if (!tag) return onIvory ? HUE.markUpgradeOnIvory : changedInk;
        return onIvory ? legibleInk(HUE.markUpgradeOnIvory, tag.stone.face, light, 4.5) : onStoneInk(tag, changedInk);
    };
    const stoneTag = tag ? <Stone scale={large ? 0.12 : 0.1} testID="slate-free-tag" /> : null;
    const onTag = tag ? styles.onTag : null;
    const frame = {
        pointerEvents: 'none' as const,
        testID: 'combat-card-face-free-corner',
        accessible: true,
        accessibilityRole: 'text' as const,
        accessibilityLabel: `Free: ${face.freeLine}`,
    };
    const corner = [styles.corner, large && styles.cornerLarge, { height: h }];

    if (face.mark === 'tile') {
        return (
            <View {...frame} style={[corner, styles.tile, { minWidth: TILE_W * k, borderRadius: h / 2, borderColor: ink }, onTag]}>
                {stoneTag}
                {face.parts.map((part, i) => {
                    const ivory = i === 1;
                    const color = ivory ? dark : light;
                    const amount = compactFree(part.amount);
                    return (
                        <View
                            key={i}
                            style={[styles.half, { minWidth: (TILE_W / 2) * k - 1.5, backgroundColor: ivory ? light : tag ? 'transparent' : dark }, ivory ? styles.halfRight : styles.halfLeft, tag && ivory && styles.halfOnTag]}
                            testID={`free-mark-half-${i}`}
                        >
                            <View><Glyph keyword={part.keyword} size={GLYPH * k} color={color} /></View>
                            <Amount text={amount} size={(amount.length > 2 ? AMOUNT_LONG : AMOUNT) * k} color={amountInk(i, ivory, color)} />
                        </View>
                    );
                })}
            </View>
        );
    }
    if (face.mark === 'hex' && face.form === 'both') {
        return (
            <View {...frame} style={[corner, styles.pair]}>
                {face.amounts.map((amount, i) => (
                    // Each hexagon is a tag of its own: the stone's face, ringed in the card's colour.
                    <Hexagon key={i} width={30 * k} height={h} fill={tag ? dark : light} ring={ink}>
                        <Text style={[styles.amount, { fontSize: (amount.length > 2 ? 10 : 13) * k, lineHeight: 16 * k, color: amountInk(i, !tag, tag ? light : dark) }]} allowFontScaling={false} testID="combat-card-face-free-value">
                            {amount}
                        </Text>
                    </Hexagon>
                ))}
            </View>
        );
    }
    if (face.mark === 'hex') {
        const width = (face.form === 'either' ? 44 : 34) * k;
        return (
            <View {...frame} style={corner}>
                <Hexagon width={width} height={h} fill={tag ? dark : light} ring={ink}>
                    <Text style={[styles.amount, { fontSize: 13 * k, lineHeight: 16 * k, color: tag ? light : dark }]} allowFontScaling={false} testID="combat-card-face-free-value">
                        {face.amounts.map((amount, i) => (
                            <Text key={i} style={{ color: amountInk(i, !tag, tag ? light : dark) }}>{i > 0 ? `|${amount}` : amount}</Text>
                        ))}
                    </Text>
                </Hexagon>
            </View>
        );
    }
    return (
        <View {...frame} style={[corner, styles.multiplier, { borderRadius: h / 2, borderColor: ink }, onTag]}>
            {stoneTag}
            <View><Glyph keyword={face.keyword} size={GLYPH * k} color={ink} /></View>
            <Hexagon width={26 * k} height={20 * k} fill={HUE.paidPill} ring={HUE.markIvory}>
                {/* On its own red hexagon, not the stone: the upgrade's ink as it is. */}
                <Amount text={face.amount} size={AMOUNT * k} color={changedInk && changed?.includes(0) ? changedInk : HUE.markIvory} />
            </Hexagon>
        </View>
    );
}

const styles = StyleSheet.create({
    // The FREE pill's corner: straddles the face's top-left.
    corner: { position: 'absolute', top: -15, left: -6, zIndex: 5, flexDirection: 'row', alignItems: 'center' },
    cornerLarge: { top: -MARK_OVERHANG_LARGE, left: -8 },
    tile: { borderWidth: 1.5, overflow: 'hidden', alignItems: 'stretch', backgroundColor: HUE.medallionBg },
    // Each half hugs the split, so a fanned neighbour covers as little of the
    // right half as it can.
    half: { flexDirection: 'row', alignItems: 'center', gap: 1 },
    // On the stone tag the frame line keeps its width and draws nothing.
    onTag: { backgroundColor: 'transparent', borderColor: 'transparent', overflow: 'visible' },
    halfOnTag: { borderTopRightRadius: 4, borderBottomRightRadius: 4 },
    halfLeft: { justifyContent: 'flex-end', paddingLeft: 3, paddingRight: 2 },
    halfRight: { justifyContent: 'flex-start', paddingLeft: 2, paddingRight: 3 },
    pair: { gap: 2 },
    hexagon: { alignItems: 'center', justifyContent: 'center' },
    multiplier: { borderWidth: 1.5, backgroundColor: HUE.medallionBg, paddingLeft: 5, paddingRight: 2, gap: 2 },
    amount: { fontFamily: TYPE_ROLES.count.fontFamily, fontWeight: '700' },
});
