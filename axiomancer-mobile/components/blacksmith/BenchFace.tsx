/**
 * BenchFace: one face of a die on the smith's bench, drawn as the fight draws
 * it: an empty circle for a MISS, a crystal for MANA, a crystal with sparks
 * for a BOON.
 *
 * A face that can be worked stands up from the bench on a lit edge, and a tap
 * works it. One that can't lies flat and a tap does nothing. The nailed face,
 * the dark one that must stay on every die, has the nail in it.
 *
 * `BenchFace` is the touchable face: `face` (the presenter's), `color` and
 * `size` (its look), `onWork` (a tap on a standing face), `onExplain` (a hold,
 * or a screen reader's action: say what the face does). `FaceArt` is the
 * drawing alone, which the strip of trades reuses small.
 */

import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';

import { FACE_RISE } from '@/components/blacksmith/bench-layout';
import { blacksmithFaceExplainA11y } from '@/state/presenters/blacksmith.copy';
import type { BlacksmithFaceKind, BlacksmithFaceVM } from '@/state/presenters/blacksmith.engine';
import { HUE } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

/** The screen reader's way to ask what a face does. */
export const EXPLAIN_ACTION = 'explain';

/** How long a finger rests on a face before it explains itself: the fight's own hold. */
const HOLD_MS = 450;

/** A four-point spark centred on (cx, cy). */
function spark(cx: number, cy: number, r: number): string {
    const w = r * 0.28;
    return `M ${cx} ${cy - r} Q ${cx + w} ${cy - w} ${cx + r} ${cy} Q ${cx + w} ${cy + w} ${cx} ${cy + r} `
        + `Q ${cx - w} ${cy + w} ${cx - r} ${cy} Q ${cx - w} ${cy - w} ${cx} ${cy - r} Z`;
}

export function FaceArt({ kind, color, size, nailed = false }: {
    kind: BlacksmithFaceKind;
    color: string;
    size: number;
    nailed?: boolean;
}) {
    const lit = kind !== 'MISS';
    return (
        <Svg width={size} height={size} viewBox="0 0 100 100">
            <Rect x={0} y={0} width={100} height={100} fill={HUE.dieUnderside} />
            <Rect x={0} y={0} width={100} height={100} fill={color} fillOpacity={lit ? 0.42 : 0.1} />
            <Rect
                x={2} y={2} width={96} height={96} fill="none"
                stroke={color} strokeOpacity={lit ? 1 : 0.4} strokeWidth={4}
            />
            <Circle
                cx={50} cy={50} r={28}
                fill={lit ? HUE.black : 'none'} fillOpacity={0.35}
                stroke={HUE.white} strokeOpacity={lit ? 0.75 : 0.45} strokeWidth={4}
            />
            {lit && (
                <>
                    <Polygon
                        points="50,31 63,47 50,69 37,47" fill={color}
                        stroke={HUE.white} strokeOpacity={0.9} strokeWidth={2}
                    />
                    <Polygon points="50,31 63,47 50,52 37,47" fill={HUE.white} fillOpacity={0.65} />
                </>
            )}
            {kind === 'BOON' && (
                <>
                    <Path d={spark(72, 27, 13)} fill={HUE.white} />
                    <Path d={spark(27, 31, 8)} fill={HUE.white} fillOpacity={0.85} />
                    <Path d={spark(69, 70, 7)} fill={HUE.white} fillOpacity={0.75} />
                </>
            )}
            {nailed && <Circle cx={50} cy={50} r={7} fill={HUE.white} fillOpacity={0.75} />}
        </Svg>
    );
}

export interface BenchFaceProps {
    face: BlacksmithFaceVM;
    color: string;
    size: number;
    onWork: () => void;
    onExplain: () => void;
    testID: string;
}

export function BenchFace({ face, color, size, onWork, onExplain, testID }: BenchFaceProps) {
    const styles = useStyles();
    const stands = face.work !== null;
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={face.a11yLabel}
            accessibilityState={{ disabled: !stands }}
            accessibilityActions={[{ name: EXPLAIN_ACTION, label: blacksmithFaceExplainA11y(face.kind) }]}
            onAccessibilityAction={(e) => {
                if (e.nativeEvent.actionName === EXPLAIN_ACTION) onExplain();
            }}
            onPress={stands ? onWork : undefined}
            onLongPress={onExplain}
            delayLongPress={HOLD_MS}
            style={({ pressed }) => [
                { width: size, height: size + FACE_RISE },
                pressed && stands && styles.pressed,
            ]}
            testID={testID}
        >
            {/* The lit edge under a standing face: what holds it up off the bench. */}
            {stands && (
                <View
                    style={[styles.edge, { backgroundColor: color, height: FACE_RISE + 2 }]}
                    testID={`${testID}-stands`}
                />
            )}
            <View style={{ position: 'absolute', left: 0, top: stands ? 0 : FACE_RISE }} pointerEvents="none">
                <FaceArt kind={face.kind} color={color} size={size} nailed={face.nailed} />
            </View>
        </Pressable>
    );
}

const useStyles = makeStyles(() => ({
    edge: { position: 'absolute', left: 0, right: 0, bottom: 0, opacity: 0.55 },
    pressed: { transform: [{ translateY: 3 }] },
}));
