/**
 * The hazard's road: a dark road from him, at the foot, to a light at the far
 * end, drawn over a painting of the place. FORCE lays footsteps on it, ESCAPE
 * lights lamps beside it, one for each point of the goal; one goal for both
 * lays steps from his feet and lamps from the far end until they meet. The
 * gold half's change shows before it is played, points owed lie crossed out at
 * the roadside, and the counts stand at the foot.
 *
 * It holds no rules and plays nothing: the caller passes the totals.
 */

import React, { useEffect, useId, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, cancelAnimation, interpolate, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import type { HazardPuzzleGoal } from '@mechanics';

import { PlayerPortraitImage } from '@/components/art/PlayerPortraitImage';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Image } from '@/lib/platform/image';
import { selectHazardRoadCounts, type HazardRoadCountVM, type HazardRoadShortVM } from '@/state/presenters/hazard-road.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';

import {
    ROAD_HEIGHT,
    ROAD_MIN_HEIGHT,
    ROAD_WIDTH,
    roadCobbles,
    roadDebts,
    roadGoals,
    roadLight,
    roadLine,
    roadPieces,
    roadShape,
    roadStand,
    type RoadLine,
    type RoadPiece,
    type RoadTotals,
} from './road.geometry';
import { RoadShort } from './RoadShort';
import { RoadDebtMark, RoadLampIcon, RoadPieceMark, RoadStepIcon } from './RoadPieces';

/** The painting behind the road, and how to lay it so its own road meets ours. */
export interface HazardRoadPlace {
    /** Image source for the painting (a Metro asset id). */
    source: number;
    /** Where in the painting the road should end, as shares of its width and height. */
    end: readonly [number, number];
    /** How wide the painting is drawn, in design points (the road is 390). */
    width: number;
    /** The painting's height over its width. */
    ratio: number;
    /** Fog where the road meets the painting, 0 to 1. */
    fog?: number;
    /** Night laid over the painting, 0 to 1. */
    dark?: number;
}

export interface HazardRoadProps {
    /** One number for both, or `[force, escape]`. */
    goal: HazardPuzzleGoal;
    force: number;
    escape: number;
    /** What the gold half would add to each total (below zero takes away). */
    gain?: RoadTotals | null;
    /** The painting; null is a plain dark ground. */
    place?: HazardRoadPlace | null;
    /** On-screen width in points. */
    width: number;
    /** On-screen height in points; the road squeezes to it. */
    height: number;
    /** How far up the road he has walked, 0 to 1. */
    walked?: number;
    /** How long he takes to get there from where he stood, in ms; 0 stands him there. */
    walkMs?: number;
    /** What the road was short of, on a sign over him. */
    short?: readonly HazardRoadShortVM[] | null;
    /** How much of the road's top the screen cuts off, in points; the sign stays below it. */
    cutTop?: number;
}

const NOTHING: RoadTotals = Object.freeze({ force: 0, escape: 0 });
/** The figure's radius at full height. */
const FIGURE_R = 20;
const PULSE_MS = 500;
/** Points sampled along the whole road, and where each falls on it. */
const WAY = 32;
const WAY_AT = Array.from({ length: WAY + 1 }, (_, i) => i / WAY);
const SIGN_WIDTH = 240;
/** The board's own height in design points: one line of lettering, its padding and its border. */
const BOARD_HEIGHT = 17 * 1.3 + 6 + 2;

