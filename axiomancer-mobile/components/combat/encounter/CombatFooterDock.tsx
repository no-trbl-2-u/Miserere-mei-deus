/**
 * The combat board's footer dock: the bottom row of the board, left to right.
 *
 *   avatar        the player's round portrait (tap opens the pilgrim modal).
 *                 The board passes it in as a slot, so the portrait's own
 *                 resolution FX stay in `PlayerMedallion`.
 *   VITAE column  ♥ value / max with the deck and discard piles at its right,
 *                 then the EXILE pile when it holds a card (`ExilePile`),
 *                 and a fill bar under it (blood below a quarter). Capped at
 *                 `DOCK_VITAE_MAX_WIDTH`, so a wide window keeps the piles
 *                 beside the VITAE figure.
 *   END          a thumb button: hourglass + END, the dead-tray consequence
 *                 line above it, dimmed while a phase resolves. Pushed to the
 *                 right edge however wide the window is. From round 45 its
 *                 hourglass grows and runs beside the rounds left, red for the
 *                 last two; a hold opens the round-limit line and never ends
 *                 the turn.
 *
 * No phase ledger and no meta line: the board prints no phase count. The dock
 * row is taller than END, so the brass dock art reads around the button.
 *
 * The dock respects the bottom safe-area inset and grows rather than clips.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';

import { ROUND_LIMIT } from '@mechanics';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { KitBackdrop, KitImage } from '@/components/experience/KitBackdrop';
import { lookOf } from '@/components/experience/looks';
import { HourglassMark } from './EffectMarks';
import { makeStyles, usePalette } from '@/theme/runtime';
import type { CombatViewModel } from '@/state/presenters/combat-encounter.engine';
import type { BoardGlossLive, BoardTermId } from '@/state/combat/keywords';
import { SlateBar, SlatePiece } from '@/components/slate';
import { BARE, CutFill, NO_SHADOW, Stone, useFightSlate } from './SlateFightParts';
import { EndHourglass } from './EndHourglass';
import { ExilePile } from './ExilePile';
import { ROUND_LIMIT_COPY } from './round-limit.copy';

/**
 * The dock's row height before padding. Taller than END, so
 * the dock frame shows above and below the button; every cell is centred in it.
 * 66, not more: at 375x667 a five-rune signature column still fits between
 * the board top and the tray (`CombatBoard.sig-column.test.tsx`).
 */
export const DOCK_ROW_H = 66;
/** The dock's top and bottom padding (the bottom one sits above the inset). */
export const DOCK_PAD_V = 8;
/** Side padding and the gap between the dock's three cells. */
export const DOCK_PAD_H = 10;
export const DOCK_GAP = 10;
/** The END button: a thumb target, not a corner disc. */
export const END_BTN_W = 72;
export const END_BTN_H = 48;
/** The least a button may be: a 44pt touch target either way. */
export const END_TOUCH_MIN = 44;
/** The hourglass runs once this many rounds or fewer are left (round 45 of 60). */
export const END_GLASS_FROM = 15;
/** Rounds left at which the hourglass turns red. */
export const END_GLASS_RED = 2;
/** A hold on END this long reads the round limit; the dice use the same hold. */
export const END_HOLD_MS = 450;
/** How long the line a hold opened stays. */
export const END_HELD_LINE_MS = 3500;
/** Room left of the portrait, so the brass frame's end cap never cuts its ring. */
export const DOCK_AVATAR_INSET = 6;
/** The VITAE fill bar's height. */
export const VITAE_BAR_H = 8;
/** Below this share of max VITAE the bar turns blood (presentation only). */
export const VITAE_LOW_RATIO = 0.25;
/**
 * The VITAE column's widest extent. A phone never reaches it (the column gets
 * what the avatar and END leave, about 209pt at 375 wide: 375 less 20 side padding, 20 of gaps, the 6 portrait inset, the 48 portrait and the 72 END). On a desktop or
 * tablet window it stops the bar running the window's width and keeps the deck
 * and discard counts beside the VITAE figure; END stays at the right edge.
 */
