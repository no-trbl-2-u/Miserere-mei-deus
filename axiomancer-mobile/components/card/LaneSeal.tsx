/**
 * A card lane's seal: the lane's sign pressed in gold wax, one gold for every
 * lane so it never reads as a die's colour. A hold says the lane's name over
 * the seal for as long as the finger stays; a screen reader hears it as the
 * seal's own name and needs no hold.
 *
 * Draws nothing for a card in no lane, so a caller passes `cardLane(id)?.id`
 * as it comes. The caller places it with `style`. A seal inside a pressable
 * passes that press on through `onPress`, or it would swallow the tap.
 *
 * On a card offer a `count` stands beside the seal, partly under its wax: the
 * cards of that lane already in the deck, 0 included.
 */

import React, { useState } from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { getCardLane } from '@mechanics';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { laneSign } from '@/components/icons/lane-signs';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useSlateOn, useTheme } from '@/theme/slate';
import { PAID_LEDGER_H } from '@/state/presenters/paid-line.engine';

/** How far above a card face's foot a seal on the face stands: over the
 *  painting, clear of every row of the PAID line under it. */
export const SEAL_OVER_LEDGER = PAID_LEDGER_H + 2;
/** The sign's share of the seal. */
const SIGN_SHARE = 0.5;
/** The least a finger is given, whatever size the wax is drawn. */
const TOUCH = 44;
/** The width the held words may take; they grow to the left from the seal's right edge. */
export const SEAL_WORDS_W = 220;
/** The count's plate, level with the seal's foot. */
const COUNT_H = 16;
/** How far the plate runs under the wax. */
const COUNT_TUCK = 8;
/** The wax's edge, in a box of 40 round its centre. */
const WAX = 'M2.6 -18.6C4.8 -18.3 6.5 -15.8 8.6 -14.6C10.6 -13.3 13.5 -12.9 14.9 -11.2C16.2 -9.5 16 -6.6 16.6 -4.3C17.2 -2 18.5 0.4 18.2 2.6C17.9 4.7 15.9 6.6 14.7 8.7C13.6 10.8 13.1 13.8 11.3 15.1C9.6 16.4 6.6 15.9 4.3 16.5C1.9 17 -0.4 18.6 -2.6 18.3C-4.7 18 -6.6 15.9 -8.7 14.7C-10.8 13.6 -13.7 13.1 -15 11.3C-16.3 9.6 -15.8 6.5 -16.4 4.2C-16.9 1.9 -18.7 -0.4 -18.5 -2.6C-18.2 -4.8 -16 -6.7 -14.8 -8.7C-13.5 -10.7 -12.8 -13.4 -11.1 -14.7C-9.3 -16 -6.5 -15.8 -4.3 -16.5C-2 -17.1 0.5 -18.9 2.6 -18.6Z';

/** The size a seal draws its sign at. */
export function sealSignSize(size: number): number {
    return Math.round(size * SIGN_SHARE);
}

export interface LaneSealProps {
    /** A lane id from the engine's registry; null draws nothing. */
    laneId: string | null | undefined;
    /** The seal's width and height. */
    size: number;
    /** What a hold and a screen reader say; the lane's name when left out. */
    label?: string;
    /** The number beside the seal; none when left out. */
    count?: number;
    /** Which side of the seal the number stands on. */
    countSide?: 'left' | 'right';
    /** How far the held words move right, where the seal stands too near the screen's left edge. */
    wordsShift?: number;
    /** Told when a hold starts and ends, so a caller can lift the words over what is beside them. */
    onHold?: (held: boolean) => void;
    onPress?: () => void;
    style?: StyleProp<ViewStyle>;
}

export function LaneSeal({ laneId, size, label, count, countSide = 'left', wordsShift = 0, onHold, onPress, style }: LaneSealProps) {
    const styles = useStyles();
    const [held, setHeld] = useState(false);
    // In the slate look the wax stays; its count and its held words take the theme's ground.
    const slate = useSlateOn();
    const theme = useTheme();
    const ground = { backgroundColor: theme.ground.other, borderColor: 'transparent' };
    const wordInk = { color: theme.inks.ground.words };
    const lane = laneId ? getCardLane(laneId) : undefined;
    const sign = lane ? laneSign(lane.id) : null;
    if (!lane || sign === null) return null;
    const words = label ?? lane.name;
    const signSize = sealSignSize(size);
    const inset = (size - signSize) / 2;
    const hold = (on: boolean) => {
        setHeld(on);
        onHold?.(on);
    };
    const under = size - COUNT_TUCK;
    return (
        <View style={[styles.root, { width: size, height: size }, style]} testID={`lane-seal-${lane.id}`}>
            {count !== undefined && (
                <View
                    style={[styles.count, countSide === 'left' ? { right: under, paddingRight: COUNT_TUCK + 2 } : { left: under, paddingLeft: COUNT_TUCK + 2 }, slate && ground]}
                    pointerEvents="none"
                    testID={`lane-count-${lane.id}`}
                >
                    <Text
                        // A zero stays a shade dimmer on slate too.
                        style={[styles.countText, count === 0 && styles.countNone, slate && (count === 0 ? { color: theme.inks.ground.quiet } : wordInk)]}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {count}
                    </Text>
                </View>
            )}
            <Pressable
                accessibilityRole="image"
                accessibilityLabel={words}
                onPress={onPress}
                onLongPress={() => hold(true)}
                onPressOut={() => hold(false)}
                hitSlop={Math.max(0, (TOUCH - size) / 2)}
                testID={`lane-seal-press-${lane.id}`}
            >
                <Svg width={size} height={size} viewBox="-20 -20 40 40">
                    <Path d={WAX} fill={HUE.waxRim} stroke={HUE.waxEdge} strokeWidth={1.4} />
                    <Circle r={12.6} fill={HUE.waxFace} stroke={HUE.waxRing} strokeWidth={1.2} />
                </Svg>
                <View style={[styles.sign, { left: inset, top: inset }]} pointerEvents="none">
                    <AxmIcon name={sign} size={signSize} color={HUE.waxSign} />
                </View>
            </Pressable>
            {held && (
                <View style={[styles.words, { bottom: size + 4, right: -wordsShift }]} pointerEvents="none" testID="lane-seal-words-box">
                    <Text style={[styles.wordsText, count !== undefined && styles.wordsCount, slate && ground, slate && wordInk]} numberOfLines={1} testID="lane-seal-words">{words}</Text>
                </View>
            )}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    // Android draws a card face, which has an elevation, over its later siblings: the seal stands above it.
    root: { elevation: 7 },
    sign: { position: 'absolute' },
    count: {
        position: 'absolute',
        bottom: 0,
        height: COUNT_H,
        minWidth: 30,
        paddingHorizontal: 7,
        borderWidth: 1,
        borderRadius: COUNT_H / 2,
        borderColor: HUE.waxRim,
        backgroundColor: AXM.deepBg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    countText: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, lineHeight: 14, color: AXM.parchment },
    countNone: { color: AXM.bone },
    words: { position: 'absolute', width: SEAL_WORDS_W, alignItems: 'flex-end' },
    wordsText: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 16,
        lineHeight: 22,
        paddingHorizontal: 8,
        paddingVertical: 2,
        color: HUE.badgeInk,
        backgroundColor: AXM.sulfur,
    },
    // Words that open with a number: the count face, whose 0 is no letter O.
    wordsCount: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 15 },
}));
