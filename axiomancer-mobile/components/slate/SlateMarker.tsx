/**
 * The slate look's small square stones and round ring.
 *
 * - `SlateMarker`: a map node, a round filter or an icon button. Gold is for the
 *   goal, the current tab and the picked filter.
 * - `SlateTab`: one tab of a bar (`icon`: gold stone when current) or of a row of
 *   words (`label` alone: a gold line under it when current).
 * - `SlateRing`: the hero's round portrait, gold-ringed.
 *
 * An icon is a function of the ink and size the stone gives it, so a glyph is
 * never drawn in a colour that cannot be read on its stone.
 */

import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { HUE } from '@/theme/axm';
import { Image } from '@/lib/platform/image';
import { useInks, useTheme } from '@/theme/slate';
import type { MarkerKind } from '@/theme/themes';
import { SlateText } from './SlateText';

export type DrawIcon = (ink: string, size: number) => React.ReactNode;

/** The least a finger needs, in points. */
const TOUCH = 44;
/** How much of a marker its glyph takes. */
const GLYPH = 0.5;

/**
 * Inputs: `size` in points, `kind` (a map node's: only Old colors paints them
 * apart), `gold`, `icon` or `children` (a word), and for a button `onPress`,
 * `accessibilityLabel` and `selected`. A button smaller than a fingertip takes
 * touches round itself.
 */
export function SlateMarker({ size, kind, gold = false, icon, children, onPress, accessibilityLabel, selected, disabled = false, style, testID }: {
    size: number;
    kind?: MarkerKind;
    gold?: boolean;
    icon?: DrawIcon;
    children?: React.ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
    selected?: boolean;
    disabled?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}) {
    const theme = useTheme();
    const quiet = useInks('stone').quiet;
    const marker = gold ? theme.markers.gold : kind ? theme.markers.kinds[kind] : theme.markers.plain;
    const box = [styles.marker, { width: size, height: size }, style];
    const inside = (
        <>
            {gold ? <View pointerEvents="none" style={[styles.glow, { boxShadow: `0 0 ${Math.round(size * 0.35)}px ${theme.gold.fill}88` }]} /> : null}
            <Image accessible={false} importantForAccessibility="no" source={marker.art} contentFit="fill" transition={0} style={StyleSheet.absoluteFill} />
            <View>{icon?.(disabled ? quiet : marker.ink, Math.round(size * GLYPH))}{children}</View>
        </>
    );
    if (!onPress) return <View style={box} accessibilityLabel={accessibilityLabel} testID={testID}>{inside}</View>;
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ disabled, selected }}
            disabled={disabled}
            onPress={onPress}
            hitSlop={Math.max(0, Math.ceil((TOUCH - size) / 2))}
            style={({ pressed }) => [box, pressed && styles.held]}
            testID={testID}
        >
            {inside}
        </Pressable>
    );
}

/** Inputs: `label` (read aloud, and shown when there is no `icon`), `icon`, `current`, `onPress`, `style`, `testID`. */
export function SlateTab({ label, icon, current, onPress, style, testID }: {
    label: string;
    icon?: DrawIcon;
    current: boolean;
    onPress: () => void;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}) {
    const { gold } = useTheme();
    const inks = useInks();
    return (
        <Pressable
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: current }}
            onPress={onPress}
            style={({ pressed }) => [styles.tab, pressed && styles.held, style]}
            testID={testID}
        >
            {icon ? (
                current ? <SlateMarker size={50} gold icon={icon} testID={testID && `${testID}-gold`} /> : icon(inks.words, 28)
            ) : (
                <View style={[styles.underline, { borderBottomColor: current ? gold.fill : 'transparent' }]} testID={current && testID ? `${testID}-gold` : undefined}>
                    <SlateText role="button" size={18} numberOfLines={1}>{label}</SlateText>
                </View>
            )}
        </Pressable>
    );
}

/** A round picture on black in a gold ring: "you are here". Inputs: `size`, `children` (the picture), `testID`. */
export function SlateRing({ size, children, style, testID }: { size: number; children?: React.ReactNode; style?: StyleProp<ViewStyle>; testID?: string }) {
    const { gold } = useTheme();
    return (
        <View style={[styles.ring, { width: size, height: size, borderRadius: size / 2, borderColor: gold.fill }, style]} testID={testID}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    marker: { alignItems: 'center', justifyContent: 'center' },
    glow: { position: 'absolute', top: 6, right: 6, bottom: 6, left: 6 },
    held: { opacity: 0.75 },
    tab: { minWidth: TOUCH, minHeight: TOUCH, alignItems: 'center', justifyContent: 'center' },
    underline: { borderBottomWidth: 3, paddingBottom: 1 },
    ring: { borderWidth: 3, backgroundColor: HUE.black, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