export const DOCK_VITAE_MAX_WIDTH = 360;

/** The dock's minimum height for a given bottom inset. */
export function dockMinHeight(bottomInset: number): number {
    return DOCK_ROW_H + DOCK_PAD_V * 2 + bottomInset;
}

/**
 * The VITAE bar's fill: the share of max VITAE as a whole percent, and
 * whether it reads low (strictly below {@link VITAE_LOW_RATIO}).
 *
 * @example vitaeBarFill(40, 160) // { pct: 25, low: false }
 * @example vitaeBarFill(38, 160) // { pct: 24, low: true }
 */
export function vitaeBarFill(hp: number, maxHp: number): { pct: number; low: boolean } {
    const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
    return { pct: Math.round(ratio * 100), low: ratio < VITAE_LOW_RATIO };
}

export const VitaeBar = React.memo(function VitaeBar({ hp, maxHp }: { hp: number; maxHp: number }) {
    const AXM = usePalette();
    const styles = useStyles();
    const slate = useFightSlate();
    const { pct, low } = vitaeBarFill(hp, maxHp);
    const brass = lookOf('S-09') === 'brass';
    if (slate) {
        return (
            <View testID="combat-rail-vitae-bar">
                <SlateBar kind={low ? 'foe' : 'player'} value={hp} max={maxHp} height={VITAE_BAR_H} accessibilityLabel={`VITAE ${hp} of ${maxHp}`} testID="slate-vitae" />
            </View>
        );
    }
    return (
        <View
            style={[styles.barTrack, brass ? styles.barTrackBare : null]}
            testID="combat-rail-vitae-bar"
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={`VITAE ${hp} of ${maxHp}`}
            accessibilityValue={{ min: 0, max: maxHp, now: hp }}
        >
            {brass ? <KitBackdrop piece="combat-player-track" /> : null}
            <View
                style={[styles.barFill, { width: `${pct}%`, backgroundColor: low ? AXM.blood : AXM.heal }]}
                testID="combat-rail-vitae-fill"
            >
                {/* The fill keeps its palette colour underneath, so a low bar
                  * still reads blood if the art ever fails to load. The two
                  * fills are the kit's own: blood below a quarter, else heal. */}
                {brass ? <KitImage piece={low ? 'combat-vitae-fill' : 'combat-player-fill'} style={StyleSheet.absoluteFill} /> : null}
            </View>
        </View>
    );
});

