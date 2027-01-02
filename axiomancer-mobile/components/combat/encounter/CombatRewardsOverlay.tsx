/**
 * The post-combat card draft. After a won combat the player adds
 * ONE of three offered cards to their persistent deck, or keeps the deck lean.
 *
 *  1. REAL CARD FACES. The tiles render `CombatCardFace` off a real
 *     `CombatCardVM` — byte-identical to the face the card will
 *     show in hand. A card you are committing to for the rest of the run must
 *     be readable BEFORE you commit, so a second tap on the selected tile
 *     opens a full inspect (the hazard `RewardsOverlay`'s
 *     `hazard-card-preview` pattern): the large face, its keyword
 *     definitions, and the flavor. The first tap only selects, so taking a
 *     card is two taps: the tile, then TAKE CARD (Phase TQ1).
 *
 *  2. SKIP IS A CHOICE, not an escape hatch. It is styled as a peer of TAKE,
 *     not a greyed-out afterthought. The Threadbare Office exists to teach
 *     that a lean deck draws its good cards more often. The panel prints no
 *     small print: no eyebrow, no note under TAKE NOTHING or TAKE CARD. Its
 *     one line under the title names the lane set that fills a slot. The
 *     elite UPGRADE INSTEAD button keeps its own note.
 *
 * After an elite fight the draft carries a second option (Phase UP1f): one
 * upgrade of a card the player owns, drawn at random by the engine. UPGRADE
 * INSTEAD swaps the panel to the shared upgrade screen (`CardUpgradePicker`)
 * with that one card, so the player reads NOW, AFTER and the locked slot
 * before committing; BACK returns to the cards.
 *
 * Rarity is never colour-only: the draft is the one moment the player compares
 * three cards and keeps one for the rest of the run. Each tile carries the
 * rarity-tinted frame and a printed rarity word beneath the face, and the
 * shared `CombatCardFace` says the band to a screen reader. The rarity hexes
 * live only in `card-rarity.engine.ts`.
 *
 * The seal on a tile carries a number: how many cards of that lane the deck
 * holds now. Holding it says so in words, over the tiles beside it.
 */

import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';

import { CardKeywordLedger, ledgerMaxHeight } from '@/components/card/CardKeywordLedger';
import { LaneSeal, SEAL_WORDS_W } from '@/components/card/LaneSeal';
import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { MARK_OVERHANG_LARGE } from '@/components/combat/encounter/FreeFaceMark';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { useLook } from '@/components/experience/looks';
import { legibleInk } from '@/components/card/slate-face';
import { useSlateEnding } from '@/components/combat/encounter/slate-ending';
import { SlateNo, SlatePanel, SlateRow, SlateYes } from '@/components/slate';
import { PINNED_CONTINUE_ROW, PINNED_CONTINUE_SCROLL, usePinnedFoot } from '@/components/combat/encounter/pinned-continue';
import { SpoilsButton } from '@/components/combat/encounter/SpoilsButton';
import { OFFER_FRAME_BORDER, OFFER_FRAME_PAD, OFFER_TILE_CHROME, SPOILS_INK, VELLUM_OFFER_H, VELLUM_OFFER_W, VELLUM_PANEL_PAD } from '@/components/combat/encounter/spoils-ink';
import { CardUpgradePicker } from '@/components/upgrade/CardUpgradePicker';
import { UPGRADE_FIGURE } from '@/assets/images/keepers';
import type { CombatCardVM } from '@/state/presenters/combat-encounter.engine';
import type { CardUpgradeRowVM } from '@/state/presenters/card-upgrade.engine';
import { BootsAskPanel } from '@/components/exploration/BootsAskPanel';
import { bootsAsk } from '@/state/presenters/boots.engine';
import { BOOTS_MISSED_OFFER } from '@/state/presenters/boots.copy';
import { BrassButton } from '@/components/experience/BrassButton';
import {
    ELITE_UPGRADE_BACK_LABEL,
    ELITE_UPGRADE_OPEN_LABEL,
    GAMBLER_RETHROW_LABEL,
    GAMBLER_RETHROW_NOTE,
    SPOILS_OFFER_TITLE,
    SPOILS_SKIP_A11Y,
    SPOILS_SKIP_LABEL,
    SPOILS_TAKE_A11Y,
    SPOILS_TAKE_LABEL,
    SPOILS_TILE_HINT,
    eliteUpgradeNote,
} from '@/state/presenters/combat-reward.copy';
// The ONE mobile source for the rarity band: the draft frame and the face's
// pips both read `RARITY_COLOR`, so they cannot drift apart.
import { upgradePhrase } from '@/state/presenters/card-upgrade.copy';
import { rarityFor, RARITY_LABEL, RARITY_COLOR } from '@/state/presenters/card-rarity.engine';
import { cardLane, heldLane } from '@/state/presenters/lane-set.engine';

