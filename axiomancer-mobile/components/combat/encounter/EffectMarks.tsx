/**
 * The small marks that say how an effect ends: the hourglass beside a number of
 * turns, and the up arrow of one that grows. The dotted edge of a one-use
 * effect is a border style on the badge itself.
 */

import React from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { KeywordGlyph } from '@/components/keyword-glyphs';
import type { CombatEffectChipVM } from '@/state/presenters/combat-encounter.engine';

export function HourglassMark({ size, color }: { size: number; color: string }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 10 10" testID="effect-mark-hourglass">
            <Path d="M1.5 1 H8.5 M1.5 9 H8.5" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
            <Path d="M2.5 1 L7.5 9 H2.5 L7.5 1 Z" fill={color} />
        </Svg>
    );
}

export function GrowsMark({ size, color }: { size: number; color: string }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 10 10" testID="effect-mark-grows">
            <Path d="M5 0.5 L9 5 H6.5 V9.5 H3.5 V5 H1 Z" fill={color} />
        </Svg>
    );
}

/** A chip's own icon: its drawn glyph when it has one, else its text mark. */
export function EffectIcon({ effect, size, style }: {
    effect: Pick<CombatEffectChipVM, 'glyph' | 'icon'>;
    size: number;
    style?: StyleProp<TextStyle>;
}) {
    // A caller that inks the letter inks a drawn icon the same.
    const ink = (StyleSheet.flatten(style)?.color as string | undefined) ?? effect.glyph.color;
    if (effect.icon === 'hourglass') return <HourglassMark size={size} color={ink} />;
    if (effect.icon) return <KeywordGlyph keyword={effect.icon} size={size} color={ink} />;
    return <Text style={style}>{effect.glyph.glyph}</Text>;
}
