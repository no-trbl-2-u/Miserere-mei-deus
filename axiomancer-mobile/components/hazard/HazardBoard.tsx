/**
 * The Hazard round-play board: header ledger, crisis scene strip, live
 * progress meter(s), the mana dice tray, the play area, the fanned
 * hand dock, and the translucent sulfur-glow PLAY button.
 *
 * Touch model (drag-only, per direction):
 *  - drag a hand card up into the play area to stage it;
 *  - tap a hand card (or abort a drag) to read it;
 *  - tap a staged card (or drag it out) to return it to hand;
 *  - drag a mana die onto a staged card of its colour to power it.
 *
 * The drag ghost renders at screen level (`useHazardDrag`, shared by
 * `/hazard` and the dev-menu puzzle board); this board reports gestures
 * up through the `drag` controller.
 */

import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { playEffect } from '@/lib/platform/audio';
import { Haptics } from '@/lib/platform/haptics';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    FadeIn,
    FadeInDown,
    LinearTransition,
    runOnJS,
} from 'react-native-reanimated';

import type {
    HazardCardVM,
    HazardDieRoll,
    HazardViewModel,
} from '@/state/presenters/hazard.engine';
import { hazardStagedValueLabel } from '@/state/presenters/hazard.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

import { HazardCard } from './HazardCard';
import { ApplyButton, PlayButton } from './HazardControls';
import { HazardHeader } from './HazardHeader';
import { LiveMeter } from './HazardMeters';
import { HazardTray, HazardTrashBin } from './HazardTray';
import { HZ } from './palette';
import { dieFits, handFan, measureRect, rectContains } from './hazardDrop';
import type { DragController, DragPayload } from './hazardDrop';

export type { DragController, DragPayload } from './hazardDrop';

// ---------------------------------------------------------------------------
// The board
// ---------------------------------------------------------------------------

export interface HazardBoardProps {
    vm: HazardViewModel;
    drag: DragController;
    onStage: (uid: string) => void;
    onUnstage: (uid: string) => void;
    onPower: (uid: string, dieId: string) => void;
    onApply: (uid: string) => void;
    /** Scrap a hand card for its salvage. Omitted (the puzzle board), the
     *  board draws no bin and a card dropped where it would be is not scrapped. */
    onDiscard?: (uid: string) => void;
    onResolve: () => void;
    onInspect: (card: HazardCardVM) => void;
    /** The resolve button's face; the puzzle board reads CONFIRM. Defaults to the live PLAY. */
    resolveLabel?: string;
    /** The play area's foot line, naming the resolve button. Defaults to the live line. */
    resolveHint?: string;
    /** One rules line under the foot hint (the puzzle board). */
    rulesLine?: { id: string; text: string };
    /** Dice to replay the cast tumble on, by die id (the puzzle board's rerolls). The live board passes none. */
    dieRolls?: Readonly<Record<string, HazardDieRoll>>;
    /** The puzzle boards' verdict once resolved; the live board reads its own from `vm.outcome`. */
    solved?: boolean | null;
}

/** The live board's resolve button face. */
export const HAZARD_RESOLVE_LABEL = 'PLAY';
/** The live board's play-area foot line. */
export const HAZARD_RESOLVE_HINT = 'drop dice to power cards — PLAY commits and resolves the whole set';

