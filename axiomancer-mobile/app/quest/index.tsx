/**
 * /quest - the quest screen.
 *
 * A quest node has no card of the deck's kind: `resolveCurrentMapEvent` opens
 * this screen on it. It shows one tall quest card (the step's name, the
 * giver's figure, the ask, the pay), then the giver's name and line, the
 * chain's four beads and the brass buttons, per stage the engine reads off the
 * quest log: `offer` (LEAVE, ACCEPT), `turn-in` (the finished step and TURN IN,
 * then the next offer on the same screen), `waiting` (LEAVE) and `locked` (the
 * refusal and LEAVE). All rules live in `axiomancer-mechanics`
 * (`World/questline.ts`); this screen renders the presenter VM and dispatches
 * store actions only. The map shows none of this.
 *
 * A `card-pick` the pay rolled opens the spoils tiles over the screen, the way
 * a fight's reward does (TAKE CARD, or take nothing).
 */

import React, { useEffect, useMemo, useState } from 'react';
import { leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';
import { buildCombatDeck } from '@mechanics';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { SlateScene, useSlateInk } from '@/components/people/SlateScene';
import { SlateText } from '@/components/slate';
import { ScreenBg } from '@/components/ScreenBg';
import { BrassButton } from '@/components/experience/BrassButton';
import { QuestBeads } from '@/components/quest/QuestBeads';
import { QuestCard } from '@/components/quest/QuestCard';
import { RelicRise } from '@/components/quest/QuestGiverScene';
import { SLAB_OVERLAP, SlateGiverStage, SlateNameSlab, SlateQuestPanel } from '@/components/quest/SlateQuest';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { CombatRewardsOverlay } from '@/components/combat/encounter/CombatRewardsOverlay';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import { cardVMsFor } from '@/state/presenters/combat-encounter.engine';
import { selectHasActiveQuest, selectQuestVM } from '@/state/presenters/quest.engine';
import {
    QUEST_ACCEPT_LABEL,
    QUEST_LEAVE_LABEL,
    QUEST_TURN_IN_LABEL,
    questPaidLine,
    questShillingsLine,
    questXpLine,
} from '@/state/presenters/quest.copy';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useGround } from '@/theme/slate';

/** The card's shape: width over height, and its widest extent in points. */
const CARD_RATIO = 0.62;
const CARD_MAX_WIDTH = 340;
/** The card's height is this share of the screen's height, held between the two bounds (points). */
const CARD_HEIGHT_SHARE = 0.57;
const CARD_MIN_HEIGHT = 280;
const CARD_MAX_HEIGHT = 450;
/** The scroll content's side and foot padding, in points (the `scroll` style). */
const SCROLL_PAD_X = 14;
const SCROLL_PAD_BOTTOM = 18;

/**
 * The card's size from the screen alone: a share of its height, so the card
 * never depends on how tall the text under it turns out (which settles as the
 * fonts and the portrait load).
 */
export function cardSizeFor(viewWidth: number, viewHeight: number): { width: number; height: number } {
    const height = Math.round(Math.min(CARD_MAX_HEIGHT, Math.max(CARD_MIN_HEIGHT, viewHeight * CARD_HEIGHT_SHARE)));
    const room = Math.max(0, viewWidth - SCROLL_PAD_X * 2);
    return { width: Math.round(Math.min(room, QUEST_COLUMN_MAX_WIDTH, CARD_MAX_WIDTH, height * CARD_RATIO)), height };
}
/** Before the first layout pass (and in a test, which never lays out). */
const CARD_FALLBACK = { width: 260, height: 420 };
/**
 * True while the button row lies wholly below the screen's foot. Only then does
 * the cue show: once any of the buttons is in view (even cut off) the cue
 * would sit over it, and the cut-off button is cue enough.
 */
