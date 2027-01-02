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
 * `/hazard` and the puzzle board, which plays on `HazardHand`); this board
 * reports gestures up through the `drag` controller.
 */

import React, { useCallback, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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
    HazardViewModel,
} from '@/state/presenters/hazard.engine';
import { hazardHandCardSpokenLabel, hazardStagedCardSpokenLabel } from '@/state/presenters/hazard.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

import { SlatePiece } from '@/components/slate';

import { HazardCard } from './HazardCard';
import { useHazardSlate } from './slate';
import { ApplyButton, PlayButton } from './HazardControls';
import { HazardHeader } from './HazardHeader';
import { LiveMeter } from './HazardMeters';
import { HazardTray, HazardTrashBin } from './HazardTray';
import { HZ } from './palette';
import { dieFits, handFan, measureRect, rectContains, rectsMeet } from './hazardDrop';
import type { DragController, DragPayload } from './hazardDrop';
import { useVerdictSound } from './useVerdictSound';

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
    /** Scrap a hand card for its salvage. */
    onDiscard: (uid: string) => void;
    onResolve: () => void;
    onInspect: (card: HazardCardVM) => void;
}

/** The resolve button's face. */
export const HAZARD_RESOLVE_LABEL = 'PLAY';
/** The play area's foot line, naming the resolve button. */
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
}: HazardBoardProps) {
    const AXM = usePalette();
    const styles = useStyles();
    const sl = useHazardSlate();
    const words = sl.on ? { color: sl.stone.words } : null;
    const playAreaRef = useRef<View | null>(null);
    const trashRef = useRef<View | null>(null);
    const stagedRefs = useRef(new Map<string, View | null>());
    // The play area scrolls only when its cards do not fit, so a short screen
    // keeps PLAY on screen and a tall one keeps the drags free of a scroller.
    const [playBox, setPlayBox] = useState(0);
    const [playContent, setPlayContent] = useState(0);

    // Win or fall as the hazard ends.
    useVerdictSound(vm.outcome ? vm.outcome.tier !== 'failure' : null);

    // Drop resolution: called by the screen-level drag controller when a
    // gesture ends. Coordinates are window-absolute.
    const resolveDrop = useCallback(
        async (payload: DragPayload, x: number, y: number) => {
            if (x < 0 && y < 0) return; // cancelled gesture
            // Discard is HAND-ONLY: a hand card dropped on the trash bin
            // scraps for salvage. The bin gets a generous pad.
            if (payload.type === 'card' && payload.from === 'hand') {
                const trashRect = await measureRect(trashRef);
                if (rectContains(trashRect, x, y, 18)) {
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
                const area = await measureRect(playAreaRef);
                // A card scrolled out of the play area is not there to hit.
                const onArea = rectContains(area, x, y, 14);
                for (const [uid, node] of stagedRefs.current) {
                    if (!node || !onArea) continue;
                    const rect = await measureRect({ current: node });
                    if (rectContains(rect, x, y, 14)) {
                        onCard = uid;
                        break;
                    }
                }
                // 2) Forgiveness: a die dropped loosely in the play area, when
                //    exactly one staged card in view can still take it, lands there.
                if (onCard === null) {
                    if (rectContains(area, x, y)) {
                        const takers: HazardCardVM[] = [];
                        for (const p of vm.play) {
                            if (p.applied || !dieFits(payload.die.kind, p)) continue;
                            const rect = await measureRect({ current: stagedRefs.current.get(p.uid) ?? null });
                            if (!rect || !area || rectsMeet(rect, area)) takers.push(p);
                        }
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
        <View style={[styles.root, sl.on && { backgroundColor: sl.floor }]} testID="hazard-board">
            <HazardHeader vm={vm} />

            <LiveMeter vm={vm} />


            <HazardTray vm={vm} drag={drag} />

            {/* play area: as tall as its staged cards and their APPLY buttons ask.
                The story strip in the header gives up room first; past that the
                cards scroll, so the dock never leaves the screen */}
            <View
                ref={playAreaRef}
                style={[styles.playArea, sl.on ? styles.bare : { borderColor: vm.play.length ? `${HZ.acid}88` : AXM.ash }]}
                testID="hazard-play-area"
            >
                {sl.on ? <SlatePiece piece="k1-panel" scale={0.12} testID="hazard-play-stone-panel" /> : null}
                <View style={styles.playHead}>
                    <Text style={[styles.playLabel, { color: sl.on ? (vm.play.length ? sl.read(HZ.acid) : sl.stone.words) : vm.play.length ? HZ.acid : AXM.bone }]}>
                        PLAY AREA — {vm.play.length} STAGED
                    </Text>
                    <Text style={[styles.deckCounts, words]} testID="hazard-deck-counts">
                        DECK {vm.deckCount} · DISCARD {vm.discardCount}
                    </Text>
                </View>
                <ScrollView
                    style={styles.playScroll}
                    contentContainerStyle={styles.playScrollContent}
                    scrollEnabled={playContent > playBox + 1}
                    onLayout={(e) => setPlayBox(e.nativeEvent.layout.height)}
                    onContentSizeChange={(_, height) => setPlayContent(height)}
                    testID="hazard-play-scroll"
                >
                    {vm.play.length === 0 ? (
                        <View style={styles.playEmpty}>
                            <Text style={[styles.playEmptyText, words]}>drag cards up from your hand</Text>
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
                                            accessibilityLabel={hazardStagedCardSpokenLabel(card)}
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
                    <Text style={[styles.playHint, words]} testID="hazard-play-hint">{HAZARD_RESOLVE_HINT}</Text>
                </ScrollView>
            </View>

            {/* hand dock + trash bin + PLAY button */}
            <View style={[styles.dock, sl.on && styles.bareTop]} testID="hazard-dock">
                {sl.on ? <SlatePiece piece="k4-bar" testID="hazard-dock-stone" /> : null}
                {/* trash bin — drag a card here to scrap it for its SALVAGE */}
                <HazardTrashBin binRef={trashRef} dragging={drag.active?.type === 'card'} />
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
                                accessibilityLabel={hazardHandCardSpokenLabel(card)}
                                accessibilityHint="Drag up to stage this card, or tap to read details"
                            >
                                <HazardCard card={card} mode="hand" nameInset={i < vm.hand.length - 1 ? Math.max(0, overlap) : 0} />
                            </Animated.View>
                        </GestureDetector>
                    ))}
                </View>
                <PlayButton
                    enabled={vm.resolveEnabled}
                    label={HAZARD_RESOLVE_LABEL}
                    subLabel={vm.resolveSubLabel}
                    onPress={onResolve}
                />
            </View>
        </View>
    );
});

const useStyles = makeStyles((AXM) => ({
    bare: { borderColor: 'transparent', backgroundColor: 'transparent' },
    bareTop: { borderTopColor: 'transparent' },
    root: { flex: 1, backgroundColor: HUE.inkBg },
    playArea: { flexGrow: 1, flexShrink: 1, minHeight: 0, marginHorizontal: 10, marginVertical: 8, borderWidth: 1.5, borderStyle: 'dashed', backgroundColor: 'rgba(134,168,33,0.04)', paddingHorizontal: 8, paddingVertical: 5 },
    playHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 },
    playLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.button.letterSpacing},
    deckCounts: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.bone},
    playScroll: { flexGrow: 1, flexShrink: 1 },
    playScrollContent: { flexGrow: 1 },
    playEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    playEmptyText: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 16, color: AXM.ash },
    playCards: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, justifyContent: 'center', alignContent: 'flex-start' },
    stagedCol: { alignItems: 'center', gap: 3 },
    playHint: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.bone, textAlign: 'center', marginTop: 2, lineHeight: 16 },
    dock: { height: 164, flexShrink: 0, borderTopWidth: 1, borderTopColor: AXM.ash },
    fan: { ...StyleSheet.absoluteFillObject, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 8 },
}));