export const HazardBoard = React.memo(function HazardBoard({
    vm,
    drag,
    onStage,
    onUnstage,
    onPower,
    onApply,
    onDiscard,
    onResolve,
    onInspect,
    resolveLabel = HAZARD_RESOLVE_LABEL,
    resolveHint = HAZARD_RESOLVE_HINT,
    rulesLine,
    dieRolls,
    solved,
}: HazardBoardProps) {
    const AXM = usePalette();
    const styles = useStyles();
    const playAreaRef = useRef<View | null>(null);
    const trashRef = useRef<View | null>(null);
    const stagedRefs = useRef(new Map<string, View | null>());

    // Win or fall as the hazard ends. A board mounted on a hazard already
    // ended (a restored one) says nothing.
    const verdict = solved ?? (vm.outcome ? vm.outcome.tier !== 'failure' : null);
    const verdictSeen = useRef(verdict);
    useEffect(() => {
        if (verdictSeen.current === verdict) return;
        verdictSeen.current = verdict;
        if (verdict !== null) playEffect(verdict ? 'win' : 'fall');
    }, [verdict]);

    // Drop resolution: called by the screen-level drag controller when a
    // gesture ends. Coordinates are window-absolute.
    const resolveDrop = useCallback(
        async (payload: DragPayload, x: number, y: number) => {
            if (x < 0 && y < 0) return; // cancelled gesture
            // Discard is HAND-ONLY: a hand card dropped on the trash bin
            // scraps for salvage. The bin gets a generous pad.
            if (payload.type === 'card' && payload.from === 'hand') {
                const trashRect = onDiscard ? await measureRect(trashRef) : null;
                if (onDiscard && rectContains(trashRect, x, y, 18)) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => undefined);
                    onDiscard(payload.uid);
                    return;
                }
                const playRect = await measureRect(playAreaRef);
                if (rectContains(playRect, x, y)) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
                    onStage(payload.uid);
                } else {
                    // an aborted drag reads the card
                    onInspect(payload.card);
                }
                return;
            }
            if (payload.type === 'card' && payload.from === 'play') {
                const playRect = await measureRect(playAreaRef);
                if (!rectContains(playRect, x, y)) onUnstage(payload.uid);
                return;
            }
            if (payload.type === 'die') {
                // 1) Direct hit anywhere on a staged card frame (generous pad)
                //    that isn't already applied and can take this die.
                let onCard: string | null = null;
                for (const [uid, node] of stagedRefs.current) {
                    if (!node) continue;
                    const rect = await measureRect({ current: node });
                    if (rectContains(rect, x, y, 14)) {
                        onCard = uid;
                        break;
                    }
                }
                // 2) Forgiveness: a die dropped loosely in the play area, when
                //    exactly one staged card can still take it, lands there.
                if (onCard === null) {
                    const playRect = await measureRect(playAreaRef);
                    if (rectContains(playRect, x, y)) {
                        const takers = vm.play.filter(
                            (p) => !p.applied && dieFits(payload.die.kind, p),
                        );
                        if (takers.length === 1) onCard = takers[0].uid;
                    }
                }
                if (onCard !== null) {
                    const target = vm.play.find((p) => p.uid === onCard);
                    const ok = target && !target.applied && dieFits(payload.die.kind, target);
                    if (ok) {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
                        playEffect('die');
                        onPower(onCard, payload.dieId);
                    } else {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
                    }
                }
            }
        },
        [onStage, onUnstage, onPower, onDiscard, onInspect, vm.play],
    );

    // Expose drop resolution to the screen-level controller.
    (drag as DragController & { resolveDrop?: typeof resolveDrop }).resolveDrop = resolveDrop;

    const handCardGesture = (card: HazardCardVM) => {
        const pan = Gesture.Pan()
            .minDistance(10)
            .onStart((e) => {
                runOnJS(drag.begin)({ type: 'card', from: 'hand', uid: card.uid, card }, e.absoluteX, e.absoluteY);
            })
            .onUpdate((e) => {
                runOnJS(drag.move)(e.absoluteX, e.absoluteY);
            })
            .onEnd((e) => {
                runOnJS(drag.end)(e.absoluteX, e.absoluteY);
            })
            .onFinalize((e, success) => {
                if (!success) runOnJS(drag.end)(-1, -1);
            });
        const tap = Gesture.Tap()
            .maxDistance(9)
            .onEnd(() => {
                runOnJS(onInspect)(card);
            });
        return Gesture.Exclusive(pan, tap);
    };

    const stagedCardGesture = (card: HazardCardVM) => {
        const pan = Gesture.Pan()
            .enabled(!card.applied)
            .minDistance(10)
            .onStart((e) => {
                runOnJS(drag.begin)({ type: 'card', from: 'play', uid: card.uid, card }, e.absoluteX, e.absoluteY);
            })
            .onUpdate((e) => {
                runOnJS(drag.move)(e.absoluteX, e.absoluteY);
            })
            .onEnd((e) => {
                runOnJS(drag.end)(e.absoluteX, e.absoluteY);
            })
            .onFinalize((e, success) => {
                if (!success) runOnJS(drag.end)(-1, -1);
            });
        const tap = Gesture.Tap()
            .enabled(!card.applied)
            .maxDistance(9)
            .onEnd(() => {
                runOnJS(onUnstage)(card.uid);
            });
        return Gesture.Exclusive(pan, tap);
    };

    const { overlap, mid, archLift, archRotate } = handFan(vm.hand.length);

    return (
        <View style={styles.root} testID="hazard-board">
            <HazardHeader vm={vm} />

            <LiveMeter vm={vm} />


            <HazardTray vm={vm} drag={drag} dieRolls={dieRolls} />

            {/* play area */}
            <View
                ref={playAreaRef}
                style={[styles.playArea, { borderColor: vm.play.length ? `${HZ.acid}88` : AXM.ash }]}
                testID="hazard-play-area"
            >
                <View style={styles.playHead}>
                    <Text style={[styles.playLabel, { color: vm.play.length ? HZ.acid : AXM.bone }]}>
                        PLAY AREA — {vm.play.length} STAGED
                    </Text>
                    <Text style={styles.deckCounts} testID="hazard-deck-counts">
                        DECK {vm.deckCount} · DISCARD {vm.discardCount}
                    </Text>
                </View>
                {vm.play.length === 0 ? (
                    <View style={styles.playEmpty}>
                        <Text style={styles.playEmptyText}>drag cards up from your hand</Text>
                    </View>
                ) : (
                    <View style={styles.playCards}>
                        {vm.play.map((card) => (
                            <View key={card.uid} style={styles.stagedCol}>
                                <GestureDetector gesture={stagedCardGesture(card)}>
                                    <Animated.View
                                        ref={(node) => {
                                            stagedRefs.current.set(card.uid, node as unknown as View | null);
                                        }}
                                        entering={FadeInDown.duration(200)}
                                        layout={LinearTransition.duration(180)}
                                        style={{
                                            opacity:
                                                drag.active?.type === 'card' && drag.active.uid === card.uid ? 0.3 : 1,
                                        }}
                                        testID={`hazard-staged-${card.uid}`}
                                        accessible
                                        accessibilityRole="button"
                                        accessibilityLabel={`${card.name}, ${card.kind} card staged for play. ${card.applied ? 'Applied and locked. ' : card.poweredByDieId ? 'Powered by mana die. ' : 'Drop a die anywhere on it to power it. '}${hazardStagedValueLabel(card)}`}
                                        accessibilityHint={card.applied ? 'Locked in' : 'Tap to return to hand, or drag a die onto the card to power it, then Apply'}
                                    >
                                        <HazardCard card={card} mode="play" />
                                    </Animated.View>
                                </GestureDetector>
                                <ApplyButton card={card} onApply={onApply} />
                            </View>
                        ))}
                    </View>
                )}
                <Text style={styles.playHint}>{resolveHint}</Text>
                {rulesLine ? <Text style={styles.playHint} testID={`hazard-board-${rulesLine.id}`}>{rulesLine.text}</Text> : null}
            </View>

            {/* hand dock + trash bin + PLAY button */}
            <View style={styles.dock}>
                {/* trash bin — drag a card here to scrap it for its SALVAGE */}
                {onDiscard ? <HazardTrashBin binRef={trashRef} dragging={drag.active?.type === 'card'} /> : null}
                <View style={styles.fan} testID="hazard-hand">
                    {vm.hand.map((card, i) => (
                        <GestureDetector key={card.uid} gesture={handCardGesture(card)}>
                            <Animated.View
                                entering={FadeIn.duration(200)}
                                layout={LinearTransition.duration(180)}
                                style={{
                                    marginLeft: i === 0 ? 0 : -overlap,
                                    zIndex: drag.active?.type === 'card' && drag.active.uid === card.uid ? 30 : i,
                                    opacity: drag.active?.type === 'card' && drag.active.uid === card.uid ? 0.3 : 1,
                                    transform: [
                                        { translateY: Math.abs(i - mid) * archLift },
                                        { rotate: `${(i - mid) * archRotate}deg` },
                                    ],
                                }}
                                testID={`hazard-hand-${card.uid}`}
                                accessible
                                accessibilityRole="button"
                                accessibilityLabel={`${card.name}, ${card.kind} card in hand. ${card.powered.force || card.powered.escape ? `Powered: ${card.powered.force} force, ${card.powered.escape} escape. ` : ''}${card.free.force || card.free.escape ? `Free: ${card.free.force} force, ${card.free.escape} escape. ` : ''}`}
                                accessibilityHint="Drag up to stage this card, or tap to read details"
                            >
                                <HazardCard card={card} mode="hand" />
                            </Animated.View>
                        </GestureDetector>
                    ))}
                </View>
                <PlayButton
                    enabled={vm.resolveEnabled}
                    label={resolveLabel}
                    subLabel={vm.resolveSubLabel}
                    onPress={onResolve}
                />
            </View>
        </View>
    );
});

const useStyles = makeStyles((AXM) => ({
    root: { flex: 1, backgroundColor: HUE.inkBg },
    playArea: { flex: 1, marginHorizontal: 10, marginVertical: 8, borderWidth: 1.5, borderStyle: 'dashed', backgroundColor: 'rgba(134,168,33,0.04)', paddingHorizontal: 8, paddingVertical: 7 },
    playHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 },
    playLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 11, letterSpacing: TYPE_ROLES.button.letterSpacing},
    deckCounts: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 10, color: AXM.bone},
    playEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    playEmptyText: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 14, color: AXM.ash },
    playCards: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, justifyContent: 'center', alignContent: 'flex-start' },
    stagedCol: { alignItems: 'center', gap: 3 },
    playHint: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 10, color: AXM.bone, textAlign: 'center', marginTop: 4 },
    dock: { height: 164, borderTopWidth: 1, borderTopColor: AXM.ash },
    fan: { ...StyleSheet.absoluteFillObject, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 8 },
}));
