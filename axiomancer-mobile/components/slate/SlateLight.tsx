/**
 * The theme's ground and light.
 *
 * `SlateGround` is the flat colour a screen stands on. `SlateLight` washes the
 * theme's colour over a painting, and `SlateMapLight` gives the map's plate its
 * treatment (nothing at all where a theme keeps the map's own sepia).
 *
 * A light lies straight beside the picture it colours, after it, in the same
 * positioned parent:
 *
 *     <View style={box}><Image ... /><SlateLight screen="fight" />{the rest}</View>
 *
 * Never give a light a wrapper of its own: every `View` blends on its own, so a
 * wrapped light would mix with nothing and paint a flat colour over the art. For
 * the same reason, what must keep its colours (a foe, the dice) comes after it.
 */

import React from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { HUE } from '@/theme/axm';
import { useGround, useLight, useTheme } from '@/theme/slate';
import type { ScreenKind } from '@/theme/themes';

/** Blend modes need Android 10; before it the same colour lies over the art thinly. */
const BLENDS = Platform.OS !== 'android' || Number(Platform.Version) >= 29;

function Wash({ color, testID }: { color: string; testID?: string }) {
    return <View pointerEvents="none" style={[StyleSheet.absoluteFill, BLENDS ? styles.blend : styles.thin, { backgroundColor: color }]} testID={testID} />;
}

export function SlateLight({ screen, testID }: { screen: ScreenKind; testID?: string }) {
    return <Wash color={useLight(screen)} testID={testID} />;
}

export function SlateMapLight({ testID }: { testID?: string }) {
    const { dim, wash } = useTheme().map;
    return (
        <>
            {dim > 0 ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dark, { opacity: dim }]} testID={testID && `${testID}-dim`} /> : null}
            {wash ? <Wash color={wash} testID={testID && `${testID}-wash`} /> : null}
        </>
    );
}

export function SlateGround({ screen, style, children, testID }: { screen: ScreenKind; style?: StyleProp<ViewStyle>; children?: React.ReactNode; testID?: string }) {
    return <View style={[styles.ground, { backgroundColor: useGround(screen) }, style]} testID={testID}>{children}</View>;
}

const styles = StyleSheet.create({
    blend: { mixBlendMode: 'color' },
    thin: { opacity: 0.35 },
    dark: { backgroundColor: HUE.black },
    ground: { flex: 1 },
});
