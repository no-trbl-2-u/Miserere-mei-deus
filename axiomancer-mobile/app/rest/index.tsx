/**
 * /rest — the rest-choice screen.
 *
 * One irreversible choice of two: REST (free, flat 25% heal) or UPGRADE A
 * CARD (free, one card upgraded on the shared upgrade screen, no heal; its back
 * row returns to both offers until a card is upgraded).
 * Card removal is the village's (`/village`). `resolveMapEvent` consumes the node on entry,
 * before any choice — there is no back-out: no header back, no
 * swipe-dismiss (`gestureEnabled: false` in the root layout), no Android
 * hardware-back (`<HardwareBackHandler>`). After the pick the screen runs
 * dusk to night to dawn with the node's dream line (ET1c) and shows the
 * outcome at dawn; reduced motion lands on the dawn at once. All rules live in
 * `axiomancer-mechanics` (World/RestChoice); this screen renders the
 * presenter VM and dispatches store actions only.
 *
 * When someone comes in the night (World/RestVisit) `<VisitPanel>` stands
 * here, before the dream. A visit with no rest under it (a village's, or one
 * saved before the game closed) is shown here too.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CARRIER_BOOTS_MARKUP, carrierCounters } from '@mechanics';
import { VILLAGE_SHOP_ROUTE } from '@/components/village/useVillageCounter';
import { leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { LeaveRow } from '@/components/LeaveRow';
import { StatBar } from '@/components/StatBar';
import { SlateScene, StoneBox, useSlateInk } from '@/components/people/SlateScene';
import { SlateBar, SlateNo, SlateRow, SlateText, SlateYes } from '@/components/slate';
import { CampfireFrames } from '@/components/rest/CampfireFrames';
import { NightPassing } from '@/components/rest/NightPassing';
import { BootsAskPanel } from '@/components/exploration/BootsAskPanel';
import { bootsAsk } from '@/state/presenters/boots.engine';
import { CardUpgradePicker } from '@/components/upgrade/CardUpgradePicker';
import { BootsFind } from '@/components/exploration/BootsFind';
import { UPGRADE_FIGURE } from '@/assets/images/keepers';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { resolveJuiceMode } from '@/lib/juice/instant';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import {
    selectRestVM,
    type RestChoiceOfferVM,
} from '@/state/presenters/rest.engine';
import {
    REST_CAMP_SHOP_LABEL,
    REST_CHOICE_FREE_LABEL,
    REST_CHOICE_PURSE_LABEL,
    REST_CHOICE_TITLE,
    REST_OUTCOME_CLAIM_LABEL,
    REST_OUTCOME_EYEBROW,
    REST_UPGRADE_BACK_A11Y,
    REST_UPGRADE_BACK_LABEL,
    restOutcomeHealChip,
    restDawnUpgradedChip,
    restCampShopLine,
} from '@/state/presenters/rest.copy';
import { VisitPanel } from '@/components/visit/VisitPanel';
import { selectVisitVM } from '@/state/presenters/visit.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { mixHex } from '@/theme/palette';
import { useTheme } from '@/theme/slate';

/** The Carrier's Boots: the last village's shop, come to the fire. Nothing when the engine brings none. */
function CampShopRow({ onPress }: { onPress: () => void }) {
    const styles = useStyles();
    const slate = useSlateInk() !== null;
    const boots = useGameState((s) => s.boots);
    const lastVillage = useGameState((s) => s.lastVillage);
    const counters = carrierCounters({ boots, lastVillage });
    const [asking, setAsking] = useState(false);
    if (!counters) return null;
    if (asking) {
        return <BootsAskPanel ask={bootsAsk('carrier')} onBack={() => setAsking(false)} onUse={() => { setAsking(false); onPress(); }} />;
    }
    const line = restCampShopLine(counters.villageName, CARRIER_BOOTS_MARKUP);
    if (slate) {
        return (
            <SlateRow
                label={REST_CAMP_SHOP_LABEL}
                detail={line}
                accessibilityLabel={`${REST_CAMP_SHOP_LABEL}. ${line}`}
                onPress={() => setAsking(true)}
                style={styles.campShop}
                testID="rest-camp-shop"
            />
        );
    }
    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`${REST_CAMP_SHOP_LABEL}. ${line}`}
            onPress={() => setAsking(true)}
            style={[styles.offerButton, styles.campShop]}
            testID="rest-camp-shop"
        >
            <Text style={styles.offerLabel}>{REST_CAMP_SHOP_LABEL}</Text>
            <Text style={styles.offerDesc}>{line}</Text>
        </TouchableOpacity>
    );
}

