/**
 * The hazard puzzle's screen: the place and the clock, the road and its
 * totals, two columns of flat cards with a post between them that holds the
 * dice, and CONFIRM across the foot. A first touch on a half shows it on the
 * road, a second plays it, a touch on a played card takes it back, holding a
 * card reads it, and a die can be dragged onto a card. A card that cannot come
 * back folds to one line and a used die leaves the post, and what is under them
 * closes up once the finger is off the screen.
 *
 * It holds no rules: the caller passes the view and answers the touches.
 */

import React, { useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import type { HazardPuzzleGoal } from '@mechanics';

import { FitText } from '@/components/FitText';
import type { HazardDieRoll } from '@/state/presenters/hazard.engine';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
    holdHazardPost,
    isHazardStack,
    selectHazardPost,
    type HazardHalf,
    type HazardHandCardVM,
    type HazardHandVM,
    type HazardPostPlace,
} from '@/state/presenters/hazard-hand.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { usePalette } from '@/theme/runtime';

import { SlatePiece, SlateYes } from '@/components/slate';

import { TrayDie } from '../HazardControls';
import { LARGE, useHazardSlate } from '../slate';
import { measureRect, rectContains, type DragController, type DragPayload } from '../hazardDrop';
import { HazardRoad, type HazardRoadPlace } from '../road/HazardRoad';
import type { RoadWalk } from '../road/useRoadWalk';

import { FoldedCard, HandCard, type HandCardVM } from './HandCard';
import { CardBack } from './HandMarks';
import { STACK_LABEL, columnBoxes, dieBox, handFit, postFit, type Box, type HandFit, type PostFit } from './hand.geometry';
import { useSettled } from './useSettled';

export interface HazardHandProps {
    vm: HazardHandVM;
    goal: HazardPuzzleGoal;
    /** The place's name, and the painting behind its road. */
    title: string;
    place: HazardRoadPlace | null;
    clock: { label: string; urgent: boolean };
    /** CONFIRM's face. */
    confirmLabel: string;
    /** The round is still open. */
    open: boolean;
    drag: DragController;
    /** The walk after CONFIRM; null while the hazard is played. */
    walk?: RoadWalk | null;
    dieRolls?: Readonly<Record<string, HazardDieRoll>>;
    /** The locked card opened to be read. */
    opened: string | null;
    /** The last half that found no die; `count` goes up each time. */
    refused: { uid: string; count: number } | null;
    onTouch: (uid: string, half: HazardHalf) => void;
    onHold: (uid: string) => void;
    onDropDie: (uid: string, dieId: string) => void;
    onConfirm: () => void;
}

/** How far outside a card a dropped die still counts, in points. */
const DROP_PAD = 6;
/** How long a card or a die takes to slide to its new place. */
const SLIDE_MS = 330;

const at = (b: Box) => ({ position: 'absolute' as const, left: b.x, top: b.y, width: b.width, height: b.height });

type Column = readonly { card: HazardHandCardVM; box: Box; folded: boolean }[];

/** What moves when a card locks or a die is spent: the folded cards, and the post's places. */
interface Shape {
    folded: ReadonlySet<string>;
    post: readonly HazardPostPlace[];
}

