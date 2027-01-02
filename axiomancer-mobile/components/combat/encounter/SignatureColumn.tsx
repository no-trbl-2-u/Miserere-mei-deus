/**
 * The board's left edge: the Conviction chip and, under it, the worn Signature
 * skills, each with its name. A tap on a skill opens its details beside it
 * (`SignatureDetails`); a hold of about a second spends it, and a ring round it
 * fills with the bar in the details (`useSkillHold` owns the touch).
 *
 * The board owns where the column stands (`signatureColumnTop`) and whether
 * there is room for the names (`signatureNamesFit`).
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedProps, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { lookOf } from '@/components/experience/looks';
import type { CombatSignatureVM } from '@/state/presenters/combat-encounter.engine';
import { SIGNATURE_SKILL_COPY } from '@/state/presenters/signature-skill.copy';
import { signatureA11y, signatureFoot, type SignatureFoot } from '@/state/presenters/signature-skill.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { SKILL_HOLD_DRIFT, SKILL_HOLD_MS, SKILL_TAP_MS, type SkillTouch } from './useSkillHold';
import { BARE, MarkerArt, NO_SHADOW, Stone, onGroundInk, onStoneInk, useFightSlate } from './SlateFightParts';

// ── Geometry ─────────────────────────────────────────────────────────────────

// The stylesheet's `top` stands in only until the first layout pass.
const SIG_COLUMN_TOP_FALLBACK = '34%' as const;
export const SIG_HUD_GAP = 8;
export const SIG_TRAY_CLEARANCE = 10;
// The column's own geometry (`sigColumn`, `convictionChip`, `sigRune` below),
// named so its height for N skills can be computed without a layout pass. The
// chip is its 1pt border twice, 2pt padding twice, the 18pt value line and
// the caption's 14pt line. A skill is 44pt (the touch-target
// floor) at a 6pt gap, plus two lines of name where there is room for them.
export const SIG_RUNE_SIZE = 44;
export const SIG_COLUMN_GAP = 6;
export const SIG_CONVICTION_CHIP_H = 38;
/** The room under a skill for its name: two lines, whatever the name takes. */
export const SIG_NAME_H = 29;
const SIG_NAME_W = 66;

const skillStep = (names: boolean) => SIG_RUNE_SIZE + (names ? SIG_NAME_H : 0) + SIG_COLUMN_GAP;

/** The column's height for `runes` skills: the Conviction chip, then one per
 *  skill, `SIG_COLUMN_GAP` apart, each with its name when `names` is true. */
export function signatureColumnHeight(runes: number, names = false): number {
    return SIG_CONVICTION_CHIP_H + runes * skillStep(names);
}

/**
 * Where the column starts, in the board's content coordinates.
 *
 * Inputs: the HUD's measured bottom (`hudBottom`, the foe's intent block
 * included), the dice tray's measured top (`trayTop`) and the column's
 * measured height (`sigH`). Undefined until all three have landed.
 *
 * The column sits `SIG_HUD_GAP` under the intent block; when that would run
 * its last skill into the tray, the tray clamp wins and the column rises
 * (never above the board's top).
 */
export function signatureColumnTop(hudBottom: number, trayTop: number, sigH: number): number | undefined {
    if (hudBottom <= 0 || trayTop <= 0 || sigH <= 0) return undefined;
    return Math.max(0, Math.min(hudBottom + SIG_HUD_GAP, trayTop - sigH - SIG_TRAY_CLEARANCE));
}

/** Whether every skill's name fits between the intent block and the tray. When
 *  it does not, all the names go and nothing else moves. */
export function signatureNamesFit(hudBottom: number, trayTop: number, runes: number): boolean {
    if (hudBottom <= 0 || trayTop <= 0) return false;
    return signatureColumnHeight(runes, true) <= trayTop - SIG_TRAY_CLEARANCE - hudBottom;
}

/** The details' place: clear of the column, and as wide as it reads well. */
export const DETAILS_LEFT = 98;
export const DETAILS_W = 272;
export const DETAILS_EDGE = 12;
/** From the details' top to the middle of the skill they belong to. */
const DETAILS_LIFT = 34;
const POINT = 8;

/**
 * The details' top and where their point sits along the left edge, in the
 * board's content coordinates. They hang beside their skill and rise only as
 * far as it takes to clear the dice (`floor`, 0 until measured).
 */