export function HazardRoad({ goal, force, escape, gain, place = null, width, height, walked = 0, walkMs = 0, short = null, cutTop = 0 }: HazardRoadProps) {
    const change = gain ?? NOTHING;
    const scale = width / ROAD_WIDTH;
    const tall = Math.min(ROAD_HEIGHT, Math.max(ROAD_MIN_HEIGHT, height / scale));
    const line = useMemo(() => roadLine(tall), [tall]);
    const shared = roadGoals(goal).shared;
    const now = { force, escape };
    const pieces = roadPieces(line, goal, now, change);
    const debts = roadDebts(line, now, change);
    const counts = selectHazardRoadCounts(goal, now, change);
    const still = pieces.filter((p) => p.state === 'open' || p.state === 'laid');
    const shown = pieces.filter((p) => p.state === 'gain' || p.state === 'loss');

    return (
        <View style={{ width, height: tall * scale }} testID="hazard-road">
            <View style={styles.clip}>
                <RoadGround line={line} tall={tall} scale={scale} place={place} />
                <RoadLayer tall={tall}>
                    <LampGlow pieces={still} shared={shared} />
                    {still.map((p) => <RoadPieceMark key={`${p.kind}${p.index}`} piece={p} posts={!shared} />)}
                    {debts.map((d, i) => <RoadDebtMark key={`${d.kind}${i}`} debt={d} index={i} />)}
                </RoadLayer>
                <Pulse on={shown.length > 0}>
                    <RoadLayer tall={tall}>
                        {shown.map((p) => <RoadPieceMark key={`${p.kind}${p.index}`} piece={p} posts={!shared} />)}
                    </RoadLayer>
                </Pulse>
            </View>
            {counts.map((c) => <RoadCount key={c.key} count={c} scale={scale} />)}
            <RoadFigure line={line} scale={scale} walked={walked} ms={walkMs} />
            {short && short.length > 0 ? <RoadSign short={short} line={line} scale={scale} walked={walked} cutTop={cutTop} /> : null}
        </View>
    );
}

function RoadLayer({ tall, children }: { tall: number; children: React.ReactNode }) {
    return (
        <Svg viewBox={`0 0 ${ROAD_WIDTH} ${tall}`} width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            {children}
        </Svg>
    );
}

/** The painting, the night over it, the road's shape and the light: nothing here changes as cards are played. */
const RoadGround = React.memo(function RoadGround({ line, tall, scale, place }: { line: RoadLine; tall: number; scale: number; place: HazardRoadPlace | null }) {
    const id = useId().replace(/[^A-Za-z0-9_-]/g, '');
    const light = roadLight(line);
    const art = place
        ? { left: light.x - place.end[0] * place.width, top: light.y - place.end[1] * place.width * place.ratio, width: place.width, height: place.width * place.ratio }
        : null;
    return (
        <View style={styles.ground} testID="hazard-road-ground">
            {place && art ? (
                <Image
                    source={place.source}
                    style={{ position: 'absolute', left: art.left * scale, top: art.top * scale, width: art.width * scale, height: art.height * scale }}
                    contentFit="cover"
                    transition={0}
                    accessible={false}
                    importantForAccessibility="no"
                    testID="hazard-road-painting"
                />
            ) : null}
            <RoadLayer tall={tall}>
                <Defs>
                    <LinearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={HUE.roadNight} stopOpacity={0.12} />
                        <Stop offset="0.55" stopColor={HUE.roadNight} stopOpacity={0.12} />
                        <Stop offset="1" stopColor={HUE.roadNight} stopOpacity={1} />
                    </LinearGradient>
                    <LinearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={HUE.roadGround} stopOpacity={0} />
                        <Stop offset="0.3" stopColor={HUE.roadGround} stopOpacity={0.35 + (place?.fog ?? 0) * 0.3} />
                        <Stop offset="1" stopColor={HUE.roadGround} stopOpacity={1} />
                    </LinearGradient>
                    <LinearGradient id={`${id}r`} gradientUnits="userSpaceOnUse" x1="0" y1={light.y - 2} x2="0" y2={line.points[0]!.y}>
                        <Stop offset="0" stopColor={HUE.roadFar} stopOpacity={0} />
                        <Stop offset="0.22" stopColor={HUE.roadFar} stopOpacity={0.82} />
                        <Stop offset="1" stopColor={HUE.roadNear} stopOpacity={1} />
                    </LinearGradient>
                    <LinearGradient id={`${id}e`} gradientUnits="userSpaceOnUse" x1="0" y1={light.y - 2} x2="0" y2={line.points[0]!.y}>
                        <Stop offset="0" stopColor={HUE.roadEdgeFar} stopOpacity={0} />
                        <Stop offset="0.25" stopColor={HUE.roadEdgeFar} stopOpacity={0.9} />
                        <Stop offset="1" stopColor={HUE.roadEdgeNear} stopOpacity={1} />
                    </LinearGradient>
                    <RadialGradient id={`${id}l`} cx="50%" cy="50%" r="50%">
                        <Stop offset="0" stopColor={HUE.roadLightCore} stopOpacity={1} />
                        <Stop offset="0.5" stopColor={HUE.roadLightHalo} stopOpacity={0.5} />
                        <Stop offset="1" stopColor={HUE.roadLightHalo} stopOpacity={0} />
                    </RadialGradient>
                    <RadialGradient id={`${id}f`} cx="50%" cy="50%" r="50%">
                        <Stop offset="0" stopColor={HUE.roadFogCore} stopOpacity={place?.fog ?? 0} />
                        <Stop offset="0.6" stopColor={HUE.roadFogMid} stopOpacity={(place?.fog ?? 0) * 0.45} />
                        <Stop offset="1" stopColor={HUE.roadFogEdge} stopOpacity={0} />
                    </RadialGradient>
                </Defs>
                {art ? <Rect x={art.left} y={art.top} width={art.width} height={art.height + 1} fill={`url(#${id}n)`} /> : null}
                {place?.dark ? <Rect x={0} y={0} width={ROAD_WIDTH} height={tall} fill={HUE.roadNight} opacity={place.dark} /> : null}
                <Rect x={0} y={light.y} width={ROAD_WIDTH} height={tall - light.y} fill={`url(#${id}g)`} />
                {place?.fog ? <Ellipse cx={ROAD_WIDTH / 2} cy={light.y + 20} rx={290} ry={54} fill={`url(#${id}f)`} testID="hazard-road-fog" /> : null}
                <Path d={roadShape(line)} fill={`url(#${id}r)`} stroke={`url(#${id}e)`} strokeWidth={2} />
                <Path d={roadCobbles(line)} fill="none" stroke={HUE.roadCobble} strokeWidth={1} opacity={0.6} />
                <Ellipse cx={light.x} cy={light.y} rx={light.r} ry={light.r} fill={`url(#${id}l)`} />
            </RoadLayer>
        </View>
    );
});

