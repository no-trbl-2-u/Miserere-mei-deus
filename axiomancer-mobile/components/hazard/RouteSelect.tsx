/**
 * Hazard reveal + route selection. Stacked full-width route panels
 * (vertical per the design brief — side-by-side is explicitly out),
 * each physically distinct: Safe is bone-and-weave, Risk is acid with
 * cracks. The opening hand is visible above the choice so the player
 * commits with information — but no dice exist yet.
 */

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

import { HAZARD_HAND_LABEL, type HazardCardVM, type HazardRouteChoiceVM, type HazardViewModel } from '@/state/presenters/hazard.engine';
import type { HazardRouteKey } from '@mechanics';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

import { SlatePiece } from '@/components/slate';

import { HazardCard } from './HazardCard';
import { LARGE, useHazardSlate } from './slate';
import { Cracks, ProgGlyph } from './glyphs';
import { HZ, routeAccent, TYPE_ACCENT } from './palette';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

function LadderRow({
    accent,
    values,
    label,
    glyph,
}: {
    accent: string;
    values: number[];
    label: string;
    glyph: 'force' | 'escape' | 'passage';
}) {
    const styles = useStyles();
    const sl = useHazardSlate();
    const ink = sl.on ? sl.read(accent) : accent;
    return (
        <View style={styles.ladderRow}>
            <View style={styles.ladderLabel}>
                <ProgGlyph kind={glyph} size={12} color={ink} />
                <Text style={[styles.ladderLabelText, { color: ink }]}>{label}</Text>
            </View>
            <View style={styles.ladderCells}>
                {values.map((n, i) => (
                    <View key={i} style={[styles.ladderCell, sl.on && styles.bare]}>
                        <Text style={[styles.ladderRound, sl.on && { color: sl.stone.words }]}>R{ROMAN[i]} </Text>
                        <Text style={[styles.ladderValue, { color: ink }]}>{n}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

function RoutePanel({
    route,
    onPick,
}: {
    route: HazardRouteChoiceVM;
    onPick: (key: HazardRouteKey) => void;
}) {
    const AXM = usePalette();
    const styles = useStyles();
    const safe = route.key === 'safe';
    const accent = routeAccent(AXM)[route.key];
    const sl = useHazardSlate();
    const words = sl.on ? { color: sl.stone.words } : null;
    const name = sl.on ? { color: sl.stone.title } : null;
    const read = (hex: string, min?: number) => (sl.on ? sl.read(hex, 'stone', min) : hex);
    // A small filled label stands on the bar's dark track, in a colour that reads there.
    const tag = (hex: string) => (sl.on ? { backgroundColor: sl.theme.bars.track, color: sl.read(hex, 'track') } : { backgroundColor: hex });
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${route.name}. ${route.badge}. ${route.description}`}
            testID={`hazard-route-${route.key}`}
            onPress={() => onPick(route.key)}
            style={[
                styles.routePanel,
                sl.on ? styles.bare : {
                    borderColor: safe ? AXM.ash : accent,
                    backgroundColor: safe ? HUE.hzRouteSafeBg : HUE.hzRouteRiskBg,
                },
            ]}
        >
            {sl.on ? <SlatePiece piece="k1-panel" scale={0.18} testID={`hazard-route-stone-${route.key}`} /> : null}
            {!safe && !sl.on && <Cracks seed={4} opacity={0.4} />}
            <View style={styles.routeTop}>
                <View>
                    <Text
                        style={[
                            styles.badge,
                            tag(route.badgeTone === 'sulfur' ? AXM.sulfur : AXM.bone),
                        ]}
                    >
                        {route.badge}
                    </Text>
                    <Text style={[styles.routeName, name]}>{route.name}</Text>
                </View>
                <View style={styles.reqChips}>
                    {route.ladder.map((row) => (
                        <View key={row.key} style={[styles.reqChip, { borderColor: TYPE_ACCENT[row.key] }, sl.on && styles.bare]}>
                            <ProgGlyph kind={row.key} size={16} color={read(TYPE_ACCENT[row.key])} />
                            <Text style={[styles.reqChipText, { color: read(TYPE_ACCENT[row.key]) }]}>
                                {row.key === 'passage' ? 'PASSAGE' : row.key.toUpperCase()}
                            </Text>
                        </View>
                    ))}
                </View>
            </View>

            <Text style={[styles.routeDesc, words]}>{route.description}</Text>

            <Text style={[styles.eyebrow, words]}>THRESHOLD · PER ROUND{route.dual ? ' · BOTH REQUIRED' : ''}</Text>
            <View style={{ gap: 4 }}>
                {route.ladder.map((row) => (
                    <LadderRow
                        key={row.key}
                        accent={row.key === 'passage' ? accent : TYPE_ACCENT[row.key]}
                        values={row.values}
                        label={row.label}
                        glyph={row.key}
                    />
                ))}
            </View>

            <View style={styles.chipsRow}>
                <View style={[styles.rewardChip, { borderColor: safe ? AXM.bone : HZ.gold, backgroundColor: safe ? 'transparent' : 'rgba(194,161,78,0.08)' }, sl.on && styles.bare]}>
                    <Text style={[styles.chipLabel, { color: safe ? AXM.bone : HZ.gold }, words]}>REWARD</Text>
                    <Text style={[styles.chipValue, words]}>{route.rewardLabel}</Text>
                </View>
                <View style={[styles.failChip, { borderColor: safe ? HUE.hzRouteSafeFailEdge : AXM.blood }, sl.on && styles.bare]}>
                    <Text style={[styles.chipLabel, { color: read(safe ? HUE.hzRouteSafeFailText : AXM.blood) }]}>FAIL</Text>
                    <Text style={[styles.chipValueMono, words]}>{route.penaltyLabel}</Text>
                </View>
            </View>

            <View
                style={[
                    styles.cta,
                    sl.on ? styles.bare : {
                        borderColor: safe ? AXM.parchment : accent,
                        backgroundColor: safe ? AXM.bg : `${accent}1f`,
                    },
                ]}
            >
                {/* The two routes are a choice among equals: a stone each, no gold. */}
                {sl.on ? <SlatePiece piece="k2-tag" testID={`hazard-route-cta-stone-${route.key}`} /> : null}
                <Text style={[styles.ctaText, { color: sl.on ? sl.read(safe ? sl.stone.words : accent, 'stone', LARGE) : safe ? AXM.parchment : accent }]}>{route.ctaLabel}</Text>
            </View>
        </Pressable>
    );
}

const HAND_CARD_W = 90;
const FAN_MAX_OVERLAP = 22;
const FAN_MIN_GAP = 6;
const FAN_SIDE_PAD = 24;

/** The route-select column's widest extent, in points (the rest screen's width). */
export const ROUTE_COLUMN_MAX_WIDTH = 520;

/** How far each opening-hand card tucks under its left neighbour: a small gap when the
 *  row has room, otherwise just enough overlap to fit, never more than 22. */
export function routeFanOverlap(n: number, rowWidth: number): number {
    if (n < 2) return 0;
    const needed = Math.ceil((n * HAND_CARD_W - rowWidth) / (n - 1));
    return Math.min(FAN_MAX_OVERLAP, Math.max(-FAN_MIN_GAP, needed));
}

/** The top strip's three segments, and the type they share. */
export const TOP_STRIP_SIDE_LEFT = '◆ HAZARD';
export const TOP_STRIP_SIDE_RIGHT = '◆';
export const TOP_STRIP_MID = 'NO RETREAT — CHOOSE TO PROCEED';
const TOP_STRIP_SIZE = 13;
const TOP_STRIP_SPACING = 2;
/** The floor the middle segment's letter spacing tightens to. */
export const TOP_STRIP_SPACING_FLOOR = 0.5;
const TOP_STRIP_PAD_X = 12;
const TOP_STRIP_GAP = 10;
/** Grenze advance per px of font size, with a little slack; the ◆ falls back
 *  to a wider face, so it is counted as a full em. */
export const STRIP_MONO_EM = 0.55;
const STRIP_SPACE_ADVANCE = 0.17;
const STRIP_DIAMOND_EM = 1;

/** A strip segment's width at `spacing`, in points. */
function stripTextWidth(text: string, spacing: number): number {
    return [...text].reduce((w, ch) => w + (ch === '◆' ? STRIP_DIAMOND_EM : ch === ' ' ? STRIP_SPACE_ADVANCE : STRIP_MONO_EM) * TOP_STRIP_SIZE + spacing, 0);
}

/** The middle segment's letter spacing at `screenW`: the full 2 when it fits, otherwise
 *  tightened (to a tenth) until the instruction prints whole, never under the floor.
 *  At 375 the full spacing ellipsized it to "NO RETREAT — CHOOSE TO PROC…". Computed,
 *  not `adjustsFontSizeToFit`, which react-native-web ignores. */
export function topStripMidSpacing(screenW: number): number {
    const room = screenW - TOP_STRIP_PAD_X * 2 - TOP_STRIP_GAP * 2
        - stripTextWidth(TOP_STRIP_SIDE_LEFT, TOP_STRIP_SPACING) - stripTextWidth(TOP_STRIP_SIDE_RIGHT, TOP_STRIP_SPACING);
    const glyphs = [...TOP_STRIP_MID].length;
    const fit = Math.floor(((room - stripTextWidth(TOP_STRIP_MID, 0)) / glyphs) * 10) / 10;
    return Math.max(TOP_STRIP_SPACING_FLOOR, Math.min(TOP_STRIP_SPACING, fit));
}

export function RouteSelect({
    vm,
    onPick,
    onInspect,
}: {
    vm: HazardViewModel;
    onPick: (key: HazardRouteKey) => void;
    onInspect?: (card: HazardCardVM) => void;
}) {
    const AXM = usePalette();
    const styles = useStyles();
    const sl = useHazardSlate();
    const words = sl.on ? { color: sl.ground.words } : null;
    const blood = sl.on ? { color: sl.read(AXM.blood, 'ground') } : null;
    const { width } = useWindowDimensions();
    const overlap = routeFanOverlap(vm.hand.length, Math.min(width, ROUTE_COLUMN_MAX_WIDTH) - FAN_SIDE_PAD);
    return (
        <Animated.View entering={FadeIn.duration(220)} style={[styles.root, sl.on && { backgroundColor: sl.floor }]} testID="hazard-route-select">
            <View style={[styles.topStrip, sl.on && styles.bare]}>
                <Text style={[styles.topStripSide, blood]}>{TOP_STRIP_SIDE_LEFT}</Text>
                <Text style={[styles.topStripMid, { letterSpacing: topStripMidSpacing(width) }, words]} numberOfLines={1}>{TOP_STRIP_MID}</Text>
                <Text style={[styles.topStripSide, blood]}>{TOP_STRIP_SIDE_RIGHT}</Text>
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
                <View style={styles.column} testID="hazard-route-column">
                    <Animated.View entering={FadeInDown.delay(60).duration(300)} style={[styles.header, sl.on && styles.bare]}>
                        {sl.on ? <SlatePiece piece="k1-panel" scale={0.16} testID="hazard-header-stone" /> : null}
                        <Text style={[styles.headerEyebrow, sl.on && { color: sl.read(AXM.blood) }]}>✠ HAZARD · {vm.totalRounds} ROUNDS</Text>
                        <Text style={[styles.title, sl.on && { color: sl.stone.title }]}>{vm.title}</Text>
                        {vm.subtitle ? <Text style={[styles.subtitle, sl.on && { color: sl.stone.words }]} testID="hazard-route-subtitle">{vm.subtitle}</Text> : null}
                        <Text style={[styles.scenario, sl.on && { color: sl.stone.words }]}>{vm.scenario}</Text>
                    </Animated.View>

                    {/* opening hand preview — fanned, non-interactive */}
                    <Animated.View entering={FadeInUp.delay(160).duration(320)}>
                        <Text style={[styles.handLabel, words]}>{HAZARD_HAND_LABEL}</Text>
                        <View style={styles.handPreview} testID="hazard-opening-hand">
                            {vm.hand.map((card, i) => {
                                const n = vm.hand.length;
                                const mid = (n - 1) / 2;
                                return (
                                    <Animated.View
                                        key={card.uid}
                                        entering={FadeInUp.delay(220 + i * 70).duration(280)}
                                        style={{
                                            marginLeft: i === 0 ? 0 : -overlap,
                                            zIndex: i,
                                            transform: [
                                                { translateY: Math.abs(i - mid) * 6 },
                                                { rotate: `${(i - mid) * 5}deg` },
                                            ],
                                        }}
                                    >
                                        <Pressable
                                            accessibilityRole="button"
                                            accessibilityLabel={`${card.name}, ${card.kind} card in hand. Tap to read its full effect.`}
                                            onPress={() => onInspect?.(card)}
                                        >
                                            <HazardCard
                                                card={card}
                                                mode="hand"
                                                nameInset={i < n - 1 ? Math.max(0, overlap) : 0}
                                            />
                                        </Pressable>
                                    </Animated.View>
                                );
                            })}
                        </View>
                    </Animated.View>

                    <Text style={[styles.chooseLabel, words]}>✠ CHOOSE YOUR ROUTE</Text>
                    <View style={{ gap: 10, paddingHorizontal: 12 }}>
                        {vm.routeChoices.map((route, i) => (
                            <Animated.View key={route.key} entering={FadeInUp.delay(320 + i * 120).duration(320)}>
                                <RoutePanel route={route} onPick={onPick} />
                            </Animated.View>
                        ))}
                    </View>
                </View>
            </ScrollView>
        </Animated.View>
    );
}

const useStyles = makeStyles((AXM) => ({
    bare: { borderColor: 'transparent', borderBottomColor: 'transparent', backgroundColor: 'transparent' },
    root: { ...StyleSheet.absoluteFillObject, backgroundColor: HUE.routeBg, zIndex: 50 },
    // A phone fills the column edge to edge; a wide window keeps each
    // route's thresholds and badges beside its name instead of across the screen.
    column: { width: '100%', maxWidth: ROUTE_COLUMN_MAX_WIDTH, alignSelf: 'center' },
    topStrip: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        // At 375 the three segments fill the row and space-between
        // leaves no gap; the gap keeps them apart and the middle one
        // shrinks (ellipsizes) instead of butting into the diamonds.
        gap: TOP_STRIP_GAP,
        paddingVertical: 5,
        paddingHorizontal: TOP_STRIP_PAD_X,
        backgroundColor: HUE.black,
        borderBottomWidth: 1,
        borderBottomColor: AXM.ash,
    },
    topStripSide: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: TOP_STRIP_SIZE, color: AXM.blood, letterSpacing: TOP_STRIP_SPACING },
    // Its letter spacing is set per width (`topStripMidSpacing`).
    topStripMid: { flexShrink: 1, textAlign: 'center', fontFamily: TYPE_ROLES.count.fontFamily, fontSize: TOP_STRIP_SIZE, color: AXM.bone },
    header: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: AXM.ash },
    headerEyebrow: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, letterSpacing: 2, color: AXM.blood },
    subtitle: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, color: AXM.bone, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, marginTop: 3 },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 34, lineHeight: 35, color: AXM.parchment, letterSpacing: 0.5, marginTop: 6, textShadowColor: HUE.black, textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
    scenario: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 15, color: AXM.bone, marginTop: 5, lineHeight: 20 },
    handLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, letterSpacing: 1.6, color: AXM.bone, textAlign: 'center', marginTop: 12 },
    handPreview: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', paddingTop: 10, paddingBottom: 16, minHeight: 140 },
    chooseLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 14, letterSpacing: 2, color: AXM.parchment, textAlign: 'center', marginVertical: 8 },
    routePanel: { borderWidth: 2, padding: 13, overflow: 'hidden' },
    routeTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    badge: { alignSelf: 'flex-start', fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 14, letterSpacing: 1.6, color: AXM.bg, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden' },
    routeName: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 28, lineHeight: 29, color: AXM.parchment, letterSpacing: 0.5, marginTop: 7 },
    reqChips: { flexDirection: 'row', gap: 6 },
    reqChip: { alignItems: 'center', gap: 2, paddingHorizontal: 6, paddingVertical: 3, borderWidth: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
    reqChipText: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, letterSpacing: 0.8 },
    routeDesc: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, color: AXM.bone, lineHeight: 21, marginTop: 7 },
    eyebrow: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: 1.6, color: AXM.bone, marginTop: 10, marginBottom: 4 },
    ladderRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    ladderLabel: { flexDirection: 'row', alignItems: 'center', gap: 3, width: 46 },
    ladderLabelText: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: 0.6 },
    ladderCells: { flexDirection: 'row', gap: 4, flex: 1 },
    ladderCell: { flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', paddingVertical: 3, borderWidth: 1, borderColor: AXM.ash, backgroundColor: 'rgba(0,0,0,0.35)' },
    ladderRound: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.bone },
    ladderValue: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 15, lineHeight: 16 },
    chipsRow: { flexDirection: 'row', gap: 6, marginTop: 10 },
    rewardChip: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 5, borderWidth: 1 },
    failChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 5, borderWidth: 1, backgroundColor: 'rgba(122,58,58,0.1)' },
    chipLabel: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, letterSpacing: 1 },
    chipValue: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.parchment, flexShrink: 1 },
    chipValueMono: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.parchment },
    cta: { marginTop: 11, paddingVertical: 9, alignItems: 'center', borderWidth: 2 },
    ctaText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 18, letterSpacing: 1.5 },
}));
