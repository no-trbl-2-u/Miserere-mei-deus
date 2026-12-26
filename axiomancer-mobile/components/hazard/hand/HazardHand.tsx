/**
 * The hazard puzzle's screen: the place and the clock, the road and its
 * totals, two columns of flat cards with a post between them that holds the
 * dice, and CONFIRM across the foot. A first touch on a half shows it on the
 * road, a second plays it, a touch on a played card takes it back, holding a
 * card reads it, and a die can be dragged onto a card.
 *
 * It holds no rules: the caller passes the view and answers the touches.
 */

import React, { useCallback, useContext, useMemo, useRef } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import type { HazardPuzzleGoal } from '@mechanics';

import type { HazardDieRoll } from '@/state/presenters/hazard.engine';
import type { HazardHalf, HazardHandCardVM, HazardHandVM } from '@/state/presenters/hazard-hand.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { usePalette } from '@/theme/runtime';

import { TrayDie } from '../HazardControls';
import { measureRect, rectContains, type DragController, type DragPayload } from '../hazardDrop';
import { HazardRoad, type HazardRoadPlace } from '../road/HazardRoad';

import { HandCard } from './HandCard';
import { CardBack } from './HandMarks';
import { dieBox, handFit, type Box, type HandFit } from './hand.geometry';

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
    dieRolls?: Readonly<Record<string, HazardDieRoll>>;
    /** The last half that found no die; `count` goes up each time. */
    refused: { uid: string; count: number } | null;
    onTouch: (uid: string, half: HazardHalf) => void;
    onHold: (uid: string) => void;
    onDropDie: (uid: string, dieId: string) => void;
    onConfirm: () => void;
}

/** How far outside a card a dropped die still counts, in points. */
const DROP_PAD = 6;

const at = (b: Box) => ({ position: 'absolute' as const, left: b.x, top: b.y, width: b.width, height: b.height });

export function HazardHand(props: HazardHandProps) {
    const { vm, goal, title, place, clock, confirmLabel, open, drag, dieRolls, refused, onTouch, onHold, onDropDie, onConfirm } = props;
    const { width, height } = useWindowDimensions();
    // Null with no SafeAreaProvider, as in a test.
    const insets = useContext(SafeAreaInsetsContext);
    const top = insets?.top ?? 0;
    const bottom = insets?.bottom ?? 0;
    const AXM = usePalette();
    const rootRef = useRef<View | null>(null);
    const fit = useMemo(
        () => handFit(width, height, { left: vm.left.length, right: vm.right.length, dice: vm.dice.length }, { top, bottom }),
        [width, height, vm.left.length, vm.right.length, vm.dice.length, top, bottom],
    );
    const { scale: s } = fit;

    const resolveDrop = useCallback(
        async (payload: DragPayload, x: number, y: number) => {
            if (payload.type !== 'die' || (x < 0 && y < 0)) return;
            const root = await measureRect(rootRef);
            if (!root) return;
            const under = placedCards(vm, fit).find(({ box }) => rectContains(box, x - root.x, y - root.y, DROP_PAD));
            if (under) onDropDie(under.card.uid, payload.dieId);
        },
        [vm, fit, onDropDie],
    );
    // The screen-level controller calls this when a drag ends.
    (drag as DragController & { resolveDrop?: typeof resolveDrop }).resolveDrop = resolveDrop;

    const pile = vm.drawLabel ? pilePlace(vm, fit) : null;

    return (
        <View ref={rootRef} style={styles.root} testID="hazard-hand-screen">
            <View style={[at(fit.road), fit.road.height < fit.roadHeight ? styles.cut : null]}>
                <HazardRoad goal={goal} force={vm.totals.force} escape={vm.totals.escape} gain={vm.gain} place={place} width={fit.road.width} height={fit.roadHeight} />
            </View>
            <View style={[at(fit.header), styles.header, { paddingHorizontal: 18 * s }]}>
                <Text numberOfLines={1} style={[styles.title, { fontSize: 22 * s, lineHeight: 30 * s, color: AXM.parchment }]} testID="hazard-hand-place">{title}</Text>
                <Text
                    style={{ fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 27 * s, lineHeight: 32 * s, color: clock.urgent ? AXM.blood : AXM.sulfur }}
                    accessibilityRole="timer"
                    accessibilityLabel={`Time left ${clock.label}`}
                    testID="hazard-puzzle-clock"
                >
                    {clock.label}
                </Text>
            </View>
            <Post fit={fit} />
            {placedCards(vm, fit).map(({ card, box }) => (
                <HandCard
                    key={card.uid}
                    card={card}
                    box={box}
                    nameHeight={fit.nameHeight}
                    freeWidth={fit.freeWidth}
                    scale={s}
                    refused={refused?.uid === card.uid ? refused.count : 0}
                    onTouch={onTouch}
                    onHold={onHold}
                />
            ))}
            {pile ? (
                <View style={[at(pile), styles.pile, { gap: 8 * s }]} accessible accessibilityLabel={vm.drawLabel ?? undefined} testID="hazard-hand-pile">
                    <CardBack height={50 * s} />
                    <Text style={{ fontFamily: TYPE_ROLES.entry.fontFamily, fontSize: 17 * s, lineHeight: 24 * s, color: AXM.parchment }}>{vm.drawLabel}</Text>
                </View>
            ) : null}
            {vm.dice.map((die, i) => (die.state === 'spent' ? null : (
                <View key={die.id} style={at(dieBox(fit.slots[i]!, fit.dieSize))}>
                    <TrayDie die={die} drag={drag} ghosted={drag.active?.type === 'die' && drag.active.dieId === die.id} roll={dieRolls?.[die.id]} size={fit.dieSize} plain />
                </View>
            )))}
            <Pressable
                disabled={!open}
                onPress={onConfirm}
                accessibilityRole="button"
                accessibilityLabel={`${confirmLabel}. ${vm.met ? 'The goal is reached.' : 'The goal is not reached yet.'} Ends the round.`}
                accessibilityState={{ disabled: !open }}
                style={[at(fit.confirm), styles.confirm, { borderColor: AXM.sulfur, backgroundColor: vm.met ? AXM.sulfur : HUE.hzPlate }]}
                testID="hazard-play-button"
            >
                {vm.met ? null : <View style={[styles.confirmLine, { borderColor: AXM.sulfur }]} />}
                <Text style={{ fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 20 * s, lineHeight: 28 * s, color: vm.met ? HUE.hzPlate : AXM.sulfur }}>{confirmLabel}</Text>
            </Pressable>
        </View>
    );
}

