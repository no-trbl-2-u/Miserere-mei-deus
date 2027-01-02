/**
 * The spared end's panel, over CONTINUE: the gift mercy gave, lit, on the left
 * with its name; on the right a card lying face down, which burns away until
 * only its outline is left. What that card was is not known, so nothing here
 * can show it.
 *
 * Pure presentation of `SpareGiftVM`. The card's phases come from
 * `useSparedBurn`, which the screen owns so that a tap anywhere can end them.
 * The burn is drawn, not painted: the card shows through a window that climbs
 * past its top, a ragged lit edge rides the window's foot, and embers lift off
 * where the edge has passed. It uses transforms and opacity alone, no blend.
 */

import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { TREASURE_FALLING_COINS } from '@/assets/images/treasure';
import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { useSlateEnding } from '@/components/combat/encounter/slate-ending';
import { SlatePanel } from '@/components/slate';
import type { SparedBurn, SparedBurnPhase } from '@/components/combat/encounter/useSparedBurn';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import { Image } from '@/lib/platform/image';
import type { SpareGiftPicture, SpareGiftVM } from '@/state/presenters/spare-reward.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

/** The light behind the gift, and the gift drawn on it. */
const LIGHT = 124;
const ITEM_ART = 100;
/** The new card of an upgrade or a change: the size the upgrade screen gives an old card. */
const GIFT_CARD_W = 92;
const GIFT_CARD_H = 135;
/** Room over a gifted card for the badge that stands out of its top corner, so it clears the panel's edge. */
const BADGE_ROOM = 14;
/** The falling coins' square painting has a heap at its foot: the frame shows the heap alone, as shares of the square. */
const HEAP_ART = 220;
const HEAP = { left: 0.23, top: 0.752, width: 0.5, height: 0.248 };
/** The face-down card. */
const CARD_W = 74;
const CARD_H = 108;
/** The ragged edge's height, below the card at rest. */
const CHAR_H = 9;
/** The share of the burn in which the edge crosses the card; the embers use the rest. */
const EDGE_DONE = 0.7;
/** The share of the burn, before `EDGE_DONE`, in which the edge goes out: past it the edge would stand over the card. */
const EDGE_FADE = 0.06;
const EMBER_LIFE = 0.3;
const EMBER_RISE = 28;

/** Where each ember lifts off the card, how far it drifts, and its size, in points. */
const EMBERS: readonly (readonly [x: number, y: number, drift: number, size: number])[] = [
    [12, 98, -6, 3], [58, 96, 8, 2], [34, 88, 4, 3], [66, 78, 6, 3], [8, 74, -9, 2],
    [46, 68, -4, 3], [22, 58, 6, 2], [62, 50, 9, 3], [38, 44, -5, 2], [6, 38, -8, 3],
    [54, 30, 5, 2], [28, 22, -4, 3], [68, 16, 10, 2], [44, 8, 3, 3], [16, 4, -7, 2],
];

/** The back of a card: a frame, a rule inside it, a lozenge and a ring. `outline` draws the lines alone, faint. */
function CardBack({ outline = false }: { outline?: boolean }) {
    const AXM = usePalette();
    const slate = useSlateEnding();
    const faint = slate?.stone.quiet ?? AXM.ash;
    const edge = outline ? faint : slate?.theme.stone.edge ?? HUE.sparedCardEdge;
    const line = outline ? faint : slate?.stone.quiet ?? HUE.sparedCardLine;
    const back = slate?.theme.stone.bevel ?? HUE.sparedCard;
    return (
        <Svg
            width={CARD_W}
            height={CARD_H}
            viewBox={`0 0 ${CARD_W} ${CARD_H}`}
            opacity={outline ? 0.7 : 1}
            testID={outline ? 'spared-card-outline' : 'spared-card-back'}
        >
            <Rect x={1} y={1} width={CARD_W - 2} height={CARD_H - 2} rx={4} fill={outline ? 'none' : back} stroke={edge} strokeWidth={outline ? 1.2 : 2} />
            <Rect x={6.5} y={6.5} width={CARD_W - 13} height={CARD_H - 13} fill="none" stroke={line} strokeWidth={1} />
            <Path d={`M${CARD_W / 2} 8 L${CARD_W - 8} ${CARD_H / 2} L${CARD_W / 2} ${CARD_H - 8} L8 ${CARD_H / 2} Z`} fill="none" stroke={line} strokeWidth={1} />
            <Circle cx={CARD_W / 2} cy={CARD_H / 2} r={11} fill="none" stroke={edge} strokeWidth={outline ? 1.2 : 2} />
        </Svg>
    );
}