function OfferCard({ offer, onPress }: { offer: RestChoiceOfferVM; onPress: () => void }) {
    const styles = useStyles();
    const AXM = usePalette();
    const ink = useSlateInk();
    const label = offer.enabled
        ? `${offer.label}. ${offer.desc}`
        : `${offer.label} unavailable: ${offer.disabledReason}`;
    const price = offer.price > 0 ? `${offer.price} SHILLINGS` : REST_CHOICE_FREE_LABEL;
    if (ink) {
        const tone = offer.enabled ? 'words' : 'quiet';
        return (
            <View style={styles.offerCol}>
                <SlateRow
                    label={offer.label}
                    accessibilityLabel={label}
                    disabled={!offer.enabled}
                    onPress={onPress}
                    testID={`rest-choice-offer-${offer.id}`}
                    right={<SlateText role="count" size={13} tone={tone}>{price}</SlateText>}
                >
                    <SlateText role="rules" size={14} tone={tone} style={styles.upper}>{offer.desc}</SlateText>
                </SlateRow>
                {!offer.enabled && (
                    <Text style={[styles.offerReason, ink.ground.words]} testID={`rest-choice-offer-${offer.id}-reason`}>
                        {offer.disabledReason}
                    </Text>
                )}
            </View>
        );
    }
    return (
        <View style={styles.offerCol}>
            <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ disabled: !offer.enabled }}
                disabled={!offer.enabled}
                onPress={onPress}
                style={[styles.offerButton, !offer.enabled && styles.offerDisabled]}
                testID={`rest-choice-offer-${offer.id}`}
            >
                <View style={styles.offerHead}>
                    <Text style={[styles.offerLabel, !offer.enabled && { color: AXM.bone }]}>{offer.label}</Text>
                    <Text style={[styles.offerPrice, !offer.enabled && { color: AXM.bone }]}>
                        {price}
                    </Text>
                </View>
                <Text style={styles.offerDesc}>{offer.desc}</Text>
            </TouchableOpacity>
            {!offer.enabled && (
                <Text style={styles.offerReason} testID={`rest-choice-offer-${offer.id}-reason`}>
                    {offer.disabledReason}
                </Text>
            )}
        </View>
    );
}

