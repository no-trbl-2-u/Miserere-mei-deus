/**
 * AltarpieceArch: the big gold arch of the Character screen.
 *
 * The pilgrim stands (or sits, or flies) before a painting of the place, with
 * the name and the experience at the arch's foot, the level in a medallion at
 * its point, and the experience again as a string of beads round it.
 *
 * Inputs: the portrait, the painting, the words and the arch's size. Output:
 * the drawn arch. A tap on it calls `onCycle` when one is given.
 */

import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { PlayerPortraitEntry } from '@/assets/images/portraits';
import { FitText } from '@/components/FitText';
import {
    BEAD_MARGIN,
    BEAD_RADIUS,
    MEDALLION,
    NAME_BAND,
    beadPoints,
    bigArchPath,
    placeFigure,
} from '@/components/character/altarpiece';
import type { ArchPainting } from '@/components/character/paintings';
import { Image } from '@/lib/platform/image';
import { TYPE_ROLES } from '@/theme/axm';
import { mixHex } from '@/theme/palette';
import { makeStyles, usePalette } from '@/theme/runtime';

/** The name's size, and the least it steps down to before it takes a second line. */
const NAME_SIZE = 31;
const NAME_FLOOR = 15;
const EXPERIENCE_SIZE = 13;
const EXPERIENCE_FLOOR = 13;
/** The dark rising from the arch's foot, so the name reads over a figure's legs. */
const FOOT_SHADE = NAME_BAND * 2;

export interface AltarpieceArchProps {
    portrait: PlayerPortraitEntry;
    /** The painting of the place; null draws a plain dark ground. */
    painting: ArchPainting | null;
    name: string;
    level: number;
    /** e.g. "PILGRIM · 89 / 147 XP TO LVL 3". */
    experience: string;
    /** Beads lit, of `BEAD_COUNT`. */
    lit: number;
    width: number;
    height: number;
    /** The arch's top edge below the medallion's top. */
    top: number;
    /** What a screen reader says for the name, level and experience. */
    accessibilityLabel: string;
    /** Changes the portrait; absent, the picture is not a button. */
    onCycle?: () => void;
}

