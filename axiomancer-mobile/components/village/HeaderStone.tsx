/**
 * HeaderStone: a place's heading in the slate look, on the wide stone that runs
 * a little off the screen's sides. While the switch is off it is a plain
 * `<View>` with the heading's own style.
 *
 * Inputs: `slate`, `style` (the layout in both looks), `slateStyle` (padding on
 * the stone), `children`, `testID`. Output: the heading.
 */

import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { SlatePanel } from '@/components/slate';

export function HeaderStone({ slate, style, slateStyle, children, testID }: {
    slate: boolean;
    style?: StyleProp<ViewStyle>;
    slateStyle?: StyleProp<ViewStyle>;
    children: React.ReactNode;
    testID?: string;
}) {
    if (!slate) return <View style={style} testID={testID}>{children}</View>;
    return (
        <SlatePanel bleed={BLEED} style={[styles.pad, style, slateStyle]} testID={testID}>
            {children}
        </SlatePanel>
    );
}

const BLEED = { top: 10, left: 8, right: 8 };

const styles = StyleSheet.create({
    pad: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 14 },
});
