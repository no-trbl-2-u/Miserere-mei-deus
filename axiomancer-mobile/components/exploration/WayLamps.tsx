/**
 * The lamps along the way to an errand.
 *
 * One lamp after another lights on the drawn road from the player to the
 * errand's place, bends followed; a passage (the sea cave) has no road, so its
 * lamps are smaller and hang on a dashed arc. The place itself glows once the
 * lamps reach it.
 *
 * Every lamp is its own small view. One drawing across the sheet would be a
 * bitmap the size of the canvas on Android (see `MapCanvas.raster.test.tsx`),
 * and these cost no bitmap at all. Lamps hold a readable size when the camera
 * pulls back, as the node marks do.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue,
} from 'react-native-reanimated';

import { HUE } from '@/theme/hue';
import { useSlateOn, useTheme } from '@/theme/slate';
import { NODE_SIZE, nodeCounterScale } from './ExplorationNode';
import { pointAlong, roadPathOf, type RoadPath, type RoadPoint } from './roadPath';

/** One step of the way as it is drawn: the road's own line, or a passage's arc. */
export interface WayPath {
    readonly from: string;
    readonly to: string;
    readonly road: RoadPath;
    readonly passage: boolean;
}

/** One lamp: where it hangs, in sheet units, and how much of the way must be lit for it to burn. */
export interface Lamp extends RoadPoint {
    readonly at: number;
}

/** Sheet units between two lamps on a road. */
export const LAMP_GAP = 18;
/** Sheet units between two lamps of a passage's dash, and the lamps in one dash before a gap. */
export const PASSAGE_LAMP_GAP = 11;
export const PASSAGE_DASH = 3;
/** How far a passage's arc leans off the straight line, as a share of its length. */
const ARC_LEAN = 0.16;

/** A lamp's halo and flame, in canvas points before the camera's counter-scale. */
const LAMP_SIZE = 20;
const PASSAGE_LAMP_SIZE = 12;
/** The smallest a lamp's halo draws on screen. */
const LAMP_MIN_SCREEN = 7;
/** The goal's glow, against the node mark it sits behind. */
const GOAL_SIZE = NODE_SIZE * 2;
/** One slow breath of the goal's glow. */
const GOAL_BREATH_MS = 1400;

/** The arc a passage is drawn on: a road that leans off the line between its two places. */
export function passageArc(a: RoadPoint, b: RoadPoint): RoadPath {
    return roadPathOf(a, b, [{
        x: (a.x + b.x) / 2 + (b.y - a.y) * ARC_LEAN,
        y: (a.y + b.y) / 2 - (b.x - a.x) * ARC_LEAN,
    }]);
}

/** Where a step's lamps hang along it, as shares of its length: even on a road, in dashes on a passage. */
export function lampSharesOf(path: Pick<WayPath, 'road' | 'passage'>): number[] {
    const gap = path.passage ? PASSAGE_LAMP_GAP : LAMP_GAP;
    const count = Math.max(1, Math.round(path.road.length / gap));
    const shares = Array.from({ length: count }, (_, i) => (i + 0.5) / count);
    return path.passage ? shares.filter((_, i) => i % (PASSAGE_DASH + 1) < PASSAGE_DASH) : shares;
}

/** The lamps of every step, each lit once `at` of the whole way is. */
export function lampsOf(paths: readonly WayPath[]): Lamp[][] {
    const whole = paths.reduce((sum, p) => sum + p.road.length, 0);
    let before = 0;
    return paths.map((p) => {
        const lamps = lampSharesOf(p).map((share) => ({
            ...pointAlong(p.road, share),
            at: whole === 0 ? 0 : (before + share * p.road.length) / whole,
        }));
        before += p.road.length;
        return lamps;
    });
}

/** The share of the way a lamp takes to come up. */
const LAMP_FADE = 0.02;

/** A lamp's strength when `lit` of the way is lit: dark before its turn, whole just after it. */
export function lampStrength(lit: number, at: number): number {
    'worklet';
    return Math.min(1, Math.max(0, (lit - at) / LAMP_FADE));
}
/** How much a lamp grows inside the canvas so its halo never draws under `LAMP_MIN_SCREEN`. */
export function lampCounterScale(camera: number): number {
    'worklet';
    return Math.max(1, LAMP_MIN_SCREEN / (LAMP_SIZE * camera));
}

type AnimatedStyle = ReturnType<typeof useAnimatedStyle>;

/** The lamps' colours in the slate look: the theme's gold, the way to the goal. Null leaves today's. */
function useLampColours(): { flame: string; halo: string; glow: string } | null {
    const slate = useSlateOn();
    const { gold } = useTheme();
    return slate ? { flame: gold.fill, halo: `${gold.fill}73`, glow: `${gold.fill}3d` } : null;
}

