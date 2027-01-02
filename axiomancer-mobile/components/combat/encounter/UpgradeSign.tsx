/**
 * What an upgraded card wears: one small gold corner per upgrade, and foil on
 * a card upgraded three times. `CombatCardFace` draws all of it, so every
 * screen that shows a card agrees.
 *
 *   GoldCorners   scrollwork on the frame's corners, a slow light crossing it
 *   FoilArt       a rainbow band and fine rays over the painting
 *   FoilFrame     the same band along the frame line
 *
 * The foil covers the painting and the frame only: never the name, the FREE
 * mark or the PAID line. Only transforms and opacity move, all off one clock
 * (`useUpgradeClock`); when nothing may move the gold is plain and the foil is
 * held at one angle. A screen reader is told by `upgradePhrase`, not here.
 */

import React, { useId } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { HUE } from '@/theme/axm';
import {
    FOIL_SPAN, FOIL_STILL, cornerScale, falloff, foilAt, foilCentre, shimmerAt, upgradeCorners,
    type UpgradeCorner,
} from './upgrade-sign.engine';
import { useUpgradeClock } from './useUpgradeClock';

// ── The gold corners ─────────────────────────────────────────────────────────

// Ornament units: the origin is the frame's corner, both arms run along the
// frame, and a negative number is outside the card.
const OUT = 16;
const IN = 50;
const BOX = OUT + IN;
const STAR = 'M-3-14Q-1-5 8-3Q-1-1-3 8Q-5-1-14-3Q-5-5-3-14z';
const ALONG = { arm: 'M-2-2C12-3 18-3 28-3S46-6 44-11 35-12 37-8', curl: 'M10-3C14-12 24-12 23-7S16-5 18-8', dot: [29, -7.5] };
const UP = { arm: 'M-2-2C-3 12-3 18-3 28S-6 46-11 44-12 35-8 37', curl: 'M-3 10C-12 14-12 24-7 23S-5 16-8 18', dot: [-7.5, 29] };
/** On the side a fanned neighbour's words run under: the upright arm turned into the card, the star smaller and below the frame. */
const UP_INSIDE = { arm: 'M1.5-2C3 12 3 18 3 28S6 46 11 44 12 35 8 37', curl: 'M3 10C12 14 12 24 7 23S5 16 8 18', dot: [7.5, 29] };
const ALONG_INSIDE = { ...ALONG, arm: 'M1.5-2C12-3 18-3 28-3S46-6 44-11 35-12 37-8' };
const STAR_TUCKED = 'translate(6.1 -4.9) scale(0.7)';

/** +1 where the card lies to the right of (or below) the corner, -1 where it lies the other way. */
const TURN: Record<UpgradeCorner, readonly [1 | -1, 1 | -1]> = {
    bottomLeft: [1, -1], bottomRight: [-1, -1], topRight: [-1, 1],
};

function Scrollwork({ corner, size, inside, paint, edge, children }: {
    corner: UpgradeCorner;
    size: number;
    inside: boolean;
    paint: string;
    /** A dark line under the gold, where the ground would swallow it. */
    edge?: string;
    /** The gradient `paint` names, in ornament units. */
    children: React.ReactNode;
}) {
    const [sx, sy] = TURN[corner];
    return (
        <Svg width={size} height={size} viewBox={`${sx === 1 ? -OUT : -IN} ${sy === 1 ? -OUT : -IN} ${BOX} ${BOX}`} pointerEvents="none">
            <Defs>{children}</Defs>
            <G transform={`scale(${sx} ${sy})`}>
                {edge ? (
                    <G testID="combat-card-face-gold-edge">
                        {(inside ? [ALONG_INSIDE, UP_INSIDE] : [ALONG, UP]).map(({ arm, curl, dot }) => (
                            <React.Fragment key={arm}>
                                <Path d={arm} stroke={edge} strokeWidth={5.4} strokeLinecap="round" fill="none" />
                                <Path d={curl} stroke={edge} strokeWidth={4.6} strokeLinecap="round" fill="none" />
                                <Circle cx={dot[0]} cy={dot[1]} r={3.2} fill={edge} />
                            </React.Fragment>
                        ))}
                        <Path d={STAR} fill={edge} stroke={edge} strokeWidth={3} strokeLinejoin="round" transform={inside ? STAR_TUCKED : undefined} />
                    </G>
                ) : null}
                {(inside ? [ALONG_INSIDE, UP_INSIDE] : [ALONG, UP]).map(({ arm, curl, dot }) => (
                    <React.Fragment key={arm}>
                        <Path d={arm} stroke={paint} strokeWidth={2.4} strokeLinecap="round" fill="none" />
                        <Path d={curl} stroke={paint} strokeWidth={1.8} strokeLinecap="round" fill="none" />
                        <Circle cx={dot[0]} cy={dot[1]} r={1.7} fill={paint} />
                    </React.Fragment>
                ))}
                <Path d={STAR} fill={paint} transform={inside ? STAR_TUCKED : undefined} />
            </G>
        </Svg>
    );
}

