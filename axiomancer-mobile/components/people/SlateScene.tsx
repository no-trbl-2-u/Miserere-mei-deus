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
import { SCREEN_FRAME_INSET } from '@/components/ScreenBg';
import { SlateLight, SlatePanel } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import { useGround, useInks, useSlateOn } from '@/theme/slate';
import type { Inks, ScreenKind } from '@/theme/themes';

export function SlateScene({ screen, art, scrollable = false, children }: {
    screen: ScreenKind;
    art?: ScreenArtKey;
    scrollable?: boolean;
    children: React.ReactNode;
}) {
    const ground = useGround(screen);
    const plate = screenBackdropFor(art);
    return (
        <SafeAreaView style={[styles.fill, { backgroundColor: ground }]} edges={['top']}>
            <View style={[styles.fill, { backgroundColor: ground }]} testID={`slate-scene-${screen}`}>
                {plate != null && (
                    <>
                        <Image accessible={false} importantForAccessibility="no" source={plate} style={styles.plate} contentFit="cover" testID="screen-backdrop" />
                        <SlateLight screen={screen} testID="slate-scene-light" />
                        <View style={[styles.vignette, { borderColor: ground }]} pointerEvents="none" />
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
    plate: { ...StyleSheet.absoluteFillObject, opacity: 0.2 },
    vignette: { ...StyleSheet.absoluteFillObject, borderWidth: SCREEN_FRAME_INSET, borderRadius: 24 },
    bottomPad: { height: 20 },
});
