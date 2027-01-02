/**
 * THE APORIA — labyrinth screen (W-01 / DESIGN.md section 7). Entered
 * through the Lantern Deep's vault door or the dev
 * menu; `<LabyrinthGate>` routes here. Act select → room scene →
 * accordion; gates, fog map, finale.
 *
 * Event plumbing mirrors the exploration screen: arrival (and baited-
 * clue) encounters are engaged by `<CombatGate>` and fought on the
 * `/combat-encounter` route; hazard / rest / loot / cutscene
 * events route to their existing full-screen minigames via the
 * globally-mounted gates. Boss rooms defer their arrival until the
 * finale panel's FIGHT (the naming rite precedes the fight — CLI
 * `bossRoomSequence` parity).
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';

import { SlateScene, useSlateInk } from '@/components/people/SlateScene';
import { ScreenBg } from '@/components/ScreenBg';
import { SlateNo, SlatePanel, SlateRow, SlateText, SlateYes } from '@/components/slate';
import { HeaderStone } from '@/components/village/HeaderStone';
import { FinalePanel } from '@/components/labyrinth/FinalePanel';
import { FogMap } from '@/components/labyrinth/FogMap';
import { GateSockets } from '@/components/labyrinth/GateSockets';
import { LabyrinthAccordion, STONE_STRIP_EXTRA } from '@/components/labyrinth/LabyrinthAccordion';
import { RoomScene } from '@/components/labyrinth/RoomScene';
import { useCombatMode } from '@/state/combat-mode';
import { useGameActions, useGameState, useGameStore } from '@/state/GameStoreProvider';
import {
    LABYRINTH_COPY,
    selectLabyrinthFinaleViewModel,
    selectLabyrinthViewModel,
} from '@/state/presenters/labyrinth.engine';
import { KitPressable } from '@/components/experience/KitSurface';
import { PLACE_PIECES, lookOf } from '@/components/experience/looks';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

/** The brass button the act rows (X-01) and LEAVE (X-02) wear, idle then held. */
const [BUTTON, BUTTON_PRESSED] = PLACE_PIECES['X-01'];

/**
 * The /labyrinth route. Purpose: render THE APORIA's three states — act
 * select, room scene, completion — over the labyrinth presenter's view
 * models, and route arrival events to the encounter overlay.
 * Inputs: none (reads the game store via selectors and the combat-mode
 * hook). Output: the screen element. Its bare pressables (the act cards,
 * LEAVE and the MAP toggle) carry `accessibilityRole` + presenter-owned
 * labels.
 */
