import React from 'react';
import { View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { ENEMY_ART_BY_KEY } from '@/assets/images/enemies';
import { Image } from '@/lib/platform/image';
import { HUE } from '@/theme/hue';
import { FoeGlyph } from './FoeGlyph';

/** The silhouette's weight: the portrait tinted in soft ink, not black, so the shape reads as ink on parchment. */
export const SILHOUETTE_OPACITY = 0.7;

interface FoePortraitProps {
    /** `Enemy.portraitAsset`; undefined (or an unregistered key) draws a plain figure. */
    asset: string | undefined;
    /** True for a foe never met: one image, tinted over its alpha. */
    silhouette: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
    /** The silhouette's and plain figure's colour where the ground is not parchment. */
    ink?: string;
}

/**
 * A foe's portrait on a parchment tile. Met, it is the painting; unmet, the
 * same painting tinted `vellumInkSoft` at about 70 percent (no second art
 * file). A foe with no portrait draws a plain figure either way. Never put it
 * on an arena plate: a plate would show the foe before it is met.
 */
export function FoePortrait({ asset, silhouette, style, testID, ink = HUE.vellumInkSoft }: FoePortraitProps) {
    const source = asset ? ENEMY_ART_BY_KEY[asset] : undefined;
    return (
        <View style={[{ alignItems: 'center', justifyContent: 'center' }, style]} testID={testID}>
            {source === undefined ? (
                <FoeGlyph name="figure" size={48} color={ink} />
            ) : (
                <Image
                    accessible={false}
                    source={source}
                    contentFit="contain"
                    transition={0}
                    tintColor={silhouette ? ink : undefined}
                    style={{ width: '100%', height: '100%', opacity: silhouette ? SILHOUETTE_OPACITY : 1 }}
                    testID={testID ? `${testID}-image` : undefined}
                />
            )}
        </View>
    );
}
