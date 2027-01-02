/**
 * The coloured ground a foe stands on at the reveal: a vertical SVG
 * gradient, transparent at both ends, so no hard line shows at its top or
 * foot. The colour is the tier's, from `theme/reveal-ground.ts`. A
 * dark pool stands behind the figure, so the glow rings the foe. Two thin
 * side fades in the screen's black soften the left and right edges when the
 * ground is narrower than the window. Takes no touches.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { REVEAL_GROUND, type RevealGroundTier } from '@/theme/reveal-ground';
import { usePalette } from '@/theme/runtime';
import { useFightSlate } from './SlateFightParts';

/** Opacity stops, top to foot: 0 at both ends. */
export const GROUND_STOPS: readonly (readonly [number, number])[] = [
    [0, 0], [0.3, 0.55], [0.7, 0.55], [1, 0],
];

/**
 * The dark pool behind the figure, centre to rim. A foe's black strokes are
 * holes in its art, so the glow must not stand behind it.
 */
export const POOL_STOPS: readonly (readonly [number, number])[] = [
    [0, 1], [0.65, 0.92], [1, 0],
];

/** How far in from each side the black fade reaches, in view-box units of 100. */
export const SIDE_FADE = 8;

export const RevealGround = React.memo(function RevealGround({ tier }: { tier: RevealGroundTier }) {
    const AXM = usePalette();
    // On slate the ground is the fight's own, lit with the theme's light; the
    // tier still says itself in its chip.
    const slate = useFightSlate();
    const color = slate ? slate.light.fight : REVEAL_GROUND[tier];
    const edge = slate ? slate.ground.fight : AXM.bg;
    return (
        <View pointerEvents="none" style={StyleSheet.absoluteFill} testID={`combat-reveal-ground-${tier}`}>
            <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" pointerEvents="none">
                <Defs>
                    <LinearGradient id="axmRevealGround" x1="0" y1="0" x2="0" y2="1">
                        {GROUND_STOPS.map(([o, a]) => (
                            <Stop key={o} offset={o} stopColor={color} stopOpacity={a} />
                        ))}
                    </LinearGradient>
                    <RadialGradient id="axmRevealPool" cx="50%" cy="55%" rx="46%" ry="48%">
                        {POOL_STOPS.map(([o, a]) => (
                            <Stop key={o} offset={o} stopColor={edge} stopOpacity={a} />
                        ))}
                    </RadialGradient>
                    <LinearGradient id="axmRevealGroundL" x1="0" y1="0" x2="1" y2="0">
                        <Stop offset={0} stopColor={edge} stopOpacity={1} />
                        <Stop offset={1} stopColor={edge} stopOpacity={0} />
                    </LinearGradient>
                    <LinearGradient id="axmRevealGroundR" x1="0" y1="0" x2="1" y2="0">
                        <Stop offset={0} stopColor={edge} stopOpacity={0} />
                        <Stop offset={1} stopColor={edge} stopOpacity={1} />
                    </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width={100} height={100} fill="url(#axmRevealGround)" />
                <Rect x={0} y={0} width={100} height={100} fill="url(#axmRevealPool)" testID="combat-reveal-pool" />
                <Rect x={0} y={0} width={SIDE_FADE} height={100} fill="url(#axmRevealGroundL)" />
                <Rect x={100 - SIDE_FADE} y={0} width={SIDE_FADE} height={100} fill="url(#axmRevealGroundR)" />
            </Svg>
        </View>
    );
});
