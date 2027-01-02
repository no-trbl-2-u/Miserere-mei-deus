/**
 * What the screens after a fight share in the slate look: the theme while slate
 * is on, and the page a route-sized ending stands on.
 *
 * - `useSlateEnding` is null while the switch is off, so one test of it picks
 *   the slate branch and hands it the inks.
 * - `SlateEndingScreen` is the slate twin of `<ScreenBg scrollable={false}>`:
 *   the reward ground, an optional engraving washed in the theme's light, then
 *   the page.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { screenBackdropFor, type ScreenArtKey } from '@/assets/images/screens';
import { SlateLight } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import { useSlateOn, useTheme } from '@/theme/slate';
import type { Theme } from '@/theme/themes';

export function useSlateEnding(): { theme: Theme; ground: Theme['inks']['ground']; stone: Theme['inks']['stone']; page: string } | null {
    const slate = useSlateOn();
    const theme = useTheme();
    return slate ? { theme, ground: theme.inks.ground, stone: theme.inks.stone, page: theme.ground.reward } : null;
}

export function SlateEndingScreen({ art, children }: { art?: ScreenArtKey; children: React.ReactNode }) {
    const page = useTheme().ground.reward;
    const plate = screenBackdropFor(art);
    return (
        <SafeAreaView style={[styles.fill, { backgroundColor: page }]} edges={['top']}>
            <View style={styles.fill} testID="slate-ending">
                {plate != null && (
                    // The light colours the engraving alone, at full strength in its own box; the ground then lies over both.
                    <View style={StyleSheet.absoluteFill} pointerEvents="none">
                        <Image accessible={false} importantForAccessibility="no" source={plate} style={StyleSheet.absoluteFill} contentFit="cover" testID="screen-backdrop" />
                        <SlateLight screen="reward" testID="slate-ending-light" />
                        <View style={[StyleSheet.absoluteFill, styles.dim, { backgroundColor: page }]} />
                    </View>
                )}
                {children}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    // `ScreenBg` shows its plate at 0.2.
    dim: { opacity: 0.8 },
});
