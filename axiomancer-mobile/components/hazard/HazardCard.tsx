/**
 * Hazard action card — parchment stock tinted to the card's colour
 * (red / blue / purple / gold), with a FREE (top) row and a MANA /
 * SURGE (bottom) row. Four render modes:
 *
 *  hand   — compact, docked in the fan (90×136)
 *  play   — staged in the play area, shrunk (74×122)
 *  detail — the tap-to-read view (234×330)
 *  offer  — rewards-modal pick (96 wide)
 *
 * Pure presentational: all affordability comes in on the VM.
 */

import React from 'react';
import { CAPS_WIDTHS } from '@/state/presenters/paid-face-widths';
import { cardNameWidth } from '@/components/combat/encounter/card-name-fit';
import { StyleSheet, Text, View } from 'react-native';

import { hazardEffectSentences, hazardSignedNumber, hazardStatPairLabel } from '@/state/presenters/hazard.engine';
import type { HazardCardVM } from '@/state/presenters/hazard.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';

import { DieGlyph, ProgGlyph } from './glyphs';
import { SlateRim, useHazardSlate } from './slate';
import { CARD_EDGE, CARD_INK, CARD_INK2, CARD_PAPER, COST_INK, DIE, RARITY_UI, TYPE_INK } from './palette';

export type HazardCardMode = 'hand' | 'play' | 'detail' | 'offer';

// ---------------------------------------------------------------------------
// Small parts
// ---------------------------------------------------------------------------

/** Colour medallion with the card colour's glyph. */
export const CardArt = React.memo(function CardArt({ kind, size = 40 }: { kind: HazardCardVM['kind']; size?: number }) {
    const c = DIE[kind];
    return (
        <View
            style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: 1.5,
                borderColor: c.c,
                backgroundColor: `${c.c}2e`,
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <DieGlyph kind={c.glyph} size={size * 0.6} color={c.c} />
        </View>
    );
});

/** The mana socket — where the matching-colour die lands. */
function ManaSocket({
    kind,
    filled,
    size = 18,
    pulse = false,
}: {
    kind: HazardCardVM['kind'];
    filled: boolean;
    size?: number;
    pulse?: boolean;
}) {
    const c = DIE[kind];
    return (
        <View
            style={{
                width: size,
                height: size,
                borderWidth: 1.5,
                borderStyle: filled ? 'solid' : 'dashed',
                borderColor: c.c,
                backgroundColor: filled ? c.bg : 'rgba(0,0,0,0.16)',
                alignItems: 'center',
                justifyContent: 'center',
                ...(pulse && !filled ? { shadowColor: c.c, shadowOpacity: 0.9, shadowRadius: 4, elevation: 3 } : {}),
            }}
        >
            {filled ? (
                <DieGlyph kind={c.glyph} size={size - 7} color={c.c} />
            ) : (
                <Text style={{ fontFamily: TYPE_ROLES.count.fontFamily, fontSize: size * 0.5, color: c.c, opacity: 0.75, lineHeight: size * 0.62 }}>+</Text>
            )}
        </View>
    );
}

/**
 * StatPair — the FORCE / ESCAPE number pair a card prints (zeros dimmed,
 * costs in the cost ink with a minus sign).
 * The two marks carry no printed name, so the pair announces itself by
 * name for screen readers; sighted players get
 * the same key from `HazardStatKey`.
 *
 * Inputs: `force` / `escape` numbers, plus glyph `size` and `gap`.
 * Outputs: the glyph+number row, labelled "FORCE n, ESCAPE n".
 */