export const EndPhaseButton = React.memo(function EndPhaseButton({ onPress, roundsLeft, consequence = null, disabled = false }: {
    onPress: () => void;
    /** Rounds left after this one (the board view model's `roundsLeft`). */
    roundsLeft: number;
    /** No-softlock telegraph: the honest one-line consequence of ending now
     *  (verified engine behaviour, never invented), printed above the button
     *  and folded into its a11y label. */
    consequence?: string | null;
    /** Dimmed and press-inert while a phase is resolving (double-tap guard). */
    disabled?: boolean;
}) {
    const AXM = usePalette();
    const styles = useStyles();
    const slate = useFightSlate();
    const still = useReducedMotion();
    const [heldOpen, setHeldOpen] = useState(false);
    useEffect(() => {
        if (!heldOpen) return undefined;
        const t = setTimeout(() => setHeldOpen(false), END_HELD_LINE_MS);
        return () => clearTimeout(t);
    }, [heldOpen]);
    const openHeld = useCallback(() => setHeldOpen(true), []);
    const closeHeld = useCallback(() => setHeldOpen(false), []);
    const running = roundsLeft <= END_GLASS_FROM;
    const last = running && roundsLeft <= END_GLASS_RED;
    // On stone END is the gold block, "tap this": red for the last rounds, and
    // without its gold while a phase resolves.
    const block = !slate ? null
        : disabled ? { fill: slate.refused.fill, ink: slate.refused.ink }
            : last ? { fill: slate.bars.foe, ink: slate.gold.ink } : { fill: slate.gold.fill, ink: slate.gold.ink };
    const ink = block ? block.ink : last ? AXM.blood : AXM.sulfur;
    const spoken = running ? ` ${ROUND_LIMIT_COPY.spoken(roundsLeft)} ${ROUND_LIMIT_COPY.held(ROUND_LIMIT)}` : '';
    return (
        <View style={styles.endWrap} pointerEvents="box-none" testID="combat-end-wrap">
            <Pressable
                onPress={disabled ? undefined : onPress}
                onPressIn={closeHeld}
                // With a long press bound, a release after it is not a press,
                // so a hold never ends the turn.
                onLongPress={openHeld}
                delayLongPress={END_HOLD_MS}
                disabled={disabled}
                testID="combat-end-phase"
                accessibilityRole="button"
                accessibilityState={{ disabled }}
                accessibilityLabel={`End phase — the enemy acts, then the next phase begins.${spoken}${consequence ? ` ${consequence}.` : ''}`}
                style={[styles.endBtn, { borderColor: ink }, disabled && styles.endBtnDisabled, block && [BARE, { opacity: 1 }]]}
            >
                {block ? <CutFill fill={block.fill} testID="slate-end" /> : null}
                {running ? (
                    <>
                        {/* In a View, so the glass stands over the block behind it. */}
                        <View><EndHourglass left={roundsLeft} from={END_GLASS_FROM} color={ink} still={still} /></View>
                        <View style={styles.endCountCol}>
                            <Text style={[styles.endCount, { color: ink }]} allowFontScaling={false} testID="combat-end-rounds-left">{roundsLeft}</Text>
                            <Text style={[styles.endLabel, styles.endLabelSmall, { color: ink }]} allowFontScaling={false}>END</Text>
                        </View>
                    </>
                ) : (
                    <>
                        <View testID="combat-end-glyph"><HourglassMark size={19} color={ink} /></View>
                        <Text style={[styles.endLabel, { color: ink }]} allowFontScaling={false}>END</Text>
                    </>
                )}
            </Pressable>
            {heldOpen ? (
                <View style={[styles.endHeldWrap, slate && BARE]} pointerEvents="none" testID="combat-end-held">
                    {slate ? <Stone scale={0.1} testID="slate-end-held" /> : null}
                    <Text style={[styles.endHeld, slate && { color: slate.inks.stone.words }]} accessibilityLiveRegion="polite">{ROUND_LIMIT_COPY.held(ROUND_LIMIT)}</Text>
                </View>
            ) : consequence ? (
                <View style={styles.endConsequenceWrap} pointerEvents="none" testID="combat-end-consequence-wrap">
                    <Text style={[styles.endConsequence, slate && { color: slate.inks.ground.words }]} testID="combat-end-consequence" numberOfLines={2}>
                        {consequence}
                    </Text>
                </View>
            ) : null}
        </View>
    );
});