/** Offer-tile face size. Smaller than the hand card (three must fit a phone
 *  width side by side) but the SAME face component at the same aspect. */
/** The offer row's two brass plates share a phone width: their labels run smaller than a lone plate's. */
const GROUND_BTN_LABEL_SIZE = 15;
const OFFER_W = 100;
const OFFER_H = 147;
/** The lane seal on a tile's lower right corner: clear of the rarity word and of the buttons under the row. */
const OFFER_SEAL = 30;
const VELLUM_OFFER_SEAL = 26;
/** How far a seal hangs over its tile's right side, and the space between tiles. */
const SEAL_OVERHANG = 6;
const OFFER_GAP = 8;
/** The least room between a seal's held words and the screen's left edge. */
const WORDS_MARGIN = 4;
/** Slate: one frame a card, the card's own. The tiles take the width the second outline had. */
const SLATE_OFFER_GAP = 10;
const SLATE_PANEL_W = 420;
const SLATE_PANEL_PAD = 12;
/** In a stone panel the row keeps its narrow width, three to a short phone. */
const SLATE_NARROW_W = 86;
/** How far the picked card is raised. */
const SLATE_LIFT = 10;
/** Inspect-preview face size. */
const PREVIEW_W = 208;
const PREVIEW_H = 305;

/** A button on the vellum plate when P-04 wears it, else today's bordered one. */
function PlateButton({ plain, vellumStyle, children, accessibilityLabel, ...rest }: PressableProps & { accessibilityLabel: string; plain: StyleProp<ViewStyle>; vellumStyle?: StyleProp<ViewStyle> }) {
    // The offer's buttons (P-04) read their look from the table, so flipping the
    // place to normal restores today's code path.
    const vellum = useLook('P-04') === 'vellum';
    if (vellum) return <SpoilsButton accessibilityLabel={accessibilityLabel} {...rest} style={vellumStyle}>{children as React.ReactNode}</SpoilsButton>;
    return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} {...rest} style={plain}>{children as React.ReactNode}</Pressable>;
}

/** How far right a tile's held words move, so that they start on the screen: the row is centred on it. */
function wordsShiftFor(index: number, tiles: number, screenW: number, vellum: boolean, slateW: number | null): number {
    // A slate tile is its card alone: no frame round it.
    const tile = slateW ?? (vellum ? VELLUM_OFFER_W : OFFER_W) + OFFER_TILE_CHROME;
    const gap = slateW !== null ? SLATE_OFFER_GAP : vellum ? 0 : OFFER_GAP;
    const rowLeft = (screenW - (tiles * tile + (tiles - 1) * gap)) / 2;
    const sealRight = rowLeft + index * (tile + gap) + tile - (slateW !== null ? 0 : OFFER_FRAME_BORDER) + (vellum ? 0 : SEAL_OVERHANG);
    return Math.max(0, WORDS_MARGIN + SEAL_WORDS_W - sealRight);
}