export function signatureDetailsPlace(
    index: number, names: boolean, columnTop: number, floor: number, height: number,
): { top: number; point: number } {
    const middle = columnTop + SIG_CONVICTION_CHIP_H + SIG_COLUMN_GAP + index * skillStep(names) + SIG_RUNE_SIZE / 2;
    const lowest = floor > 0 ? floor - height - POINT : Infinity;
    const top = Math.max(0, Math.min(middle - DETAILS_LIFT, lowest));
    return { top, point: middle - top };
}

// ── The column ───────────────────────────────────────────────────────────────

const RING_BOX = SIG_RUNE_SIZE + 10;
const RING_W = 4;
const RING_R = (RING_BOX - RING_W) / 2;
const RING_LEN = 2 * Math.PI * RING_R;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function HoldRing({ fill, color }: { fill: SharedValue<number>; color: string }) {
    const styles = useSignatureColumnStyles();
    const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: RING_LEN * (1 - fill.value) }));
    return (
        <View style={styles.ring} pointerEvents="none" testID="combat-skill-ring">
            <Svg width={RING_BOX} height={RING_BOX}>
                <AnimatedCircle
                    cx={RING_BOX / 2} cy={RING_BOX / 2} r={RING_R}
                    stroke={color} strokeWidth={RING_W} fill="none"
                    strokeDasharray={`${RING_LEN} ${RING_LEN}`}
                    animatedProps={animatedProps}
                    // The fill starts at twelve o'clock.
                    transform={`rotate(-90 ${RING_BOX / 2} ${RING_BOX / 2})`}
                />
            </Svg>
        </View>
    );
}

const Skill = React.memo(function Skill({ s, conviction, names, touch, ringed }: {
    s: CombatSignatureVM;
    conviction: number;
    names: boolean;
    touch: Pick<SkillTouch, 'fill' | 'onTap' | 'onHoldBegin' | 'onHoldFull' | 'onHoldEnd' | 'onAction'>;
    ringed: boolean;
}) {
    const AXM = usePalette();
    const styles = useSignatureColumnStyles();
    const slate = useFightSlate();
    const { id } = s;
    const { fill, onTap, onHoldBegin, onHoldFull, onHoldEnd, onAction } = touch;
    const gesture = useMemo(() => Gesture.Simultaneous(
        Gesture.Tap().maxDuration(SKILL_TAP_MS).withTestId(`combat-skill-tap-${id}`).runOnJS(true)
            .onEnd((_e, ok) => { if (ok) onTap(id); }),
        // Sliding off, a second gesture taking over and the system taking the
        // touch away all end it here without `onStart`.
        Gesture.LongPress().minDuration(SKILL_HOLD_MS).maxDistance(SKILL_HOLD_DRIFT).shouldCancelWhenOutside(true)
            .withTestId(`combat-skill-hold-${id}`).runOnJS(true)
            .onBegin(() => { onHoldBegin(id); })
            .onStart(() => { onHoldFull(id); })
            .onFinalize(() => { onHoldEnd(id); }),
    ), [id, onTap, onHoldBegin, onHoldFull, onHoldEnd]);
    // Three faces: castable (sulfur), short of Conviction (dim, ◆n), refused
    // for another reason (dashed blood ring and a ✕ mark), so a skill more
    // Conviction will not unlock never reads as a wait.
    const refused = !s.affordable && !!s.refused;
    const edge = s.affordable ? AXM.sulfur : refused ? AXM.blood : AXM.ash;
    // On stone a skill that can be held now stands on the gold marker: tap this.
    const marker = slate ? (s.affordable ? slate.markers.gold : slate.markers.plain) : null;
    const corner = slate ? [BARE, { backgroundColor: slate.ground.fight }] : null;
    return (
        <GestureDetector gesture={gesture}>
            <View
                testID={`combat-signature-${id}`}
                accessible
                accessibilityRole="button"
                accessibilityLabel={signatureA11y(s, conviction)}
                accessibilityHint={SIGNATURE_SKILL_COPY.hint}
                accessibilityActions={[
                    { name: 'read', label: SIGNATURE_SKILL_COPY.read },
                    { name: 'spend', label: SIGNATURE_SKILL_COPY.spend(s.cost) },
                ]}
                onAccessibilityAction={(e) => onAction(id, e.nativeEvent.actionName)}
                style={styles.skill}
            >
                <View
                    testID={`combat-skill-rune-${id}`}
                    style={[styles.sigRune, {
                        borderColor: edge, borderStyle: refused ? 'dashed' : 'solid',
                        opacity: s.affordable ? 1 : refused ? 0.8 : 0.55,
                    }, slate && [BARE, { opacity: 1 }]]}
                >
                    {marker ? <MarkerArt marker={marker} testID={`slate-skill-${s.affordable ? 'gold' : 'stone'}-${id}`} /> : null}
                    <Text style={[styles.sigRuneIcon, { color: s.affordable ? AXM.sulfur : AXM.bone }, slate && marker && { color: s.affordable ? marker.ink : slate.inks.stone.quiet }]}>{s.icon}</Text>
                    {refused && (
                        <View style={[styles.sigRefusedMark, { borderColor: AXM.blood }, corner]} testID={`combat-signature-refused-${id}`} pointerEvents="none">
                            <Text style={[styles.sigRefusedText, { color: slate ? onGroundInk(slate, slate.bars.foe) : AXM.blood }]} allowFontScaling={false}>✕</Text>
                        </View>
                    )}
                    <View style={[styles.sigCostBadge, corner]}>
                        <Text style={[styles.sigCostText, { color: s.affordable ? AXM.sulfur : AXM.ash }, slate && { color: s.affordable ? slate.inks.ground.words : slate.inks.ground.quiet }]} allowFontScaling={false}>◆{s.cost}</Text>
                    </View>
                </View>
                {ringed ? <HoldRing fill={fill} color={slate ? slate.gold.fill : AXM.sulfur} /> : null}
                {names ? (
                    <Text style={[styles.sigName, slate && { color: slate.inks.ground.words }]} numberOfLines={2} allowFontScaling={false} testID={`combat-skill-name-${id}`}>{s.name}</Text>
                ) : null}
            </View>
        </GestureDetector>
    );
});