function StatPair({
    force,
    escape,
    size = 12,
    gap = 8,
}: {
    force: number;
    escape: number;
    size?: number;
    gap?: number;
}) {
    // A gain prints in its type's ink, a zero dims, and a cost prints at
    // full strength in the cost ink with a true minus sign.
    const item = (kind: 'force' | 'escape', val: number) => (
        <View
            key={kind}
            testID={val < 0 ? `stat-cost-${kind}` : undefined}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 2, opacity: val === 0 ? 0.3 : 1 }}
        >
            <ProgGlyph kind={kind} size={size} color={TYPE_INK[kind]} />
            <Text style={{ fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: size + 4, lineHeight: size + 4, color: val < 0 ? COST_INK : TYPE_INK[kind] }}>
                {hazardSignedNumber(val)}
            </Text>
        </View>
    );
    return (
        <View accessible accessibilityLabel={hazardStatPairLabel(force, escape)} style={{ flexDirection: 'row', gap }}>
            {[item('force', force), item('escape', escape)]}
        </View>
    );
}

/** The card widths, and what the frame's borders and padding take from one. */
export const HAND_W = 90;
export const PLAY_W = 70 + 4;
export const OFFER_W = 96;
export const CARD_SIDES = 3 + 8;
/** What the rows box's borders and a row's padding take from the width inside the frame. */
const ROWS_BORDERS = 2;

/** A FREE/MANA row: its stat mark and size, and the width it has to draw in. */
export const ROW_FIT = {
    hand: { stat: 12, gap: 4, pad: 4, free: 10, socket: 13, room: HAND_W - CARD_SIDES - ROWS_BORDERS - 2 * 4 },
    play: { stat: 10, gap: 3, pad: 2, free: 10, socket: 13, room: PLAY_W - CARD_SIDES - ROWS_BORDERS - 2 * 2 },
} as const;

/** How wide `text` draws in the chip face at `size` points. */
export function chipWidth(text: string, size: number): number {
    return [...text].reduce((sum, ch) => sum + effectGlyphEm(ch), 0) * size;
}

/** How wide a `StatPair` of these numbers draws: each mark, 2 px, its number, and the gap between. */
export function statPairWidth(force: number, escape: number, size: number, gap: number): number {
    return [force, escape].reduce((sum, n) => sum + size + 2 + chipWidth(hazardSignedNumber(n), size + 4), gap);
}

/** The least a staged card's utility line is set at. */
const PLAY_EFFECT_FLOOR = 9;
const PLAY_EFFECT_SIZE = 10;

/** Staged-card utility line size, shared by both rows: the longest fits on one line. */
export function playEffectFontSize(...labels: (string | null)[]): number {
    const sizes = labels.filter((l): l is string => l !== null && l !== '')
        .map((label) => Math.floor((ROW_FIT.play.room / chipWidth(label, 1)) * 2) / 2);
    return Math.max(PLAY_EFFECT_FLOOR, Math.min(PLAY_EFFECT_SIZE, ...sizes));
}

/** A FREE/MANA row used by hand + play modes. The half's mark (FREE, or the die's
 *  socket) stands on its own line above the numbers: beside them it ran off the card.
 *  Hybrid cards (purple/gold) show BOTH their numbers and a compact utility tag. */
function Row({
    card,
    bottom,
    compact,
}: {
    card: HazardCardVM;
    bottom?: boolean;
    compact?: boolean;
}) {
    const c = DIE[card.kind];
    const powered = card.poweredByDieId !== null;
    const active = bottom ? powered : !powered;
    const effectLabel = bottom ? card.poweredEffectLabel : card.freeEffectLabel;
    const fit = compact ? ROW_FIT.play : ROW_FIT.hand;
    const effectSize = (compact ? playEffectFontSize : handEffectFontSize)(card.freeEffectLabel, card.poweredEffectLabel);
    return (
        <View
            style={{
                alignItems: 'center',
                paddingVertical: 1,
                paddingHorizontal: fit.pad,
                backgroundColor: bottom ? `${c.c}22` : 'rgba(255,255,255,0.07)',
                borderTopWidth: bottom ? 1 : 0,
                borderTopColor: `${c.c}77`,
                opacity: active ? 1 : 0.5,
            }}
        >
            {bottom ? (
                <ManaSocket kind={card.kind} filled={powered} size={fit.socket} pulse={!powered && card.dieAvailable} />
            ) : (
                <Text style={{ fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: fit.free, lineHeight: fit.free, color: CARD_INK2 }}>FREE</Text>
            )}
            <StatPair
                force={bottom ? card.powered.force : card.free.force}
                escape={bottom ? card.powered.escape : card.free.escape}
                size={fit.stat}
                gap={fit.gap}
            />
            {card.utility && effectLabel !== null && (
                <Text
                    numberOfLines={1}
                    style={{ fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: effectSize, lineHeight: compact ? 11 : 14, letterSpacing: EFFECT_SPACING, color: bottom ? c.dark : CARD_INK }}
                >
                    {effectLabel}
                </Text>
            )}
        </View>
    );
}

