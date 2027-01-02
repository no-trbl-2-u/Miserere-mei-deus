import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { HUE } from '@/theme/hue';
import { usePalette } from '@/theme/runtime';
import { useSlateOn, useTheme } from '@/theme/slate';
import { EYE_SIZE } from './ErrandEye';

/** The aura's width and height, in points. */
export const AURA_SIZE = 112;
const MID = AURA_SIZE / 2;
/** The rays: how many, and how far the long and the short ones reach from the eye's rim. */
const RAYS = 24;
const RAY_LONG = 17;
const RAY_SHORT = 9;
/** One whole turn of the rays, and one breath of the glow. */
const TURN_MS = 16_000;
const BREATH_MS = 1300;
/** The still ring of reduced motion. */
const RING_GAP = 5;

/** The rays as one path: narrow spikes round the eye, long and short by turns. */
export function rayPath(): string {
    const inner = EYE_SIZE / 2 + 1;
    const half = (Math.PI / RAYS) * 0.55;
    const at = (r: number, a: number) => `${(MID + r * Math.cos(a)).toFixed(2)} ${(MID + r * Math.sin(a)).toFixed(2)}`;
    return Array.from({ length: RAYS }, (_, i) => {
        const a = (i / RAYS) * 2 * Math.PI;
        const tip = inner + (i % 2 === 0 ? RAY_LONG : RAY_SHORT);
        return `M ${at(inner, a - half)} L ${at(tip, a)} L ${at(inner, a + half)} Z`;
    }).join(' ');
}

/**
 * The glow round the errand's eye when the player has waited: a warm light
 * that breathes and gold rays that turn slowly. With reduced motion it is one
 * steady gold ring. It takes no touch and says nothing to a screen reader: the
 * eye under it does both.
 */
export function EyeAura({ still }: { still: boolean }) {
    const AXM = usePalette();
    const slate = useSlateOn();
    const gold = useTheme().gold.fill;
    const ink = slate ? gold : AXM.sulfur;
    if (still) {
        return (
            <View
                pointerEvents="none"
                testID="errand-eye-ring"
                style={[styles.ring, { borderColor: ink }]}
            />
        );
    }
    return <TurningAura gold={ink} glow={slate ? gold : HUE.hexAmber} />;
}

function TurningAura({ gold, glow: glowInk }: { gold: string; glow: string }) {
    const turn = useSharedValue(0);
    const breath = useSharedValue(0.55);
    React.useEffect(() => {
        turn.value = withRepeat(withTiming(1, { duration: TURN_MS, easing: Easing.linear }), -1, false);
        breath.value = withRepeat(withTiming(1, { duration: BREATH_MS, easing: Easing.inOut(Easing.quad) }), -1, true);
        return () => {
            cancelAnimation(turn);
            cancelAnimation(breath);
        };
    }, [turn, breath]);
    const glow = useAnimatedStyle(() => ({ opacity: breath.value }));
    const rays = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 360}deg` }] }));
    const d = React.useMemo(rayPath, []);
    return (
        <View pointerEvents="none" testID="errand-eye-aura" style={styles.aura}>
            <Animated.View style={[StyleSheet.absoluteFill, glow]}>
                <Svg width={AURA_SIZE} height={AURA_SIZE} viewBox={`0 0 ${AURA_SIZE} ${AURA_SIZE}`}>
                    <Defs>
                        <RadialGradient id="errandEyeGlow" cx="50%" cy="50%" r="50%">
                            <Stop offset="35%" stopColor={glowInk} stopOpacity={0.85} />
                            <Stop offset="100%" stopColor={glowInk} stopOpacity={0} />
                        </RadialGradient>
                    </Defs>
                    <Circle cx={MID} cy={MID} r={MID} fill="url(#errandEyeGlow)" />
                </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, rays]}>
                <Svg width={AURA_SIZE} height={AURA_SIZE} viewBox={`0 0 ${AURA_SIZE} ${AURA_SIZE}`}>
                    <Path d={d} fill={gold} />
                </Svg>
            </Animated.View>
        </View>
    );
}

const RING_SIZE = EYE_SIZE + RING_GAP * 2;

const styles = StyleSheet.create({
    // Both are centred on the eye, inside its holder.
    aura: {
        position: 'absolute',
        left: (EYE_SIZE - AURA_SIZE) / 2,
        top: (EYE_SIZE - AURA_SIZE) / 2,
        width: AURA_SIZE,
        height: AURA_SIZE,
    },
    ring: {
        position: 'absolute',
        left: -RING_GAP,
        top: -RING_GAP,
        width: RING_SIZE,
        height: RING_SIZE,
        borderRadius: RING_SIZE / 2,
        borderWidth: 3,
    },
});