/** The burnt edge: a ragged lit line, the panel's ground under it. */
function CharredEdge() {
    const slate = useSlateEnding();
    const jag = 'M0 5 L6 2 L12 6 L19 3 L25 7 L31 2 L38 5 L44 1 L51 6 L57 3 L64 7 L69 2 L74 5';
    return (
        <Svg width={CARD_W} height={CHAR_H} viewBox={`0 0 ${CARD_W} ${CHAR_H}`} testID="spared-card-edge">
            <Path d={`${jag} V${CHAR_H} H0 Z`} fill={slate?.theme.stone.face ?? HUE.sparedGround} />
            <Path d={jag} fill="none" stroke={HUE.sparedEmber} strokeWidth={1.6} />
        </Svg>
    );
}

function Ember({ at, progress }: { at: (typeof EMBERS)[number]; progress: Animated.Value }) {
    const styles = useStyles();
    const [x, y, drift, size] = at;
    const from = EDGE_DONE * (1 - y / CARD_H);
    const to = from + EMBER_LIFE;
    const over = (outputRange: number[]) => progress.interpolate({ inputRange: [from, to], outputRange, extrapolate: 'clamp' });
    return (
        <Animated.View
            style={[styles.ember, {
                left: x, top: y, width: size, height: size,
                opacity: progress.interpolate({ inputRange: [from, from + 0.05, to], outputRange: [0, 1, 0], extrapolate: 'clamp' }),
                transform: [{ translateX: over([0, drift]) }, { translateY: over([0, -EMBER_RISE]) }],
            }]}
        />
    );
}

const CARD_TEST_ID: Record<SparedBurnPhase, string> = {
    lying: 'spared-card-lying', burning: 'spared-card-burning', gone: 'spared-card-gone',
};

/** The card not taken: lying, burning, or its outline alone. */
function CardLeft({ burn: { phase, progress } }: { burn: SparedBurn }) {
    const styles = useStyles();
    const run = CARD_H + CHAR_H;
    const climb = (to: number) => progress.interpolate({ inputRange: [0, EDGE_DONE], outputRange: [0, to], extrapolate: 'clamp' });
    const glow = progress.interpolate({ inputRange: [EDGE_DONE - EDGE_FADE, EDGE_DONE], outputRange: [1, 0], extrapolate: 'clamp' });
    return (
        <View style={styles.leftCard} testID={CARD_TEST_ID[phase]} pointerEvents="none">
            <CardBack outline />
            {phase !== 'gone' && (
                <Animated.View style={[styles.window, { transform: [{ translateY: climb(-run) }] }]}>
                    <Animated.View style={{ transform: [{ translateY: climb(run) }] }}>
                        <CardBack />
                    </Animated.View>
                    {phase === 'burning' && <Animated.View style={[styles.charred, { opacity: glow }]} testID="spared-card-glow"><CharredEdge /></Animated.View>}
                </Animated.View>
            )}
            {phase === 'burning' && EMBERS.map((at) => <Ember key={`${at[0]}:${at[1]}`} at={at} progress={progress} />)}
        </View>
    );
}

function GiftPicture({ picture }: { picture: SpareGiftPicture }) {
    const styles = useStyles();
    const slate = useSlateEnding();
    if (picture.kind === 'card') {
        return <CombatCardFace card={picture.card} width={GIFT_CARD_W} height={GIFT_CARD_H} />;
    }
    return (
        <View style={[styles.light, slate && { backgroundColor: slate.theme.stone.bevel }]}>
            {picture.kind === 'item' ? (
                <ItemGlyph category={picture.category} sub={picture.sub} itemId={picture.itemId} size={ITEM_ART} />
            ) : (
                <View style={styles.heap}>
                    <Image source={TREASURE_FALLING_COINS} style={styles.heapArt} contentFit="contain" transition={0} accessible={false} testID="spared-heap" />
                </View>
            )}
        </View>
    );
}