export function CombatRewardsOverlay({
    offers,
    deck,
    onPick,
    upgradeRows = null,
    onUpgrade,
    onRethrow,
    laneLine = null,
    ground = false,
    header = null,
}: {
    offers: CombatCardVM[];
    /** The deck's card ids before this offer (`buildCombatDeck`), which each seal counts its lane in. */
    deck: readonly string[];
    onPick: (cardId: string | null) => void;
    /** The elite reward's upgrade, as the shared picker's rows (one card);
     *  null or empty hides the option. */
    upgradeRows?: readonly CardUpgradeRowVM[] | null;
    /** Commits the upgrade of `cardId`, from the shared picker's confirm. */
    onUpgrade?: (cardId: string) => void;
    /** The Gambler's Boots, when they can act on this draft (ground only). */
    onRethrow?: () => void;
    /** The lane set behind the first offers, under the title. */
    laneLine?: string | null;
    /** A won fight's offer (the victory screen, `/card-reward`): the screen's
     *  dark ground, no vellum, the page scrolling under `header`, and the
     *  buttons on the brass plate at the screen's foot, always in view. */
    ground?: boolean;
    /** What stands above the offer on the ground (the victory screen's top). */
    header?: React.ReactNode;
}) {
    const AXM = usePalette();
    const styles = useStyles();
    const [picked, setPicked] = useState<string | null>(null);
    // The Gambler's Boots ask before the offer is thrown back.
    const [asking, setAsking] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const [upgrading, setUpgrading] = useState(false);
    const [heldTile, setHeldTile] = useState<string | null>(null);
    const { width: screenW, height: screenH } = useWindowDimensions();
    const previewCard = preview ? offers.find((o) => o.cardId === preview) ?? null : null;
    // The offer panel (P-03) and its buttons (P-04), from the same table.
    const vellumPanel = useLook('P-03') === 'vellum';
    const vellumButtons = useLook('P-04') === 'vellum';
    const v = vellumPanel && !ground;
    const vb = vellumButtons && !ground;
    const slate = useSlateEnding();
    // The offer stands on the ground after a fight, and on a stone panel elsewhere.
    const ink = slate && (ground ? slate.ground : slate.stone);
    const under = slate && (ground ? slate.page : slate.theme.stone.face);
    // A panel leaves the row its narrow tiles, whichever stone or vellum it is.
    const compact = v || (!!slate && !ground);
    const slateW = !slate ? null : ground
        ? Math.floor((Math.min(screenW, SLATE_PANEL_W) - SLATE_PANEL_PAD * 2 - SLATE_OFFER_GAP * (offers.length - 1)) / Math.max(3, offers.length))
        : SLATE_NARROW_W;
    const faceW = slateW ?? (compact ? VELLUM_OFFER_W : OFFER_W);
    const faceH = slateW !== null ? Math.round((slateW * OFFER_H) / OFFER_W) : compact ? VELLUM_OFFER_H : OFFER_H;
    const lift = usePinnedFoot();
    const upgradeRow = upgradeRows && upgradeRows.length > 0 && onUpgrade ? upgradeRows[0] : null;

    if (upgrading && upgradeRow && onUpgrade) {
        if (slate) {
            // No box: the upgrade screen draws its own parts straight on the ground.
            return (
                <View style={[styles.backdrop, { backgroundColor: slate.page }]} testID="combat-rewards">
                    <ScrollView style={styles.upgradeScroll} contentContainerStyle={styles.upgradeScrollContent} testID="combat-reward-upgrade-scroll">
                        <View testID="combat-reward-upgrade-sheet">
                            <CardUpgradePicker rows={[upgradeRow]} figure={UPGRADE_FIGURE} onConfirm={onUpgrade} />
                            <SlateNo label={ELITE_UPGRADE_BACK_LABEL} accessibilityLabel="Back to the offered cards" onPress={() => setUpgrading(false)} style={styles.upgradeBackSlate} testID="combat-reward-upgrade-back" />
                        </View>
                    </ScrollView>
                </View>
            );
        }
        return (
            // A solid ground: the fight's VITAE bar does not show through above
            // the upgrade screen (T, PR #1579).
            <View style={[styles.backdrop, { backgroundColor: AXM.bg }]} testID="combat-rewards">
                {/* The string of beads is taller than a short phone's overlay
                    (figure, pair, wheel, HOLD): the sheet scrolls so HOLD and
                    BACK are always reachable. */}
                <ScrollView
                    style={styles.upgradeScroll}
                    contentContainerStyle={styles.upgradeScrollContent}
                    testID="combat-reward-upgrade-scroll"
                >
                <View style={[styles.panel, styles.upgradePanel, { borderColor: AXM.sulfur }]} testID="combat-reward-upgrade-sheet">
                    <CardUpgradePicker rows={[upgradeRow]} figure={UPGRADE_FIGURE} onConfirm={onUpgrade} />
                    <Pressable
                        onPress={() => setUpgrading(false)}
                        testID="combat-reward-upgrade-back"
                        accessibilityRole="button"
                        accessibilityLabel="Back to the offered cards"
                        style={[styles.btn, styles.upgradeBack, { borderColor: AXM.ash }]}
                    >
                        <Text style={[styles.btnText, { color: AXM.bone }]}>{ELITE_UPGRADE_BACK_LABEL}</Text>
                    </Pressable>
                </View>
                </ScrollView>
            </View>
        );
    }

    const inside = (
            <>
                {v && <KitBackdrop piece="modal-panel-vellum" />}
                <Text style={[styles.title, v && styles.vBody, !laneLine && styles.titleGap, ink && { color: ink.title }, !!slate && ground && styles.slateHeading]}>{SPOILS_OFFER_TITLE}</Text>
                {laneLine ? (
                    <Text style={[styles.laneLine, v && styles.vBody, ink && { color: ink.words }, !!slate && ground && styles.slateHeading]} testID="combat-reward-lane-line">{laneLine}</Text>
                ) : null}

                <View style={[styles.offerRow, compact && styles.vOfferRow, !!slate && styles.slateOfferRow]}>
                    {offers.map((card, index) => {
                        const on = picked === card.cardId;
                        // The rarity signals on one tile: the FRAME COLOUR (this
                        // border, unless the tile is selected — selection owns
                        // the gold) and the NAMED LABEL (the caption below).
                        const band = rarityFor(card);
                        const rarityColor = RARITY_COLOR[band];
                        const pickInk = slate ? slate.theme.gold.fill : v ? SPOILS_INK.accent : AXM.sulfur;
                        const wordInk = ink && under ? legibleInk(rarityColor, ink.words, under, 4.5) : v ? SPOILS_INK.body : rarityColor;
                        const lane = cardLane(card.cardId);
                        const held = heldLane(card.cardId, deck);
                        // First tap selects; a tap on the selected tile reads it.
                        const tap = () => (on ? setPreview(card.cardId) : setPicked(card.cardId));
                        return (
                            <Pressable
                                key={card.cardId}
                                onPress={tap}
                                testID={`combat-reward-${card.cardId}`}
                                accessibilityRole="button"
                                accessibilityState={{ selected: on }}
                                accessibilityLabel={`${[card.name, RARITY_LABEL[band], upgradePhrase(card.cardId), lane?.name, `${card.stance} card`].filter(Boolean).join(', ')}. ${card.detail.outcomeLine}.${card.face.freeFace && !card.face.isGlobal ? ` Free: ${card.face.freeHeroText}.` : ''}${held ? ` ${held.line}.` : ''} ${SPOILS_TILE_HINT}${on ? ', selected' : ''}`}
                                style={[
                                    styles.offerFrame,
                                    {
                                        borderColor: on ? pickInk : rarityColor,
                                        backgroundColor: on ? (slate ? `${slate.theme.gold.fill}29` : v ? 'rgba(110,26,16,0.14)' : 'rgba(212,192,38,0.16)') : 'transparent',
                                        transform: [{ translateY: on ? (slate ? -SLATE_LIFT : -6) : 0 }],
                                        // The held words run over the tiles beside this one.
                                        zIndex: heldTile === card.cardId ? 1 : 0,
                                    },
                                    !!slate && styles.slateTile,
                                ]}
                            >
                                <View>
                                    {/* The picked card's gold edge lies round it, behind it, so its marks stay whole; it moves nothing. */}
                                    {slate && on && <View pointerEvents="none" style={[styles.slateEdge, { borderColor: slate.theme.gold.fill }]} testID={`combat-reward-edge-${card.cardId}`} />}
                                    <CombatCardFace card={card} width={faceW} height={faceH} />
                                </View>
                                {/* The NAMED LABEL signal. The 100pt offer face is
                                    too narrow to print the word in its own name
                                    band, and this is the one screen where the
                                    player is choosing BETWEEN cards — the band
                                    has to be a word here, not a hue to decode. */}
                                <Text
                                    style={[styles.offerRarity, { color: wordInk }, v && styles.vRarity]}
                                    numberOfLines={1}
                                    allowFontScaling={false}
                                    testID={`combat-reward-rarity-${card.cardId}`}
                                >
                                    {RARITY_LABEL[band].toUpperCase()}
                                </Text>
                                <LaneSeal
                                    laneId={held?.laneId}
                                    size={compact ? VELLUM_OFFER_SEAL : OFFER_SEAL}
                                    count={held?.count}
                                    label={held?.line}
                                    wordsShift={wordsShiftFor(index, offers.length, screenW, compact && !slate, slateW)}
                                    onHold={(h) => setHeldTile(h ? card.cardId : null)}
                                    onPress={tap}
                                    style={compact ? styles.vSeal : styles.seal}
                                />
                                {on && !slate && (
                                    <View style={[styles.pickedBadge, { backgroundColor: pickInk }]}>
                                        <Text style={[styles.pickedBadgeText, v && { color: AXM.parchment }]}>✓</Text>
                                    </View>
                                )}
                            </Pressable>
                        );
                    })}
                </View>

                {!ground && slate && (
                <>
                <View style={styles.btnRow} testID="combat-rewards-buttons">
                    <SlateNo label={SPOILS_SKIP_LABEL} accessibilityLabel={SPOILS_SKIP_A11Y} onPress={() => onPick(null)} style={styles.slateAnswer} testID="combat-reward-skip" />
                    <SlateYes label={SPOILS_TAKE_LABEL} size={GROUND_BTN_LABEL_SIZE} accessibilityLabel={SPOILS_TAKE_A11Y} disabled={!picked} onPress={() => onPick(picked)} style={styles.slateAnswer} testID="combat-reward-confirm" />
                </View>
                {upgradeRow && (
                    <SlateRow
                        label={ELITE_UPGRADE_OPEN_LABEL}
                        detail={eliteUpgradeNote(upgradeRow.name)}
                        accessibilityLabel={`Upgrade ${upgradeRow.name} instead of taking a card`}
                        onPress={() => setUpgrading(true)}
                        style={styles.groundUpgrade}
                        testID="combat-reward-upgrade-open"
                    />
                )}
                </>
                )}

                {!ground && !slate && (
                <>
                <View style={styles.btnRow} testID="combat-rewards-buttons">
                    <PlateButton
                        plain={[styles.btn, { borderColor: AXM.bone }]}
                        onPress={() => onPick(null)}
                        testID="combat-reward-skip"
                        accessibilityRole="button"
                        accessibilityLabel={SPOILS_SKIP_A11Y}
                    >
                        <Text style={[styles.btnText, { color: vb ? SPOILS_INK.body : AXM.parchment }, vb && styles.vBtnText]}>{SPOILS_SKIP_LABEL}</Text>
                    </PlateButton>
                    <PlateButton
                        plain={[styles.btn, { borderColor: picked ? AXM.sulfur : AXM.ash, opacity: picked ? 1 : 0.55 }]}
                        disabled={!picked}
                        onPress={() => onPick(picked)}
                        testID="combat-reward-confirm"
                        accessibilityRole="button"
                        accessibilityState={{ disabled: !picked }}
                        accessibilityLabel={SPOILS_TAKE_A11Y}
                    >
                        <Text style={[styles.btnText, { color: vb ? (picked ? SPOILS_INK.accent : SPOILS_INK.body) : (picked ? AXM.sulfur : AXM.bone) }, vb && styles.vBtnText]}>{SPOILS_TAKE_LABEL}</Text>
                    </PlateButton>
                </View>

                {upgradeRow && (
                    <PlateButton
                        plain={[styles.btn, styles.upgradeOpen, { borderColor: AXM.sulfur }]}
                        vellumStyle={styles.vUpgradeOpen}
                        onPress={() => setUpgrading(true)}
                        testID="combat-reward-upgrade-open"
                        accessibilityRole="button"
                        accessibilityLabel={`Upgrade ${upgradeRow.name} instead of taking a card`}
                    >
                        <Text style={[styles.btnText, { color: vb ? SPOILS_INK.accent : AXM.sulfur }, vb && styles.vBtnText]}>{ELITE_UPGRADE_OPEN_LABEL}</Text>
                        <Text style={[styles.btnNote, vb && styles.vBtnNote]}>{eliteUpgradeNote(upgradeRow.name)}</Text>
                    </PlateButton>
                )}
                </>
                )}
            </>
    );
    const panel = slate && !ground ? (
        <SlatePanel style={[styles.vPanel, styles.stonePanel]} testID="combat-rewards-panel">{inside}</SlatePanel>
    ) : (
        <View style={ground ? styles.groundPanel : v ? styles.vPanel : [styles.panel, { borderColor: AXM.sulfur }]} testID="combat-rewards-panel">
            {inside}
        </View>
    );


    // The ground's foot: the column's last row, outside the scroll, so the
    // buttons are in view however long the page above them is.
    const groundFoot = (
        <View style={[styles.groundFoot, lift]} testID="combat-rewards-foot">
            <View style={styles.groundFootColumn}>
                <View style={styles.groundBtnRow}>
                    <BrassButton
                        slate="no"
                        label={SPOILS_SKIP_LABEL}
                        align="center"
                        onPress={() => onPick(null)}
                        testID="combat-reward-skip"
                        accessibilityLabel={SPOILS_SKIP_A11Y}
                        style={styles.groundBtn}
                        labelSize={GROUND_BTN_LABEL_SIZE}
                    />
                    <BrassButton
                        slate="yes"
                        label={SPOILS_TAKE_LABEL}
                        align="center"
                        disabled={!picked}
                        onPress={() => onPick(picked)}
                        testID="combat-reward-confirm"
                        accessibilityLabel={SPOILS_TAKE_A11Y}
                        style={styles.groundBtn}
                        // The gold block keeps its own size, beside words it can match.
                        labelSize={slate ? undefined : GROUND_BTN_LABEL_SIZE}
                    />
                </View>
                {upgradeRow && (
                    <BrassButton
                        label={ELITE_UPGRADE_OPEN_LABEL}
                        detail={eliteUpgradeNote(upgradeRow.name)}
                        align="center"
                        onPress={() => setUpgrading(true)}
                        testID="combat-reward-upgrade-open"
                        accessibilityLabel={`Upgrade ${upgradeRow.name} instead of taking a card`}
                        style={styles.groundUpgrade}
                    />
                )}
                {onRethrow && (
                    <BrassButton
                        label={GAMBLER_RETHROW_LABEL}
                        detail={GAMBLER_RETHROW_NOTE}
                        align="center"
                        onPress={() => setAsking(true)}
                        testID="combat-reward-rethrow"
                        accessibilityLabel={`${GAMBLER_RETHROW_LABEL}: ${GAMBLER_RETHROW_NOTE}`}
                        style={styles.groundUpgrade}
                    />
                )}
            </View>
        </View>
    );

    const previewLayer = (
        <>
            {asking && onRethrow && (
                <View style={styles.previewOverlay}>
                    <BootsAskPanel
                        ask={bootsAsk('gambler', [BOOTS_MISSED_OFFER])}
                        onBack={() => setAsking(false)}
                        onUse={() => { setAsking(false); setPicked(null); onRethrow(); }}
                    />
                </View>
            )}
            {/* tap-to-inspect — the FULL face plus its keyword definitions, so
                nothing is committed to the run unread. */}
            {previewCard && (
                <View style={styles.previewOverlay} testID="combat-reward-preview">
                    <View style={styles.previewColumn}>
                    <CardKeywordLedger
                        keywords={previewCard.detail.keywords}
                        maxHeight={ledgerMaxHeight(screenH)}
                        testID="combat-reward-preview-keywords"
                    />
                    <PreviewPanel slate={!!slate} borderColor={previewCard.face.categoryColor}>
                        <ScrollView contentContainerStyle={styles.previewScroll} testID="combat-reward-preview-scroll">
                            <CombatCardFace card={previewCard} width={PREVIEW_W} height={PREVIEW_H} large />
                            {/* The face carries only KEYWORD · value, so the preview states the two plays itself —
                                "nothing is committed to the run unread" still has to hold. */}
                            <View style={[styles.previewPlays, slate && { borderTopColor: slate.stone.line }]}>
                                <Text style={[styles.previewPlayLine, slate && { color: slate.stone.words }]}>
                                    <Text style={[styles.previewPlayTag, slate && { color: slate.stone.quiet }]}>◇ NO DIE  </Text>
                                    {previewCard.detail.freePill}
                                </Text>
                                <Text style={[styles.previewPlayLine, slate && { color: slate.stone.words }]}>
                                    <Text style={[styles.previewPlayTag, { color: slate ? legibleInk(previewCard.face.categoryColor, slate.stone.words, slate.theme.stone.face, 4.5) : previewCard.face.categoryColor }]}>◆ +DIE  </Text>
                                    {previewCard.detail.diePaidLine ?? previewCard.detail.outcomeLine}
                                </Text>
                            </View>
                            {previewCard.flavor ? (
                                <Text style={[styles.previewFlavor, slate && { color: slate.stone.quiet }]} testID="combat-reward-preview-flavor">{previewCard.flavor}</Text>
                            ) : null}
                        </ScrollView>
                        {slate ? (
                        <View style={styles.previewActions}>
                            <SlateNo label="BACK" accessibilityLabel="Back to the offers" onPress={() => setPreview(null)} style={styles.slateAnswer} testID="combat-reward-preview-close" />
                            <SlateYes label="CHOOSE THIS" size={18} accessibilityLabel={`Choose ${previewCard.name}`} onPress={() => { setPicked(previewCard.cardId); setPreview(null); }} style={styles.slateAnswer} testID="combat-reward-preview-select" />
                        </View>
                        ) : (
                        <View style={styles.previewActions}>
                            <Pressable
                                onPress={() => setPreview(null)}
                                testID="combat-reward-preview-close"
                                accessibilityRole="button"
                                accessibilityLabel="Back to the offers"
                                style={[styles.previewBtn, { borderColor: AXM.ash }]}
                            >
                                <Text style={[styles.previewBtnText, { color: AXM.bone }]}>BACK</Text>
                            </Pressable>
                            <Pressable
                                onPress={() => {
                                    setPicked(previewCard.cardId);
                                    setPreview(null);
                                }}
                                testID="combat-reward-preview-select"
                                accessibilityRole="button"
                                accessibilityLabel={`Choose ${previewCard.name}`}
                                style={[styles.previewBtn, { borderColor: AXM.sulfur, backgroundColor: 'rgba(212,192,38,0.14)' }]}
                            >
                                <Text style={[styles.previewBtnText, { color: AXM.sulfur }]}>CHOOSE THIS</Text>
                            </Pressable>
                        </View>
                        )}
                    </PreviewPanel>
                    </View>
                </View>
            )}
        </>
    );

    if (ground) {
        return (
            <View style={[styles.groundBackdrop, { backgroundColor: slate?.page ?? AXM.deepBg }]} testID="combat-rewards">
                <ScrollView style={styles.groundScroll} contentContainerStyle={[styles.groundScrollContent, !header && styles.groundScrollBare]} testID="combat-rewards-scroll">
                    {header}
                    {panel}
                </ScrollView>
                {groundFoot}
                {previewLayer}
            </View>
        );
    }

    return (
        <View style={[styles.backdrop, compact && styles.vBackdrop]} testID="combat-rewards">
            {panel}
            {previewLayer}
        </View>
    );
}

