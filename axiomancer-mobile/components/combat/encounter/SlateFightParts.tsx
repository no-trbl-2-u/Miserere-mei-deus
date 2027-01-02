/**
 * What the fight adds to the slate kit: the theme while the look is on, the
 * stone laid behind a thing that keeps its own size, the painted marker behind a
 * round mark, and END's cut gold block.
 *
 * Everything here lies absolutely behind its parent's words, so a thing dressed
 * with it keeps its place and size. Its parent clears its own fill and border
 * colour (`BARE`) and keeps the border's width.
 */

import React, { useCallback, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import type { PaintedPiece } from '@/assets/images/slate';
import { legibleInk } from '@/components/card/slate-face';
import { SlatePiece } from '@/components/slate';
import { CUT } from '@/components/slate/SlateButtons';
import { Image } from '@/lib/platform/image';
import { useSlateOn, useTheme } from '@/theme/slate';
import type { Marker, Theme } from '@/theme/themes';

/** The theme while the slate look is on, else null: one test for "dress it". */
export function useFightSlate(): Theme | null {
    const on = useSlateOn();
    const theme = useTheme();
    return on ? theme : null;
}

/** No fill and no frame line, each side said, so a width kept for size draws nothing. */
export const BARE = {
    backgroundColor: 'transparent', borderColor: 'transparent',
    borderTopColor: 'transparent', borderRightColor: 'transparent',
    borderBottomColor: 'transparent', borderLeftColor: 'transparent',
} as const;

/** No shadow under words that stand on stone. */
export const NO_SHADOW = { textShadowColor: 'transparent', textShadowRadius: 0 } as const;

/** `hue` as it reads on the theme's stone. */
export function onStoneInk(theme: Theme, hue: string, ratio = 4.5): string {
    return legibleInk(hue, theme.inks.stone.words, theme.stone.face, ratio);
}

/** `hue` as it reads on the theme's ground, which the fight's floor wears. */
export function onGroundInk(theme: Theme, hue: string, ratio = 4.5): string {
    return legibleInk(hue, theme.inks.ground.words, theme.ground.fight, ratio);
}

/** One stone piece behind a small box. `scale` draws its corners small enough for it. */
export function Stone({ piece = 'k2-tag', scale = 0.1, bleed, testID }: {
    piece?: PaintedPiece;
    scale?: number;
    bleed?: React.ComponentProps<typeof SlatePiece>['bleed'];
    testID: string;
}) {
    return <SlatePiece piece={piece} scale={scale} bleed={bleed} testID={testID} />;
}

/** The painted marker filling the box behind a round mark. */
export function MarkerArt({ marker, testID }: { marker: Marker; testID: string }) {
    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" testID={testID}>
            <Image accessible={false} importantForAccessibility="no" source={marker.art} contentFit="fill" transition={0} style={StyleSheet.absoluteFill} />
        </View>
    );
}

/**
 * The yes block's shape at whatever size its box is: top right and lower left
 * corners cut. It fills the box it is put in.
 */
export function CutFill({ fill, testID, cut = CUT }: { fill: string; testID: string; cut?: number }) {
    const [box, setBox] = useState<{ w: number; h: number } | null>(null);
    const measure = useCallback(({ nativeEvent: { layout } }: LayoutChangeEvent) => {
        setBox({ w: layout.width, h: layout.height });
    }, []);
    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={measure} testID={testID}>
            {box ? (
                <Svg width={box.w} height={box.h}>
                    <Polygon points={`0,0 ${box.w - cut},0 ${box.w},${cut} ${box.w},${box.h} ${cut},${box.h} 0,${box.h - cut}`} fill={fill} />
                </Svg>
            ) : (
                <View style={[StyleSheet.absoluteFill, { backgroundColor: fill }]} />
            )}
        </View>
    );
}
