/**
 * StatArch: one arched panel for a stat (HEART, BODY or MIND).
 *
 * The level-up triptych stands three of them side by side, each with a wide
 * plus and a narrower minus. The Character screen stands three `small` ones
 * under the pilgrim (the glyph, the number, then the name, in a gold edge) and
 * grows them into the triptych.
 *
 * A panel with a point in it (`spent > 0`) takes a gold edge and says
 * "from N" under the number, N being the stat before the session.
 */

import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useSlateEnding } from '@/components/combat/encounter/slate-ending';
import { SlatePiece } from '@/components/slate';
import { StanceGlyph } from '@/components/StanceGlyph';
import { ARCH_PARTS, MINUS_SIZE, PLUS_SIZE, archRise, controlWidths } from '@/components/levelup/levelUpLayout';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

export type LevelStance = 'heart' | 'body' | 'mind';

export interface StatArchControls {
    canInc: boolean;
    canDec: boolean;
    onInc: () => void;
    onDec: () => void;
}

export interface StatArchProps {
    stance: LevelStance;
    /** The stat before the session. */
    current: number;
    /** Points put into it this session. */
    spent: number;
    width: number;
    height: number;
    /** Draw the glyph (a short arch leaves it out first). Default true. */
    showGlyph?: boolean;
    /** The plus and minus; absent, the arch only shows the stat. */
    controls?: StatArchControls;
    /** The Character screen's small arch. */
    small?: boolean;
    testID?: string;
}

/** What a small arch stacks, in points. */
const SMALL_ARCH = { glyph: 22, number: 31, name: 17 } as const;

/** The outline of a pointed arch `w` wide and `h` tall, inset by half the stroke. */
export function archPath(w: number, h: number, stroke: number): string {
    const s = stroke / 2;
    const rise = archRise(w);
    const l = s;
    const r = w - s;
    const mid = w / 2;
    const top = s;
    const shoulder = rise;
    return [
        `M ${l} ${h - s}`,
        `L ${l} ${shoulder}`,
        `C ${l} ${shoulder * 0.45} ${w * 0.32} ${top + rise * 0.18} ${mid} ${top}`,
        `C ${w * 0.68} ${top + rise * 0.18} ${r} ${shoulder * 0.45} ${r} ${shoulder}`,
        `L ${r} ${h - s}`,
        'Z',
    ].join(' ');
}

