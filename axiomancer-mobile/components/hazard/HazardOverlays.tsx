/**
 * Hazard minigame overlays: the dice-cast interstitial, the per-round
 * O/X resolve stamp, the Perfect/Complete/Failure outcome screen, and
 * the tap-to-read card detail with keyword call-outs.
 *
 * (The rewards/consequences ledger lives in `RewardsOverlay.tsx`.)
 */

import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CardKeywordLedger } from '@/components/card/CardKeywordLedger';
import { Haptics } from '@/lib/platform/haptics';
import Animated, {
    Easing,
    FadeIn,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

import type {
    HazardCardVM,
    HazardDieVM,
    HazardResolveFlashVM,
    HazardOutcomeVM,
} from '@/state/presenters/hazard.engine';
import { DICE_ROLL_TIMING, type DiceSpring } from '@/state/combat/dice-roll-ritual.timing';
import { a11yLines, dismissA11y } from '@/state/presenters/a11y-labels';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

import { SlatePiece, SlateYes } from '@/components/slate';

import { HazardCard } from './HazardCard';
import { LARGE, useHazardSlate } from './slate';
import { HazardDie } from './HazardDie';
import { HazardStatKey } from './HazardStatKey';
import { LedgerMark, ProgGlyph } from './glyphs';
import { HZ, routeAccent, TYPE_ACCENT } from './palette';

// ---------------------------------------------------------------------------
// Dice-cast interstitial — dice tumble in, settle, then the board opens.
// ---------------------------------------------------------------------------

/**
 * The live dice-cast tumble: its child falls in rotated, seats and
 * micro-bounces. The cast interstitial plays it on every die; the puzzle
 * board replays it in the tray on a die a reroll turns.
 */
export function DieTumble({ index, testID, children }: { index: number; testID?: string; children: React.ReactNode }) {
    const fall = useSharedValue(0);
    useEffect(() => {
        fall.value = withDelay(
            index * 130,
            withSequence(
                withTiming(1, { duration: 480, easing: Easing.in(Easing.quad) }),
                withSpring(1.18, DICE_ROLL_TIMING.landSpring),
                withSpring(1.3, DICE_ROLL_TIMING.settleSpring),
            ),
        );
    }, [fall, index]);
    const style = useAnimatedStyle(() => {
        const t = fall.value;
        // 0 → above the screen rotated hard; 1 → seated; >1 → micro-bounce
        const translateY = t <= 1 ? -160 * (1 - t) : (t - 1) * -18;
        const rotate = t <= 1 ? `${-40 * (1 - t)}deg` : `${(t - 1) * 14 - 4}deg`;
        return { opacity: Math.min(1, t * 3), transform: [{ translateY }, { rotate }] };
    });
    return (
        <Animated.View style={style} testID={testID}>
            {children}
        </Animated.View>
    );
}

function TumblingDie({ die, index }: { die: HazardDieVM; index: number }) {
    return (
        <DieTumble index={index}>
            <HazardDie kind={die.kind} size={56} glow={!die.isHex} />
        </DieTumble>
    );
}

/** How long the dice-cast interstitial plays before it calls `onDone`. */
export const DICE_ROLL_OVERLAY_MS = 1700;

export function DiceRollOverlay({
    dice,
    routeLabel,
    routeKey,
    onDone,
}: {
    dice: HazardDieVM[];
    routeLabel: string;
    routeKey: 'safe' | 'risk';
    onDone: () => void;
}) {
    const AXM = usePalette();
    const styles = useStyles();
    const sl = useHazardSlate();
    const words = sl.on ? { color: sl.ground.words } : null;
    const badge = routeAccent(AXM)[routeKey];
    useEffect(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
        const t = setTimeout(onDone, DICE_ROLL_OVERLAY_MS);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <Animated.View entering={FadeIn.duration(160)} style={[styles.rollRoot, sl.on && { backgroundColor: sl.floor }]} testID="hazard-dice-roll">
            <View style={{ alignItems: 'center', paddingTop: 70 }}>
                <Text style={[styles.rollBadge, sl.on ? { backgroundColor: sl.theme.bars.track, color: sl.read(badge, 'track') } : { backgroundColor: badge }]}>{routeLabel}</Text>
                <Text style={[styles.rollTitle, sl.on && { color: sl.ground.title }]}>CASTING THE DICE</Text>
                <Text style={[styles.rollSub, words]}>— fate clatters on cold stone. this cast must last.</Text>
            </View>
            <View style={styles.rollDice}>
                {dice.map((d, i) => (
                    <TumblingDie key={d.id} die={d} index={i} />
                ))}
            </View>
            <Text style={[styles.rollFooter, words]}>⬡ ⬡ ⬡ ⬡ &nbsp; SETTLING…</Text>
        </Animated.View>
    );
}

// ---------------------------------------------------------------------------
// Per-round resolve stamp
// ---------------------------------------------------------------------------

/** The stamp's slam. Mass and threshold are named: Reanimated 4 fills them
 * with 4 and 6e-9, which keeps the stamp wobbling for about 9 seconds. */
export const STAMP_SPRING: DiceSpring = { damping: 8, stiffness: 240, mass: 1, energyThreshold: 0.01 };

function Stamp({ cleared }: { cleared: boolean }) {
    const t = useSharedValue(0);
    useEffect(() => {
        t.value = withSequence(
            withTiming(0.55, { duration: 240, easing: Easing.in(Easing.quad) }),
            withSpring(1, STAMP_SPRING),
        );
        Haptics.impactAsync(
            cleared ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Heavy,
        ).catch(() => undefined);
    }, [t, cleared]);
    const style = useAnimatedStyle(() => {
        const v = t.value;
        const scale = 2.4 - 1.4 * v;
        const rotate = `${-12 + 12 * v}deg`;
        return { opacity: Math.min(1, v * 2.2), transform: [{ scale }, { rotate }] };
    });
    return (
        <Animated.View style={style}>
            <LedgerMark kind={cleared ? 'O' : 'X'} size={150} />
        </Animated.View>
    );
}

export function ResolveFlashOverlay({
    flash,
    onDone,
}: {
    flash: HazardResolveFlashVM;
    onDone: () => void;
}) {
    const AXM = usePalette();
    const styles = useStyles();
    const sl = useHazardSlate();
    const blood = sl.on ? sl.read(AXM.blood, 'ground', LARGE) : AXM.blood;
    const words = sl.on ? { color: sl.ground.words } : null;
    return (
        <Pressable
            style={[styles.flashRoot, sl.on && { backgroundColor: `${sl.floor}f2` }]}
            onPress={onDone}
            testID="hazard-resolve-flash"
            accessibilityRole="button"
            accessibilityLabel={a11yLines(
                `ROUND ${flash.roundRoman} ${flash.cleared ? '— CLEARED' : '— FAILED'}`,
                flash.verdict,
                ...flash.stats.map((s) => `${s.label} ${s.got} / ${s.need} ${s.ok ? '✓' : '✕'}`),
                flash.carryNote,
                'TAP TO CONTINUE',
            )}
        >
            <Text style={[styles.flashEyebrow, words]}>
                ROUND {flash.roundRoman} {flash.cleared ? '— CLEARED' : '— FAILED'}
            </Text>
            <View style={{ marginVertical: 14 }}>
                <Stamp cleared={flash.cleared} />
            </View>
            <Text style={[styles.flashVerdict, { color: flash.cleared ? (sl.on ? sl.ground.title : AXM.parchment) : blood }]}>
                {flash.verdict}
            </Text>
            <View style={styles.flashStats}>
                {flash.stats.map((stat) => {
                    const accent = sl.on ? sl.read(TYPE_ACCENT[stat.key]) : TYPE_ACCENT[stat.key];
                    const value = sl.on ? (stat.ok ? sl.stone.words : sl.read(AXM.blood)) : stat.ok ? AXM.parchment : AXM.blood;
                    return (
                        <View key={stat.key} style={[styles.flashStat, sl.on ? styles.bare : { borderColor: stat.ok ? accent : AXM.blood }]}>
                            {sl.on ? <SlatePiece piece="k2-tag" testID={`hazard-flash-stone-${stat.key}`} /> : null}
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                <ProgGlyph kind={stat.key} size={13} color={accent} />
                                <Text style={[styles.flashStatLabel, { color: accent }]}>{stat.label}</Text>
                            </View>
                            <Text style={[styles.flashStatValue, { color: value }]}>
                                {stat.got}
                                <Text style={[styles.flashStatNeed, sl.on && { color: sl.stone.quiet }]}> / {stat.need}</Text> {stat.ok ? '✓' : '✕'}
                            </Text>
                        </View>
                    );
                })}
            </View>
            {flash.carryNote !== null && (
                <Animated.Text entering={FadeIn.delay(500)} style={[styles.flashCarry, words]}>
                    ⟜ {flash.carryNote}
                </Animated.Text>
            )}
            <Text style={[styles.tapToContinue, words]}>TAP TO CONTINUE</Text>
        </Pressable>
    );
}

// ---------------------------------------------------------------------------
// Outcome screen — Perfect / Complete / Failure
// ---------------------------------------------------------------------------

export function OutcomeOverlay({
    outcome,
    onContinue,
}: {
    outcome: HazardOutcomeVM;
    onContinue: () => void;
}) {
    const AXM = usePalette();
    const styles = useStyles();
    const sl = useHazardSlate();
    const words = sl.on ? { color: sl.ground.words } : null;
    // Gold is for the button in slate, so a clear wears the title ink.
    const color = sl.on
        ? (outcome.tier === 'failure' ? sl.read(AXM.blood, 'ground', LARGE) : sl.ground.title)
        : outcome.tier === 'perfect' ? HZ.gold : outcome.tier === 'complete' ? AXM.parchment : AXM.blood;
    useEffect(() => {
        Haptics.notificationAsync(
            outcome.tier === 'failure'
                ? Haptics.NotificationFeedbackType.Error
                : Haptics.NotificationFeedbackType.Success,
        ).catch(() => undefined);
    }, [outcome.tier]);
    return (
        <Animated.View entering={FadeIn.duration(260)} style={[styles.outcomeRoot, sl.on && { backgroundColor: sl.floor }]} testID="hazard-outcome">
            <View style={{ flexDirection: 'row', gap: 16, marginBottom: 20 }}>
                {outcome.marks.map((m, i) => (
                    <Animated.View key={i} entering={FadeIn.delay(150 + i * 180).duration(220)}>
                        <LedgerMark kind={m} size={42} />
                    </Animated.View>
                ))}
            </View>
            <Animated.Text
                entering={FadeIn.delay(600).duration(280)}
                style={[styles.outcomeWord, { color }]}
            >
                {outcome.word}
            </Animated.Text>
            <Animated.Text entering={FadeIn.delay(800)} style={[styles.outcomeSub, words]}>
                {outcome.sub}
            </Animated.Text>
            <Animated.Text entering={FadeIn.delay(950)} style={[styles.outcomeLine, words]}>
                {outcome.line}
            </Animated.Text>
            <Animated.View entering={FadeIn.delay(1100)}>
                {sl.on ? (
                    <SlateYes label={outcome.ctaLabel} onPress={onContinue} style={styles.outcomeYes} testID="hazard-outcome-continue" />
                ) : (
                    <Pressable
                        onPress={onContinue}
                        accessibilityRole="button"
                        accessibilityLabel={outcome.ctaLabel}
                        testID="hazard-outcome-continue"
                        style={[styles.outcomeCta, { borderColor: color }]}
                    >
                        <Text style={[styles.outcomeCtaText, { color }]}>{outcome.ctaLabel}</Text>
                    </Pressable>
                )}
            </Animated.View>
        </Animated.View>
    );
}

// ---------------------------------------------------------------------------
// Card detail — keyword call-outs + readable card. Tap anywhere closes.
// ---------------------------------------------------------------------------

/**
 * CardDetailOverlay — the tap-to-read card: its keyword call-outs, the
 * card at detail size, and the FORCE / ESCAPE
 * key for the two unnamed marks the card prints.
 *
 * Inputs: `card` — the VM to read; `onClose` — fired on any tap.
 * Outputs: the full-screen overlay; reads no store state of its own.
 */
export function CardDetailOverlay({ card, onClose }: { card: HazardCardVM; onClose: () => void }) {
    const styles = useStyles();
    const sl = useHazardSlate();
    return (
        <Pressable
            style={[styles.detailRoot, sl.on && { backgroundColor: `${sl.floor}f5` }]}
            onPress={onClose}
            testID="hazard-card-detail"
            accessibilityRole="button"
            accessibilityLabel={dismissA11y(card.name, ...card.keywords.map((kw) => `${kw.name}: ${kw.desc}`))}
        >
            {/* A card whose words outgrow a short screen scrolls instead of
                being cut; a tap on it still closes. */}
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} testID="hazard-card-detail-scroll">
                <Pressable onPress={onClose} accessible={false} accessibilityRole="button" accessibilityLabel={dismissA11y(card.name)} style={{ flexGrow: 1 }}>
                    <View style={{ paddingTop: 14, paddingHorizontal: 14 }}>
                        {/* Wrapped in its own Pressable so a tap landing on the ledger's
                            rows still closes the overlay, matching CombatEncounterPanel's
                            identical card-detail-over-backdrop case. */}
                        <Pressable
                            onPress={onClose}
                            testID="hazard-card-detail-keywords-tap"
                            accessible={false}
                            accessibilityRole="button"
                            accessibilityLabel={dismissA11y(card.name)}
                        >
                            <CardKeywordLedger
                                keywords={card.keywords.map((kw) => ({ name: kw.name, def: kw.desc }))}
                                testID="hazard-card-detail-keywords"
                            />
                        </Pressable>
                    </View>
                    <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }} testID="hazard-card-detail-card">
                        <Animated.View entering={FadeIn.duration(180)}>
                            <HazardCard card={card} mode="detail" />
                        </Animated.View>
                        {/* Key the card's two unnamed marks. */}
                        <HazardStatKey />
                    </View>
                </Pressable>
            </ScrollView>
            <Text style={[styles.tapToContinue, { paddingBottom: 12 }, sl.on && { color: sl.ground.words }]}>TAP ANYWHERE TO CLOSE</Text>
        </Pressable>
    );
}