export function SparedGiftPanel({ gift, burn }: { gift: SpareGiftVM; burn: SparedBurn }) {
    const styles = useStyles();
    const slate = useSlateEnding();
    const halves = (
        <>
            <View style={styles.gift} accessible accessibilityRole="image" accessibilityLabel={gift.giftLabel} testID="combat-summary-spare-reward">
                <View style={styles.picture} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID={`spared-gift-${gift.picture.kind}`}>
                    <GiftPicture picture={gift.picture} />
                </View>
                <Text style={[styles.name, gift.picture.kind === 'shillings' && styles.amount, slate && { color: slate.stone.title }]} testID="spared-gift-name">{gift.name}</Text>
            </View>
            <View style={[styles.rule, slate && { backgroundColor: slate.stone.line }]} />
            <View style={styles.left} accessible accessibilityRole="image" accessibilityLabel={gift.leftLabel} testID="combat-summary-spare-left">
                <View style={styles.picture} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                    <CardLeft burn={burn} />
                </View>
                <Text style={[styles.leftName, slate && { color: slate.stone.words }]} testID="spared-left-name">{gift.leftName}</Text>
            </View>
        </>
    );
    return (
        <View style={styles.row} testID="combat-summary-spared-panel">
            {slate
                ? <SlatePanel style={styles.panelStone} testID="spared-stone">{halves}</SlatePanel>
                : <View style={styles.panel}>{halves}</View>}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    // The panel keeps its height; the words above it scroll when the screen is short.
    row: { width: '100%', flexShrink: 0, alignItems: 'center', paddingHorizontal: 16, paddingTop: 8 },
    panel: {
        width: '100%',
        maxWidth: 420,
        flexDirection: 'row',
        borderWidth: 2,
        borderRadius: 4,
        borderColor: HUE.sparedEdge,
        backgroundColor: HUE.sparedGround,
        paddingHorizontal: 8,
        paddingVertical: 8,
    },
    panelStone: { width: '100%', maxWidth: 420, flexDirection: 'row', paddingHorizontal: 14, paddingTop: 14, paddingBottom: 18 },
    gift: { flex: 5, alignItems: 'center', paddingHorizontal: 4 },
    left: { flex: 4, alignItems: 'center', paddingHorizontal: 4 },
    rule: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch', marginVertical: 10, backgroundColor: AXM.ash },
    picture: { height: GIFT_CARD_H + BADGE_ROOM, paddingTop: BADGE_ROOM - 4, alignItems: 'center', justifyContent: 'center' },
    light: {
        width: LIGHT,
        height: LIGHT,
        borderRadius: LIGHT / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: HUE.sparedLight,
    },
    heap: { width: HEAP.width * HEAP_ART, height: HEAP.height * HEAP_ART, overflow: 'hidden' },
    heapArt: { position: 'absolute', left: -HEAP.left * HEAP_ART, top: -HEAP.top * HEAP_ART, width: HEAP_ART, height: HEAP_ART },
    name: {
        fontFamily: TYPE_ROLES.cardName.fontFamily,
        fontSize: 19,
        lineHeight: 23,
        color: AXM.sulfur,
        textAlign: 'center',
        marginTop: 2,
    },
    amount: { fontFamily: TYPE_ROLES.count.fontFamily },
    leftName: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 17,
        lineHeight: 24,
        color: AXM.bone,
        textAlign: 'center',
        marginTop: 2,
    },
    leftCard: { width: CARD_W, height: CARD_H },
    window: { position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H + CHAR_H, overflow: 'hidden' },
    charred: { position: 'absolute', left: 0, bottom: 0, width: CARD_W, height: CHAR_H },
    ember: { position: 'absolute', backgroundColor: HUE.sparedEmber },
}));