/** The opened card's panel: stone in slate, else a box in the card's colour. */
function PreviewPanel({ slate, borderColor, children }: { slate: boolean; borderColor: string; children: React.ReactNode }) {
    const styles = useStyles();
    if (slate) return <SlatePanel style={styles.previewStone} testID="combat-reward-preview-panel">{children}</SlatePanel>;
    return <View style={[styles.previewPanel, { borderColor }]} testID="combat-reward-preview-panel">{children}</View>;
}

const useStyles = makeStyles((AXM) => ({
    // A won fight's ground: a full-height column, the page scrolling above the buttons, no panel.
    groundBackdrop: { ...StyleSheet.absoluteFillObject, zIndex: 60 },
    groundScroll: PINNED_CONTINUE_SCROLL,
    groundScrollContent: { flexGrow: 1, alignItems: 'center', paddingBottom: 24 },
    // With nothing above it the offer stands in the middle of the room it has.
    groundScrollBare: { justifyContent: 'center' },
    groundPanel: { width: '100%', maxWidth: 420, paddingHorizontal: 12, paddingTop: 14, alignItems: 'center' },
    // The panel's own width, so the buttons line up under the cards.
    groundFoot: { ...PINNED_CONTINUE_ROW, paddingHorizontal: 12 },
    groundFootColumn: { width: '100%', maxWidth: 396 },
    groundBtnRow: { flexDirection: 'row', gap: 10 },
    groundBtn: { flex: 1, paddingHorizontal: 16 },
    groundUpgrade: { alignSelf: 'stretch', marginTop: 10, paddingHorizontal: 16 },
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center', padding: 12, zIndex: 60 },
    panel: { width: '100%', maxWidth: 420, borderWidth: 2, backgroundColor: AXM.panelBg, paddingHorizontal: 12, paddingVertical: 16, alignItems: 'center' },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 24, color: AXM.parchment, textAlign: 'center' },
    titleGap: { marginBottom: 14 },
    laneLine: { fontFamily: TYPE_ROLES.cardRules.fontFamily, fontSize: 13, lineHeight: 18, color: AXM.bone, textAlign: 'center', marginTop: 4, marginBottom: 14 },
    offerRow: { flexDirection: 'row', gap: OFFER_GAP, justifyContent: 'center' },
    offerFrame: { borderWidth: OFFER_FRAME_BORDER, padding: OFFER_FRAME_PAD, alignItems: 'center' },
    // The rarity word under each offer face. Hue matches the frame it sits in,
    // but the WORD is the signal — the colour is never asked to carry it alone.
    offerRarity: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, marginTop: 3 },
    seal: { position: 'absolute', right: -SEAL_OVERHANG, bottom: -14 },
    // The vellum tiles stand edge to edge, so this seal keeps inside its own tile's side.
    vSeal: { position: 'absolute', right: 0, bottom: -18 },
    pickedBadge: { position: 'absolute', top: -9, right: -9, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
    pickedBadgeText: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 17, color: HUE.badgeInk },
    btnRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
    btn: { flex: 1, borderWidth: 2, paddingHorizontal: 10, paddingVertical: 9, alignItems: 'center' },
    btnText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 18, letterSpacing: TYPE_ROLES.button.letterSpacing},
    upgradeOpen: { flex: 0, alignSelf: 'stretch', marginTop: 10 },
    upgradePanel: { alignItems: 'stretch' },
    upgradeScroll: { width: '100%', maxWidth: 420, maxHeight: '100%', flexGrow: 0 },
    upgradeScrollContent: { flexGrow: 1, justifyContent: 'center' },
    upgradeBack: { flex: 0, marginTop: 12 },
    upgradeBackSlate: { marginTop: 12 },
    slateAnswer: { flex: 1 },
    slateHeading: { alignSelf: 'stretch', textAlign: 'left' },
    slateOfferRow: { gap: SLATE_OFFER_GAP, paddingTop: SLATE_LIFT },
    slateTile: { borderWidth: 0, padding: 0, backgroundColor: 'transparent' },
    slateEdge: { position: 'absolute', top: -3, left: -3, right: -3, bottom: -3, borderWidth: 3, borderRadius: 6 },
    // The kit's panel keeps the vellum panel's padding, so the row of tiles has the room it has today.
    stonePanel: { paddingHorizontal: VELLUM_PANEL_PAD, paddingTop: 36, paddingBottom: 34 },
    previewStone: { width: '100%', maxWidth: 400, flexShrink: 1, paddingHorizontal: 22, paddingTop: 16, paddingBottom: 22 },
    btnNote: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 13, color: AXM.bone, letterSpacing: 0.3, marginTop: 3, textAlign: 'center' },
    // Vellum & Ink. The panel art is 741x437 drawn at 0.3: 42pt of side
    // ornament, 26pt of top and bottom. The panel pads 40pt a side to clear it, and
    // the vellum tiles are 80pt faces (270pt in all) so three still fit at 360.
    vBackdrop: { padding: 2 },
    vOfferRow: { gap: 0 },
    vPanel: { width: '100%', maxWidth: 420, paddingHorizontal: VELLUM_PANEL_PAD, paddingTop: 36, paddingBottom: 34, alignItems: 'center' },
    vBody: { color: SPOILS_INK.body },
    vRarity: { fontSize: 13 },
    vBtnText: { fontSize: 17, letterSpacing: 0.6 },
    vBtnNote: { color: SPOILS_INK.body, fontSize: 13 },
    vUpgradeOpen: { flex: 0, alignSelf: 'stretch', marginTop: 6 },
    previewOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 70, backgroundColor: 'rgba(0,0,0,0.92)', alignItems: 'center', justifyContent: 'center', padding: 14 },
    previewColumn: { width: '100%', maxWidth: 400, maxHeight: '100%' },
    previewPanel: { width: '100%', maxWidth: 400, flexShrink: 1, borderWidth: 2, backgroundColor: AXM.panelBg, paddingHorizontal: 14, paddingTop: 4, paddingBottom: 12 },
    // The corner mark stands above the card, and a scroll view clips what stands above its content.
    previewScroll: { alignItems: 'center', paddingTop: MARK_OVERHANG_LARGE + 4, paddingBottom: 10 },
    previewPlays: { marginTop: 12, alignSelf: 'stretch', paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.16)' },
    previewPlayLine: { fontFamily: TYPE_ROLES.cardRules.fontFamily, fontSize: 14.5, color: AXM.parchment, lineHeight: 20, marginBottom: 4 },
    previewPlayTag: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, color: AXM.bone },
    previewFlavor: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 15, color: AXM.bone, textAlign: 'center', marginTop: 12, lineHeight: 21 },
    previewActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
    previewBtn: { flex: 1, borderWidth: 2, paddingVertical: 11, alignItems: 'center' },
    previewBtnText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 18, letterSpacing: TYPE_ROLES.button.letterSpacing},
}));
