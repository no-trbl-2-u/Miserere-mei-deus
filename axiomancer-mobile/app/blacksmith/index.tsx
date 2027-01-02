/**
 * /blacksmith — the Blacksmith encounter screen ("The Anvil").
 *
 * Three tabs under his picture. DICE is the bench (`SmithBench`): all four
 * dice open, six faces each, and a tap on a standing face hones or tempers it
 * where it lies. CARD upgrades one card a visit on the shared upgrade screen.
 * IRON, only where the smith sells some, trades his own weapon for one the
 * player carries: offer, pick, confirm.
 *
 * All rules live in `axiomancer-mechanics` (World/Blacksmith); this screen
 * renders the presenter VM and dispatches store actions only. The one thing it
 * keeps is which face was tapped, because the engine counts a die's faces and
 * does not place them.
 *
 * Everything bought stands on one bill at the foot (`SmithFoot`), below the
 * bench so it never leaves the screen; its one button pays and leaves. The
 * steps that pick a card or a weapon take the whole screen and have their own
 * way back, so the foot steps aside for them.
 *
 * The smith's line stands over his picture until the first touch; a visit that
 * comes back with work on its bill has been greeted already. Holding a
 * face puts what it does in the same place, until the next touch.
 *
 * Owner-UI doctrine: a cap-violating OR unaffordable offer wears the disabled
 * plate AND names its reason out loud (never a silent no-op); on the bench it
 * lies flat, its trade's price turns red, and the face says why aloud.
 */

