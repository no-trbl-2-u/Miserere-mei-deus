/**
 * /cache — the loot-cache-choice screen ("The Reliquary"), picture first.
 *
 * One irreversible choice of two: TAKE A CARD (one rolled reward card) or
 * TAKE THE GOODS (a tier-scaled consumable haul + the node's currency).
 * Three moments on one screen (plan 174, the settled shot S-04):
 *
 *   choice  the place the cache was found, edge to edge from the top of the
 *           screen and fading into its black, the closed chest standing in
 *           front, the title and the purse over its top; then the cache's
 *           flavour line and two rows: label, the cache's action line, and a
 *           brass TAKE. Nothing here names a card, an item or a sum.
 *   goods   the same place with the gold hoard where the chest stood, TAKE
 *           THE GOODS, one row per good (icon, name, what it does), the
 *           shillings, and MOVE ON on the brass plate.
 *   card    the same place alone, TAKE A CARD, the one card taken in the one
 *           card face, just above MOVE ON.
 *
 * The place comes from one table by node (`cache-scenes.ts`). A cache with
 * no row keeps the map's plate behind the chest, and today's pictures after
 * the take. The scene takes the height the words leave, between
 * `SCENE_MIN_HEIGHT` and `SCENE_MAX_HEIGHT`, so both TAKE buttons stay on
 * the screen without a scroll.
 *
 * The screen says what you DO, never what you get, until the take: the offer
 * VM carries no reward. A TAKE pays, spends the node and saves in one step, and
 * MOVE ON only closes. Closing the game before the TAKE brings the offer back;
 * on the screen there is no back-out: no header back, no swipe-dismiss (`gestureEnabled: false` in
 * the root layout), no Android hardware-back (`<HardwareBackHandler>`). All
 * rules live in `axiomancer-mechanics` (World/LootCacheChoice); this screen
 * renders the presenter VM and dispatches store actions only. Pictures come
 * from two tables (`assets/images/treasure/cache-pictures.ts` for the chest,
 * hoard and card, `cache-scenes.ts` for the place).
 */

import React, { useContext, useEffect, useMemo } from 'react';
import { leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { cachePicture } from '@/assets/images/treasure/cache-pictures';
import { cacheScene } from '@/assets/images/treasure/cache-scenes';
import { TREASURE_FALLING_COINS } from '@/assets/images/treasure';
import { LaneSeal, SEAL_OVER_LEDGER } from '@/components/card/LaneSeal';
import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { BrassButton } from '@/components/experience/BrassButton';
import { BootsFind } from '@/components/exploration/BootsFind';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import { SlateScene, useSlateInk } from '@/components/people/SlateScene';
import { SlateLight } from '@/components/slate';
import { HeaderStone } from '@/components/village/HeaderStone';
import { ScreenBg } from '@/components/ScreenBg';
import { Image } from '@/lib/platform/image';
import { mapBackdropFor } from '@/state/exploration-maps';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import {
    selectCacheVM,
    type CacheChoiceOfferVM,
    type CacheGoodVM,
} from '@/state/presenters/cache.engine';
import {
    CACHE_CHOICE_TAKE_LABEL,
    CACHE_OUTCOME_CLAIM_LABEL,
    CACHE_OUTCOME_EYEBROW,
    cacheOutcomeCurrencyChip,
    cacheOutcomeItemChip,
    cachePurseLine,
} from '@/state/presenters/cache.copy';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useGround, useInks } from '@/theme/slate';

/** The cache column's widest extent, in points (the rest column's width). */
export const CACHE_COLUMN_MAX_WIDTH = 520;

/** The scene's tallest and shortest height, in points (the status bar's inset comes on top). */
export const SCENE_MAX_HEIGHT = 488;
export const SCENE_MIN_HEIGHT = 200;
/** The scene's height once the take is made, when the goods below it scroll. */
const SCENE_TAKEN_HEIGHT = 240;
/** The dark fade under the title and the purse, below the status bar, in points. */
const TOP_FADE_HEIGHT = 64;
/** The card taken, in the one card face (the Shop's 100:147 ratio). */
const CARD_W = 170;
const CARD_H = Math.round(CARD_W * 1.47);
/** The lane seal on the won card. */
const CARD_SEAL = 36;
/** A good's icon, in points. */
const GOOD_ICON = 40;

