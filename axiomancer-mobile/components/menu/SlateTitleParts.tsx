/**
 * The title screen's slate parts: the light over Doré's wood, and the wordmark
 * on a tilted slab in two lines.
 *
 * The launch still opens on the native splash's one-line wordmark, so the slab
 * is faded in by the caller over the lift while that line fades out.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { SlateLight, SlatePiece, SlateText } from '@/components/slate';
import { OnSurface, useGround } from '@/theme/slate';

/** How much brighter than the old screen's the engraving is drawn. */
export const WOOD_BRIGHTNESS = 1.7;

/** The two lines of the name: its first word, then the rest. */
export function wordmarkLines(wordmark: string): [string, string] {
    const [first, ...rest] = wordmark.split(' ');
    return [first, rest.join(' ')];
}

/**
 * The theme's light over the engraving and a fade into the ground at its foot.
 * A direct sibling of the picture, so the light blends with it.
 */
export function SlateWoodLight() {
    const ground = useGround('other');
    return (
        <>
            <SlateLight screen="other" testID="title-light" />
            <View style={styles.foot} pointerEvents="none" testID="title-foot">
                <Svg width="100%" height="100%" preserveAspectRatio="none">
                    <Defs>
                        <LinearGradient id="axmTitleFoot" x1="0" y1="0" x2="0" y2="1">
                            <Stop offset="0" stopColor={ground} stopOpacity={0} />
                            <Stop offset="1" stopColor={ground} stopOpacity={1} />
                        </LinearGradient>
                    </Defs>
                    <Rect x="0" y="0" width="100%" height="100%" fill="url(#axmTitleFoot)" />
                </Svg>
            </View>
        </>
    );
}

/** The slab's tilt, in degrees. */
const TILT = '-3deg';
/** The name's size as a share of the art's width, and its largest in points. */
const NAME_SHARE = 0.168;
const NAME_MAX = 66;

/**
 * Inputs: `wordmark` (the whole name), `artWidth`. Output: the slab, as wide as
 * the art and a little past it, with the name on it in two lines.
 */
export function SlateWordmark({ wordmark, artWidth }: { wordmark: string; artWidth: number }) {
    const size = Math.min(NAME_MAX, Math.round(artWidth * NAME_SHARE));
    const [first, rest] = wordmarkLines(wordmark);
    return (
        <View style={[styles.slab, { width: artWidth + 20 }]} testID="title-slab">
            <SlatePiece piece="k1-panel" />
            <OnSurface surface="stone">
                <SlateText
                    role="title"
                    accessibilityRole="header"
                    accessibilityLabel={wordmark}
                    allowFontScaling={false}
                    style={[styles.name, { fontSize: size, lineHeight: Math.round(size * 1.08) }]}
                    testID="title-wordmark"
                >
                    {`${first}\n\u2002${rest}`}
                </SlateText>
            </OnSurface>
        </View>
    );
}

const styles = StyleSheet.create({
    foot: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '38%' },
    slab: { transform: [{ rotate: TILT }], paddingLeft: 34, paddingRight: 24, paddingTop: 20, paddingBottom: 30 },
    name: {},
});