export function StatArch({
    stance,
    current,
    spent,
    width,
    height,
    showGlyph = true,
    controls,
    small = false,
    testID,
}: StatArchProps) {
    const styles = useStyles();
    const AXM = usePalette();
    // In slate each arch is a stone of the same size; a point put into it draws a gold bar (it is picked).
    const slate = useSlateEnding();
    const words = slate && { color: slate.stone.words };
    const quiet = slate && { color: slate.stone.quiet };
    const named = slate && { color: slate.stone.title };
    const glyphInk = slate?.stone.words ?? AXM.parchment;
    const lit = spent > 0;
    const stroke = lit ? 2 : 1;
    const buttons = controlWidths(width);
    if (small) {
        return (
            <View style={[styles.arch, { width, height }]} testID={testID}>
                {slate ? (
                    <SlatePiece piece="k1-panel" width={width} height={height} testID={testID && `${testID}-stone`} />
                ) : (
                <Svg width={width} height={height} style={styles.ground} pointerEvents="none">
                    <Path
                        d={archPath(width, height, 1.5)}
                        fill={AXM.panelBg}
                        stroke={AXM.sulfur}
                        strokeOpacity={0.75}
                        strokeWidth={1.5}
                    />
                </Svg>
                )}
                {/* Positioned, so the web draws it over the ground and not under it. */}
                <View style={[styles.smallBody, { paddingTop: Math.round(archRise(width) * 0.5) }]}>
                    <View style={styles.smallGlyph} testID={testID ? `${testID}-glyph` : undefined}>
                        <StanceGlyph kind={stance} size={SMALL_ARCH.glyph} color={glyphInk} />
                    </View>
                    <Text style={[styles.smallNumber, named]} numberOfLines={1}>{current}</Text>
                    <Text style={[styles.smallName, words]} numberOfLines={1}>{stance.toUpperCase()}</Text>
                </View>
            </View>
        );
    }
    return (
        <View style={[styles.arch, { width, height }]} testID={testID}>
            {slate ? (
                <>
                    <SlatePiece piece="k1-panel" width={width} height={height} testID={testID && `${testID}-stone`} />
                    {lit && <View pointerEvents="none" style={[styles.litBar, { backgroundColor: slate.theme.gold.fill }]} testID={testID && `${testID}-lit`} />}
                </>
            ) : (
            <Svg width={width} height={height} style={styles.ground} pointerEvents="none">
                <Path
                    d={archPath(width, height, stroke)}
                    fill={AXM.panelBg}
                    stroke={lit ? AXM.sulfur : AXM.ash}
                    strokeWidth={stroke}
                />
            </Svg>
            )}
            <View style={[styles.body, { paddingTop: archRise(width) + 4 }]}>
                {showGlyph && (
                    <View style={styles.glyph}>
                        <StanceGlyph kind={stance} size={ARCH_PARTS.glyph} color={glyphInk} />
                    </View>
                )}
                <Text style={[styles.name, words]} numberOfLines={1}>{stance.toUpperCase()}</Text>
                <Text style={[styles.number, named]} numberOfLines={1}>{current + spent}</Text>
                {/* The line is kept when empty, so a spent point moves nothing. */}
                <Text style={[styles.from, quiet]} numberOfLines={1}>{lit ? `from ${current}` : ''}</Text>
                {controls && (
                    <View style={styles.controls}>
                        <Pressable
                            onPress={controls.canInc ? controls.onInc : undefined}
                            accessibilityRole="button"
                            accessibilityLabel={`Increment ${stance}`}
                            accessibilityState={{ disabled: !controls.canInc }}
                            testID={`levelup-modal-inc-${stance}`}
                            style={[
                                styles.btn,
                                styles.plus,
                                { width: buttons.plus },
                                controls.canInc ? styles.plusLive : styles.btnDead,
                                slate && styles.btnStone,
                            ]}
                        >
                            {slate && <SlatePiece piece="k2-tag" testID={testID && `${testID}-inc-stone`} />}
                            <Text style={[styles.btnGlyph, { color: slate ? (controls.canInc ? slate.stone.words : slate.stone.quiet) : controls.canInc ? AXM.sulfur : AXM.ash }]}>+</Text>
                        </Pressable>
                        <Pressable
                            onPress={controls.canDec ? controls.onDec : undefined}
                            accessibilityRole="button"
                            accessibilityLabel={`Decrement ${stance}`}
                            accessibilityState={{ disabled: !controls.canDec }}
                            testID={`levelup-modal-dec-${stance}`}
                            style={[
                                styles.btn,
                                styles.minus,
                                { width: buttons.minus },
                                controls.canDec ? styles.minusLive : styles.btnDead,
                                slate && styles.btnStone,
                            ]}
                        >
                            {slate && <SlatePiece piece="k2-tag" testID={testID && `${testID}-dec-stone`} />}
                            <Text style={[styles.btnGlyph, { color: slate ? (controls.canDec ? slate.stone.words : slate.stone.quiet) : controls.canDec ? AXM.parchment : AXM.ash }]}>−</Text>
                        </Pressable>
                    </View>
                )}
            </View>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    arch: { position: 'relative' },
    ground: { position: 'absolute', top: 0, left: 0 },
    smallBody: { flex: 1, position: 'relative', alignItems: 'center' },
    smallGlyph: { width: SMALL_ARCH.glyph, height: SMALL_ARCH.glyph, alignItems: 'center', justifyContent: 'center' },
    smallNumber: {
        fontFamily: TYPE_ROLES.bigNumber.fontFamily,
        fontSize: 28,
        lineHeight: SMALL_ARCH.number,
        minHeight: SMALL_ARCH.number,
        color: AXM.sulfur,
    },
    smallName: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        lineHeight: SMALL_ARCH.name,
        minHeight: SMALL_ARCH.name,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
    },
    body: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: ARCH_PARTS.sidePad,
        paddingBottom: ARCH_PARTS.padBottom,
    },
    glyph: {
        height: ARCH_PARTS.glyph,
        marginBottom: ARCH_PARTS.glyphGap,
        alignItems: 'center',
        justifyContent: 'center',
    },
    name: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        lineHeight: ARCH_PARTS.name,
        minHeight: ARCH_PARTS.name,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.parchment,
    },
    number: {
        fontFamily: TYPE_ROLES.bigNumber.fontFamily,
        fontSize: 35,
        lineHeight: ARCH_PARTS.number,
        minHeight: ARCH_PARTS.number,
        color: AXM.sulfur,
    },
    from: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 13,
        lineHeight: ARCH_PARTS.from,
        minHeight: ARCH_PARTS.from,
        color: AXM.bone,
    },
    controls: {
        marginTop: 'auto',
        paddingTop: ARCH_PARTS.controlsGap,
        alignItems: 'center',
        gap: ARCH_PARTS.buttonsGap,
    },
    btn: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AXM.silhouette,
    },
    plus: { height: PLUS_SIZE.height, borderWidth: 1 },
    plusLive: { borderColor: AXM.sulfur },
    minus: { height: MINUS_SIZE.height, borderWidth: 1, borderStyle: 'dashed' },
    minusLive: { borderColor: AXM.parchment },
    btnDead: { borderColor: AXM.ash },
    btnStone: { position: 'relative', borderWidth: 0, backgroundColor: 'transparent' },
    litBar: { position: 'absolute', left: 14, right: 14, bottom: 4, height: 4 },
    btnGlyph: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 26,
        lineHeight: 28,
    },
}));