/** The light on one side of a corner: two of these, crossfading, read as a band passing. */
function CornerLight({ corner, size, inside, side, x, clock }: {
    corner: UpgradeCorner;
    size: number;
    inside: boolean;
    side: 'left' | 'right';
    /** Where this side stands across the card, 0 to 1. */
    x: number;
    clock: ReturnType<typeof useUpgradeClock>['clock'];
}) {
    const lit = useAnimatedStyle(() => ({ opacity: shimmerAt(clock.value, x) })); // worklet-safe: shimmerAt is a worklet
    // A corner on the right is drawn turned round, so its own left is the card's right.
    const nearFrame = (side === 'left') === (TURN[corner][0] === 1);
    const id = `axmGoldLight-${nearFrame ? 'near' : 'far'}`;
    return (
        <Animated.View style={[StyleSheet.absoluteFill, styles.unlit, lit]} testID="combat-card-face-gold-light">
            <Scrollwork corner={corner} size={size} inside={inside} paint={`url(#${id})`}>
                <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={-OUT} y1={0} x2={IN} y2={0}>
                    <Stop offset="0" stopColor={HUE.signGoldLight} stopOpacity={nearFrame ? 1 : 0} />
                    <Stop offset="1" stopColor={HUE.signGoldLight} stopOpacity={nearFrame ? 0 : 1} />
                </LinearGradient>
            </Scrollwork>
        </Animated.View>
    );
}

export const GoldCorners = React.memo(function GoldCorners({ level, width, large, edge }: { level: number; width: number; large: boolean; edge?: string }) {
    const { clock, moving } = useUpgradeClock();
    const scale = cornerScale(width);
    const size = BOX * scale;
    const out = -OUT * scale;
    return (
        <>
            {upgradeCorners(level).map((corner) => {
                const onLeft = corner === 'bottomLeft';
                const inside = onLeft && !large;
                const reach = (IN * scale) / width;
                const place: ViewStyle = {
                    width: size, height: size,
                    ...(onLeft ? { left: out } : { right: out }),
                    ...(corner === 'topRight' ? { top: out } : { bottom: out }),
                };
                const shared = { corner, size, inside };
                return (
                    <View key={corner} pointerEvents="none" style={[styles.corner, place]} testID={`combat-card-face-gold-${corner}`}>
                        <Scrollwork {...shared} paint="url(#axmGold)" edge={edge}>
                            <LinearGradient id="axmGold" gradientUnits="userSpaceOnUse" x1={-OUT} y1={-OUT} x2={IN} y2={IN}>
                                <Stop offset="0" stopColor={HUE.signGold1} />
                                <Stop offset="0.35" stopColor={HUE.signGold2} />
                                <Stop offset="0.65" stopColor={HUE.signGold3} />
                                <Stop offset="1" stopColor={HUE.signGold4} />
                            </LinearGradient>
                        </Scrollwork>
                        {moving ? (
                            <>
                                <CornerLight {...shared} side="left" x={onLeft ? 0 : 1 - reach} clock={clock} />
                                <CornerLight {...shared} side="right" x={onLeft ? reach : 1} clock={clock} />
                            </>
                        ) : null}
                    </View>
                );
            })}
        </>
    );
});