type NamedCard = Exclude<HazardHandCardVM, { state: 'undrawn' }>;

/** Every card with a name, in reading order down the left column and then the right. */
function placedCards(vm: HazardHandVM, fit: HandFit): { card: NamedCard; box: Box }[] {
    const column = (cards: readonly HazardHandCardVM[], boxes: readonly Box[]) =>
        cards.flatMap((card, row) => (card.state === 'undrawn' ? [] : [{ card, box: boxes[row]! }]));
    return [...column(vm.left, fit.left), ...column(vm.right, fit.right)];
}

/** The undrawn place that says how many are left: the first on the right, else on the left. */
function pilePlace(vm: HazardHandVM, fit: HandFit): Box | null {
    const right = vm.right.findIndex((c) => c.state === 'undrawn');
    if (right >= 0) return fit.right[right]!;
    const left = vm.left.findIndex((c) => c.state === 'undrawn');
    return left >= 0 ? fit.left[left]! : null;
}

/** The barrier between the columns, with a slot for each die. */
const Post = React.memo(function Post({ fit }: { fit: HandFit }) {
    const rail = { width: 1.6 * fit.scale };
    return (
        <>
            <View style={[at(fit.post), styles.post]} testID="hazard-post">
                <View style={[styles.rail, rail, { left: 1 }]} />
                <View style={[styles.rail, rail, { right: 1 }]} />
            </View>
            {fit.slots.map((slot, i) => <View key={i} style={[at(slot), styles.slot]} />)}
        </>
    );
});

const styles = StyleSheet.create({
    root: { ...StyleSheet.absoluteFillObject, backgroundColor: HUE.roadNight },
    cut: { overflow: 'hidden', justifyContent: 'flex-end' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    title: { flexShrink: 1, fontFamily: TYPE_ROLES.title.fontFamily, letterSpacing: TYPE_ROLES.title.letterSpacing },
    post: { backgroundColor: HUE.hzPost, borderWidth: 2, borderColor: HUE.hzHexDark },
    rail: { position: 'absolute', top: 0, bottom: 0, backgroundColor: HUE.payoffGold },
    slot: { borderRadius: 3, borderWidth: 1, borderColor: HUE.hzPostSlotEdge, backgroundColor: HUE.hzPostSlot },
    pile: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    confirm: { borderWidth: 1.6, alignItems: 'center', justifyContent: 'center' },
    confirmLine: { position: 'absolute', left: 3, right: 3, top: 3, bottom: 3, borderWidth: 1, opacity: 0.35 },
});