export const SignatureColumn = React.memo(function SignatureColumn({ conviction, signatures, touch, names, onConviction, top, onMeasureHeight, children }: {
    conviction: number;
    /** Tap the Conviction chip: opens its gloss. */
    onConviction?: () => void;
    signatures: CombatSignatureVM[];
    touch: SkillTouch;
    names: boolean;
    /** Measured anchor that keeps the column clear of the dice tray. Undefined
     *  until the first layout pass, when the stylesheet's proportional `top`
     *  stands in. */
    top?: number;
    onMeasureHeight?: (h: number) => void;
    /** Drawn over the Conviction chip (the board's `ScrapBox`). */
    children?: React.ReactNode;
}) {
    const AXM = usePalette();
    const styles = useSignatureColumnStyles();
    const slate = useFightSlate();
    // The chip's look is the place's; the skills below it are not a kit place
    // and keep today's rings.
    const convictionBrass = !slate && lookOf('S-04') === 'brass';
    const ringId = touch.open && touch.open.hold !== 'rest' ? touch.open.id : null;
    return (
        <View
            style={[styles.sigColumn, top !== undefined ? { top } : null]}
            testID="combat-signature-bar"
            pointerEvents="box-none"
            onLayout={(e) => onMeasureHeight?.(e.nativeEvent.layout.height)}
        >
            <View style={styles.convictionPlace}>
            <Pressable
                style={[styles.convictionChip, convictionBrass ? styles.convictionChipBare : null, slate && BARE]}
                testID="combat-conviction"
                onPress={onConviction}
                accessibilityRole="button"
                accessibilityLabel={`${conviction} conviction`}
                accessibilityHint="Tap to read what Conviction is"
            >
                {/* 0.17 holds the plate's end ornaments inside the chip's 7pt
                  * side padding, so the chip keeps the width it has today. */}
                {convictionBrass ? <KitBackdrop piece="combat-badge" scale={0.17} /> : null}
                {slate ? <Stone bleed={{ left: 3, right: 3 }} testID="slate-conviction" /> : null}
                <Text style={[styles.convictionText, { color: AXM.sulfur }, slate && { color: slate.inks.stone.words }]} allowFontScaling={false}>◆ {conviction}</Text>
                {/* Name the economy: every skill below is priced in ◆ and the
                  * enemy telegraph offers '+1◆', so the chip prints the word
                  * CONVICTION rather than leaving it to the a11y label. */}
                <Text style={[styles.convictionCaption, slate && { color: slate.inks.stone.words }]}>CONVICTION</Text>
            </Pressable>
            {children}
            </View>
            {signatures.map((s) => (
                <View key={s.id} onStartShouldSetResponderCapture={touch.keepTouch}>
                    <Skill s={s} conviction={conviction} names={names} touch={touch} ringed={ringId === s.id} />
                </View>
            ))}
        </View>
    );
});