// ── The foil ─────────────────────────────────────────────────────────────────

/** Blend modes need Android 10; before it the same colours lie on plainly, and so fainter. */
const BLENDS = Platform.OS !== 'android' || Number(Platform.Version) >= 29;
/** How far the band leans: its shift across per point down. */
const LEAN = 0.4;

const ART_STOPS: readonly (readonly [number, string])[] = [
    [0.32, HUE.foilRose], [0.4, HUE.foilAmber], [0.48, HUE.foilGreen], [0.56, HUE.foilBlue], [0.64, HUE.foilViolet],
];
const FRAME_STOPS: readonly (readonly [number, string])[] = [
    [0.42, HUE.foilPaleRose], [0.48, HUE.foilPaleGold], [0.53, HUE.foilPaleGreen], [0.58, HUE.foilPaleBlue],
];

/**
 * A leaning rainbow band sliding behind a window of the card. The band is laid
 * out on the whole card, centred on its middle row, so every window shows its
 * part of the same one.
 */
function FoilBand({ id: name, stops, ends, cardWidth: width, cardHeight, height, left = 0, top = 0 }: {
    id: string;
    stops: readonly (readonly [number, string])[];
    /** Where the band fades to nothing on either side. */
    ends: readonly [number, number];
    cardWidth: number;
    cardHeight: number;
    /** The window's height, and its place on the card. */
    height: number;
    left?: number;
    top?: number;
}) {
    const { clock, moving } = useUpgradeClock();
    // SVG ids are document-global on web, and each band's gradient depends on its card's size.
    const id = `${name}${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
    const travel = width * (FOIL_SPAN - 1);
    const slide = useAnimatedStyle(() => ({
        transform: [{ translateX: -travel * (moving ? foilAt(clock.value) : FOIL_STILL) }], // worklet-safe: foilAt is a worklet
    }), [moving, travel]);
    const span = width * FOIL_SPAN;
    // The gradient runs square to the lean, so a line down the band keeps one colour.
    const k = 1 / (1 + LEAN * LEAN);
    const x0 = (cardHeight / 2 - top) * LEAN;
    return (
        <Animated.View style={[styles.band, { left: -left, width: span, height }, slide]} testID={moving ? 'combat-card-face-foil-moving' : 'combat-card-face-foil-still'}>
            <Svg width={span} height={height} pointerEvents="none">
                <Defs>
                    <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={x0} y1={0} x2={x0 + span * k} y2={span * k * LEAN}>
                        {[
                            <Stop key="in" offset={ends[0]} stopColor={stops[0][1]} stopOpacity={0} />,
                            ...stops.map(([at, color]) => <Stop key={at} offset={at} stopColor={color} />),
                            <Stop key="out" offset={ends[1]} stopColor={stops[stops.length - 1][1]} stopOpacity={0} />,
                        ]}
                    </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width={span} height={height} fill={`url(#${id})`} />
            </Svg>
        </Animated.View>
    );
}

/** Fine wedges from the painting's middle (50, 60 of a 100 square) out past its corners. */
const RAYS = Array.from({ length: 72 }, (_, i) => {
    const at = (deg: number) => {
        const a = (deg * Math.PI) / 180;
        return `${(50 + 120 * Math.sin(a)).toFixed(1)} ${(60 - 120 * Math.cos(a)).toFixed(1)}`;
    };
    return `M50 60L${at(i * 5)}L${at(i * 5 + 1.1)}Z`;
}).join('');

