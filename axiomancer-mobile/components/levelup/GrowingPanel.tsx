/**
 * GrowingPanel: one panel of the triptych on its way in.
 *
 * It starts as the Character screen's small arch, at that arch's place and
 * size, and grows into its own. `progress` runs from 0 (the small arch) to 1
 * (the panel at rest) on the UI thread.
 */

import React from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

export interface PanelRect { x: number; y: number; width: number; height: number }

/**
 * The box to draw at `p`: the panel at full width, shown down to `height`,
 * then scaled and moved. Transforms run about the box's centre.
 *
 * @example growthAt({ x: 0, y: 100, width: 50, height: 50 }, { x: 0, y: 0, width: 100, height: 200 }, 0)
 *   // { height: 100, scale: 0.5, translateX: -25, translateY: 75 }
 */
export function growthAt(from: PanelRect, to: PanelRect, p: number): { height: number; scale: number; translateX: number; translateY: number } {
    'worklet';
    const least = from.width / to.width;
    const scale = least + (1 - least) * p;
    const height = from.height / least + (to.height - from.height / least) * p;
    return {
        height,
        scale,
        translateX: (from.x - to.x) * (1 - p) - (to.width * (1 - scale)) / 2,
        translateY: (from.y - to.y) * (1 - p) - (height * (1 - scale)) / 2,
    };
}

export function GrowingPanel({ from, to, progress, children }: {
    /** The small arch it grows from; absent, the panel is drawn at rest. */
    from?: PanelRect;
    to: PanelRect;
    progress: SharedValue<number>;
    children: React.ReactNode;
}) {
    const start = from ?? to;
    const style = useAnimatedStyle(() => {
        const g = growthAt(start, to, progress.value); // worklet-safe: marked 'worklet' above
        return { height: g.height, transform: [{ translateX: g.translateX }, { translateY: g.translateY }, { scale: g.scale }] };
    });
    return (
        <View style={{ width: to.width, height: to.height }}>
            <Animated.View style={[{ width: to.width, overflow: 'hidden' }, style]}>{children}</Animated.View>
        </View>
    );
}
