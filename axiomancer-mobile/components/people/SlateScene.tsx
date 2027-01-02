/**
 * The people and story screens' shared slate parts: what they stand on, the
 * inks their words take, and a box that turns to stone.
 *
 * - `SlateScene` is the slate twin of `<ScreenBg>`: the theme's ground for the
 *   kind of screen, the place's engraving washed in its light, then the page.
 * - `useSlateInk` gives colour overrides to lay after a screen's own styles, so
 *   the layout and the faces stay as they are. Null while the switch is off.
 * - `StoneBox` is a `<View>` that becomes a `<SlatePanel>` while slate is on.
 */

import React from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { screenBackdropFor, type ScreenArtKey } from '@/assets/images/screens';
import { SlateLight, SlatePanel } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import { useGround, useInks, useSlateOn } from '@/theme/slate';
import type { Inks, ScreenKind } from '@/theme/themes';

export function SlateScene({ screen, art, regionPlate, scrollable = false, children }: {
    screen: ScreenKind;
    art?: ScreenArtKey;
    /** The plate of the place the screen stands in; wins over `art`, as on `ScreenBg`. */
    regionPlate?: number | null;
    scrollable?: boolean;
    children: React.ReactNode;
}) {
    const ground = useGround(screen);
    const plate = regionPlate ?? screenBackdropFor(art);
    return (
        <SafeAreaView style={[styles.fill, { backgroundColor: ground }]} edges={['top']}>
            <View style={[styles.fill, { backgroundColor: ground }]} testID={`slate-scene-${screen}`}>
                {plate != null && (
                    <>
                        {/* The light colours the engraving alone, in its own box; the ground
                          * then lies over both, so the screen dims the plate as it always has. */}
                        <View style={StyleSheet.absoluteFill} pointerEvents="none">
                            <Image accessible={false} importantForAccessibility="no" source={plate} style={StyleSheet.absoluteFill} contentFit="cover" testID="screen-backdrop" />
                            <SlateLight screen={screen} testID="slate-scene-light" />
                            <View style={[StyleSheet.absoluteFill, styles.dim, { backgroundColor: ground }]} />
                        </View>
                    </>
                )}
                {scrollable ? (
                    <ScrollView style={styles.fill} showsVerticalScrollIndicator={false}>
                        {children}
                        <View style={styles.bottomPad} />
                    </ScrollView>
                ) : (
                    <View style={styles.fill}>{children}</View>
                )}
            </View>
        </SafeAreaView>
    );
}

type InkStyles = Record<'title' | 'words' | 'quiet', { color: string; opacity: 1 }>;

function inkStyles({ title, words, quiet }: Inks): InkStyles {
    return { title: { color: title, opacity: 1 }, words: { color: words, opacity: 1 }, quiet: { color: quiet, opacity: 1 } };
}

/** Ink overrides for words on the ground and on stone, or null while slate is off. */
export function useSlateInk(): { ground: InkStyles; stone: InkStyles } | null {
    const slate = useSlateOn();
    const ground = useInks('ground');
    const stone = useInks('stone');
    return slate ? { ground: inkStyles(ground), stone: inkStyles(stone) } : null;
}

/** Inputs: `slate`, the old box's `style`, the stone's `slateStyle`, and `testID`. */
export function StoneBox({ slate, style, slateStyle, children, testID }: {
    slate: boolean;
    style?: StyleProp<ViewStyle>;
    slateStyle?: StyleProp<ViewStyle>;
    children: React.ReactNode;
    testID?: string;
}) {
    if (!slate) return <View style={style} testID={testID}>{children}</View>;
    return <SlatePanel style={slateStyle} testID={testID}>{children}</SlatePanel>;
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    // `ScreenBg` shows its plate at 0.2.
    dim: { opacity: 0.8 },
    bottomPad: { height: 20 },
});