/** The light round each lit lamp, under every piece. */
function LampGlow({ pieces, shared }: { pieces: readonly RoadPiece[]; shared: boolean }) {
    const id = useId().replace(/[^A-Za-z0-9_-]/g, '');
    const lit = pieces.filter((p) => p.kind === 'lamp' && p.state === 'laid');
    if (lit.length === 0) return null;
    return (
        <>
            <Defs>
                <RadialGradient id={`${id}w`} cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor={HUE.roadLampGlow} stopOpacity={0.75} />
                    <Stop offset="0.4" stopColor={HUE.roadLampBody} stopOpacity={0.32} />
                    <Stop offset="1" stopColor={HUE.roadLampBody} stopOpacity={0} />
                </RadialGradient>
            </Defs>
            {lit.map((p) => {
                const r = (shared ? 24 : 38) * p.scale;
                return <Ellipse key={p.index} cx={p.x} cy={p.y} rx={r} ry={r} fill={`url(#${id}w)`} />;
            })}
        </>
    );
}

/** What the gold half would change breathes, so it never reads as earned. Reduced motion holds it still. */
function Pulse({ on, children }: { on: boolean; children: React.ReactNode }) {
    const reduced = useReducedMotion();
    const glow = useSharedValue(0.95);
    useEffect(() => {
        glow.value = 0.95;
        if (on && !reduced) glow.value = withRepeat(withTiming(0.5, { duration: PULSE_MS }), -1, true);
        return () => cancelAnimation(glow);
    }, [on, reduced, glow]);
    const style = useAnimatedStyle(() => ({ opacity: glow.value }));
    if (!on) return null;
    return <Animated.View style={[StyleSheet.absoluteFill, style]} pointerEvents="none" testID="hazard-road-preview">{children}</Animated.View>;
}