export function AltarpieceArch({
    portrait, painting, name, level, experience, lit, width, height, top, accessibilityLabel, onCycle,
}: AltarpieceArchProps) {
    const styles = useStyles();
    const AXM = usePalette();
    const beads = useMemo(() => beadPoints(width, height), [width, height]);
    const placed = useMemo(() => placeFigure(portrait, width, height), [portrait, width, height]);
    const box = { position: 'absolute', left: placed.x, top: placed.y, width: placed.width, height: placed.height } as const;
    const fullWidth = width + BEAD_MARGIN * 2;
    const fullHeight = top + height + BEAD_RADIUS;
    const arch = bigArchPath(width, height, BEAD_MARGIN, top);
    const oldGold = mixHex(AXM.sulfur, AXM.bg, 0.5);

    const picture = (
        <>
            {painting && (
                <Image
                    accessible={false}
                    importantForAccessibility="no"
                    source={painting.source}
                    style={styles.painting}
                    contentFit="cover"
                    contentPosition={{ left: painting.from, top: '50%' }}
                    transition={0}
                    testID="self-painting"
                />
            )}
            <Image
                accessible={false}
                importantForAccessibility="no"
                source={portrait.figure.backing}
                style={box}
                contentFit="fill"
                tintColor={AXM.bg}
                transition={0}
                testID="self-portrait-backing"
            />
            <Image
                accessible={false}
                importantForAccessibility="no"
                source={portrait.source}
                style={box}
                contentFit="fill"
                transition={0}
                testID="self-portrait-figure"
            />
        </>
    );
    const pictureStyle = [styles.picture, { left: BEAD_MARGIN, top, width, height }];

    return (
        <View style={{ width: fullWidth, height: fullHeight }} testID="self-arch">
            {onCycle ? (
                <Pressable
                    style={pictureStyle}
                    onPress={onCycle}
                    accessibilityRole="button"
                    accessibilityLabel="Change portrait"
                    accessibilityHint="cycles through the portrait gallery"
                    testID="self-portrait-cycle"
                >
                    {picture}
                </Pressable>
            ) : (
                <View style={pictureStyle} testID="self-portrait">{picture}</View>
            )}
            <View style={styles.over} pointerEvents="none">
                <Svg width={fullWidth} height={fullHeight}>
                    <Defs>
                        <LinearGradient id="self-arch-foot" x1="0" y1="0" x2="0" y2="1">
                            <Stop offset="0" stopColor={AXM.bg} stopOpacity={0} />
                            <Stop offset="0.55" stopColor={AXM.bg} stopOpacity={0.82} />
                            <Stop offset="1" stopColor={AXM.bg} stopOpacity={0.96} />
                        </LinearGradient>
                    </Defs>
                    <Rect
                        x={BEAD_MARGIN}
                        y={top + height - FOOT_SHADE}
                        width={width}
                        height={FOOT_SHADE}
                        fill="url(#self-arch-foot)"
                    />
                    {/* The page's own dark over the picture's two top corners. */}
                    <Path
                        d={`M 0 0 H ${fullWidth} V ${fullHeight} H 0 Z ${arch}`}
                        fill={AXM.bg}
                        fillRule="evenodd"
                    />
                    <Path d={arch} fill="none" stroke={oldGold} strokeWidth={7} strokeLinejoin="round" />
                    <Path d={arch} fill="none" stroke={AXM.sulfur} strokeWidth={4} strokeLinejoin="round" />
                    <Path d={arch} fill="none" stroke={AXM.parchment} strokeOpacity={0.55} strokeWidth={1} />
                    {beads.map((b, i) => (
                        <G key={i}>
                            <Circle
                                cx={b.x + BEAD_MARGIN}
                                cy={b.y + top}
                                r={BEAD_RADIUS}
                                fill={i < lit ? AXM.sulfur : AXM.deepBg}
                                stroke={i < lit ? oldGold : AXM.ash}
                                strokeWidth={1}
                                testID={i < lit ? 'self-bead-lit' : 'self-bead-dark'}
                            />
                            {i < lit && (
                                <Circle cx={b.x + BEAD_MARGIN - 1.2} cy={b.y + top - 1.2} r={1.2} fill={AXM.parchment} />
                            )}
                        </G>
                    ))}
                </Svg>
            </View>
            <View style={[styles.medallion, { left: fullWidth / 2 - MEDALLION / 2 }]} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden testID="self-level">
                <Text style={[styles.level, medallionType.level]} numberOfLines={1}>{level}</Text>
                <Text style={[styles.levelCaption, medallionType.caption]} numberOfLines={1}>LVL</Text>
            </View>
            <View
                style={[styles.identity, { left: BEAD_MARGIN, width }]}
                pointerEvents="none"
                accessible
                accessibilityLabel={accessibilityLabel}
                testID="self-identity"
            >
                <FitText
                    text={name}
                    style={styles.name}
                    nominal={NAME_SIZE}
                    floor={NAME_FLOOR}
                    numberOfLines={2}
                    testID="self-character-name"
                />
                <FitText
                    text={experience}
                    style={styles.experience}
                    nominal={EXPERIENCE_SIZE}
                    floor={EXPERIENCE_FLOOR}
                    letterSpacing={TYPE_ROLES.eyebrow.letterSpacing}
                    numberOfLines={1}
                    testID="self-experience"
                />
            </View>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    picture: { position: 'absolute', overflow: 'hidden', backgroundColor: AXM.deepBg },
    painting: { ...StyleSheet.absoluteFillObject, opacity: 0.55 },
    over: { ...StyleSheet.absoluteFillObject },
    medallion: {
        position: 'absolute',
        top: 0,
        width: MEDALLION,
        height: MEDALLION,
        borderRadius: MEDALLION / 2,
        borderWidth: 2,
        borderColor: AXM.sulfur,
        backgroundColor: AXM.deepBg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    level: { fontFamily: TYPE_ROLES.bigNumber.fontFamily, color: AXM.sulfur },
    levelCaption: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
    },
    identity: { position: 'absolute', bottom: BEAD_RADIUS + 9, paddingHorizontal: 14 },
    name: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: NAME_SIZE,
        lineHeight: 28,
        color: AXM.parchment,
        textAlign: 'center',
    },
    experience: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: EXPERIENCE_SIZE,
        lineHeight: 15,
        textAlign: 'center',
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.sulfur,
    },
}));

/** The medallion's two lines hold their size at every text size: the ring is chrome and does not grow. */
const medallionType = StyleSheet.create({
    level: { fontSize: 25, lineHeight: 25 },
    caption: { fontSize: 13, lineHeight: 15 },
});