export const CombatFooterDock = React.memo(function CombatFooterDock({
    vm, avatar, bottomInset, onEndPhase, endConsequence, resolving, onGloss, onLayout,
}: {
    vm: Pick<CombatViewModel, 'player' | 'deckCount' | 'discardCount' | 'exileCards' | 'roundsLeft'>;
    /** The player's portrait, rendered by the board (it owns the hit FX). */
    avatar: React.ReactNode;
    bottomInset: number;
    onEndPhase: () => void;
    endConsequence: string | null;
    resolving: boolean;
    /** Tap the piles: opens their gloss. */
    onGloss?: (ids: readonly BoardTermId[], live?: BoardGlossLive) => void;
    onLayout?: (e: LayoutChangeEvent) => void;
}) {
    const styles = useStyles();
    const slate = useFightSlate();
    const words = slate && [NO_SHADOW, { color: slate.inks.stone.words }];
    // The two little cards that stand for the piles: filled, with no frame line.
    const pileCard = slate && [BARE, { backgroundColor: slate.stone.bevel }];
    const pileMark = slate && { color: slate.inks.ground.words };
    const brass = !slate && lookOf('S-06') === 'brass';
    return (
        <View
            style={[
                styles.dock,
                brass ? styles.dockBare : null,
                slate && BARE,
                { minHeight: dockMinHeight(bottomInset), paddingBottom: bottomInset + DOCK_PAD_V },
            ]}
            testID="combat-rail"
            onLayout={onLayout}
        >
            {/* The dock frame is drawn at its own scale, so its end caps run
              * wider than the dock's 10pt side padding and sit behind the
              * portrait and END rather than pushing them inward. The padding is
              * what holds every cell where it is today. */}
            {brass ? <KitBackdrop piece="nav-dock-dark" /> : null}
            {slate ? <SlatePiece piece="k4-bar" testID="slate-dock" /> : null}
            <View style={{ marginLeft: DOCK_AVATAR_INSET }} testID="combat-rail-avatar">{avatar}</View>
            <View style={styles.vitaeCol} testID="combat-rail-vitae-col">
                <View style={styles.vitaeRow}>
                    {/* Print the maximum, as the enemy's bar does, so the
                      * player can tell how much of their VITAE is left. The
                      * progressbar below speaks VITAE (with its value), so
                      * the readout is hidden from the reader rather than
                      * announced twice. */}
                    <Text
                        style={[styles.vitaeText, words]}
                        numberOfLines={1}
                        allowFontScaling={false}
                        testID="combat-rail-vitae"
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                    >
                        ♥ {vm.player.hp}<Text style={[styles.vitaeMax, words]}> / {vm.player.maxHp}</Text>
                    </Text>
                    <View style={styles.pileRow}>
                        <Pressable
                            style={styles.piles}
                            testID="combat-piles"
                            onPress={() => onGloss?.(['piles'], { deck: vm.deckCount, discard: vm.discardCount })}
                            accessibilityRole="button"
                            accessibilityLabel={`Deck ${vm.deckCount} cards, discard ${vm.discardCount}`}
                            accessibilityHint="Tap to read what the piles are"
                            hitSlop={6}
                        >
                            <View style={[styles.pileGlyph, pileCard]}><Text style={[styles.pileGlyphText, pileMark]} allowFontScaling={false}>▮</Text></View>
                            <Text style={[styles.pileCount, words]} allowFontScaling={false} testID="combat-pile-deck-count">{vm.deckCount}</Text>
                            <View style={[styles.pileGlyph, { transform: [{ rotate: '8deg' }] }, pileCard]}><Text style={[styles.pileGlyphText, pileMark]} allowFontScaling={false}>▯</Text></View>
                            <Text style={[styles.pileCount, words]} allowFontScaling={false} testID="combat-pile-discard-count">{vm.discardCount}</Text>
                        </Pressable>
                        {vm.exileCards.length > 0 ? <ExilePile cards={vm.exileCards} /> : null}
                    </View>
                </View>
                <VitaeBar hp={vm.player.hp} maxHp={vm.player.maxHp} />
            </View>
            <EndPhaseButton onPress={onEndPhase} roundsLeft={vm.roundsLeft} consequence={endConsequence} disabled={resolving} />
        </View>
    );
});