const useStyles = makeStyles((AXM) => ({
    bare: { borderColor: 'transparent', backgroundColor: 'transparent' },
    outcomeYes: { marginTop: 30, minWidth: 180 },
    rollRoot: { ...StyleSheet.absoluteFillObject, zIndex: 55, backgroundColor: HUE.rollBg, alignItems: 'center' },
    rollBadge: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 17, color: AXM.bg, paddingHorizontal: 12, paddingVertical: 3, overflow: 'hidden' },
    rollTitle: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 31, color: AXM.parchment, letterSpacing: TYPE_ROLES.title.letterSpacing, marginTop: 14 },
    rollSub: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 16, color: AXM.bone, marginTop: 3 },
    rollDice: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18, width: '100%' },
    rollFooter: { paddingBottom: 50, fontFamily: TYPE_ROLES.bigNumber.fontFamily, fontSize: 13, color: AXM.bone},

    flashRoot: { ...StyleSheet.absoluteFillObject, zIndex: 58, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(4,3,3,0.93)' },
    flashEyebrow: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 15, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone },
    flashVerdict: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 41, letterSpacing: TYPE_ROLES.title.letterSpacing, textShadowColor: HUE.black, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0 },
    flashStats: { flexDirection: 'row', gap: 14, marginTop: 10 },
    flashStat: { alignItems: 'center', gap: 3, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
    flashStatLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing},
    flashStatValue: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 20, lineHeight: 21 },
    flashStatNeed: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.bone },
    flashCarry: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: HZ.gold, marginTop: 14 },
    tapToContinue: { marginTop: 22, fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 14, color: AXM.bone, letterSpacing: TYPE_ROLES.button.letterSpacing, textAlign: 'center' },

    outcomeRoot: { ...StyleSheet.absoluteFillObject, zIndex: 60, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, backgroundColor: 'rgba(5,4,3,0.97)' },
    outcomeWord: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 67, letterSpacing: TYPE_ROLES.title.letterSpacing, lineHeight: 69, textShadowColor: HUE.black, textShadowOffset: { width: 3, height: 3 }, textShadowRadius: 0 },
    outcomeSub: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 15, color: AXM.bone, marginTop: 10 },
    outcomeLine: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 15, color: AXM.parchment, marginTop: 16, textAlign: 'center', lineHeight: 21, maxWidth: 280 },
    outcomeCta: { marginTop: 30, paddingHorizontal: 28, paddingVertical: 11, borderWidth: 2, backgroundColor: AXM.bg },
    outcomeCtaText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 20, letterSpacing: TYPE_ROLES.button.letterSpacing},

    detailRoot: { ...StyleSheet.absoluteFillObject, zIndex: 62, backgroundColor: 'rgba(5,4,3,0.96)' },

}));