export function buttonsBelowFold(viewHeight: number, contentHeight: number, offsetY: number, buttonsHeight: number): boolean {
    if (viewHeight <= 0 || contentHeight <= 0 || buttonsHeight <= 0) return false;
    const buttonsTop = contentHeight - SCROLL_PAD_BOTTOM - buttonsHeight;
    return buttonsTop - offsetY >= viewHeight;
}

/** True while the column holds more under the screen's foot: slate's cue, its buttons being pinned. */
export function moreBelow(viewHeight: number, contentHeight: number, offsetY: number): boolean {
    return viewHeight > 0 && contentHeight - offsetY - viewHeight > SCROLL_PAD_BOTTOM;
}

/**
 * The cue that the column scrolls: a fade up from the screen's foot with a
 * chevron on it, shown while buttons or rows sit below the edge. It takes no touches.
 */
function ScrollCue() {
    const AXM = usePalette();
    const ink = useSlateInk();
    const ground = useGround('people');
    const into = ink ? ground : AXM.bg;
    return (
        <View style={cueStyles.cue} pointerEvents="none" testID="quest-scroll-cue">
            <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" pointerEvents="none" style={StyleSheet.absoluteFill}>
                <Defs>
                    <LinearGradient id="axmQuestCue" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={into} stopOpacity={0} />
                        <Stop offset="1" stopColor={into} stopOpacity={0.96} />
                    </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width={100} height={100} fill="url(#axmQuestCue)" />
            </Svg>
            <Text style={[cueStyles.chevron, { color: ink ? ink.ground.words.color : AXM.sulfur }]} accessibilityElementsHidden>{'▾'}</Text>
        </View>
    );
}

const cueStyles = StyleSheet.create({
    cue: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 56, alignItems: 'center', justifyContent: 'flex-end' },
    chevron: { fontSize: 22, lineHeight: 24, marginBottom: 4 },
});