// ── The details ──────────────────────────────────────────────────────────────

export const SignatureDetails = React.memo(function SignatureDetails({ signatures, conviction, touch, names, columnTop, floor }: {
    signatures: CombatSignatureVM[];
    conviction: number;
    touch: SkillTouch;
    names: boolean;
    /** The column's own top; undefined until it is measured. */
    columnTop?: number;
    /** The dice tray's top, which the details stay above. */
    floor: number;
}) {
    const index = signatures.findIndex((s) => s.id === touch.open?.id);
    if (!touch.open || index < 0) return null;
    const s = signatures[index];
    return (
        <Details
            key={s.id} s={s} foot={signatureFoot(s, conviction, touch.open.hold)} fill={touch.fill}
            index={index} names={names} columnTop={columnTop ?? 0} floor={floor}
        />
    );
});

function Details({ s, foot, fill, index, names, columnTop, floor }: {
    s: CombatSignatureVM; foot: SignatureFoot; fill: SharedValue<number>;
    index: number; names: boolean; columnTop: number; floor: number;
}) {
    const AXM = usePalette();
    const styles = useSignatureColumnStyles();
    const slate = useFightSlate();
    const { width: boardW } = useWindowDimensions();
    const [height, setHeight] = useState(0);
    const { top, point } = signatureDetailsPlace(index, names, columnTop, floor, height);
    const spoken = `${SIGNATURE_SKILL_COPY.heading}. ${s.name}, ${s.cost} Conviction. ${s.description}`;
    // The details open away from a screen reader's focus, so they say themselves.
    const opening = `${spoken} ${foot.line}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as they open
    useEffect(() => { AccessibilityInfo.announceForAccessibility(opening); }, []);
    const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));
    const footColor = slate
        ? foot.tone === 'blocked' ? onStoneInk(slate, slate.bars.foe) : foot.tone === 'early' ? slate.inks.stone.quiet : slate.inks.stone.words
        : foot.tone === 'blocked' ? AXM.blood : foot.tone === 'early' ? AXM.bone
            : foot.tone === 'holding' ? AXM.parchment : AXM.sulfur;
    return (
        <View
            style={[styles.details, { top, width: Math.min(DETAILS_W, boardW - DETAILS_LEFT - DETAILS_EDGE) }, slate && BARE]}
            testID="combat-skill-details"
            onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
            accessible
            accessibilityRole="text"
            accessibilityLabel={opening}
            // Takes its own touch, so a tap on the details closes them without
            // also reaching a staged card underneath.
            onStartShouldSetResponder={() => true}
        >
            {slate ? <Stone piece="k1-panel" scale={0.16} testID="slate-skill-details" /> : null}
            <View style={[styles.point, { top: point - POINT }, slate && { borderRightColor: slate.stone.edge }]} pointerEvents="none" />
            <Text style={[styles.heading, slate && { color: slate.inks.stone.quiet }]} allowFontScaling={false}>{SIGNATURE_SKILL_COPY.heading}</Text>
            <View style={styles.titleRow}>
                <Text style={[styles.title, slate && { color: slate.inks.stone.title }]} testID="combat-skill-details-name">{s.name}</Text>
                <Text style={[styles.price, slate && { color: slate.inks.stone.words }]} testID="combat-skill-details-cost">◆ {s.cost}</Text>
            </View>
            <Text style={[styles.what, slate && { color: slate.inks.stone.words }]} testID="combat-skill-details-what">{s.description}</Text>
            <View style={[styles.foot, slate && { borderTopColor: slate.inks.stone.line }]} testID="combat-skill-details-foot">
                {foot.tone === 'holding' || foot.tone === 'early' ? (
                    // On stone the hold fills a gold strip under the words, never behind them.
                    <Animated.View style={[styles.footFill, fillStyle, slate && [styles.footStrip, { backgroundColor: slate.gold.fill }]]} testID="combat-skill-details-fill" />
                ) : null}
                <Text style={[styles.footText, { color: footColor }]} testID="combat-skill-details-line">{foot.line}</Text>
            </View>
        </View>
    );
}

export const useSignatureColumnStyles = makeStyles((AXM) => ({
    sigColumn: { position: 'absolute', left: 6, top: SIG_COLUMN_TOP_FALLBACK, alignItems: 'center', gap: SIG_COLUMN_GAP, zIndex: 30 },
    // Over the skills below, for the box that grows from it.
    convictionPlace: { zIndex: 1 },
    convictionChip: {
        borderWidth: 1, borderColor: AXM.sulfur, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 7, paddingVertical: 2,
    },
    // The plate replaces the drawn chip. The 1pt border's WIDTH stays, because
    // the chip is sized by its padding and content: dropping the border would
    // shorten it by 2pt and `SIG_CONVICTION_CHIP_H` (38) would stop being the
    // chip's real height, moving every skill below it.
    convictionChipBare: {
        borderColor: 'transparent', backgroundColor: 'transparent',
        borderTopColor: 'transparent', borderRightColor: 'transparent',
        borderBottomColor: 'transparent', borderLeftColor: 'transparent',
    },
    convictionText: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 15, lineHeight: 18, textAlign: 'center' },
    // The CONVICTION caption — small enough to stay chrome, large enough to
    // read: 13px, the type floor, and it scales
    // with the system text size, so the chip widens rather than shrinks it.
    convictionCaption: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, lineHeight: 14, letterSpacing: 0.4, color: AXM.bone, textAlign: 'center', marginTop: 0 },
    skill: { alignItems: 'center' },
    sigRune: {
        width: SIG_RUNE_SIZE, height: SIG_RUNE_SIZE, borderRadius: SIG_RUNE_SIZE / 2, borderWidth: 1.5, backgroundColor: 'rgba(0,0,0,0.6)',
        alignItems: 'center', justifyContent: 'center',
    },
    sigRuneIcon: { fontSize: 18, lineHeight: 22 },
    // Drawn outside the skill's own box, so a filling ring moves nothing.
    ring: {
        position: 'absolute', top: (SIG_RUNE_SIZE - RING_BOX) / 2, left: '50%', marginLeft: -RING_BOX / 2,
        width: RING_BOX, height: RING_BOX,
    },
    sigName: {
        width: SIG_NAME_W, height: SIG_NAME_H, paddingTop: 1, textAlign: 'center',
        fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, lineHeight: 14, color: AXM.parchment,
        textShadowColor: 'rgba(0,0,0,0.95)', textShadowRadius: 3,
    },
    sigCostBadge: {
        position: 'absolute', right: -4, bottom: -3, backgroundColor: 'rgba(0,0,0,0.92)', borderRadius: 7,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 3, paddingVertical: 0,
    },
    sigCostText: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, lineHeight: 17 },
    // The refused mark sits opposite the cost badge, inside the skill's box, so
    // the column's measured height does not move.
    sigRefusedMark: {
        position: 'absolute', left: -4, top: -3, backgroundColor: 'rgba(0,0,0,0.92)', borderRadius: 7,
        borderWidth: 1, paddingHorizontal: 3, paddingVertical: 0,
    },
    sigRefusedText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, lineHeight: 17 },

    // Over the column (30), the tray (31) and the staged cards.
    details: {
        position: 'absolute', left: DETAILS_LEFT, zIndex: 45,
        backgroundColor: AXM.panelBg, borderWidth: 1.5, borderColor: AXM.sulfur, borderRadius: 6,
        paddingTop: 8,
    },
    point: {
        position: 'absolute', left: -POINT, width: 0, height: 0,
        borderTopWidth: POINT, borderBottomWidth: POINT, borderRightWidth: POINT,
        borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: AXM.sulfur,
    },
    heading: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, lineHeight: 17, letterSpacing: 0.4, color: AXM.bone, paddingHorizontal: 12 },
    titleRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, paddingHorizontal: 12 },
    title: { flexShrink: 1, fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 20, lineHeight: 27, color: AXM.parchment },
    price: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 16, lineHeight: 20, color: AXM.sulfur },
    what: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, lineHeight: 22, color: AXM.parchment, paddingHorizontal: 12, paddingTop: 4, paddingBottom: 8 },
    foot: { borderTopWidth: 1, borderTopColor: AXM.divider, paddingVertical: 7, paddingHorizontal: 12, alignItems: 'center', overflow: 'hidden', borderBottomLeftRadius: 5, borderBottomRightRadius: 5 },
    footFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: `${AXM.sulfur}8C` },
    footStrip: { top: 'auto', height: 5 },
    footText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 17, lineHeight: 23, textAlign: 'center' },
}));