function LampView({ lamp, passage, scale, lit, grow }: {
    lamp: Lamp; passage: boolean; scale: number; lit: SharedValue<number>; grow: AnimatedStyle;
}) {
    const size = passage ? PASSAGE_LAMP_SIZE : LAMP_SIZE;
    const flame = size * 0.5;
    const { at } = lamp;
    const lamps = useLampColours();
    // The way runs a little past its end, so the last lamp comes up whole.
    const burn = useAnimatedStyle(() => ({ opacity: lampStrength(lit.value * (1 + LAMP_FADE), at) })); // worklet-safe: lampStrength is a worklet
    return (
        <Animated.View
            testID="way-lamp"
            style={[
                styles.lamp,
                lamps && { backgroundColor: lamps.halo },
                { width: size, height: size, borderRadius: size / 2, left: lamp.x * scale - size / 2, top: lamp.y * scale - size / 2 },
                grow,
                burn,
            ]}
        >
            <View style={[styles.flame, { width: flame, height: flame, borderRadius: flame / 2 }, lamps && { backgroundColor: lamps.flame }]} />
        </Animated.View>
    );
}

/** The goal's glow, behind its node mark: it comes up as the last lamp does, then breathes. */
function GoalGlow({ goal, scale, camera, lit, still }: {
    goal: RoadPoint; scale: number; camera: SharedValue<number>; lit: SharedValue<number>; still: boolean;
}) {
    const lamps = useLampColours();
    const breath = useSharedValue(1);
    React.useEffect(() => {
        if (still) return;
        breath.value = withRepeat(withTiming(0.55, { duration: GOAL_BREATH_MS, easing: Easing.inOut(Easing.quad) }), -1, true);
        return () => cancelAnimation(breath);
    }, [still, breath]);
    const glow = useAnimatedStyle(() => ({
        opacity: lampStrength(lit.value * (1 + LAMP_FADE), 1) * breath.value, // worklet-safe: lampStrength is a worklet
        transform: [{ scale: nodeCounterScale(camera.value) }], // worklet-safe: nodeCounterScale is a worklet
    }));
    return (
        <Animated.View
            testID="way-goal"
            style={[styles.goal, lamps && { backgroundColor: lamps.glow }, { left: goal.x * scale - GOAL_SIZE / 2, top: goal.y * scale - GOAL_SIZE / 2 }, glow]}
        >
            <View style={[styles.goalInner, lamps && { backgroundColor: lamps.halo }]} />
        </Animated.View>
    );
}

interface WayLampsProps {
    /** The steps of the way in walking order, each on its drawn line, in sheet units. */
    paths: readonly WayPath[];
    /** Where the errand is, in sheet units: it glows, whether or not the way reaches it. */
    goal: RoadPoint;
    /** The sheet's scale: canvas points per sheet unit. */
    scale: number;
    /** The camera's live zoom. */
    camera: SharedValue<number>;
    /** How much of the way is lit, 0 to 1. */
    lit: SharedValue<number>;
    /** Reduced motion: the goal's glow holds still. */
    reducedMotion: boolean;
}

export function WayLamps({ paths, goal, scale, camera, lit, reducedMotion }: WayLampsProps) {
    const lamps = React.useMemo(() => lampsOf(paths), [paths]);
    const grow = useAnimatedStyle(() => ({
        transform: [{ scale: lampCounterScale(camera.value) }], // worklet-safe: lampCounterScale is a worklet
    }));
    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" testID="way-lamps">
            <GoalGlow goal={goal} scale={scale} camera={camera} lit={lit} still={reducedMotion} />
            {paths.map((p, i) => (
                <View key={`${p.from}|${p.to}`} testID={`way-step-${p.from}-${p.to}`} style={StyleSheet.absoluteFill}>
                    {lamps[i]!.map((lamp) => (
                        <LampView key={lamp.at} lamp={lamp} passage={p.passage} scale={scale} lit={lit} grow={grow} />
                    ))}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    lamp: { position: 'absolute', alignItems: 'center', justifyContent: 'center', backgroundColor: HUE.lampHalo },
    flame: { backgroundColor: HUE.lampFlame },
    goal: {
        position: 'absolute',
        width: GOAL_SIZE,
        height: GOAL_SIZE,
        borderRadius: GOAL_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: HUE.lampGlow,
    },
    goalInner: {
        width: GOAL_SIZE * 0.72,
        height: GOAL_SIZE * 0.72,
        borderRadius: GOAL_SIZE * 0.36,
        backgroundColor: HUE.lampHalo,
    },
});