export default function QuestScreen() {
    const styles = useStyles();
    const slice = useGameState(s => s.quest);
    const quests = useGameState(s => s.quests);
    const player = useGameState(s => s.player);
    const active = useGameState(selectHasActiveQuest);
    const vm = useMemo(() => selectQuestVM({ quest: slice, quests }), [slice, quests]);
    const actions = useGameActions();
    const router = useRouter();
    const reducedMotion = useReducedMotion();
    const ink = useSlateInk();
    const [size, setSize] = useState(CARD_FALLBACK);
    // The column's scroll: the screen's height, the column's height and how far it is scrolled.
    const [scrollBox, setScrollBox] = useState({ view: 0, content: 0, y: 0, buttons: 0 });

    useEffect(() => {
        if (!active) leaveScreen(router);
    }, [active, router]);

    if (!active) {
        const shell = (
            <View style={styles.inactiveWrap} testID="quest-inactive">
                <Text style={[styles.inactiveText, ink?.ground.quiet]}>No one is waiting here.</Text>
            </View>
        );
        return ink
            ? <SlateScene screen="people">{shell}</SlateScene>
            : <ScreenBg scrollable={false}>{shell}</ScreenBg>;
    }

    const onButtonsLayout = (e: LayoutChangeEvent) => {
        const buttons = Math.round(e.nativeEvent.layout.height);
        setScrollBox(prev => (prev.buttons === buttons ? prev : { ...prev, buttons }));
    };

    const onScrollLayout = (e: LayoutChangeEvent) => {
        const { width, height } = e.nativeEvent.layout;
        if (width <= 0 || height <= 0) return;
        const view = Math.round(height);
        setScrollBox(prev => (prev.view === view ? prev : { ...prev, view }));
        const next = cardSizeFor(width, height);
        setSize(prev => (prev.width === next.width && prev.height === next.height ? prev : next));
    };
    const onContentSize = (_w: number, content: number) => {
        const next = Math.round(content);
        setScrollBox(prev => (prev.content === next ? prev : { ...prev, content: next }));
    };
    const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const y = Math.round(e.nativeEvent.contentOffset.y);
        setScrollBox(prev => (prev.y === y ? prev : { ...prev, y }));
    };

    // An offer already accepted reads as the work in progress.
    const accepted = vm.stage === 'offer' && vm.ahead !== null && vm.ahead.status !== 'unaccepted';
    const underway = vm.stage === 'waiting' || accepted;
    // A step turned in stays on the card only at the chain's end (nothing follows it).
    const paid = vm.card?.status === 'completed';
    const lit = vm.stage === 'turn-in' || paid;
    const cardTestID = vm.stage === 'waiting' ? 'quest-waiting'
        : vm.stage === 'turn-in' ? 'quest-turn-in'
            : vm.stage === 'locked' ? 'quest-locked' : 'quest-offer';

    const line = vm.stage === 'locked' ? vm.lockedLine : vm.giverLine;
    const lineTestID = vm.stage === 'locked' ? 'quest-locked-line' : 'quest-giver-line';
    const paidLine = vm.paid && questPaidLine([
        ...(vm.paid.experience > 0 ? [questXpLine(vm.paid.experience)] : []),
        ...(vm.paid.currency > 0 ? [questShillingsLine(vm.paid.currency)] : []),
        ...vm.paid.itemNames,
    ]);
    const relic = vm.paid && vm.paid.itemNames.length > 0 && (
        <View style={[styles.relicRow, ink && styles.relicSlate]} pointerEvents="none">
            <RelicRise
                key={`${vm.paid.step}-${vm.paid.itemNames[0]}`}
                itemId={vm.paid.itemIds?.[0] ?? null}
                name={vm.paid.itemNames[0]!}
                reducedMotion={reducedMotion}
            />
        </View>
    );

    // Beads and answers. In slate they stand at the screen's foot, outside the
    // scroll, so the way on is in view at every size.
    const foot = vm.active && (
        <>
            <QuestBeads beads={vm.beads} />

            <View style={styles.buttons} onLayout={onButtonsLayout} testID="quest-buttons">
                <BrassButton
                    slate="no"
                    label={QUEST_LEAVE_LABEL}
                    accessibilityLabel="Leave"
                    align="center"
                    onPress={actions.closeQuest}
                    style={styles.button}
                    testID="quest-leave-button"
                />
                {vm.stage === 'turn-in' && (
                    <BrassButton
                        slate="yes"
                        label={QUEST_TURN_IN_LABEL}
                        accessibilityLabel="Turn in the finished work"
                        align="center"
                        onPress={actions.turnInQuestStep}
                        style={[styles.button, ink && styles.buttonYes]}
                        testID="quest-turn-in-button"
                    />
                )}
                {vm.stage === 'offer' && vm.canAccept && (
                    <BrassButton
                        slate="yes"
                        label={QUEST_ACCEPT_LABEL}
                        accessibilityLabel="Accept the work"
                        align="center"
                        onPress={actions.acceptQuestStep}
                        style={[styles.button, ink && styles.buttonYes]}
                        testID="quest-accept-button"
                    />
                )}
            </View>
        </>
    );

    const page = (
        <>
            <View style={styles.scrollFrame}>
            <ScrollView
                style={styles.scrollOuter}
                contentContainerStyle={styles.scroll}
                onLayout={onScrollLayout}
                onContentSizeChange={onContentSize}
                onScroll={onScroll}
                scrollEventThrottle={32}
                testID="quest-scroll"
            >
                {vm.active && (ink ? (
                    <View style={styles.columnSlate} testID="quest-column">
                        {paidLine && <SlateText role="chip" size={17} style={styles.paidSlate} testID="quest-paid">{paidLine}</SlateText>}
                        {vm.giver && <SlateGiverStage giver={vm.giver} turnedAway={vm.stage === 'locked'} />}
                        {relic}
                        {vm.giver && <SlateNameSlab name={vm.giver.name} />}
                        <SlateText role="smallTitle" size={19} style={styles.lineSlate} testID={lineTestID}>{line}</SlateText>
                        {vm.card && (
                            <SlateQuestPanel step={vm.card} pay={vm.pay} underway={underway} lit={lit} paid={paid} testID={cardTestID} />
                        )}
                    </View>
                ) : (
                    <View style={styles.column} testID="quest-column">
                        {paidLine && <Text style={styles.paidLine} testID="quest-paid">{paidLine}</Text>}

                        <View style={[styles.cardWrap, { height: size.height }]}>
                            {vm.card && (
                                <QuestCard
                                    step={vm.card}
                                    pay={vm.pay}
                                    giver={vm.giver}
                                    turnedAway={vm.stage === 'locked'}
                                    underway={underway}
                                    lit={lit}
                                    paid={paid}
                                    width={size.width}
                                    height={size.height}
                                    testID={cardTestID}
                                />
                            )}
                        </View>

                        {relic}

                        {vm.giver && <Text style={styles.giverName} testID="quest-giver-name">{vm.giver.name}</Text>}
                        <Text style={styles.line} testID={lineTestID}>{line}</Text>

                        {foot}
                    </View>
                ))}
            </ScrollView>
            {(ink
                ? moreBelow(scrollBox.view, scrollBox.content, scrollBox.y)
                : buttonsBelowFold(scrollBox.view, scrollBox.content, scrollBox.y, scrollBox.buttons)) && <ScrollCue />}
            </View>
            {ink && <View style={styles.footSlate}>{foot}</View>}

            {vm.cardOffers.length > 0 && (
                <CombatRewardsOverlay
                    offers={cardVMsFor(player, vm.cardOffers)}
                    deck={player ? buildCombatDeck(player) : []}
                    onPick={actions.claimQuestCard}
                />
            )}
        </>
    );
    return ink
        ? <SlateScene screen="people">{page}</SlateScene>
        : <ScreenBg scrollable={false}>{page}</ScreenBg>;
}

