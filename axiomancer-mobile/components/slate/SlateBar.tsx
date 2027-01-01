/**
 * A bar on its dark track: a foe's VITAE, the player's VITAE, or XP.
 *
 * Inputs: `kind` (which colour the theme gives it), `value` and `max`, `height`
 * in points, `accessibilityLabel`, `style`, `testID`.
 * Output: the filled bar, read aloud as a progress bar. It draws no number.
 */

import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/slate';
import type { Theme } from '@/theme/themes';

export function SlateBar({ kind, value, max, height = 12, accessibilityLabel, style, testID }: {
    kind: Exclude<keyof Theme['bars'], 'track'>;
    value: number;
    max: number;
    height?: number;
    accessibilityLabel: string;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}) {
    const { bars } = useTheme();
    const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
    return (
        <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={accessibilityLabel}
            accessibilityValue={{ min: 0, max, now: value }}
            style={[{ height, backgroundColor: bars.track }, style]}
            testID={testID}
        >
            <View style={{ height: '100%', width: `${share * 100}%`, backgroundColor: bars[kind] }} testID={testID && `${testID}-fill`} />
        </View>
    );
}