import React, { useEffect, useMemo, useState } from 'react';
import type { DieGearColor } from '@mechanics';
import { leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';
import { AccessibilityInfo, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { Haptics, ImpactFeedbackStyle } from '@/lib/platform/haptics';

import { LeaveRow } from '@/components/LeaveRow';
import { useDangerInk } from '@/components/slate/dangerInk';
import { BrassPlate } from '@/components/blacksmith/BrassPlate';
import { BENCH_MAX_WIDTH, BENCH_PAD, BENCH_TABS_H, BENCH_TOP_H, benchLayout } from '@/components/blacksmith/bench-layout';
import { SmithBench } from '@/components/blacksmith/SmithBench';
import { SmithBillLines, SmithFoot } from '@/components/blacksmith/SmithBill';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { SlateScene, StoneBox, useSlateInk } from '@/components/people/SlateScene';
import { HeaderStone } from '@/components/village/HeaderStone';
import { CardUpgradePicker } from '@/components/upgrade/CardUpgradePicker';
import { SCREEN_FRAME_INSET, ScreenBg } from '@/components/ScreenBg';
import { Image } from '@/lib/platform/image';
import { UPGRADE_FIGURE, keeperPortrait } from '@/assets/images/keepers';
import { mapBackdropFor } from '@/state/exploration-maps';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import {
    selectBlacksmithVM,
    withBenchTap,
    type BenchTaps,
    type BlacksmithFaceKind,
    type BlacksmithOfferVM,
    type BlacksmithSwapVM,
} from '@/state/presenters/blacksmith.engine';
import {
    BLACKSMITH_CARD_UPGRADE_BACK,
    BLACKSMITH_IRON_BACK,
    BLACKSMITH_IRON_CONFIRM,
    BLACKSMITH_IRON_CONFIRM_TITLE,
    BLACKSMITH_IRON_PICK_HINT,
    BLACKSMITH_IRON_SECTION_LABEL,
    BLACKSMITH_TAB_A11Y,
    BLACKSMITH_TAB_LABELS,
} from '@/state/presenters/blacksmith.copy';
import { boardGlossView, type BoardGlossView, type BoardTermId } from '@/state/combat/keywords';
import { specialFaceText } from '@/state/presenters/equipment-effect-line';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useGround } from '@/theme/slate';

/** The room the foot takes below the bench, in points, until the bench has measured its own. */
const FOOT_H = 146;

/** The smith's cut-out, in points at full size; his picture shows him from the head down. */
const SMITH_W = 428;
const SMITH_H = 640;
/** His size at a picture this tall is 0.8; he shrinks and grows with it between these. */
const SMITH_SCALE = Object.freeze({ per: 182, min: 0.42, max: 0.95 });

type Tab = keyof typeof BLACKSMITH_TAB_LABELS;

/** What a face does is the fight's own glossary's to say. */
const FACE_TERMS: Readonly<Record<BlacksmithFaceKind, BoardTermId>> = Object.freeze({
    BOON: 'boon',
    MANA: 'mana',
    MISS: 'miss',
});

function hapticImpact(style: ImpactFeedbackStyle): void {
    try {
        Haptics.impactAsync(style).catch(() => undefined);
    } catch {
        // Haptics are pure polish — never let them break the screen.
    }
}

/**
 * A single service offer as a brass plate: its label over its price in
 * SHILLINGS, what it buys under it, and, when the
 * offer is refused, the disabled plate and the LOUD reason. Reads one
 * `BlacksmithOfferVM` off the presenter; mounted for the card upgrade and SWAP.
 */
function OfferButton({ offer, onPress }: { offer: BlacksmithOfferVM; onPress: () => void }) {
    const styles = useStyles();
    const ink = useSlateInk();
    return (
        <View style={styles.offerCol}>
            <BrassPlate
                accessibilityLabel={
                    offer.enabled
                        // The forge prices in SHILLINGS, not the combat board's
                        // CONVICTION diamonds.
                        ? `${offer.label} ${offer.color === null ? '' : `the ${offer.color} die `}for ${offer.price} shillings`
                            + (offer.effect ? `: ${offer.effect}` : '')
                        : `${offer.label} unavailable: ${offer.reason}`
                }
                disabled={!offer.enabled}
                label={offer.label}
                onPress={() => {
                    hapticImpact(Haptics.ImpactFeedbackStyle.Medium);
                    onPress();
                }}
                sub={`${offer.price} SHILLINGS`}
                subTestID={`blacksmith-offer-${offer.id}-price`}
                testID={`blacksmith-offer-${offer.id}`}
            />
            {offer.effect.length > 0 && (
                <Text style={[styles.offerEffect, ink?.ground.quiet]} testID={`blacksmith-offer-${offer.id}-effect`}>
                    {offer.effect}
                </Text>
            )}
            {!offer.enabled && (
                <Text style={[styles.offerReason, ink?.ground.quiet]} testID={`blacksmith-offer-${offer.id}-reason`}>
                    {offer.reason}
                </Text>
            )}
        </View>
    );
}

/** What stands over his picture: his own line, or what the face held does. */
function PictureWords({ note, smithLine }: { note: BoardGlossView | null; smithLine: string }) {
    const styles = useStyles();
    const ink = useSlateInk();
    const ground = useGround('people');
    // Slate's own dark behind the words, thinned so his face shows through.
    const scrim = ink && { backgroundColor: `${ground}D9` };
    return (
        <View style={[styles.words, scrim]} pointerEvents="none" testID={note ? 'blacksmith-face-note' : 'blacksmith-greeting'}>
            {note === null ? (
                <Text style={[styles.greeting, ink?.ground.words]} testID="blacksmith-smith-line">{smithLine}</Text>
            ) : (
                <>
                    <Text style={[styles.noteTitle, ink?.ground.title]}>{note.title}</Text>
                    {note.sections.map((section) => (
                        <Text key={section.def} style={[styles.noteText, ink?.ground.words]}>{section.def}</Text>
                    ))}
                    {note.live !== null && <Text style={[styles.noteText, ink?.ground.words]}>{note.live}</Text>}
                </>
            )}
        </View>
    );
}

function SwapRow({ swap, onSwap }: { swap: BlacksmithSwapVM; onSwap: () => void }) {
    const styles = useStyles();
    const ink = useSlateInk();
    return (
        <View style={styles.swap} testID={`blacksmith-swap-${swap.offer.id}`}>
            <View style={styles.swapHead}>
                <Text style={[styles.dieName, ink?.ground.words]}>{swap.name}</Text>
                <Text style={[styles.dieFaces, ink?.ground.quiet]}>{swap.faceSummary}</Text>
            </View>
            <OfferButton offer={swap.offer} onPress={onSwap} />
        </View>
    );
}

/** His picture on the CARD and IRON tabs, which have the room for more of him. */
const PICTURE_TALL_H = 260;

/** The smith from the head down, as much of him as the picture has room for. */
function SmithFigure({ height }: { height: number }) {
    const styles = useStyles();
    const k = Math.max(SMITH_SCALE.min, Math.min(SMITH_SCALE.max, (height / SMITH_SCALE.per) * 0.8));
    return (
        <View style={styles.figure} pointerEvents="none">
            <Image
                accessible={false}
                importantForAccessibility="no"
                source={keeperPortrait('smith')}
                style={{ width: SMITH_W * k, height: SMITH_H * k }}
                contentFit="contain"
                testID="blacksmith-smith"
            />
        </View>
    );
}

export default function BlacksmithScreen() {
    const styles = useStyles();
    const AXM = usePalette();
    const ink = useSlateInk();
    const slate = ink !== null;
    const dangerInk = useDangerInk();
    const slice = useGameState((s) => s.blacksmith);
    const regionPlate = useGameState((s) => mapBackdropFor(s.world?.currentMap?.name));
    const world = useGameState((s) => s.world);
    const player = useGameState((s) => s.player);
    const [taps, setTaps] = useState<BenchTaps>({});
    const vm = useMemo(
        () => selectBlacksmithVM({ blacksmith: slice, world, player }, taps),
        [slice, world, player, taps],
    );
    const actions = useGameActions();
    const router = useRouter();
    const [tab, setTab] = useState<Tab>('dice');
    const [billOpen, setBillOpen] = useState(false);
    const [greeting, setGreeting] = useState((slice?.session?.work.length ?? 0) === 0);
    const [note, setNote] = useState<BoardGlossView | null>(null);
    const screen = useWindowDimensions();
    const [bench, setBench] = useState<{ width: number; height: number } | null>(null);

    useEffect(() => {
        if (!vm.active) leaveScreen(router);
    }, [vm.active, router]);

    // A bill with nothing left on it folds, so the next work doesn't open it over the bench.
    const billEmpty = vm.bill.lines.length === 0;
    useEffect(() => {
        if (billEmpty) setBillOpen(false);
    }, [billEmpty]);

    // Inactive shell — visible for a frame while the router unwinds; never a
    // blank screen.
    if (!vm.active) {
        const cold = (
            <View style={styles.inactiveWrap} testID="blacksmith-inactive">
                <Text style={[styles.inactiveText, ink?.ground.quiet]}>The forge is cold. Nothing keeps you here.</Text>
            </View>
        );
        return slate
            ? <SlateScene screen="people" art="blacksmith" regionPlate={regionPlate}>{cold}</SlateScene>
            : <ScreenBg scrollable={false} art="blacksmith" regionPlate={regionPlate}>{cold}</ScreenBg>;
    }

    const layout = benchLayout(bench?.width ?? screen.width, bench?.height ?? screen.height - FOOT_H);
    const open = billOpen && !billEmpty;
    const tabs: readonly Tab[] = vm.iron === null ? ['dice', 'card'] : ['dice', 'card', 'iron'];

    /** Any touch puts away what stands over his picture. */
    const touched = () => {
        if (greeting) setGreeting(false);
        if (note !== null) setNote(null);
    };

    const workFace = (color: DieGearColor, place: number, verb: 'hone' | 'temper') => {
        touched();
        hapticImpact(Haptics.ImpactFeedbackStyle.Medium);
        const session = slice?.session;
        if (session) setTaps((prev) => withBenchTap(prev, session, color, place));
        if (verb === 'hone') actions.honeBlacksmith(color);
        else actions.temperBlacksmith(color);
    };

    const explainFace = (kind: BlacksmithFaceKind) => {
        const view = boardGlossView([FACE_TERMS[kind]], {
            special: specialFaceText(player?.equipment.weapon?.effect?.special),
        });
        setGreeting(false);
        setNote(view);
        AccessibilityInfo.announceForAccessibility(
            [view.title, ...view.sections.map((x) => x.def), ...(view.live ? [view.live] : [])].join('. '),
        );
    };

    const room = (
        <>
            <View
                style={styles.scrollOuter}
                onStartShouldSetResponderCapture={() => {
                    touched();
                    return false;
                }}
                onLayout={(e) => {
                    const { width, height } = e.nativeEvent.layout;
                    if (vm.phase === 'forging' && height > 0) setBench({ width, height });
                }}
                testID="blacksmith-room"
            >
            {/* A new step of the trade starts at its top, not where the
                anvil was scrolled to. */}
            <ScrollView
                key={vm.phase.startsWith('iron') ? vm.phase : `anvil-${tab}`}
                style={styles.scrollOuter}
                contentContainerStyle={[styles.scroll, vm.phase === 'forging' && styles.scrollForge]}
                testID="blacksmith-scroll"
            >
                {vm.phase === 'forging' && (
                    <View style={styles.forge} testID="blacksmith-forging">
                        <HeaderStone slate={slate} style={styles.topRow} slateStyle={styles.topStone}>
                            <Text style={[styles.eyebrow, ink?.stone.title]}>THE ANVIL</Text>
                            <View
                                style={styles.purse}
                                accessible
                                accessibilityLabel={`${vm.budget} shillings`}
                            >
                                <Text style={[styles.budgetValue, ink?.stone.words]} testID="blacksmith-budget">{vm.budget}</Text>
                                <AxmIcon name="action-coin" size={16} color={ink?.stone.words.color ?? AXM.sulfur} />
                            </View>
                        </HeaderStone>
                        <View style={styles.tabs}>
                            {tabs.map((t) => (
                                <BrassPlate
                                    key={t}
                                    label={BLACKSMITH_TAB_LABELS[t]}
                                    selected={t === tab}
                                    onPress={() => {
                                        touched();
                                        setTab(t);
                                    }}
                                    style={[styles.tab, slate && styles.tabStone]}
                                    accessibilityLabel={BLACKSMITH_TAB_A11Y[t]}
                                    testID={`blacksmith-tab-${t}`}
                                />
                            ))}
                        </View>
                        <View
                            style={[styles.picture, tab === 'dice' ? { height: layout.picture } : styles.pictureTall]}
                            testID="blacksmith-picture"
                        >
                            <View style={styles.frame}>
                                <SmithFigure height={tab === 'dice' ? layout.picture : PICTURE_TALL_H} />
                            </View>
                            {(note !== null || greeting) && <PictureWords note={note} smithLine={vm.smithLine} />}
                        </View>

                        {tab === 'dice' && (
                            <SmithBench
                                dice={vm.dice}
                                trades={vm.trades}
                                layout={layout}
                                onWork={workFace}
                                onExplain={explainFace}
                            />
                        )}

                        {tab === 'card' && vm.cardUpgrade !== null && (
                            <View style={styles.wide} testID="blacksmith-card-upgrade">
                                <OfferButton
                                    offer={vm.cardUpgrade}
                                    onPress={actions.chooseBlacksmithCardUpgrade}
                                />
                            </View>
                        )}

                        {tab === 'iron' && vm.iron !== null && (
                            <View style={styles.wide} testID="blacksmith-iron">
                                <Text style={[styles.sectionLabel, ink?.ground.quiet]}>{BLACKSMITH_IRON_SECTION_LABEL}</Text>
                                <BrassPlate
                                    accessibilityLabel={
                                        vm.iron.enabled
                                            ? `${vm.iron.name} for ${vm.iron.priceLine.toLowerCase()}`
                                            : `${vm.iron.name} unavailable: ${vm.iron.reason}`
                                    }
                                    disabled={!vm.iron.enabled}
                                    label={vm.iron.name}
                                    sub={vm.iron.priceLine}
                                    subTestID="blacksmith-iron-price"
                                    onPress={() => {
                                        hapticImpact(Haptics.ImpactFeedbackStyle.Medium);
                                        actions.chooseBlacksmithIron();
                                    }}
                                    testID="blacksmith-iron-offer"
                                />
                                <Text style={[styles.ironText, ink?.ground.words]} testID="blacksmith-iron-text">{vm.iron.text}</Text>
                                {!vm.iron.enabled && (
                                    <Text style={[styles.offerReason, ink?.ground.quiet]} testID="blacksmith-iron-reason">
                                        {vm.iron.reason}
                                    </Text>
                                )}
                            </View>
                        )}

                        {tab === 'dice' && vm.swaps.length > 0 && (
                            <>
                                <Text style={[styles.sectionLabel, ink?.ground.quiet]}>ON OFFER</Text>
                                {vm.swaps.map((swap) => (
                                    <SwapRow
                                        key={swap.offer.id}
                                        swap={swap}
                                        onSwap={() => actions.swapBlacksmith(swap.offer.id.replace(/^swap:/, ''))}
                                    />
                                ))}
                            </>
                        )}
                    </View>
                )}

                {vm.phase === 'upgrade-pick' && vm.upgradeRows !== null && (
                    <View testID="blacksmith-upgrade-pick">
                        <CardUpgradePicker
                            rows={vm.upgradeRows}
                            priceLine={vm.upgradePriceLine}
                            figure={UPGRADE_FIGURE}
                            onConfirm={(cardId) => actions.pickBlacksmithCardUpgrade(cardId)}
                        />
                        <LeaveRow
                            label={BLACKSMITH_CARD_UPGRADE_BACK}
                            accessibilityLabel="Back to the anvil without upgrading a card"
                            onPress={actions.cancelBlacksmithCardUpgrade}
                            testID="blacksmith-upgrade-back"
                        />
                    </View>
                )}

                {vm.phase === 'iron-pick' && vm.iron !== null && (
                    <StoneBox slate={slate} style={styles.card} testID="blacksmith-iron-pick">
                        <Text style={[styles.cardTitle, ink?.stone.title]}>{vm.iron.name}</Text>
                        {vm.iron.keeperLine !== '' && (
                            <Text style={[styles.smithLine, ink?.stone.words]} testID="blacksmith-iron-line">{vm.iron.keeperLine}</Text>
                        )}
                        <Text style={[styles.body, ink?.stone.words]}>{vm.iron.text}</Text>
                        <Text style={[styles.pickHint, ink?.stone.quiet]}>{BLACKSMITH_IRON_PICK_HINT}</Text>
                        {vm.iron.weapons.map((w) => (
                            <View style={styles.wide} key={`${w.weaponId}:${w.worn}`}>
                                <BrassPlate
                                    accessibilityLabel={`Hand over ${w.name}, ${w.where.toLowerCase()}`}
                                    label={w.name}
                                    sub={w.where}
                                    onPress={() => actions.pickBlacksmithIronWeapon(w.weaponId, w.worn)}
                                    testID={`blacksmith-iron-weapon-${w.weaponId}-${w.worn ? 'worn' : 'satchel'}`}
                                />
                            </View>
                        ))}
                        <LeaveRow
                            label={BLACKSMITH_IRON_BACK}
                            accessibilityLabel="Back to the anvil without trading"
                            onPress={actions.cancelBlacksmithIron}
                            testID="blacksmith-iron-back"
                        />
                    </StoneBox>
                )}

                {vm.phase === 'iron-confirm' && vm.iron !== null && vm.iron.trade !== null && (
                    <StoneBox slate={slate} style={styles.card} testID="blacksmith-iron-confirm">
                        <Text style={[styles.cardTitle, ink?.stone.title]}>{BLACKSMITH_IRON_CONFIRM_TITLE}</Text>
                        <Text style={[styles.body, ink?.stone.words]} testID="blacksmith-iron-confirm-line">
                            {vm.iron.trade.confirmLine}
                        </Text>
                        {vm.iron.trade.landingLine !== '' && (
                            <Text style={[styles.body, ink?.stone.words]} testID="blacksmith-iron-landing">{vm.iron.trade.landingLine}</Text>
                        )}
                        <Text style={[styles.body, ink?.stone.words]}>{vm.iron.text}</Text>
                        <View style={styles.wide}>
                            <BrassPlate
                                accessibilityLabel={vm.iron.trade.confirmLine}
                                label={BLACKSMITH_IRON_CONFIRM}
                                onPress={() => {
                                    hapticImpact(Haptics.ImpactFeedbackStyle.Medium);
                                    actions.confirmBlacksmithIron();
                                }}
                                testID="blacksmith-iron-yes"
                                slate="yes"
                            />
                        </View>
                        <LeaveRow
                            label={BLACKSMITH_IRON_BACK}
                            accessibilityLabel="Back to the anvil without trading"
                            onPress={actions.cancelBlacksmithIron}
                            testID="blacksmith-iron-back"
                        />
                    </StoneBox>
                )}

                {vm.phase === 'card' && vm.refusal !== null && (
                    <StoneBox slate={slate} style={[styles.card, { borderColor: AXM.blood }]} testID="blacksmith-card">
                        <Text style={[styles.cardTitle, { color: AXM.blood }, ink && { color: dangerInk }]} testID="blacksmith-refusal-title">{vm.refusal.title}</Text>
                        <Text style={[styles.body, ink?.stone.words]}>{vm.refusal.body}</Text>
                        <View style={styles.wide}>
                            <BrassPlate
                                accessibilityLabel="Continue"
                                label="HEAR HIM OUT"
                                onPress={actions.continueBlacksmithCard}
                                testID="blacksmith-continue"
                                slate="yes"
                            />
                        </View>
                    </StoneBox>
                )}
            </ScrollView>
            {vm.phase === 'forging' && open && (
                <View style={styles.billOpen} pointerEvents="box-none">
                    <View style={styles.billColumn} testID="blacksmith-bill-column">
                        <SmithBillLines bill={vm.bill} onUndo={actions.undoBlacksmith} />
                    </View>
                </View>
            )}
            </View>
            {vm.phase === 'forging' && (
                <View style={styles.foot}>
                    <SmithFoot
                        bill={vm.bill}
                        open={open}
                        onToggle={() => setBillOpen(!open)}
                        onUndo={actions.undoBlacksmith}
                        onSettle={() => {
                            hapticImpact(Haptics.ImpactFeedbackStyle.Medium);
                            actions.settleBlacksmith();
                        }}
                    />
                </View>
            )}
        </>
    );
    return slate
        ? <SlateScene screen="people" art="blacksmith" regionPlate={regionPlate}>{room}</SlateScene>
        : <ScreenBg scrollable={false} art="blacksmith" regionPlate={regionPlate}>{room}</ScreenBg>;
}

const useStyles = makeStyles((AXM) => ({
    scrollOuter: { flex: 1 },
    // Cap the column so the smith's prose keeps a readable
    // measure on a wide window instead of running edge to edge.
    scroll: {
        padding: BENCH_PAD,
        paddingBottom: 24,
        flexGrow: 1,
        width: '100%',
        maxWidth: BENCH_MAX_WIDTH,
        alignSelf: 'center',
    },
    scrollForge: { paddingBottom: 2 },
    // The bill opened, over the bench and just above its row.
    billOpen: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
    billColumn: { width: '100%', maxWidth: BENCH_MAX_WIDTH, paddingHorizontal: BENCH_PAD },
    // The foot keeps the scroller's column and clears the vignette below it.
    foot: {
        width: '100%',
        maxWidth: BENCH_MAX_WIDTH,
        alignSelf: 'center',
        paddingHorizontal: BENCH_PAD,
        paddingTop: 8,
        paddingBottom: SCREEN_FRAME_INSET,
    },
    forge: { flexGrow: 1 },
    topRow: {
        height: BENCH_TOP_H,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    purse: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    // The heading keeps the bench's reckoned height; the stone adds no padding of its own.
    topStone: { paddingTop: 0, paddingBottom: 0, paddingHorizontal: 14 },
    // Side by side: the row's own sides are named one by one, so these must be too.
    tabStone: { minHeight: BENCH_TABS_H, paddingTop: 0, paddingBottom: 0, paddingLeft: 18, paddingRight: 18 },
    tabs: { flexDirection: 'row', gap: 6, height: BENCH_TABS_H },
    tab: { flex: 1, paddingHorizontal: 8 },
    // Over the strip below it, so words longer than the picture run on past its foot.
    picture: { marginTop: 4, zIndex: 1 },
    frame: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' },
    pictureTall: { height: PICTURE_TALL_H },
    figure: { position: 'absolute', left: 0, right: 0, top: 4, alignItems: 'center' },
    // Dark behind the words, so they read over his face.
    words: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        minHeight: '100%',
        justifyContent: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        backgroundColor: 'rgba(0,0,0,0.78)',
    },
    greeting: {
        fontFamily: TYPE_ROLES.spoken.fontFamily,
        fontSize: 15,
        lineHeight: 21,
        color: AXM.parchment,
        textAlign: 'center',
    },
    noteTitle: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 19, lineHeight: 24, color: AXM.sulfur, textAlign: 'center' },
    noteText: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        lineHeight: 20,
        color: AXM.parchment,
        textAlign: 'center',
    },
    smithLine: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 21,
        lineHeight: 28,
        color: AXM.parchment,
        textAlign: 'center',
        marginBottom: 4,
    },
    eyebrow: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 14,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
    },
    body: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        lineHeight: 22,
        color: AXM.parchment,
        marginBottom: 8,
    },
    budgetValue: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 20, color: AXM.sulfur },
    sectionLabel: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
        marginTop: 6,
        marginBottom: 6,
    },
    pickHint: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 14,
        lineHeight: 20,
        color: AXM.bone,
        textAlign: 'center',
        marginBottom: 8,
    },
    ironText: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        lineHeight: 22,
        color: AXM.parchment,
        textAlign: 'center',
        marginTop: 4,
    },
    dieName: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 19, color: AXM.parchment, letterSpacing: TYPE_ROLES.smallTitle.letterSpacing },
    dieFaces: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.bone, marginTop: 2 },
    swap: { marginTop: 8 },
    swapHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 },
    wide: { marginTop: 8 },
    offerCol: { flex: 1 },
    // What the offer buys, under its plate.
    offerEffect: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 13,
        lineHeight: 18,
        color: AXM.bone,
        marginTop: 4,
        textAlign: 'center',
    },
    offerReason: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 13,
        lineHeight: 18,
        color: AXM.bone,
        marginTop: 4,
        textAlign: 'center',
    },
    card: {
        borderWidth: 2,
        borderColor: AXM.ash,
        backgroundColor: AXM.panelBg,
        padding: 12,
    },
    cardTitle: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 27,
        lineHeight: 32,
        color: AXM.parchment,
        marginBottom: 6,
    },
    inactiveWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
    inactiveText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 18, lineHeight: 25, color: AXM.parchment, opacity: 0.55, textAlign: 'center' },
}));
