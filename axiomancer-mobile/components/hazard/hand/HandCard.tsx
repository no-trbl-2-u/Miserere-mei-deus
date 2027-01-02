/**
 * A flat hazard card: its name on one line over its two halves, the free one
 * on the left and the one a die pays for on the right. A touch on a half
 * reports that half; holding the card reports the card. A touched half wears
 * the gold ring, a played one its frame, and the half not used is dimmed.
 */

import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import type { HazardColor } from '@mechanics';

import type { HazardHalf, HazardHalfVM, HazardHandCardVM } from '@/state/presenters/hazard-hand.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';

import { CARD_INK, DIE } from '../palette';
import { SlateRim, useHazardSlate } from '../slate';

import { DiePlace, HalfEffects, HalfValues, PlayedBadge, effectsWidth, valuesWidth } from './HandMarks';

const PAPER: Readonly<Record<HazardColor, string>> = {
    red: HUE.hzPaperRed,
    blue: HUE.hzPaperBlue,
    purple: HUE.hzPaperPurple,
    gold: HUE.hzPaperGold,
};
/** The card's name, in the entry face at 14. */
const NAME_SIZE = 15;
const HOLD_MS = 350;
const VALUE_SIZE = 20;
const EFFECT_SIZE = 14;
const PLACE_SIZE = 22;
const PLACE_INSET = 5;
const FLASH_MS = 110;

export type HandCardVM = Exclude<HazardHandCardVM, { state: 'undrawn' }>;

export interface HandCardProps {
    card: HandCardVM;
    width: number;
    height: number;
    nameHeight: number;
    freeWidth: number;
    scale: number;
    /** Goes up each time the die half is refused, and its empty place flashes. */
    refused: number;
    onTouch: (uid: string, half: HazardHalf) => void;
    onHold: (uid: string) => void;
}

const FOLD_NAME_SIZE = 13;
/** The folded line's paper, at its right end, and the room its numbers have on it. */
const FOLD_PAPER = 57;
const FOLD_VALUE_SIZE = 15;

export interface FoldedCardProps {
    card: HandCardVM;
    width: number;
    height: number;
    scale: number;
    onTouch: (uid: string, half: HazardHalf) => void;
    onHold: (uid: string) => void;
}

/** How far the slate frame runs past a card, in design points: half the gap between two cards, so two rims never overlap. */
export const RIM = 2;

/** A locked card on one line: its lock, its name and what it gave. A touch opens it to be read. */
export const FoldedCard = React.memo(function FoldedCard({ card, width, height, scale: s, onTouch, onHold }: FoldedCardProps) {
    const gave = card.die.state === 'used' ? card.die : card.free;
    const hasValues = gave.force !== 0 || gave.escape !== 0;
    const room = (FOLD_PAPER - 4) * s;
    const size = (at: number, drawn: number) => at * Math.min(1, room / Math.max(1, drawn));
    const base = FOLD_VALUE_SIZE * s;
    const slate = useHazardSlate().on;
    const line = (
        <Pressable
            onPress={() => onTouch(card.uid, gave.half)}
            onLongPress={() => onHold(card.uid)}
            delayLongPress={HOLD_MS}
            accessibilityRole="button"
            accessibilityLabel={`${gave.spoken} Folded away.`}
            accessibilityHint="Touch to open it and read it"
            accessibilityState={{ expanded: false }}
            style={[styles.fold, { width, height, borderRadius: 4 * s, backgroundColor: DIE[card.kind].c }]}
            testID={`hazard-fold-${card.uid}`}
        >
            <View style={{ marginLeft: 2.5 * s }}>
                <PlayedBadge locked size={16 * s} />
            </View>
            <Text
                numberOfLines={1}
                style={[styles.foldName, { marginLeft: 1.5 * s, fontSize: FOLD_NAME_SIZE * s, lineHeight: height, color: card.kind === 'gold' ? CARD_INK : HUE.hzNameInk }]}
                testID={`hazard-hand-name-${card.uid}`}
            >
                {card.name}
            </Text>
            <View style={[styles.foldPaper, { width: FOLD_PAPER * s, height: height - 6 * s, marginRight: 3 * s, borderRadius: 3 * s, backgroundColor: PAPER[card.kind] }]}>
                {hasValues
                    ? <HalfValues force={gave.force} escape={gave.escape} size={size(base, valuesWidth(gave.force, gave.escape, base))} />
                    : <HalfEffects effects={gave.effects} size={size(EFFECT_SIZE * s, effectsWidth(gave.effects, EFFECT_SIZE * s))} />}
            </View>
        </Pressable>
    );
    return slate ? <SlateRim rim={RIM * s}>{line}</SlateRim> : line;
});