export default function RestScreen() {
    const styles = useStyles();
    const AXM = usePalette();
    const slice = useGameState((s) => s.rest);
    const world = useGameState((s) => s.world);
    const player = useGameState((s) => s.player);
    const vm = useMemo(() => selectRestVM({ rest: slice, world, player }), [slice, world, player]);
    const visitors = useGameState((s) => s.visitors);
    const visit = useMemo(() => selectVisitVM({ visitors, world, player }), [visitors, world, player]);
    const actions = useGameActions();
    const router = useRouter();
    const ink = useSlateInk();
    const { bars } = useTheme();

    // The night plays only when the pick happens on this mount; a screen that
    // mounts already settled (a resume) opens on the dawn.
    const instant = resolveJuiceMode({ reducedMotion: useReducedMotion() }) === 'instant';
    const [dawned, setDawned] = useState(false);
    const choosing = useRef(false);
    useEffect(() => {
        if (vm.phase === 'offer' || vm.phase === 'upgrade-pick') choosing.current = true;
    }, [vm.phase]);
    const nightPassing = vm.phase === 'outcome' && choosing.current && !dawned && !instant;

    const open = vm.active || visit !== null;
    useEffect(() => {
        if (!open) leaveScreen(router);
    }, [open, router]);

    // Someone came: the panel holds the screen until the visit is closed, then
    // the night passes into the dawn.
    if (visit !== null) return <VisitPanel vm={visit} />;

    // Inactive shell — visible for a frame while the router unwinds; never a
    // blank screen.
    if (!vm.active) {
        const shell = (
            <View style={styles.inactiveWrap} testID="rest-inactive">
                <Text style={[styles.inactiveText, ink?.ground.quiet]}>No fire here. The night moved on.</Text>
            </View>
        );
        return ink
            ? <SlateScene screen="people">{shell}</SlateScene>
            : <SafeAreaView style={styles.safe} edges={['top']}>{shell}</SafeAreaView>;
    }

    const max = Math.max(1, vm.maxHealth);
    // The slate bar draws no words, so the row keeps the name and the numbers, and
    // tints its track when one blow would end it.
    const alarmed = vm.health / max <= 0.25;
    const page = (
            <ScrollView style={[styles.scrollOuter, ink && styles.clear]} contentContainerStyle={styles.scroll}>
                <View style={styles.column} testID="rest-column">
                    {/* The upgrade screen opens on its figure (T, PR #1579): no
                        title and no purse or VITAE box above it. */}
                    {vm.phase !== 'upgrade-pick' && (
                        <>
                            <Text style={[styles.title, ink?.ground.title]} testID="rest-title">{REST_CHOICE_TITLE}</Text>

                            <StoneBox slate={ink !== null} style={styles.purseRow} slateStyle={[styles.purseRow, styles.purseSlate]} testID="rest-purse">
                                <Text style={[styles.purseLabel, ink?.stone.words]}>{REST_CHOICE_PURSE_LABEL}</Text>
                                <Text style={[styles.purseValue, ink?.stone.title]}>{vm.currency}</Text>
                                <View style={styles.vitae}>
                                    {ink ? (
                                        <>
                                            <View style={styles.vitaeWords}>
                                                <SlateText role="eyebrow" size={13}>VITAE</SlateText>
                                                <SlateText role="count" size={13} style={alarmed && styles.alarmWords} testID={alarmed ? 'statbar-value-alarmed' : 'statbar-value'}>
                                                    {`${vm.health}/${max}`}
                                                </SlateText>
                                            </View>
                                            <SlateBar
                                                kind="player"
                                                value={vm.health}
                                                max={max}
                                                height={8}
                                                accessibilityLabel={`VITAE: ${vm.health} out of ${max}, ${Math.round((vm.health / max) * 100)} percent`}
                                                style={alarmed && { backgroundColor: mixHex(bars.player, bars.track, 0.6) }}
                                                testID="rest-vitae"
                                            />
                                        </>
                                    ) : (
                                        <StatBar
                                            value={vm.health}
                                            max={max}
                                            color={AXM.blood}
                                            label="VITAE"
                                            height={8}
                                            alarmAt={0.25}
                                        />
                                    )}
                                </View>
                            </StoneBox>
                        </>
                    )}

                    {vm.phase === 'offer' && (
                        <View style={styles.offerPhase}>
                            <BootsFind />
                            {/* Everything but the two choices sits high; the fire
                              * fills the middle and the choices rest below it. */}
                            {vm.description ? (
                                <Text style={[styles.body, ink?.ground.words]} testID="rest-choice-intro">
                                    {vm.description}
                                </Text>
                            ) : null}
                            <View style={styles.fireWrap}>
                                <CampfireFrames />
                            </View>
                            <View testID="rest-choice-offers">
                                {vm.offers.map((offer) => (
                                    <OfferCard
                                        key={offer.id}
                                        offer={offer}
                                        onPress={() => actions.chooseRestChoiceOffer(offer.id)}
                                    />
                                ))}
                            </View>
                            <CampShopRow onPress={() => router.push(VILLAGE_SHOP_ROUTE)} />
                        </View>
                    )}

                    {vm.phase === 'upgrade-pick' && vm.upgrade !== null && (
                        <View testID="rest-upgrade-pick">
                            <CardUpgradePicker
                                rows={vm.upgrade}
                                figure={UPGRADE_FIGURE}
                                onConfirm={(cardId) => actions.pickRestChoiceUpgrade(cardId)}
                            />
                            {/* #7: the way back to both offers, like the Anvil's back row. */}
                            {ink ? (
                                <SlateNo
                                    label={REST_UPGRADE_BACK_LABEL}
                                    accessibilityLabel={REST_UPGRADE_BACK_A11Y}
                                    onPress={actions.cancelRestChoiceUpgrade}
                                    style={styles.backSlate}
                                    testID="rest-upgrade-back"
                                />
                            ) : (
                                <LeaveRow
                                    label={REST_UPGRADE_BACK_LABEL}
                                    accessibilityLabel={REST_UPGRADE_BACK_A11Y}
                                    onPress={actions.cancelRestChoiceUpgrade}
                                    testID="rest-upgrade-back"
                                />
                            )}
                        </View>
                    )}

                    {nightPassing && (
                        <NightPassing dream={vm.dream} onDone={() => setDawned(true)} />
                    )}

                    {vm.phase === 'outcome' && vm.outcome !== null && !nightPassing && (
                        <StoneBox slate={ink !== null} style={styles.card} testID="rest-outcome">
                            <Text style={[styles.eyebrow, ink?.stone.quiet]}>{REST_OUTCOME_EYEBROW}</Text>
                            <Text style={[styles.cardTitle, { color: AXM.sulfur }, ink?.stone.title]}>{vm.outcome.label}</Text>
                            <View style={styles.chipRow}>
                                {vm.outcome.healed > 0 && (
                                    <Text style={[styles.chip, ink && styles.chipSlate, ink?.stone.words]}>{restOutcomeHealChip(vm.outcome.healed)}</Text>
                                )}
                                {vm.outcome.upgraded !== null && (
                                    <Text style={[styles.chip, ink && styles.chipSlate, ink?.stone.words]} testID="rest-outcome-upgraded">
                                        {restDawnUpgradedChip(vm.outcome.upgraded.fromName)}
                                    </Text>
                                )}
                            </View>
                            {vm.outcome.eliteReturns.map((line, i) => (
                                <Text key={`elite-return-${i}`} style={[styles.eliteReturn, ink?.stone.words]} testID="rest-elite-respawn">
                                    {line}
                                </Text>
                            ))}
                            <CampShopRow onPress={() => router.push(VILLAGE_SHOP_ROUTE)} />
                            {ink ? (
                                <SlateYes
                                    label={REST_OUTCOME_CLAIM_LABEL}
                                    accessibilityLabel="Move on"
                                    onPress={actions.claimRestOutcome}
                                    style={styles.claimSlate}
                                    testID="rest-claim"
                                />
                            ) : (
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    accessibilityLabel="Move on"
                                    onPress={actions.claimRestOutcome}
                                    style={styles.bigButton}
                                    testID="rest-claim"
                                >
                                    <Text style={styles.bigButtonText}>{REST_OUTCOME_CLAIM_LABEL}</Text>
                                </TouchableOpacity>
                            )}
                        </StoneBox>
                    )}
                </View>
            </ScrollView>
    );
    return ink
        ? <SlateScene screen="people">{page}</SlateScene>
        : <SafeAreaView style={styles.safe} edges={['top']}>{page}</SafeAreaView>;
}