const useStyles = makeStyles((AXM) => ({
    dock: {
        flexDirection: 'row', alignItems: 'center', gap: DOCK_GAP,
        paddingHorizontal: DOCK_PAD_H, paddingTop: DOCK_PAD_V,
        backgroundColor: 'rgba(7,5,9,0.9)', borderTopWidth: 1, borderTopColor: AXM.divider,
    },
    // `borderTopWidth` stays at 1: the dock is sized by its padding and
    // `minHeight`, and a border adds to that height, so clearing the width
    // would raise the whole dock by a point. Only the colour goes — and it has
    // to go by its own side, since a surviving `borderTopColor` would still
    // rule a hairline across the top of the brass frame.
    dockBare: { backgroundColor: 'transparent', borderTopColor: 'transparent' },
    // The VITAE column takes what the avatar and END leave, up to a cap on wide
    // windows; its cells never wrap.
    vitaeCol: { flex: 1, minWidth: 0, maxWidth: DOCK_VITAE_MAX_WIDTH, gap: 4 },
    vitaeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
    vitaeText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 18, lineHeight: 23, color: AXM.parchment, flexShrink: 0 },
    // The maximum rides quieter than the live value.
    vitaeMax: { color: AXM.parchment, fontSize: 14 },
    barTrack: {
        height: VITAE_BAR_H, borderRadius: VITAE_BAR_H / 2, overflow: 'hidden',
        backgroundColor: 'rgba(0,0,0,0.6)', borderWidth: 1, borderColor: AXM.divider,
    },
    // The track art replaces the drawn trough. The 1pt border's width is kept
    // for the same reason as the dock's, even though the bar's height is
    // explicit: the radius and the clip still have to measure 8.
    barTrackBare: {
        backgroundColor: 'transparent', borderColor: 'transparent',
        borderTopColor: 'transparent', borderRightColor: 'transparent',
        borderBottomColor: 'transparent', borderLeftColor: 'transparent',
    },
    barFill: { height: '100%' },
    pileRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0 },
    piles: { flexDirection: 'row', alignItems: 'center', gap: 3, flexShrink: 0 },
    pileGlyph: { width: 13, height: 17, borderRadius: 2, borderWidth: 1, borderColor: AXM.ash, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
    pileGlyphText: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, color: AXM.ash, lineHeight: 17 },
    pileCount: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.parchment, marginRight: 4 },

    // `marginLeft: 'auto'` takes the room the capped VITAE column leaves, so
    // END sits at the dock's right edge on a wide window. A phone's column
    // already fills that room, so nothing moves there.
    endWrap: { width: END_BTN_W, height: END_BTN_H, marginLeft: 'auto' },
    endBtn: {
        width: END_BTN_W, height: END_BTN_H, borderRadius: 10, borderWidth: 2.5, backgroundColor: HUE.medallionBg,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4,
    },
    // Dimmed while a phase resolves (double-tap guard); every other disabled
    // control on the board uses the same ~0.4 opacity treatment.
    endBtnDisabled: { opacity: 0.4 },
    endGlyph: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 21, lineHeight: 26 },
    endLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 15, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing},
    endLabelSmall: { fontSize: 13, lineHeight: 15 },
    endCountCol: { alignItems: 'center', justifyContent: 'center' },
    endCount: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 17, lineHeight: 20, textAlign: 'center' },
    // The line a hold opens stands over the hand's cards, so it carries its own
    // ground. Anchored to the right edge, like the consequence line.
    endHeldWrap: {
        position: 'absolute', bottom: END_BTN_H + 14, right: 0, width: 196, alignItems: 'center',
        backgroundColor: 'rgba(7,5,9,0.94)', borderWidth: 1, borderColor: AXM.sulfur, borderRadius: 6,
        paddingHorizontal: 8, paddingVertical: 6,
    },
    endHeld: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 15, lineHeight: 20, color: AXM.parchment, textAlign: 'center' },
    // The honest END consequence floats ABOVE the button. Anchored to the
    // button's RIGHT edge, so the 140pt line runs inward across the board
    // rather than past the screen's right edge, where the board clips.
    endConsequenceWrap: { position: 'absolute', top: -34, right: 0, width: 140, alignItems: 'center' },
    endConsequence: {
        fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13,
        letterSpacing: 0.4, color: AXM.sulfur, textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.95)', textShadowRadius: 3,
    },
}));