export const HandCard = React.memo(function HandCard({ card, width, height, nameHeight, freeWidth, scale: s, refused, onTouch, onHold }: HandCardProps) {
    const color = DIE[card.kind].c;
    const nameSize = NAME_SIZE * s;
    const slate = useHazardSlate().on;
    const face = (
        <View style={{ width, height, borderRadius: 4 * s, backgroundColor: PAPER[card.kind] }}>
            <View style={[styles.name, { height: nameHeight, backgroundColor: color, borderTopLeftRadius: 4 * s, borderTopRightRadius: 4 * s }]}>
                <Text
                    numberOfLines={1}
                    style={{ fontFamily: TYPE_ROLES.entry.fontFamily, fontSize: nameSize, lineHeight: nameHeight, color: card.kind === 'gold' ? CARD_INK : HUE.hzNameInk }}
                    testID={`hazard-hand-name-${card.uid}`}
                >
                    {card.name}
                </Text>
            </View>
            <View style={[styles.halves, { top: nameHeight }]} pointerEvents="none">
                <Half half={card.free} kind={card.kind} width={freeWidth} scale={s} refused={0} />
                <Half half={card.die} kind={card.kind} width={width - freeWidth} scale={s} refused={refused} />
                <View style={[styles.rule, { left: freeWidth, backgroundColor: color }]} />
            </View>
            {card.state !== 'open' ? (
                <View style={{ position: 'absolute', left: 2 * s, top: 1 * s }} pointerEvents="none">
                    <PlayedBadge locked={card.state === 'locked'} size={16 * s} />
                </View>
            ) : null}
            {/* The touch reaches over the name too, so a half is as tall as its card. */}
            {(['free', 'die'] as const).map((half) => (
                <Pressable
                    key={half}
                    onPress={() => onTouch(card.uid, half)}
                    onLongPress={() => onHold(card.uid)}
                    delayLongPress={HOLD_MS}
                    accessibilityRole="button"
                    accessibilityLabel={card[half].spoken}
                    accessibilityHint="Hold to read the card"
                    accessibilityState={{
                        disabled: card.state === 'open' && card[half].state === 'dim',
                        selected: card[half].state === 'gold' || card[half].state === 'used',
                    }}
                    style={half === 'free' ? [styles.touch, { left: 0, width: freeWidth }] : [styles.touch, { left: freeWidth, right: 0 }]}
                    testID={`hazard-half-${card.uid}-${half}`}
                />
            ))}
        </View>
    );
    return slate ? <SlateRim rim={RIM * s}>{face}</SlateRim> : face;
});

function Half({ half, kind, width, scale: s, refused }: { half: HazardHalfVM; kind: HazardColor; width: number; scale: number; refused: number }) {
    const onDie = half.half === 'die';
    const place = onDie ? (PLACE_INSET + PLACE_SIZE) * s : 0;
    const room = width - place - 6 * s;
    const hasValues = half.force !== 0 || half.escape !== 0;
    const fit = (size: number, drawn: number) => size * Math.min(1, room / Math.max(1, drawn));
    const valueSize = fit(VALUE_SIZE * s, valuesWidth(half.force, half.escape, VALUE_SIZE * s));
    const effectSize = fit(EFFECT_SIZE * s, effectsWidth(half.effects, EFFECT_SIZE * s));
    return (
        <View style={[styles.half, { width }]}>
            <View style={[StyleSheet.absoluteFill, { opacity: half.state === 'dim' ? 0.3 : 1 }]}>
                {onDie ? <View style={[StyleSheet.absoluteFill, { backgroundColor: DIE[kind].c, opacity: 0.24 }]} /> : null}
                <View style={[styles.content, { left: place }]}>
                    {hasValues ? <HalfValues force={half.force} escape={half.escape} size={valueSize} /> : null}
                    {half.effects.length > 0 ? <HalfEffects effects={half.effects} size={effectSize} /> : null}
                </View>
            </View>
            {onDie ? (
                <Flash count={refused} dim={half.state === 'dim'} style={{ position: 'absolute', left: PLACE_INSET * s, top: 0, bottom: 0, justifyContent: 'center' }}>
                    <DiePlace kind={kind} die={half.dieKind} size={PLACE_SIZE * s} />
                </Flash>
            ) : null}
            {half.state === 'used' ? (
                <>
                    <View style={[styles.usedDark, { borderRadius: 3 * s }]} testID="hazard-half-used" />
                    <View style={[styles.usedLine, { borderRadius: 3 * s }]} />
                </>
            ) : null}
            {half.state === 'gold' ? (
                <>
                    <View style={[styles.goldDark, { borderRadius: 5 * s }]} testID="hazard-half-gold" />
                    <View style={[styles.goldLine, { borderRadius: 4 * s }]} />
                </>
            ) : null}
        </View>
    );
}

/** The empty die place blinks when a touch finds no die for it. */
function Flash({ count, dim, style, children }: { count: number; dim: boolean; style: object; children: React.ReactNode }) {
    const rest = dim ? 0.3 : 1;
    const glow = useSharedValue(rest);
    // A card opened again after a refusal does not blink for it, nor does one whose half dims later.
    const answered = useRef(count);
    useEffect(() => {
        const refusedNow = count !== 0 && count !== answered.current;
        answered.current = count;
        glow.value = !refusedNow
            ? rest
            : withSequence(withRepeat(withSequence(withTiming(1, { duration: FLASH_MS }), withTiming(0.1, { duration: FLASH_MS })), 2), withTiming(rest, { duration: FLASH_MS }));
    }, [count, rest, glow]);
    const blink = useAnimatedStyle(() => ({ opacity: glow.value }));
    return <Animated.View style={[style, blink]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
    fold: { flexDirection: 'row', alignItems: 'center' },
    foldName: { flex: 1, fontFamily: TYPE_ROLES.entry.fontFamily },
    foldPaper: { alignItems: 'center', justifyContent: 'center' },
    name: { alignItems: 'center', justifyContent: 'center' },
    halves: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row' },
    rule: { position: 'absolute', top: 4, bottom: 5, width: 1, opacity: 0.5 },
    half: { height: '100%' },
    content: { position: 'absolute', top: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
    touch: { position: 'absolute', top: 0, bottom: 0 },
    usedDark: { ...StyleSheet.absoluteFillObject, borderWidth: 2.6, borderColor: HUE.hzPlate },
    usedLine: { position: 'absolute', left: 0.7, right: 0.7, top: 0.7, bottom: 0.7, borderWidth: 1.2, borderColor: HUE.roadGain },
    goldDark: { position: 'absolute', left: -4, right: -4, top: -4, bottom: -4, borderWidth: 5, borderColor: HUE.hzRingDark },
    goldLine: { position: 'absolute', left: -3, right: -3, top: -3, bottom: -3, borderWidth: 3, borderColor: HUE.roadGain },
});