/** One choice: its label, the action line the node authored, and a brass TAKE. */
function OfferRow({ offer, first, onPress }: { offer: CacheChoiceOfferVM; first: boolean; onPress: () => void }) {
    const styles = useStyles();
    const ink = useSlateInk();
    const rule = useInks('ground').line;
    return (
        <View style={[styles.offerRow, ink && styles.offerRowStone, !first && styles.offerRule, !first && ink && { borderTopColor: rule }]}>
            <View style={styles.offerText}>
                <Text style={[styles.offerLabel, ink?.ground.title]}>{offer.label}</Text>
                <Text style={[styles.offerAction, ink?.ground.words]} testID={`cache-choice-action-${offer.id}`}>
                    {offer.action}
                </Text>
                {offer.holds !== undefined && (
                    <Text style={[styles.offerHolds, ink?.ground.quiet]} testID={`cache-choice-holds-${offer.id}`}>{offer.holds}</Text>
                )}
            </View>
            <BrassButton
                label={CACHE_CHOICE_TAKE_LABEL}
                place="K-01"
                align="center"
                onPress={onPress}
                accessibilityLabel={[offer.label, offer.action, offer.holds].filter(Boolean).join('. ')}
                style={styles.takeButton}
                testID={`cache-choice-offer-${offer.id}`}
            />
        </View>
    );
}

/** One good taken: its icon, `+ NAME`, and one line saying what it does. */
function GoodRow({ good }: { good: CacheGoodVM }) {
    const styles = useStyles();
    const ink = useSlateInk();
    return (
        <View style={styles.goodRow} testID={`cache-good-${good.itemId}`}>
            <View style={styles.goodIcon}>
                <ItemGlyph category={good.category} sub={good.sub} itemId={good.itemId} size={GOOD_ICON} />
            </View>
            <View style={styles.goodText}>
                <Text style={[styles.goodName, ink?.ground.words]}>{cacheOutcomeItemChip(good.name, good.count)}</Text>
                {good.line !== null && <Text style={[styles.goodLine, ink?.ground.quiet]}>{good.line}</Text>}
            </View>
        </View>
    );
}

/** A vertical fade between the screen black and clear, drawn as SVG: dark at the top edge or at the bottom edge. */
function Fade({ edge, height, strength, testID }: { edge: 'top' | 'bottom'; height: number | `${number}%`; strength: number; testID?: string }) {
    const palette = usePalette();
    const ink = useSlateInk();
    const ground = useGround('reward');
    const black = ink ? ground : palette.bg;
    const id = `cache-fade-${edge}`;
    return (
        <View
            pointerEvents="none"
            testID={testID}
            style={[{ position: 'absolute', left: 0, right: 0, height }, edge === 'top' ? { top: 0 } : { bottom: 0 }]}
        >
            <Svg width="100%" height="100%" preserveAspectRatio="none">
                <Defs>
                    <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={black} stopOpacity={edge === 'top' ? strength : 0} />
                        <Stop offset="1" stopColor={black} stopOpacity={edge === 'top' ? 0 : strength} />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
            </Svg>
        </View>
    );
}