function RoadCount({ count, scale }: { count: HazardRoadCountVM; scale: number }) {
    const size = 20 * scale;
    const text = { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: size, lineHeight: size * 1.2 };
    return (
        <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={count.spoken}
            accessibilityValue={{ min: Math.min(0, count.value), max: count.need, now: Math.min(count.need, count.value) }}
            style={[styles.count, count.key === 'escape' ? { right: 3 * scale } : { left: 3 * scale }, { minWidth: 126 * scale, height: 29 * scale, paddingHorizontal: 5 * scale, gap: 5 * scale }]}
            testID={`hazard-road-count-${count.key}`}
        >
            <View style={styles.pictures}>
                {count.pictures.map((p) => (p === 'step'
                    ? <RoadStepIcon key={p} size={18 * scale} />
                    : <RoadLampIcon key={p} size={18 * scale} />))}
            </View>
            <Text style={[text, { color: count.debt ? HUE.roadLoss : count.met ? HUE.roadMet : HUE.white }]}>{count.valueLabel}</Text>
            <Text style={[text, styles.need, { fontSize: size * 0.8 }]}>{count.needLabel}</Text>
            {count.changeLabel !== null ? (
                <Text style={[text, { fontSize: size * 0.9, color: count.takes ? HUE.roadLoss : HUE.roadGain }]} testID={`hazard-road-change-${count.key}`}>{count.changeLabel}</Text>
            ) : count.met ? (
                <Svg viewBox="0 0 16 14" width={16 * scale} height={14 * scale} testID={`hazard-road-met-${count.key}`}>
                    <Path d="M2 7L6 12L14 2" fill="none" stroke={HUE.roadMet} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
            ) : null}
        </View>
    );
}

const figureRadius = (line: RoadLine, scale: number): number => FIGURE_R * Math.max(0.8, line.squeeze) * scale;

/** Him, in a gold ring, where he stands on the road, walking up it when `walked` grows over `ms`. */
function RoadFigure({ line, scale, walked, ms }: { line: RoadLine; scale: number; walked: number; ms: number }) {
    const foot = roadStand(line, 0);
    const r = figureRadius(line, scale);
    // How far up the whole road he is. He is laid out at its foot and moved from there, so a new
    // end moves nothing until he walks, and a new size leaves him as far along as he was.
    const along = useSharedValue(walked);
    const way = useMemo(() => {
        const points = WAY_AT.map((w) => roadStand(line, w));
        return { x: points.map((p) => (p.x - points[0]!.x) * scale), y: points.map((p) => (p.y - points[0]!.y) * scale) };
    }, [line, scale]);
    useEffect(() => {
        if (ms === 0) {
            along.value = walked;
            return undefined;
        }
        along.value = withTiming(walked, { duration: ms, easing: Easing.inOut(Easing.quad) });
        return () => cancelAnimation(along);
    }, [walked, ms, along]);
    const step = useAnimatedStyle(() => ({
        transform: [{ translateX: interpolate(along.value, WAY_AT, way.x) }, { translateY: interpolate(along.value, WAY_AT, way.y) }],
    }));
    return (
        <Animated.View
            style={[styles.figure, { left: foot.x * scale - r, top: foot.y * scale - r, width: 2 * r, height: 2 * r, borderRadius: r }, step]}
            pointerEvents="none"
            testID="hazard-road-figure"
        >
            <PlayerPortraitImage width={1.7 * r} height={1.7 * r} contentPosition="center" />
        </Animated.View>
    );
}

/** The sign over him where the road ran out. */
function RoadSign({ short, line, scale, walked, cutTop }: { short: readonly HazardRoadShortVM[]; line: RoadLine; scale: number; walked: number; cutTop: number }) {
    const at = roadStand(line, walked);
    // Where he has walked high on a road the screen cuts, the board would sit in the cut; it drops to show whole.
    const foot = Math.max(at.y * scale - figureRadius(line, scale) - 6 * scale, cutTop + BOARD_HEIGHT * scale);
    return (
        <View style={[styles.sign, { left: at.x * scale - SIGN_WIDTH / 2 * scale, width: SIGN_WIDTH * scale, top: foot - 40 * scale, height: 40 * scale }]} pointerEvents="none" testID="hazard-road-sign">
            <View style={[styles.board, { paddingHorizontal: 9 * scale, paddingVertical: 3 * scale }]}>
                <RoadShort short={short} size={17 * scale} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    clip: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
    ground: { ...StyleSheet.absoluteFillObject, backgroundColor: HUE.roadGround },
    count: { position: 'absolute', bottom: 0, flexDirection: 'row', alignItems: 'center', borderRadius: 3, backgroundColor: `${HUE.roadNight}e0` },
    pictures: { flexDirection: 'row' },
    need: { color: HUE.stoneGrey },
    sign: { position: 'absolute', alignItems: 'center', justifyContent: 'flex-end' },
    board: { borderWidth: 1, borderColor: HUE.payoffGold, borderRadius: 3, backgroundColor: `${HUE.roadNight}f2` },
    figure: { position: 'absolute', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 2, borderColor: HUE.payoffGold, backgroundColor: HUE.roadNight },
});