export function HazardHand(props: HazardHandProps) {
    const { vm, goal, title, place, clock, confirmLabel, open, drag, walk, dieRolls, opened, refused, onTouch, onHold, onDropDie, onConfirm } = props;
    const { width, height } = useWindowDimensions();
    // Null with no SafeAreaProvider, as in a test.
    const insets = useContext(SafeAreaInsetsContext);
    const top = insets?.top ?? 0;
    const bottom = insets?.bottom ?? 0;
    const AXM = usePalette();
    const sl = useHazardSlate();
    const slide = useReducedMotion() ? undefined : LinearTransition.duration(SLIDE_MS);
    const rootRef = useRef<View | null>(null);
    const scrolled = useRef(0);
    const [fingers, setFingers] = useState(0);
    const countFingers = (e: GestureResponderEvent) => setFingers(e.nativeEvent.touches.length);

    const rows = Math.max(vm.left.length, vm.right.length);
    const fit = useMemo(() => handFit(width, height, rows, { top, bottom }), [width, height, rows, top, bottom]);
    const { scale: s } = fit;

    const post = selectHazardPost(vm.dice);
    const postKey = post.map((p) => p.key).join();
    const locked = [...vm.left, ...vm.right].flatMap((c) => (c.state === 'locked' && c.uid !== opened ? [c.uid] : []));
    const foldedKey = locked.join();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `postKey` is `post`'s places, and what is on them is read live.
    const wanted = useMemo((): Shape => ({ folded: new Set(foldedKey.split(',')), post }), [foldedKey, postKey]);
    const shape = useSettled(wanted, fingers > 0 || drag.active !== null);

    const column = (side: 'left' | 'right'): Column => {
        const folded = vm[side].map((c) => c.state === 'locked' && shape.folded.has(c.uid));
        const boxes = columnBoxes(fit, side, folded);
        return vm[side].map((card, i) => ({ card, box: boxes[i]!, folded: folded[i]! }));
    };
    const left = column('left');
    const right = column('right');
    const cards = [...left, ...right];
    const foot = Math.max(...cards.filter((c) => c.card.state !== 'undrawn' || vm.drawLabel).map((c) => c.box.y + c.box.height));
    const scrolls = foot > fit.cards.y + fit.cards.height + 0.5;

    const stacked = shape.post.some(isHazardStack);
    const slots = postFit(fit, shape.post.length, stacked);
    const label = stacked ? STACK_LABEL * s : 0;

    const resolveDrop = useCallback(
        async (payload: DragPayload, x: number, y: number) => {
            if (payload.type !== 'die' || (x < 0 && y < 0)) return;
            const root = await measureRect(rootRef);
            if (!root) return;
            const [dx, dy] = [x - root.x, y - root.y];
            // A card scrolled away still has its box, over the road or under CONFIRM.
            if (!rectContains(fit.cards, dx, dy, DROP_PAD)) return;
            const under = cards.find(({ card, box }) => card.state !== 'undrawn' && rectContains(box, dx, dy + scrolled.current, DROP_PAD));
            if (under && under.card.state !== 'undrawn') onDropDie(under.card.uid, payload.dieId);
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `cards` is these, laid out.
        [vm, fit, shape, onDropDie],
    );
    // The screen-level controller calls this when a drag ends.
    (drag as DragController & { resolveDrop?: typeof resolveDrop }).resolveDrop = resolveDrop;

    const pile = vm.drawLabel ? pilePlace(left, right) : null;
    const inCards = (b: Box) => at({ ...b, x: b.x - fit.cards.x, y: b.y - fit.cards.y });

    return (
        <View ref={rootRef} style={[styles.root, sl.on && { backgroundColor: sl.floor }]} onTouchStart={countFingers} onTouchEnd={countFingers} onTouchCancel={countFingers} testID="hazard-hand-screen">
            {/* The road keeps its own night behind it, whatever the ground. */}
            <View style={[at(fit.road), fit.road.height < fit.roadHeight ? styles.cut : null, sl.on && styles.night]}>
                <HazardRoad
                    goal={goal}
                    force={vm.totals.force}
                    escape={vm.totals.escape}
                    gain={vm.gain}
                    place={place}
                    width={fit.road.width}
                    height={fit.roadHeight}
                    cutTop={fit.roadHeight - fit.road.height}
                    walked={walk?.walked}
                    walkMs={walk?.ms}
                    short={walk?.short}
                />
            </View>
            <View style={[at(fit.header), styles.header, { paddingHorizontal: 18 * s }]}>
                {sl.on ? <SlatePiece piece="k1-panel" scale={0.14 * s} testID="hazard-header-stone" /> : null}
                <FitText text={title} style={[styles.title, { lineHeight: 32 * s, color: sl.on ? sl.stone.title : AXM.parchment }]} nominal={26 * s} floor={14} letterSpacing={TYPE_ROLES.title.letterSpacing} wrapStyle={styles.titleRoom} testID="hazard-hand-place" />
                <Text
                    style={{ fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 27 * s, lineHeight: 32 * s, color: sl.on ? (clock.urgent ? sl.read(AXM.blood, 'stone', LARGE) : sl.stone.words) : clock.urgent ? AXM.blood : AXM.sulfur }}
                    accessibilityRole="timer"
                    accessibilityLabel={`Time left ${clock.label}`}
                    testID="hazard-puzzle-clock"
                >
                    {clock.label}
                </Text>
            </View>
            <ScrollView
                style={at(fit.cards)}
                contentContainerStyle={{ height: Math.max(fit.cards.height, foot - fit.cards.y) }}
                scrollEnabled={scrolls}
                showsVerticalScrollIndicator={scrolls}
                onScroll={(e) => { scrolled.current = e.nativeEvent.contentOffset.y; }}
                scrollEventThrottle={16}
                testID="hazard-hand-cards"
            >
                {cards.map(({ card, box, folded }) => (card.state === 'undrawn' ? null : (
                    <Animated.View key={card.uid} layout={slide} style={inCards(box)} testID={`hazard-hand-${card.uid}`}>
                        {folded
                            ? <FoldedCard card={card} width={box.width} height={box.height} scale={s} onTouch={onTouch} onHold={onHold} />
                            : <OpenCard card={card} box={box} fit={fit} refused={refused?.uid === card.uid ? refused.count : 0} onTouch={onTouch} onHold={onHold} />}
                    </Animated.View>
                )))}
                {pile ? (
                    <Animated.View layout={slide} style={[inCards(pile), styles.pile, { gap: 8 * s }]} accessible accessibilityLabel={vm.drawLabel ?? undefined} testID="hazard-hand-pile">
                        <CardBack height={50 * s} />
                        <Text style={{ fontFamily: TYPE_ROLES.entry.fontFamily, fontSize: 18 * s, lineHeight: 26 * s, color: sl.on ? sl.ground.words : AXM.parchment }}>{vm.drawLabel}</Text>
                    </Animated.View>
                ) : null}
            </ScrollView>
            <Post fit={fit} slots={slots} />
            {holdHazardPost(shape.post, vm.dice).map((held, i) => {
                const slot = slots.slots[i];
                if (!held || !slot) return null;
                const { key, die, count } = held;
                return (
                    <Animated.View key={key} layout={slide} style={at(dieBox(slot, slots.dieSize, label))}>
                        <TrayDie die={die} drag={drag} ghosted={count === 1 && drag.active?.type === 'die' && drag.active.dieId === die.id} roll={dieRolls?.[die.id]} size={slots.dieSize} plain />
                        {stacked ? (
                            <Text
                                style={[styles.stack, { fontSize: STACK_LABEL * s, lineHeight: STACK_LABEL * 1.1 * s, color: sl.on ? sl.stone.words : AXM.parchment }]}
                                accessibilityLabel={`${count} of them`}
                                testID={`hazard-post-count-${key}`}
                            >
                                {count}
                            </Text>
                        ) : null}
                    </Animated.View>
                );
            })}
            {sl.on && vm.met ? (
                <SlateYes
                    label={confirmLabel}
                    size={24 * s}
                    onPress={onConfirm}
                    disabled={!open}
                    accessibilityLabel={`${confirmLabel}. The goal is reached. Ends the round.`}
                    style={[at(fit.confirm), styles.confirmYes]}
                    testID="hazard-play-button"
                />
            ) : <Pressable
                disabled={!open}
                onPress={onConfirm}
                accessibilityRole="button"
                accessibilityLabel={`${confirmLabel}. ${vm.met ? 'The goal is reached.' : 'The goal is not reached yet.'} Ends the round.`}
                accessibilityState={{ disabled: !open }}
                style={[at(fit.confirm), styles.confirm, sl.on ? styles.bare : { borderColor: AXM.sulfur, backgroundColor: vm.met ? AXM.sulfur : HUE.hzPlate }]}
                testID="hazard-play-button"
            >
                {sl.on ? <SlatePiece piece="k2-tag" scale={0.17 * s} testID="hazard-confirm-stone" /> : null}
                {vm.met || sl.on ? null : <View style={[styles.confirmLine, { borderColor: AXM.sulfur }]} />}
                <Text style={{ fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 24 * s, lineHeight: 30 * s, color: sl.on ? sl.stone.words : vm.met ? HUE.hzPlate : AXM.sulfur }}>{confirmLabel}</Text>
            </Pressable>}
        </View>
    );
}

function OpenCard({ card, box, fit, ...touches }: { card: HandCardVM; box: Box; fit: HandFit } & Pick<React.ComponentProps<typeof HandCard>, 'refused' | 'onTouch' | 'onHold'>) {
    return <HandCard card={card} width={box.width} height={box.height} nameHeight={fit.nameHeight} freeWidth={fit.freeWidth} scale={fit.scale} {...touches} />;
}

/** The undrawn place that says how many are left: the first on the right, else on the left. */
function pilePlace(left: Column, right: Column): Box | null {
    return (right.find((c) => c.card.state === 'undrawn') ?? left.find((c) => c.card.state === 'undrawn'))?.box ?? null;
}

/** The barrier between the columns, with a slot for each die. */
function Post({ fit, slots }: { fit: HandFit; slots: PostFit }) {
    const sl = useHazardSlate();
    const rail = { width: 1.6 * fit.scale };
    return (
        <>
            <View style={[at(fit.post), styles.post, sl.on && styles.bare]} testID="hazard-post">
                {sl.on ? <SlatePiece piece="k2-tag" testID="hazard-post-stone" /> : (
                    <>
                        <View style={[styles.rail, rail, { left: 1 }]} />
                        <View style={[styles.rail, rail, { right: 1 }]} />
                    </>
                )}
            </View>
            {slots.slots.map((slot, i) => <View key={i} style={[at(slot), styles.slot, sl.on && { borderColor: 'transparent', backgroundColor: sl.theme.stone.bevel }]} testID="hazard-post-slot" />)}
        </>
    );
}

const styles = StyleSheet.create({
    root: { ...StyleSheet.absoluteFillObject, backgroundColor: HUE.roadNight },
    cut: { overflow: 'hidden', justifyContent: 'flex-end' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    // `FitText` stretches by default, which set the title above the clock.
    titleRoom: { flex: 1, alignSelf: 'center' },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, letterSpacing: TYPE_ROLES.title.letterSpacing },
    post: { backgroundColor: HUE.hzPost, borderWidth: 2, borderColor: HUE.hzHexDark },
    rail: { position: 'absolute', top: 0, bottom: 0, backgroundColor: HUE.payoffGold },
    slot: { borderRadius: 3, borderWidth: 1, borderColor: HUE.hzPostSlotEdge, backgroundColor: HUE.hzPostSlot },
    pile: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    // No wider than the post, so it never reaches a card.
    stack: { position: 'absolute', top: '100%', left: -2, right: -2, textAlign: 'center', fontFamily: TYPE_ROLES.count.fontFamily },
    confirm: { borderWidth: 1.6, alignItems: 'center', justifyContent: 'center' },
    // The yes button fills the box the road screen gives CONFIRM, however low.
    confirmYes: { minHeight: 0, minWidth: 0, paddingVertical: 0 },
    // A stone piece in place of a box: the border keeps its width and loses its colour.
    bare: { borderColor: 'transparent', backgroundColor: 'transparent' },
    night: { backgroundColor: HUE.roadNight },
    confirmLine: { position: 'absolute', left: 3, right: 3, top: 3, bottom: 3, borderWidth: 1, opacity: 0.35 },
});