export default function CacheScreen() {
    const styles = useStyles();
    const slice = useGameState((s) => s.cache);
    const player = useGameState((s) => s.player);
    const boots = useGameState((s) => s.boots);
    const nodeId = useGameState((s) => s.world?.currentMap?.currentNode ?? null);
    const regionPlate = useGameState((s) => mapBackdropFor(s.world?.currentMap?.name));
    const vm = useMemo(() => selectCacheVM({ cache: slice, player, boots }), [slice, player, boots]);
    const actions = useGameActions();
    const router = useRouter();
    // Null-safe: the context is null with no SafeAreaProvider (tests, web).
    const inset = useContext(SafeAreaInsetsContext)?.top ?? 0;
    const ink = useSlateInk();
    const slate = ink !== null;
    const ground = useGround('reward');

    useEffect(() => {
        if (!vm.active) leaveScreen(router);
    }, [vm.active, router]);

    // Inactive shell — visible for a frame while the router unwinds; never a
    // blank screen.
    if (!vm.active) {
        const empty = (
            <View style={styles.inactiveWrap} testID="cache-inactive">
                <Text style={[styles.inactiveText, ink?.ground.quiet]}>The hollow is empty. Whatever lay here is gone.</Text>
            </View>
        );
        return slate
            ? <SlateScene screen="reward" art="cache" regionPlate={regionPlate}>{empty}</SlateScene>
            : <ScreenBg scrollable={false} art="cache" regionPlate={regionPlate}>{empty}</ScreenBg>;
    }

    const picture = cachePicture(vm.moment, nodeId);
    const scene = cacheScene(nodeId);
    const outcome = vm.outcome;
    // The place stays through all three moments. With no row the map's plate stands behind the chest and
    // the card moment keeps its own whole picture; with a row the card moment shows the scene alone.
    const behind = scene ?? regionPlate;
    const wholePicture = vm.moment === 'card' && scene === null && picture !== null;
    const showObject = vm.moment !== 'card' && picture !== null;
    const choosing = vm.phase === 'offer';
    const bandStyle = choosing
        ? { flexGrow: 1, flexShrink: 1, flexBasis: 0, minHeight: SCENE_MIN_HEIGHT + inset, maxHeight: SCENE_MAX_HEIGHT + inset }
        : { height: SCENE_TAKEN_HEIGHT + inset };

    const offers = (
        <View testID="cache-choice-offers">
            {/* The cache's own flavour line, then the two choices.
              * Nothing on this screen names a reward. */}
            {vm.description ? (
                <Text style={[styles.flavour, ink && styles.flavourStone, ink?.ground.words]} testID="cache-choice-intro">
                    {vm.description}
                </Text>
            ) : null}
            {vm.offers.map((offer, i) => (
                <OfferRow
                    key={offer.id}
                    offer={offer}
                    first={i === 0}
                    onPress={() => actions.chooseLootCacheChoiceOffer(offer.id)}
                />
            ))}
            {vm.takeBoth !== null && (
                <BrassButton
                    label={vm.takeBoth}
                    place="K-01"
                    align="center"
                    onPress={actions.takeBothLootCacheOffers}
                    accessibilityLabel={vm.takeBoth}
                    testID="cache-choice-both"
                />
            )}
        </View>
    );

    const column = (
            <View style={styles.column} testID="cache-column">
                <View style={[styles.band, bandStyle, { marginTop: -inset }, slate && { backgroundColor: ground }]} testID={`cache-band-${vm.moment}`}>
                    <View style={styles.bandArt} pointerEvents="none">
                        {wholePicture ? (
                            <>
                                <Image source={picture} style={styles.bandWhole} contentFit="cover" transition={0} accessible={false} testID="cache-picture" />
                                {slate && <SlateLight screen="reward" testID="cache-light" />}
                            </>
                        ) : (
                            <>
                                {behind != null && (
                                    <Image
                                        source={behind}
                                        style={scene !== null ? styles.bandWhole : styles.bandFill}
                                        contentFit="cover"
                                        transition={0}
                                        accessible={false}
                                        testID={scene !== null ? 'cache-scene' : undefined}
                                    />
                                )}
                                {/* The light lies on the place alone: the chest keeps its colours. */}
                                {slate && behind != null && <SlateLight screen="reward" testID="cache-light" />}
                                {showObject && (
                                    <>
                                        <View style={styles.chestShadow} testID="cache-shadow" />
                                        <Image
                                            source={picture}
                                            style={styles.bandObject}
                                            contentFit="contain"
                                            transition={0}
                                            accessible={false}
                                            testID="cache-picture"
                                        />
                                    </>
                                )}
                            </>
                        )}
                        <Fade edge="bottom" height="45%" strength={1} testID="cache-fade-bottom" />
                        <Fade edge="top" height={TOP_FADE_HEIGHT + inset} strength={0.85} testID="cache-fade-top" />
                    </View>
                    <HeaderStone slate={slate} style={[styles.topBar, { paddingTop: inset + 12 }]} slateStyle={styles.topBarStone}>
                        <Text style={[styles.eyebrow, ink?.stone.title]} testID="cache-eyebrow">
                            {outcome ? CACHE_OUTCOME_EYEBROW : vm.title}
                        </Text>
                        <Text style={[styles.purse, ink?.stone.words]} testID="cache-purse">{cachePurseLine(vm.purse)}</Text>
                    </HeaderStone>
                </View>

                {/* The choice is never a scroll: the scene gives way instead. */}
                {choosing && (
                    <View style={styles.offersWrap}>
                        <BootsFind />
                        {offers}
                    </View>
                )}

                {!choosing && (
                <ScrollView style={styles.scrollOuter} contentContainerStyle={styles.scroll}>
                    {vm.phase === 'outcome' && outcome !== null && (
                        <View testID="cache-outcome">
                            <Text style={[styles.outcomeLabel, ink?.ground.title]}>{outcome.label}</Text>
                            {outcome.goods.map((good, i) => (
                                <GoodRow key={`${good.itemId}:${i}`} good={good} />
                            ))}
                            {outcome.currency > 0 && (
                                <View style={styles.goodRow} testID="cache-currency">
                                    <View style={styles.goodIcon}>
                                        <Image
                                            source={TREASURE_FALLING_COINS}
                                            style={styles.coins}
                                            contentFit="contain"
                                            transition={0}
                                            accessible={false}
                                        />
                                    </View>
                                    <View style={styles.goodText}>
                                        <Text style={[styles.goodName, ink?.ground.words]}>{cacheOutcomeCurrencyChip(outcome.currency)}</Text>
                                    </View>
                                </View>
                            )}
                            {outcome.card !== null && (
                                <View style={styles.cardWrap} testID="cache-outcome-card">
                                    <View>
                                        <CombatCardFace card={outcome.card} width={CARD_W} height={CARD_H} />
                                        <LaneSeal laneId={outcome.held?.laneId} size={CARD_SEAL} count={outcome.held?.count} countSide="right" label={outcome.held?.line} style={styles.cardSeal} />
                                    </View>
                                </View>
                            )}
                        </View>
                    )}
                </ScrollView>
                )}

                {vm.phase === 'outcome' && outcome !== null && (
                    <View style={styles.footer}>
                        <BrassButton
                            label={CACHE_OUTCOME_CLAIM_LABEL}
                            place="K-01"
                            align="center"
                            onPress={actions.claimLootCacheChoiceOutcome}
                            accessibilityLabel="Move on"
                            testID="cache-claim"
                            slate="yes"
                        />
                    </View>
                )}
            </View>
    );
    return slate
        ? <SlateScene screen="reward">{column}</SlateScene>
        : <ScreenBg scrollable={false}>{column}</ScreenBg>;
}

