import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type FoeGlyphName = 'fist' | 'open-hand' | 'lock' | 'star' | 'figure';

interface FoeGlyphProps {
    name: FoeGlyphName;
    size?: number;
    color: string;
}

/**
 * The ledger's small drawn marks: a closed hand (felled), an open hand
 * (spared), a lock (a region not yet walked), a star (a finished region) and a
 * plain figure (a foe with no portrait). Single-colour, so the caller's ink
 * decides what they mean.
 */
export function FoeGlyph({ name, size = 16, color }: FoeGlyphProps) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false} testID={`foe-glyph-${name}`}>
            {name === 'fist' && (
                <>
                    <Rect x={4} y={9} width={16} height={12} rx={4} fill={color} />
                    <Circle cx={6.5} cy={7} r={2.4} fill={color} />
                    <Circle cx={11} cy={6} r={2.4} fill={color} />
                    <Circle cx={15.5} cy={6} r={2.4} fill={color} />
                    <Circle cx={19} cy={8} r={2} fill={color} />
                </>
            )}
            {name === 'open-hand' && (
                <>
                    <Rect x={6} y={11} width={13} height={10} rx={4} fill="none" stroke={color} strokeWidth={2} />
                    <Rect x={6.5} y={2.5} width={2.6} height={11} rx={1.3} fill={color} />
                    <Rect x={10.2} y={1.5} width={2.6} height={12} rx={1.3} fill={color} />
                    <Rect x={13.9} y={2.5} width={2.6} height={11} rx={1.3} fill={color} />
                    <Rect x={17.2} y={5} width={2.4} height={9} rx={1.2} fill={color} />
                    <Rect x={2} y={11} width={2.6} height={7} rx={1.3} fill={color} transform="rotate(-25 3.3 14.5)" />
                </>
            )}
            {name === 'lock' && (
                <>
                    <Path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke={color} strokeWidth={2.2} />
                    <Rect x={4.5} y={11} width={15} height={11} rx={2} fill={color} />
                </>
            )}
            {name === 'star' && (
                <Path d="M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.3l7.1-.7z" fill={color} />
            )}
            {name === 'figure' && (
                <>
                    <Circle cx={12} cy={7.5} r={4.5} fill={color} />
                    <Path d="M3 22c0-6 4-9 9-9s9 3 9 9z" fill={color} />
                </>
            )}
        </Svg>
    );
}