export default function LabyrinthScreen() {
    const styles = useStyles();
    const ink = useSlateInk();
    const slate = ink !== null;
    const wantsActKit = lookOf('X-01') !== 'normal';
    const wantsLeaveKit = lookOf('X-02') !== 'normal';
    const router = useRouter();
    const actions = useGameActions();

    const vm = useGameState(selectLabyrinthViewModel);
    const finaleVm = useGameState(selectLabyrinthFinaleViewModel);
    const hasSession = useGameState((s) => s.labyrinthUi?.session != null);

    const [selectedDoor, setSelectedDoor] = useState<{ to: string; display: string; gated: boolean } | null>(null);
    const [showMap, setShowMap] = useState(false);
    const [hintLine, setHintLine] = useState<string | null>(null);
    const [gateLine, setGateLine] = useState<string | null>(null);

    // Combat-mode's `lastOutcome` feeds the boss outcome below.
    const { lastOutcome } = useCombatMode();

    // ── Boss outcome recording (one per modal session) ──
    const bossOutcomeRecorded = useRef(false);
    const inBossRoom = vm.kind === 'room' && vm.room.isBossRoom;
    useEffect(() => {
        if (!inBossRoom) {
            bossOutcomeRecorded.current = false;
            return;
        }
        if (bossOutcomeRecorded.current) return;
        if (lastOutcome === 'victory') {
            bossOutcomeRecorded.current = true;
            actions.labyrinthRecordBossOutcome('slain');
        }
    }, [inBossRoom, lastOutcome, actions]);

    // ── One-shot arrival toast (waystone / ejection) ──
    const arrivalToast = vm.kind === 'room' ? vm.room.arrivalToast : null;
    useEffect(() => {
        if (arrivalToast === null) return;
        const t = setTimeout(() => actions.clearLabyrinthArrivalNote(), 3500);
        return () => clearTimeout(t);
    }, [arrivalToast, actions]);

    const store = useGameStore();
    const leavingRef = useRef(false);
    const leave = useCallback(() => {
        leavingRef.current = true;
        actions.exitLabyrinth();
        leaveScreen(router);
    }, [actions, router]);

    // If the visit's session is cleared out from under us — a run reset on
    // death (`resetRun`) regenerates the overworld and drops the session —
    // pop back to the map. Without this the still-mounted route would strand
    // the player on the act-select screen after BEGIN AGAIN. The `leave`
    // button clears the session too, so its ref guards against a double pop.
    const hadSessionRef = useRef(false);
    useEffect(() => {
        if (hasSession) {
            hadSessionRef.current = true;
            return;
        }
        if (hadSessionRef.current && !leavingRef.current) {
            hadSessionRef.current = false;
            // A run end routes on to character select itself (combat-encounter); popping would undo it.
            if (store.getState().runOver === true) return;
            leaveScreen(router);
        }
    }, [hasSession, router, store]);

    const page = (content: React.ReactNode) => (slate
        ? <SlateScene screen="other" art="labyrinth">{content}</SlateScene>
        : <ScreenBg scrollable={false} art="labyrinth">{content}</ScreenBg>);

    // ── Act select ──
    if (vm.kind === 'act-select') {
        return page(
                <View style={styles.selectRoot} testID="labyrinth-act-select">
                    <Text style={[styles.title, ink?.ground.title]}>{vm.title}</Text>
                    <Text style={[styles.sub, ink?.ground.words]}>{vm.sub}</Text>
                    <Text style={[styles.warning, ink?.ground.quiet]}>{vm.warning}</Text>
                    {vm.acts.map((act) => slate ? (
                        <SlateRow
                            key={act.id}
                            label={act.title}
                            onPress={() => actions.enterLabyrinth(act.id)}
                            accessibilityLabel={LABYRINTH_COPY.a11y.actOption(act.title, act.completed)}
                            testID={`labyrinth-act-${act.id}`}
                        >
                            <SlateText role="chip" size={14} tone="quiet">{act.riddle}</SlateText>
                            <SlateText role="button" size={15}>{act.completed ? LABYRINTH_COPY.actDone : LABYRINTH_COPY.enterAct}</SlateText>
                        </SlateRow>
                    ) : (
                        <KitPressable
                            key={act.id}
                            wear={wantsActKit}
                            piece={BUTTON}
                            pressedPiece={BUTTON_PRESSED}
                            onPress={() => actions.enterLabyrinth(act.id)}
                            style={[styles.actCard, wantsActKit ? styles.actCardKit : styles.actCardPlain]}
                            accessibilityRole="button"
                            accessibilityLabel={LABYRINTH_COPY.a11y.actOption(act.title, act.completed)}
                            testID={`labyrinth-act-${act.id}`}
                        >
                            <Text style={styles.actTitle}>{act.title}</Text>
                            <Text style={styles.actRiddle}>{act.riddle}</Text>
                            <Text style={styles.actEnter}>
                                {act.completed ? LABYRINTH_COPY.actDone : LABYRINTH_COPY.enterAct}
                            </Text>
                        </KitPressable>
                    ))}
                    {slate ? (
                        <SlateNo label={LABYRINTH_COPY.leave} onPress={leave} accessibilityLabel={LABYRINTH_COPY.a11y.leave} testID="labyrinth-leave" />
                    ) : (
                    <KitPressable
                        wear={wantsLeaveKit}
                        piece={BUTTON}
                        pressedPiece={BUTTON_PRESSED}
                        onPress={leave}
                        style={wantsLeaveKit ? [styles.leaveButton, styles.leaveButtonKit] : [styles.leaveButton, styles.leaveButtonPlain]}
                        accessibilityRole="button"
                        accessibilityLabel={LABYRINTH_COPY.a11y.leave}
                        testID="labyrinth-leave"
                    >
                        <Text style={styles.leaveText}>{LABYRINTH_COPY.leave}</Text>
                    </KitPressable>
                    )}
                </View>
        );
    }

    // ── The Unfounded Door walked ──
    if (vm.kind === 'complete') {
        return page(
                <View style={styles.selectRoot} testID="labyrinth-complete">
                    <Text style={[styles.title, ink?.ground.title]}>{vm.title}</Text>
                    <Text style={[styles.sub, ink?.ground.words]}>{vm.body}</Text>
                    <Text style={[styles.warning, ink?.ground.quiet]}>{vm.lastLine}</Text>
                    {slate ? (
                        <SlateNo label={LABYRINTH_COPY.leave} onPress={leave} accessibilityLabel={LABYRINTH_COPY.a11y.leave} testID="labyrinth-leave" />
                    ) : (
                    <KitPressable
                        wear={wantsLeaveKit}
                        piece={BUTTON}
                        pressedPiece={BUTTON_PRESSED}
                        onPress={leave}
                        style={wantsLeaveKit ? [styles.leaveButton, styles.leaveButtonKit] : [styles.leaveButton, styles.leaveButtonPlain]}
                        accessibilityRole="button"
                        accessibilityLabel={LABYRINTH_COPY.a11y.leave}
                        testID="labyrinth-leave"
                    >
                        <Text style={styles.leaveText}>{LABYRINTH_COPY.leave}</Text>
                    </KitPressable>
                    )}
                </View>
        );
    }

    const { room, map } = vm;

    const onDoorPress = (to: string) => {
        const door = room.doors.find((d) => d.to === to);
        if (!door) return;
        setSelectedDoor((prev) => (prev?.to === to ? null : { ...door }));
    };
    const confirmMove = () => {
        if (!selectedDoor || selectedDoor.gated) return;
        setSelectedDoor(null);
        setHintLine(null);
        setGateLine(null);
        actions.labyrinthMove(selectedDoor.to);
    };

    return page(
            <View style={styles.root} testID="labyrinth-room">
                {/* ── Header strip ── */}
                <HeaderStone slate={slate} style={styles.header} slateStyle={styles.headerStone}>
                    <Pressable
                        onPress={leave}
                        accessibilityRole="button"
                        accessibilityLabel={LABYRINTH_COPY.a11y.leave}
                        testID="labyrinth-leave"
                    >
                        {/* Leaving is underlined words. */}
                        <Text style={[styles.headerAction, ink?.stone.words, slate && styles.underline]}>{LABYRINTH_COPY.leave}</Text>
                    </Pressable>
                    <Text style={[styles.headerTitle, ink?.stone.title]} numberOfLines={1}>{room.actTitle}</Text>
                    <Pressable
                        onPress={() => setShowMap((m) => !m)}
                        accessibilityRole="button"
                        accessibilityLabel={showMap ? LABYRINTH_COPY.a11y.mapHide : LABYRINTH_COPY.a11y.mapShow}
                        testID="labyrinth-map-toggle"
                    >
                        <Text style={[styles.headerAction, ink?.stone.words]}>{LABYRINTH_COPY.mapLabel}</Text>
                    </Pressable>
                </HeaderStone>

                {/* ── The scene fills everything under the header; every
                       strip (remark, confirm, gate, finale, accordion)
                       floats OVER it — no dead space. ── */}
                <View style={styles.sceneArea}>
                    {showMap ? (
                        <View style={[styles.mapWrap, slate && styles.clearEdge]}>
                            <FogMap map={map} />
                        </View>
                    ) : (
                        <RoomScene
                            nodeId={room.nodeId}
                            display={room.display}
                            doors={room.doors}
                            pois={room.pois}
                            sealedLabel={LABYRINTH_COPY.doorSealed}
                            onDoorPress={onDoorPress}
                            onPoiPress={(poiId) => {
                                setSelectedDoor(null);
                                actions.labyrinthInspect(poiId);
                            }}
                        />
                    )}

                    <View style={[styles.overlayStack, slate && styles.overlayStone]} pointerEvents="box-none">
                        {/* ── Waystone / ejection toast ── */}
                        {arrivalToast !== null && (
                            <Strip slate={slate} style={styles.toast} testID="labyrinth-arrival-toast">
                                <Text style={[styles.toastText, ink?.stone.words]}>{arrivalToast}</Text>
                            </Strip>
                        )}

                        {/* ── The Sophist's remark on the last inspected POI ── */}
                        {room.lastRemark !== null && (
                            <Strip slate={slate} style={styles.remarkStrip} testID="labyrinth-remark">
                                <Text style={[styles.remarkText, ink?.stone.words]}>“{room.lastRemark.remark}”</Text>
                                {room.lastRemark.pickupLine !== null && (
                                    <Text style={[styles.pickupText, ink?.stone.words]}>{room.lastRemark.pickupLine}</Text>
                                )}
                                {room.lastRemark.trapLine !== null && (
                                    <Text style={[styles.trapText, ink?.stone.title]}>{room.lastRemark.trapLine}</Text>
                                )}
                            </Strip>
                        )}

                        {/* ── Door confirm strip ── */}
                        {selectedDoor !== null && (
                            <Strip slate={slate} style={styles.confirmStrip} testID="labyrinth-door-confirm">
                                <Text style={[styles.confirmText, ink?.stone.words]}>
                                    {selectedDoor.gated
                                        ? LABYRINTH_COPY.gatedDoorLine
                                        : `${LABYRINTH_COPY.doorConfirmTitle} — ${selectedDoor.display}`}
                                </Text>
                                <View style={styles.confirmButtons}>
                                    {slate ? (
                                        <>
                                            <SlateNo
                                                label={LABYRINTH_COPY.doorStay}
                                                onPress={() => setSelectedDoor(null)}
                                                style={styles.half}
                                                testID="labyrinth-door-stay"
                                            />
                                            {!selectedDoor.gated && (
                                                <SlateYes
                                                    label={LABYRINTH_COPY.doorGo}
                                                    onPress={confirmMove}
                                                    accessibilityLabel={`${LABYRINTH_COPY.doorGo} — ${selectedDoor.display}`}
                                                    style={styles.half}
                                                    testID="labyrinth-door-walk"
                                                />
                                            )}
                                        </>
                                    ) : (
                                    <>
                                    {!selectedDoor.gated && (
                                        <Pressable
                                            onPress={confirmMove}
                                            style={styles.confirmGo}
                                            testID="labyrinth-door-walk"
                                            accessibilityRole="button"
                                            accessibilityLabel={`${LABYRINTH_COPY.doorGo} — ${selectedDoor.display}`}
                                        >
                                            <Text style={styles.confirmGoText}>{LABYRINTH_COPY.doorGo}</Text>
                                        </Pressable>
                                    )}
                                    <Pressable
                                        onPress={() => setSelectedDoor(null)}
                                        style={styles.confirmStay}
                                        testID="labyrinth-door-stay"
                                        accessibilityRole="button"
                                        accessibilityLabel={LABYRINTH_COPY.doorStay}
                                    >
                                        <Text style={styles.confirmStayText}>{LABYRINTH_COPY.doorStay}</Text>
                                    </Pressable>
                                    </>
                                    )}
                                </View>
                            </Strip>
                        )}

                        {/* ── Gate of Assent sockets ── */}
                        {room.gate !== null && (
                            <Sheet slate={slate}>
                                <GateSockets
                                    gate={room.gate}
                                    pocket={room.pocket}
                                    resultLine={gateLine}
                                    onSubmit={(words) => {
                                        const result = actions.labyrinthSubmitGate(words);
                                        if (!result) return;
                                        setGateLine(
                                            result.ok
                                                ? result.line
                                                : `${result.line} ${LABYRINTH_COPY.gateLedgerNote}`,
                                        );
                                    }}
                                />
                            </Sheet>
                        )}

                        {/* ── Boss room: the reckoning precedes the fight ── */}
                        {finaleVm !== null && (
                            <Sheet slate={slate}>
                                <FinalePanel
                                    vm={finaleVm}
                                    onFight={() => actions.labyrinthBeginBossEvent()}
                                    onSpeakName={(spoken) => actions.labyrinthSpeakName(spoken)}
                                />
                            </Sheet>
                        )}
                    </View>

                    <View style={styles.accordionWrap}>
                        <LabyrinthAccordion
                            room={room}
                            hintLine={hintLine}
                            onBuyHint={(tier) => {
                                const bought = actions.labyrinthBuyHint(tier);
                                setHintLine(bought ? bought.line : LABYRINTH_COPY.hintBroke);
                            }}
                            onSettleDebt={
                                room.settle && room.settle.canAfford
                                    ? () => actions.labyrinthSettleDebt(1)
                                    : null
                            }
                        />
                    </View>
                </View>

            </View>
    );
}