/** The rays under one part of the painting, lit as the band passes it. */
function RayLight({ at, color }: { at: 0 | 0.5 | 1; color: string }) {
    const { clock, moving } = useUpgradeClock();
    const lit = useAnimatedStyle(() => ({
        opacity: falloff(foilCentre(moving ? foilAt(clock.value) : FOIL_STILL) - at, 0.5), // worklet-safe: falloff, foilCentre and foilAt are worklets
    }), [moving, at]);
    const id = `axmFoilRays-${at * 2}`;
    return (
        <Animated.View style={[StyleSheet.absoluteFill, styles.unlit, lit]}>
            <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" pointerEvents="none">
                <Defs>
                    <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={100} y2={0}>
                        <Stop offset="0" stopColor={color} stopOpacity={at === 0 ? 1 : 0} />
                        <Stop offset="0.5" stopColor={color} stopOpacity={at === 0.5 ? 1 : 0} />
                        <Stop offset="1" stopColor={color} stopOpacity={at === 1 ? 1 : 0} />
                    </LinearGradient>
                </Defs>
                <Path d={RAYS} fill={`url(#${id})`} />
            </Svg>
        </Animated.View>
    );
}

/**
 * Foil over the painting. Goes inside the art plate, over the picture and under
 * everything printed on it. Its two layers must be the picture's own siblings:
 * a view round them would be a stacking context, and they would blend with
 * nothing. `top` is where the plate starts on the card.
 */
export const FoilArt = React.memo(function FoilArt({ width, height, top, left = 0 }: { width: number; height: number; top: number; left?: number }) {
    return (
        <>
            <View pointerEvents="none" style={[styles.window, styles.artBand]} testID="combat-card-face-foil-art">
                <FoilBand id="axmFoilArt" stops={ART_STOPS} ends={[0.2, 0.78]} cardWidth={width} cardHeight={height} height={height} top={top} left={left} />
            </View>
            <View pointerEvents="none" style={[styles.window, styles.rays]} testID="combat-card-face-foil-rays">
                <RayLight at={0} color={HUE.foilRayViolet} />
                <RayLight at={0.5} color={HUE.foilRayGold} />
                <RayLight at={1} color={HUE.foilRayTeal} />
            </View>
        </>
    );
});

/** The frame line's thickness under the foil. */
const LINE = 2;

/**
 * Foil along the frame line: four thin windows on one sliding band. A frame
 * drawn inside the card names the card and its own place on it (`at`), so its
 * band passes with the one over the painting.
 */
export const FoilFrame = React.memo(function FoilFrame({ width, height, at }: { width: number; height: number; at?: { left: number; top: number; cardWidth: number; cardHeight: number } }) {
    const { left, top, cardWidth, cardHeight } = at ?? { left: 0, top: 0, cardWidth: width, cardHeight: height };
    const band = { stops: FRAME_STOPS, ends: [0.3, 0.7] as const, cardWidth, cardHeight };
    return (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.frame]} testID="combat-card-face-foil-frame">
            <View style={[styles.edge, { left: 0, top: 0, width, height: LINE }]}>
                <FoilBand id="axmFoilTop" {...band} height={LINE} left={left} top={top} />
            </View>
            <View style={[styles.edge, { left: 0, bottom: 0, width, height: LINE }]}>
                <FoilBand id="axmFoilBottom" {...band} height={LINE} left={left} top={top + height - LINE} />
            </View>
            <View style={[styles.edge, { left: 0, top: 0, width: LINE, height }]}>
                <FoilBand id="axmFoilLeft" {...band} height={height} left={left} top={top} />
            </View>
            <View style={[styles.edge, { right: 0, top: 0, width: LINE, height }]}>
                <FoilBand id="axmFoilRight" {...band} height={height} left={left + width - LINE} top={top} />
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    corner: { position: 'absolute', zIndex: 4 },
    unlit: { opacity: 0 },
    window: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
    band: { position: 'absolute', top: 0 },
    artBand: BLENDS ? { opacity: 0.62, mixBlendMode: 'color-dodge' } : { opacity: 0.3 },
    rays: BLENDS ? { opacity: 0.5, mixBlendMode: 'screen' } : { opacity: 0.25 },
    frame: { borderRadius: 4, overflow: 'hidden', opacity: 0.8 },
    edge: { position: 'absolute', overflow: 'hidden' },
});
