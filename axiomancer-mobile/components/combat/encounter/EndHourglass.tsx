/**
 * END's running hourglass: the rounds a long fight has left, drawn as sand.
 *
 * Inputs: `left` of `from` rounds (the top bulb's share), the ink, and whether
 * motion is reduced. The sand levels are drawn once per round; only one grain
 * moves, a plain view falling through the neck, so nothing redraws an Svg per
 * frame. With reduced motion, or once the sand is out, no grain falls.
 */

import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

export const HOURGLASS_W = 22;
export const HOURGLASS_H = 30;
/** One grain's fall, neck to floor. */
const GRAIN_MS = 900;
const GRAIN = 2;

/** The bulbs in the glass's own 22 by 30 box: rim, neck and floor. */
const RIM_Y = 4;
const NECK_Y = 15;
const FLOOR_Y = 26;
const HALF_W = 7;

/**
 * The sand's two outlines for the share still in the top bulb (0 to 1). Each
 * bulb is a triangle on the neck, so a level's height is the square root of the share.
 */
export function hourglassSand(share: number): { top: string | null; bottom: string | null } {
    const s = Math.max(0, Math.min(1, share));
    const cx = HOURGLASS_W / 2;
    const bulb = NECK_Y - RIM_Y;
    const k = Math.sqrt(s);
    const top = s > 0
        ? `M${cx - HALF_W * k} ${NECK_Y - bulb * k} H${cx + HALF_W * k} L${cx} ${NECK_Y} Z`
        : null;
    const bottom = s < 1
        ? `M${cx - HALF_W} ${FLOOR_Y} H${cx + HALF_W} L${cx + HALF_W * k} ${NECK_Y + bulb * k} H${cx - HALF_W * k} Z`
        : null;
    return { top, bottom };
}

export const EndHourglass = React.memo(function EndHourglass({ left, from, color, still }: {
    left: number;
    from: number;
    color: string;
    still: boolean;
}) {
    const running = left > 0 && !still;
    const fall = useSharedValue(0);
    useEffect(() => {
        if (!running) { fall.value = 0; return undefined; }
        fall.value = withRepeat(withTiming(1, { duration: GRAIN_MS, easing: Easing.in(Easing.quad) }), -1, false);
        return () => cancelAnimation(fall);
    }, [running, fall]);
    const grain = useAnimatedStyle(() => ({ transform: [{ translateY: fall.value * (FLOOR_Y - NECK_Y - GRAIN) }] }));
    const sand = hourglassSand(left / Math.max(1, from));
    const cx = HOURGLASS_W / 2;
    return (
        <View style={styles.box} testID="combat-end-hourglass" pointerEvents="none">
            <Svg width={HOURGLASS_W} height={HOURGLASS_H} viewBox={`0 0 ${HOURGLASS_W} ${HOURGLASS_H}`}>
                {sand.top ? <Path d={sand.top} fill={color} testID="combat-end-sand-top" /> : null}
                {sand.bottom ? <Path d={sand.bottom} fill={color} testID="combat-end-sand-bottom" /> : null}
                <Path
                    d={`M${cx - HALF_W - 1} ${RIM_Y - 1} L${cx - 1} ${NECK_Y} L${cx - HALF_W - 1} ${FLOOR_Y + 1} M${cx + HALF_W + 1} ${RIM_Y - 1} L${cx + 1} ${NECK_Y} L${cx + HALF_W + 1} ${FLOOR_Y + 1}`}
                    stroke={color} strokeWidth={1.4} fill="none" strokeLinejoin="round"
                />
                <Path d={`M1.5 2 H${HOURGLASS_W - 1.5} M1.5 ${HOURGLASS_H - 2} H${HOURGLASS_W - 1.5}`} stroke={color} strokeWidth={2.4} strokeLinecap="round" />
            </Svg>
            {running ? <Animated.View style={[styles.grain, { backgroundColor: color }, grain]} testID="combat-end-grain" /> : null}
        </View>
    );
});

const styles = StyleSheet.create({
    box: { width: HOURGLASS_W, height: HOURGLASS_H },
    grain: { position: 'absolute', left: HOURGLASS_W / 2 - GRAIN / 2, top: NECK_Y, width: GRAIN, height: GRAIN, borderRadius: GRAIN / 2 },
});
