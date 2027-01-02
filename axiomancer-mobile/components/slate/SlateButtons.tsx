/**
 * The slate look's three answers.
 *
 * - `SlateYes`: the one thing to do here. A solid gold block with its top right
 *   and lower left corners cut. One to a screen: gold means "tap this".
 * - `SlateNo`: the way out beside it. Underlined words.
 * - `SlateRow`: one choice among equals (a reply, a menu row, a counter). Stone.
 *
 * A refused action keeps its place: it loses its gold or its bright ink, still
 * reads, and says why (`why`, printed under the words and read aloud). It never
 * fades by opacity, so its words stay measured.
 */

import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import { OnSurface, useTheme } from '@/theme/slate';
import { useDangerInk } from './dangerInk';
import { SlatePiece } from './SlatePiece';
import { SlateText } from './SlateText';

interface Answer {
    label: string;
    onPress: () => void;
    disabled?: boolean;
    /** Why it is refused. Shown only while `disabled`. */
    why?: string;
    accessibilityLabel?: string;
    accessibilityHint?: string;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}

const access = ({ onPress, disabled = false, why, accessibilityHint, testID }: Answer) => ({
    accessibilityHint: (disabled && why) || accessibilityHint,
    accessibilityState: { disabled },
    disabled,
    onPress: disabled ? undefined : onPress,
    testID,
});

/** How much of each cut corner is gone, in points. */
export const CUT = 14;

/** The block behind the words: flat strips, and a triangle where a corner is cut. */
function CutBlock({ fill }: { fill: string }) {
    const flat = { flex: 1, backgroundColor: fill };
    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <View style={styles.strip}>
                <View style={flat} />
                <Svg width={CUT} height={CUT}><Polygon points={`0,0 ${CUT},${CUT} 0,${CUT}`} fill={fill} /></Svg>
            </View>
            <View style={flat} />
            <View style={styles.strip}>
                <Svg width={CUT} height={CUT}><Polygon points={`0,0 ${CUT},0 ${CUT},${CUT}`} fill={fill} /></Svg>
                <View style={flat} />
            </View>
        </View>
    );
}

/** Inputs: the answer, and `size` of its words in points (EMBARK's are larger). */
export function SlateYes({ size, style, ...answer }: Answer & { size?: number }) {
    const { gold, refused } = useTheme();
    const { label, disabled = false, why, accessibilityLabel, testID } = answer;
    return (
        <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} {...access(answer)} style={[styles.yes, style]}>
            {({ pressed }) => (
                <>
                    <CutBlock fill={disabled ? refused.fill : pressed ? gold.pressed : gold.fill} />
                    <SlateText role="button" size={size ?? 19} ink={disabled ? refused.ink : gold.ink} style={styles.centre} numberOfLines={2}>{label}</SlateText>
                    {disabled && why ? <SlateText role="chip" ink={refused.ink} style={styles.centre} testID={testID && `${testID}-why`}>{why}</SlateText> : null}
                </>
            )}
        </Pressable>
    );
}

/** Inputs: the answer, and `size` of its words in points, where the usual does not fit its place. */
export function SlateNo({ size = 18, style, ...answer }: Answer & { size?: number }) {
    const { label, disabled = false, why, accessibilityLabel, testID } = answer;
    return (
        <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} {...access(answer)} style={({ pressed }) => [styles.no, pressed && styles.held, style]}>
            <SlateText role="button" size={size} tone={disabled ? 'quiet' : 'words'} style={[styles.centre, !disabled && styles.underline]} numberOfLines={2}>{label}</SlateText>
            {disabled && why ? <SlateText role="chip" tone="quiet" style={styles.centre} testID={testID && `${testID}-why`}>{why}</SlateText> : null}
        </Pressable>
    );
}

/**
 * Inputs: the answer, `detail` (a second line, such as a price), `left` and
 * `right` (a portrait, a glyph, a count), `picked`, for the row that is the
 * current one of its set (it gets the gold bar), `centred` words, `children`
 * drawn under them, and `detailTestID` where a test reads the second line by name.
 */
export function SlateRow({ detail, detailTestID, left, right, picked = false, centred = false, danger = false, children, style, ...answer }: Answer & {
    /** True for a row that destroys something: its words and a bar at its side are red. */
    danger?: boolean;
    detail?: string;
    detailTestID?: string;
    centred?: boolean;
    children?: React.ReactNode;
    left?: React.ReactNode;
    right?: React.ReactNode;
    picked?: boolean;
}) {
    const { gold, stone, bars } = useTheme();
    const dangerInk = useDangerInk();
    const { label, disabled = false, why, accessibilityLabel, testID } = answer;
    const under = disabled && why ? why : detail;
    return (
        <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} {...access(answer)} accessibilityState={{ disabled, selected: picked }} style={({ pressed }) => [styles.rowBox, pressed && styles.held, style]}>
            <SlatePiece piece="k2-tag" scale={0.15} />
            <OnSurface surface="stone">
                {picked ? <View pointerEvents="none" style={[styles.picked, { backgroundColor: gold.fill, borderColor: stone.bevel }]} testID={testID && `${testID}-picked`} /> : null}
                {danger ? <View pointerEvents="none" style={[styles.picked, { backgroundColor: bars.foe, borderColor: stone.bevel }]} testID={testID && `${testID}-danger`} /> : null}
                {left ? <View>{left}</View> : null}
                <View style={styles.rowWords}>
                    <SlateText role="button" size={18} tone={disabled ? 'quiet' : 'words'} ink={danger && !disabled ? dangerInk : undefined} style={centred && styles.centre}>{label}</SlateText>
                    {under ? <SlateText role="chip" size={14} tone={disabled ? 'quiet' : 'words'} style={centred && styles.centre} testID={disabled && why ? testID && `${testID}-why` : detailTestID ?? (testID && `${testID}-detail`)}>{under}</SlateText> : null}
                    {children}
                </View>
                {right ? <View>{right}</View> : null}
            </OnSurface>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    strip: { height: CUT, flexDirection: 'row' },
    yes: { position: 'relative', minHeight: 56, minWidth: 88, paddingHorizontal: 20, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
    no: { minHeight: 48, paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center', justifyContent: 'center' },
    centre: { textAlign: 'center' },
    underline: { textDecorationLine: 'underline' },
    held: { opacity: 0.75 },
    rowBox: { position: 'relative', minHeight: 56, paddingLeft: 20, paddingRight: 18, paddingTop: 9, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
    rowWords: { flex: 1 },
    picked: { position: 'absolute', left: 9, top: 12, bottom: 14, width: 6, borderWidth: 1 },
});