const useStyles = makeStyles((AXM) => ({
    // A phone fills the column edge to edge; a wide window keeps the screen a column.
    column: { flex: 1, width: '100%', maxWidth: CACHE_COLUMN_MAX_WIDTH, alignSelf: 'center' },
    // The scene, edge to edge from the top of the screen; the title and the purse sit over it.
    band: { width: '100%', backgroundColor: AXM.bg, overflow: 'hidden' },
    bandArt: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    topBar: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: 10,
        paddingHorizontal: 14,
        paddingBottom: 12,
    },
    topBarStone: { paddingHorizontal: 14 },
    eyebrow: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 16,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.parchment,
        flexShrink: 1,
    },
    purse: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 14, color: AXM.sulfur },
    bandWhole: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    bandFill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.55 },
    // The chest, or the hoard where it stood, in front of the place and clear of the bottom fade's black.
    bandObject: { position: 'absolute', alignSelf: 'center', bottom: '16%', width: '56%', height: '44%' },
    // A soft pool under the chest's foot, so the cut-out sits on the ground and does not float.
    chestShadow: {
        position: 'absolute',
        bottom: '15%',
        alignSelf: 'center',
        width: '34%',
        height: 14,
        borderRadius: 999,
        backgroundColor: HUE.black,
        opacity: 0.5,
        shadowColor: HUE.black,
        shadowOpacity: 1,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 0 },
    },
    offersWrap: { flexShrink: 0, paddingHorizontal: 14, paddingBottom: 16 },
    scrollOuter: { flex: 1 },
    scroll: { padding: 14, paddingBottom: 16, flexGrow: 1 },
    flavour: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 17,
        lineHeight: 24,
        color: AXM.parchment,
        textAlign: 'center',
        marginVertical: 12,
    },
    offerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
    // Stone parts stand taller than brass ones; the rows give the room back, so the choice still fits unscrolled.
    offerRowStone: { paddingVertical: 8 },
    flavourStone: { marginVertical: 6 },
    offerRule: { borderTopWidth: 1, borderTopColor: AXM.ash },
    offerText: { flex: 1, flexShrink: 1 },
    offerLabel: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 23,
        lineHeight: 29,
        color: AXM.sulfur,
    },
    // What you do for this choice, in the scene's own voice: not a reward.
    offerAction: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 16,
        lineHeight: 22,
        color: AXM.parchment,
        marginTop: 3,
    },
    offerHolds: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 16,
        lineHeight: 22,
        color: AXM.sulfur,
        marginTop: 3,
    },
    takeButton: { width: 120 },
    outcomeLabel: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 31,
        lineHeight: 38,
        color: AXM.parchment,
        textAlign: 'center',
        marginVertical: 10,
    },
    goodRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8, paddingHorizontal: 10 },
    goodIcon: { width: 48, alignItems: 'center', justifyContent: 'center' },
    coins: { width: 44, height: 44 },
    goodText: { flex: 1 },
    goodName: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 21,
        lineHeight: 27,
        color: AXM.parchment,
    },
    goodLine: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 16,
        lineHeight: 22,
        color: AXM.bone,
        marginTop: 2,
    },
    cardWrap: { alignItems: 'center', marginTop: 4 },
    // Half off the card's right edge, never under its foot, where the scroll ends.
    cardSeal: { position: 'absolute', right: -CARD_SEAL / 2, bottom: SEAL_OVER_LEDGER },
    footer: { paddingHorizontal: 14, paddingTop: 6, paddingBottom: 18 },
    inactiveWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
    inactiveText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 18, lineHeight: 25, color: AXM.parchment, opacity: 0.55, textAlign: 'center' },
}));
