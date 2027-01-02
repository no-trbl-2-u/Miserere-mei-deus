/**
 * What the hazard screens share when they wear slate.
 *
 * - `useHazardSlate()`: the switch, the theme's inks, and `read`, which keeps a
 *   hazard's own colour (a red FORCE, a blue ESCAPE, a blood FAIL) only where it
 *   can be read on what it stands on, and otherwise walks it toward the ink.
 * - `SlateRim`: the stone frame round a hazard card. It is drawn behind and
 *   runs past the card's box, so the card inside keeps its size and layout.
 */

import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { SlatePiece } from '@/components/slate';
import { contrastOf, mixHex } from '@/theme/palette';
import { useGround, useInks, useSlateOn, useTheme } from '@/theme/slate';

/** What a word or a glyph stands on: a stone part, the screen's ground, or a bar's dark track. */
export type HazardSurface = 'stone' | 'ground' | 'track';

/** Words, and large titles and glyphs, against what they stand on. */
const WORDS = 4.5;
export const LARGE = 3;

export function useHazardSlate() {
    const on = useSlateOn();
    const theme = useTheme();
    const stone = useInks('stone');
    const ground = useInks('ground');
    const floor = useGround('other');
    const faces: Record<HazardSurface, { face: string; ink: string }> = {
        stone: { face: theme.stone.face, ink: stone.words },
        ground: { face: floor, ink: ground.words },
        track: { face: theme.bars.track, ink: ground.words },
    };
    const read = (hex: string, surface: HazardSurface = 'stone', min: number = WORDS): string => {
        const { face, ink } = faces[surface];
        for (const t of [0, 0.2, 0.4, 0.6, 0.8]) {
            const mixed = t === 0 ? hex : mixHex(hex, ink, t);
            if (contrastOf(mixed, face) >= min) return mixed;
        }
        return ink;
    };
    return { on, theme, stone, ground, floor, read };
}

/** How many pixels of the card piece's outer edge show in the rim. */
const RIM_PIXELS = 85;

/**
 * Inputs: `rim`, how far the stone runs past the card, in points; `style` for
 * the box round the card (its width, its tilt); `testID` for the stone.
 */
export function SlateRim({ rim, style, testID = 'hazard-card-frame', children }: {
    rim: number;
    style?: StyleProp<ViewStyle>;
    testID?: string;
    children: React.ReactNode;
}) {
    return (
        <View style={style}>
            <SlatePiece piece="k3-card" scale={rim / RIM_PIXELS} bleed={{ top: rim, right: rim, bottom: rim, left: rim }} testID={testID} />
            {children}
        </View>
    );
}