/** The rest column's widest extent, in points (the main menu's width). */
export const REST_COLUMN_MAX_WIDTH = 520;

const useStyles = makeStyles((AXM) => ({
    safe: { flex: 1, backgroundColor: HUE.black },
    scrollOuter: { flex: 1, backgroundColor: HUE.black },
    scroll: { padding: 14, paddingBottom: 24, flexGrow: 1 },
    offerPhase: { flexGrow: 1 },
    fireWrap: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
    vitae: { flex: 1 },
    // A phone fills the column edge to edge; a wide window keeps each
    // offer's name beside its price instead of across the screen.
    column: { width: '100%', maxWidth: REST_COLUMN_MAX_WIDTH, alignSelf: 'center', flexGrow: 1 },
    eyebrow: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 14,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
        marginBottom: 4,
    },
    title: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 29,
        lineHeight: 34,
        color: AXM.parchment,
        marginBottom: 10,
    },
    purseRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderWidth: 1,
        borderColor: AXM.ash,
        backgroundColor: HUE.black,
        padding: 8,
        marginBottom: 10,
    },
    // The stone takes the border's place.
    purseSlate: { borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: 24, paddingTop: 14, paddingBottom: 20 },
    vitaeWords: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
    alarmWords: { fontWeight: '700' },
    clear: { backgroundColor: 'transparent' },
    upper: { textTransform: 'uppercase', marginTop: 2 },
    chipSlate: { borderWidth: 0, paddingHorizontal: 0, marginRight: 10 },
    backSlate: { marginTop: 16 },
    claimSlate: { marginTop: 12 },
    purseLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone },
    purseValue: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 16, color: AXM.sulfur },
    body: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        lineHeight: 22,
        color: AXM.parchment,
        marginBottom: 8,
    },
    // The night brings a fought elite back: one quiet line per foe.
    eliteReturn: { fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 15, color: AXM.parchment, lineHeight: 21, marginTop: 8 },
    offerCol: { marginBottom: 8 },
    campShop: { marginTop: 8 },
    offerButton: {
        borderWidth: 2,
        borderColor: AXM.sulfur,
        padding: 10,
        backgroundColor: AXM.bg,
    },
    offerDisabled: { borderColor: AXM.ash, opacity: 0.5 },
    offerHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
    offerLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 20, letterSpacing: TYPE_ROLES.button.letterSpacing, color: AXM.sulfur },
    offerPrice: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.sulfur },
    offerDesc: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 14,
        color: AXM.bone,
        marginTop: 2,
        textTransform: 'uppercase',
    },
    offerReason: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 13,
        lineHeight: 18,
        color: AXM.bone,
        marginTop: 4,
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
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 },
    chip: {
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 14,
        color: AXM.parchment,
        borderWidth: 1,
        borderColor: AXM.ash,
        paddingHorizontal: 5,
        paddingVertical: 2,
    },
    bigButton: {
        borderWidth: 2,
        borderColor: AXM.sulfur,
        marginTop: 12,
        paddingVertical: 10,
        alignItems: 'center',
        backgroundColor: AXM.bg,
    },
    bigButtonText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 21, letterSpacing: TYPE_ROLES.button.letterSpacing, color: AXM.sulfur },
    inactiveWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
    inactiveText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 18, lineHeight: 25, color: AXM.parchment, opacity: 0.55, textAlign: 'center' },
}));