/** A strip floating over the scene: a bordered box, or a stone in slate. */
function Strip({ slate, style, children, testID }: {
    slate: boolean;
    style: StyleProp<ViewStyle>;
    children: React.ReactNode;
    testID: string;
}) {
    const styles = useStyles();
    if (!slate) return <View style={style} testID={testID}>{children}</View>;
    return <SlatePanel style={styles.stripStone} testID={testID}>{children}</SlatePanel>;
}

/** The tall sheet the gate and the reckoning scroll in. */
function Sheet({ slate, children }: { slate: boolean; children: React.ReactNode }) {
    const styles = useStyles();
    if (!slate) return <ScrollView style={styles.sheet}>{children}</ScrollView>;
    return (
        <SlatePanel style={styles.sheetStone}>
            <ScrollView style={styles.sheetScroll}>{children}</ScrollView>
        </SlatePanel>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: { flex: 1 },
    selectRoot: {
        flex: 1,
        padding: 20,
        gap: 12,
        justifyContent: 'center',
    },
    title: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 41,
        color: AXM.parchment,
        textAlign: 'center',
    },
    sub: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 16,
        lineHeight: 23,
        color: AXM.bone,
        textAlign: 'center',
    },
    warning: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        fontStyle: 'italic',
        color: AXM.sulfur,
        textAlign: 'center',
        marginBottom: 8,
    },
    actCard: { gap: 4 },
    actCardPlain: { borderWidth: 1, borderColor: AXM.ash, padding: 14 },
    // Clears the brass button's drawn corners (about 16 high, 13 wide).
    actCardKit: { paddingVertical: 22, paddingHorizontal: 22 },
    actTitle: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 23,
        color: AXM.parchment,
    },
    actRiddle: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 14,
        fontStyle: 'italic',
        color: AXM.bone,
    },
    actEnter: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 14,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
        color: AXM.sulfur,
        marginTop: 4,
    },
    leaveButton: { alignSelf: 'center', marginTop: 8 },
    leaveButtonPlain: { paddingVertical: 8, paddingHorizontal: 24, borderWidth: 1, borderColor: AXM.ash },
    leaveButtonKit: { paddingVertical: 20, paddingHorizontal: 40 },
    leaveText: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 14,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
        color: AXM.bone,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    headerTitle: {
        flex: 1,
        fontFamily: TYPE_ROLES.sectionHead.fontFamily,
        fontSize: 22,
        color: AXM.parchment,
        textAlign: 'center',
    },
    headerAction: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 14,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
        color: AXM.sulfur,
    },
    headerStone: { paddingHorizontal: 14, gap: 8 },
    underline: { textDecorationLine: 'underline' },
    clearEdge: { borderColor: 'transparent' },
    half: { flex: 1 },
    stripStone: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 16, gap: 8 },
    sheetStone: { paddingHorizontal: 8, paddingTop: 10, paddingBottom: 14 },
    sheetScroll: { maxHeight: 396 },
    sceneArea: {
        flex: 1,
        marginHorizontal: 10,
        marginBottom: 10,
    },
    mapWrap: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: AXM.ash,
    },
    // Strips float over the canvas foot, clear of the accordion strip.
    overlayStack: {
        position: 'absolute',
        left: 8,
        right: 8,
        bottom: 54,
        gap: 8,
    },
    overlayStone: { bottom: 54 + STONE_STRIP_EXTRA },
    accordionWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
    },
    sheet: {
        maxHeight: 420,
        backgroundColor: AXM.panelBg,
        borderWidth: 1,
        borderColor: AXM.ash,
    },
    toast: {
        borderWidth: 1,
        borderColor: AXM.sulfur,
        backgroundColor: AXM.panelBg,
        padding: 10,
    },
    toastText: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        fontStyle: 'italic',
        color: AXM.sulfur,
    },
    remarkStrip: {
        borderLeftWidth: 3,
        borderLeftColor: AXM.rust,
        backgroundColor: AXM.panelBg,
        paddingLeft: 10,
        paddingRight: 8,
        paddingVertical: 6,
        gap: 3,
    },
    remarkText: {
        fontFamily: TYPE_ROLES.spoken.fontFamily,
        fontSize: 16,
        lineHeight: 23,
        color: AXM.parchment,
    },
    pickupText: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 14,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
        color: AXM.sulfur,
    },
    trapText: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 14,
        color: AXM.blood,
    },
    confirmStrip: {
        borderWidth: 1,
        borderColor: AXM.ash,
        backgroundColor: AXM.panelBg,
        padding: 10,
        gap: 8,
    },
    confirmText: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 16,
        color: AXM.parchment,
    },
    confirmButtons: {
        flexDirection: 'row',
        gap: 10,
    },
    confirmGo: {
        flex: 1,
        borderWidth: 1,
        borderColor: AXM.sulfur,
        paddingVertical: 8,
        alignItems: 'center',
    },
    confirmGoText: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 14,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
        color: AXM.sulfur,
    },
    confirmStay: {
        flex: 1,
        borderWidth: 1,
        borderColor: AXM.ash,
        paddingVertical: 8,
        alignItems: 'center',
    },
    confirmStayText: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 14,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
        color: AXM.bone,
    },
}));