/** The quest column's widest extent, in points (the rest column's width). */
export const QUEST_COLUMN_MAX_WIDTH = 520;

const useStyles = makeStyles((AXM) => ({
    scrollFrame: { flex: 1 },
    scrollOuter: { flex: 1 },
    scroll: { padding: 14, paddingBottom: 18, flexGrow: 1 },
    column: { flex: 1, width: '100%', maxWidth: QUEST_COLUMN_MAX_WIDTH, alignSelf: 'center' },
    // The card's height is set from the screen's (`cardSizeFor`), never from what is under it.
    cardWrap: { alignItems: 'center', justifyContent: 'center' },
    giverName: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 29,
        lineHeight: 34,
        color: AXM.parchment,
        textAlign: 'center',
        marginTop: 10,
    },
    line: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        lineHeight: 22,
        color: AXM.parchment,
        textAlign: 'center',
        marginTop: 4,
    },
    // Slate's column grows past the screen when its words need it, and scrolls.
    columnSlate: { flexGrow: 1, width: '100%', maxWidth: QUEST_COLUMN_MAX_WIDTH, alignSelf: 'center' },
    lineSlate: { marginTop: 10, marginBottom: 10, paddingHorizontal: 8 },
    paidSlate: { textAlign: 'center', marginBottom: 6 },
    // The name slab rides up over whatever stands above it: the risen relic keeps clear of it.
    relicSlate: { marginBottom: SLAB_OVERLAP + 6 },
    footSlate: { width: '100%', maxWidth: QUEST_COLUMN_MAX_WIDTH, alignSelf: 'center', paddingHorizontal: 14, paddingBottom: 10 },
    buttonYes: { flex: 1.9 },
    buttons: { flexDirection: 'row', gap: 10 },
    button: { flex: 1 },
    // What the last turn-in paid: one line above the next card, until LEAVE.
    paidLine: {
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 17,
        color: AXM.sulfur,
        textAlign: 'center',
        marginBottom: 8,
    },
    // The turned-in relic sits in the column under the card, never over its rows.
    relicRow: { alignItems: 'center', marginTop: 10 },
    inactiveWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
    inactiveText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 18, lineHeight: 25, color: AXM.parchment, opacity: 0.55, textAlign: 'center' },
}));