// ---------------------------------------------------------------------------
// The card
// ---------------------------------------------------------------------------

/** Hand-mode name inset that keeps the last letter out from under the rarity pip. */
const PIP_CLEAR = 9;

const HAND_NAME_SIZE = 14;
/** Hand-mode text width: the 90px card less its 1.5px borders and 4px padding. */
const HAND_TEXT_W = 90 - 3 - 8; // `HAND_W` less `CARD_SIDES`
/** The name's letter spacing (`styles.name`). */
const NAME_SPACING = 0;
/** Hand-mode name size. A name wraps at its spaces, but a word cannot break, so a
 *  word too long for the strip left beside the pips and a fanned neighbour shrinks the
 *  name until it fits ("CLIFFRUNN / ER", "BALAN" under the next card). Computed, not
 *  `adjustsFontSizeToFit`, which react-native-web ignores. */
export function handNameFontSize(name: string, nameInset = 0): number {
    return wordFitSize(name, HAND_TEXT_W - PIP_CLEAR - Math.max(PIP_CLEAR, nameInset), HAND_NAME_SIZE);
}

/** The largest whole size up to `max` at which every word of `name` fits `room`. */
export function wordFitSize(name: string, room: number, max: number): number {
    const sizes = name.trim().split(/\s+/).map((word) => Math.floor((room - word.length * NAME_SPACING) / cardNameWidth(word, 1)));
    return Math.min(max, ...sizes);
}

const HAND_EFFECT_SIZE = 13;
const EFFECT_SPACING = 0;
/** Hand-mode effect-line width: the text width less the rows box's 1px borders and the row's 6px padding. */
const HAND_EFFECT_W = HAND_TEXT_W - 2 - 12;

/** Grenze advance per px of font size: capitals and digits as the font file has them,
 *  a space 0.17, and the fallback-font symbols (✕ → ◆) up to 1.0, so 0.9 leaves a little slack. */
export function effectGlyphEm(ch: string): number {
    if (ch === ' ') return 0.17;
    return CAPS_WIDTHS[ch] ?? (ch === '-' ? 0.33 : 0.9);
}

/** Hand-mode effect-line size, shared by a card's two rows so FREE and SURGE read at one
 *  size. A line too long for the row shrinks to fit rather than cutting what it converts
 *  ("CONVERT …"); the line drops the ⬡ mark in hand mode, where it is the widest glyph. */
export function handEffectFontSize(...labels: (string | null)[]): number {
    const sizes = labels.filter((l): l is string => l !== null && l !== '').map(label => {
        const chars = [...label];
        const em = chars.reduce((sum, ch) => sum + effectGlyphEm(ch), 0);
        return Math.floor((HAND_EFFECT_W - chars.length * EFFECT_SPACING) / em);
    });
    return Math.min(HAND_EFFECT_SIZE, ...sizes);
}

/** Detail-mode height of a utility card's effect line (15px type, 2px gap). Each stat
 *  section prints it on its own line, so the card grows by two of them. */
export const DETAIL_EFFECT_LINE_H = 19;

/** Hand- and play-mode medallion size. A utility card prints an effect line under each
 *  stat row, and the frame cannot hold a medallion beside them, so it wears none: its
 *  colour is on the border, the stripe and the socket. */
export function handArtSize(utility: boolean): number {
    return utility ? 0 : 26;
}

/** The staged card's medallion, by the same rule. */
export function playArtSize(utility: boolean): number {
    return utility ? 0 : 18;
}

export const HazardCard = React.memo(function HazardCard({
    card,
    mode = 'hand',
    dragging = false,
    nameInset = 0,
}: {
    card: HazardCardVM;
    mode?: HazardCardMode;
    dragging?: boolean;
    /** Hand mode: px of the card's right edge a fanned neighbour covers; the name wraps clear of it. */
    nameInset?: number;
}) {
    const c = DIE[card.kind];
    const rar = RARITY_UI[card.rarity];
    const powered = card.poweredByDieId !== null;
    const powerLabel = DIE[card.kind].label;
    const slate = useHazardSlate().on;
    const W = mode === 'detail' ? 234 : mode === 'play' ? PLAY_W : mode === 'offer' ? OFFER_W : HAND_W;
    const H = mode === 'detail' ? 330 + (card.utility ? 2 * DETAIL_EFFECT_LINE_H : 0) : mode === 'play' ? 122 : mode === 'offer' ? 132 : 136;

    const frame = [
        styles.frame,
        {
            width: W,
            // The close-up grows to fit what its halves say; the other modes keep their size.
            ...(mode === 'detail' ? { minHeight: H } : { height: H }),
            borderColor: c.c,
            shadowColor: dragging || powered ? c.c : HUE.black,
            shadowOpacity: dragging ? 0.9 : powered ? 0.6 : 0.5,
            shadowRadius: dragging ? 14 : powered ? 8 : 5,
            shadowOffset: { width: 0, height: dragging ? 10 : 4 },
            elevation: dragging ? 12 : 4,
            transform: dragging && !slate ? [{ scale: 1.05 }] : [],
            // In slate a see-through face would show the stone rim behind it, so a dead card is veiled instead.
            opacity: card.dead && !slate ? 0.82 : 1,
        },
    ];
    // In slate the card wears a stone frame round its own face, which keeps its size.
    const framed = (face: React.ReactElement) => (slate
        ? <SlateRim rim={mode === 'detail' ? 8 : 4} style={{ width: W, transform: dragging ? [{ scale: 1.05 }] : [] }}>{face}</SlateRim>
        : face);

    const overlays = (
        <>
            <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { backgroundColor: `${c.c}1c` }]} />
            <View pointerEvents="none" style={[styles.edgeStripe, { backgroundColor: c.c }]} />
            {card.rarity === 'rare' && (
                <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { borderWidth: 4, borderColor: `${c.c}33` }]} />
            )}
            {card.dead && slate && <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, styles.deadVeil]} testID="hazard-card-dead-veil" />}
        </>
    );

    if (mode === 'play') {
        return framed(
            <View style={frame}>
                {overlays}
                <Text numberOfLines={2} style={[styles.name, { fontSize: wordFitSize(card.name, PLAY_W - CARD_SIDES, 14), lineHeight: 15, minHeight: 30 }]}>{card.name}</Text>
                {playArtSize(card.utility) > 0 && (
                    <View style={{ alignItems: 'center' }}>
                        <CardArt kind={card.kind} size={playArtSize(card.utility)} />
                    </View>
                )}
                <View style={[styles.rowsBox]}>
                    <Row card={card} compact />
                    <Row card={card} bottom compact />
                </View>
                {card.applied && (
                    <View pointerEvents="none" style={styles.appliedVeil}>
                        <Text style={styles.appliedTag}>✓ LOCKED</Text>
                    </View>
                )}
            </View>,
        );
    }

    if (mode === 'detail') {
        const section = (bottom: boolean) => {
            const effectWords = bottom ? card.poweredEffectLabel : card.freeEffectLabel;
            const effectText = hazardEffectSentences(bottom ? card.poweredEffects : card.freeEffects);
            return (
                <View
                    key={bottom ? 'b' : 't'}
                    style={{
                        borderWidth: 1.5,
                        borderColor: bottom ? c.c : CARD_EDGE,
                        backgroundColor: bottom ? `${c.c}1a` : 'rgba(255,255,255,0.1)',
                        paddingVertical: 7,
                        paddingHorizontal: 9,
                        marginBottom: bottom ? 0 : 6,
                    }}
                >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <StatPair
                            force={bottom ? card.powered.force : card.free.force}
                            escape={bottom ? card.powered.escape : card.free.escape}
                            size={14}
                        />
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={{ fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 14, letterSpacing: 1.2, color: bottom ? c.dark : CARD_INK2 }}>
                                {bottom ? 'MANA' : 'FREE'}
                            </Text>
                            {bottom && <ManaSocket kind={card.kind} filled={powered} size={18} />}
                        </View>
                    </View>
                    {/* Its own line: beside the stats it ran under MANA and the socket ("RE-CAST +DIE"). */}
                    {effectWords !== null && (
                        <Text
                            testID={`hazard-card-effect-${bottom ? 'die' : 'free'}`}
                            style={{ fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 18, color: bottom ? c.dark : CARD_INK, marginTop: 2 }}
                        >
                            ⬡ {effectWords}
                        </Text>
                    )}
                    {effectText !== null && (
                        <Text
                            testID={`hazard-card-effect-text-${bottom ? 'die' : 'free'}`}
                            style={{ fontFamily: TYPE_ROLES.cardRules.fontFamily, fontSize: 15.5, color: CARD_INK, lineHeight: 19, marginTop: 3 }}
                        >
                            {effectText}
                        </Text>
                    )}
                    <Text style={{ fontFamily: TYPE_ROLES.cardRules.fontFamily, fontSize: 15.5, color: CARD_INK, lineHeight: 19, marginTop: 3 }}>
                        {card.dead
                            ? 'Dead weight. It does nothing, and nothing can power it.'
                            : bottom
                              ? `SURGE — spend a ${powerLabel} die ${card.utility ? 'for the stronger effect.' : 'for these values.'}`
                              : card.utility
                                ? 'Play free — no die needed.'
                                : 'Gain these — always available.'}
                    </Text>
                </View>
            );
        };
        return framed(
            <View style={frame}>
                {overlays}
                <View style={{ alignItems: 'center', paddingTop: 11, paddingHorizontal: 14 }}>
                    <View style={{ flexDirection: 'row', gap: 6, marginBottom: 4 }}>
                        <Text style={{ fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, letterSpacing: 1.5, color: HUE.white, backgroundColor: rar.c, paddingHorizontal: 7, paddingVertical: 1 }}>
                            {rar.label}
                        </Text>
                        <Text style={{ fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, letterSpacing: 1.5, color: c.dark, borderWidth: 1, borderColor: c.c, paddingHorizontal: 7, paddingVertical: 1 }}>
                            {powerLabel}
                        </Text>
                    </View>
                    <Text style={{ fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 26.5, lineHeight: 28, letterSpacing: 0.5, color: CARD_INK, textAlign: 'center' }}>
                        {card.name}
                    </Text>
                    <View style={{ marginVertical: 9 }}>
                        <CardArt kind={card.kind} size={66} />
                    </View>
                </View>
                <View style={{ paddingHorizontal: 14 }}>
                    {section(false)}
                    {section(true)}
                    {card.salvageLabel !== null && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 6, paddingVertical: 4, borderWidth: 1, borderStyle: 'dashed', borderColor: CARD_EDGE }}>
                            <Text style={{ fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, letterSpacing: 1.2, color: CARD_INK2 }}>SALVAGE</Text>
                            <Text style={{ fontFamily: TYPE_ROLES.cardRules.fontFamily, fontSize: 14.5, color: CARD_INK }}>
                                scrap for {card.salvageLabel}
                            </Text>
                        </View>
                    )}
                    {card.keywords.filter(kw => kw.id !== 'salvage').length > 0 && (
                        <View style={{ marginTop: 8, gap: 4 }}>
                            {card.keywords.filter(kw => kw.id !== 'salvage').map(kw => (
                                <View key={kw.id} style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start' }}>
                                    <Text style={{ fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 12, letterSpacing: 1.2, color: CARD_INK2, minWidth: 64, paddingTop: 1 }}>{kw.name}</Text>
                                    <Text style={{ fontFamily: TYPE_ROLES.cardRules.fontFamily, fontSize: 12, color: CARD_INK, flex: 1, lineHeight: 15 }}>{kw.desc}</Text>
                                </View>
                            ))}
                        </View>
                    )}
                    <Text style={{ fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 15, color: CARD_INK2, marginTop: 8, lineHeight: 20, textAlign: 'center' }}>
                        “{card.flavor}”
                    </Text>
                </View>
            </View>,
        );
    }

    if (mode === 'offer') {
        return framed(
            <View style={[frame, { paddingBottom: 6 }]}>
                <Text style={{ fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, letterSpacing: 1.5, lineHeight: 15, color: HUE.badgeInk, backgroundColor: rar.c, textAlign: 'center', paddingVertical: 2 }}>
                    {rar.label}
                </Text>
                <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { backgroundColor: `${c.c}1c` }]} />
                <Text numberOfLines={2} style={[styles.name, { fontSize: wordFitSize(card.name, OFFER_W - CARD_SIDES, 16), lineHeight: 18, minHeight: 36, paddingTop: 4 }]}>{card.name}</Text>
                <View style={{ alignItems: 'center', marginVertical: 2 }}>
                    <CardArt kind={card.kind} size={36} />
                </View>
                <View style={{ alignItems: 'center', paddingBottom: 2 }}>
                    {card.utility ? (
                        <Text style={{ fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 14, lineHeight: 16, letterSpacing: 0.6, color: c.dark }}>{card.freeEffectLabel}</Text>
                    ) : (
                        <StatPair force={card.powered.force} escape={card.powered.escape} size={11} />
                    )}
                </View>
            </View>,
        );
    }

    // hand mode
    return framed(
        <View style={frame}>
            {overlays}
            <Text numberOfLines={3} style={[styles.name, { fontSize: handNameFontSize(card.name, nameInset), lineHeight: 15, minHeight: 30, paddingHorizontal: PIP_CLEAR, paddingRight: Math.max(PIP_CLEAR, nameInset) }]}>{card.name}</Text>
            {handArtSize(card.utility) > 0 && (
                <View style={{ alignItems: 'center', marginVertical: 1 }}>
                    <CardArt kind={card.kind} size={handArtSize(card.utility)} />
                </View>
            )}
            <View style={styles.rowsBox}>
                <Row card={card} />
                <Row card={card} bottom />
            </View>
            {/* rarity corner pip */}
            <View
                pointerEvents="none"
                style={{ position: 'absolute', top: 5, right: 5, width: 8, height: 8, backgroundColor: rar.c, transform: [{ rotate: '45deg' }] }}
            />
        </View>,
    );
});

const styles = StyleSheet.create({
    deadVeil: { backgroundColor: HUE.black, opacity: 0.18 },
    frame: {
        backgroundColor: CARD_PAPER,
        borderWidth: 1.5,
        overflow: 'hidden',
        paddingHorizontal: 4,
        paddingTop: 4,
        paddingBottom: 4,
    },
    edgeStripe: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
    name: {
        fontFamily: TYPE_ROLES.cardName.fontFamily,
        color: CARD_INK,
        letterSpacing: NAME_SPACING,
        textAlign: 'center',
        lineHeight: 17,
        // The frame is fixed: the art and rows give way, never a line of the name.
        flexShrink: 0,
    },
    rowsBox: { marginTop: 'auto', borderWidth: 1, borderColor: CARD_EDGE },
    appliedVeil: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 3,
        backgroundColor: 'rgba(134,168,33,0.16)',
    },
    appliedTag: {
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 12,
        letterSpacing: 1,
        color: HUE.inkBg,
        backgroundColor: HUE.hzAcid,
        paddingHorizontal: 4,
        paddingVertical: 1,
        overflow: 'hidden',
    },
});
