/**
 * /village/shop — the Shop's own screen, opened from the hub's SHOP button.
 *
 * One ware at a time: a carousel shows the chosen card large with its
 * neighbours peeking, a swipe (or a tap on a neighbour) moves between them, a
 * counter reads the position, and BUY sits under it on the brass plate with
 * the price. A separate CARDS / GEAR button switches the carousel between the
 * village's cards and its weapons and armor, each side with its own position;
 * a village with no gear shows no toggle. The shopkeeper stands small at the
 * foot beside REMOVE A CARD, which opens the deck's list in the wares' place
 * with KEEP THEM ALL pinned where LEAVE THE SHOP was; LEAVE THE SHOP returns to
 * the hub. Every price and refusal is the engine's (`World/Village`); a refused
 * ware dims and names its reason. The village sells cards, weapons and armor,
 * and buys nothing back.
 */

import React, { useState } from 'react';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';

import { LaneSeal, SEAL_OVER_LEDGER } from '@/components/card/LaneSeal';
import { MARK_OVERHANG_LARGE } from '@/components/combat/encounter/FreeFaceMark';
import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { BrassButton } from '@/components/experience/BrassButton';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import { useSlateInk } from '@/components/people/SlateScene';
import { ScreenBg } from '@/components/ScreenBg';
import { SlatePanel, SlatePiece, SlateRow, SlateText } from '@/components/slate';
import { ShopCarousel } from '@/components/village/ShopCarousel';
import { VillageCounterFrame } from '@/components/village/VillageCounterFrame';
import { useVillageCounter } from '@/components/village/useVillageCounter';
import { useGameActions } from '@/state/GameStoreProvider';
import {
    VILLAGE_CARD_BUY_LABEL,
    VILLAGE_CARD_SHOP_LABEL,
    VILLAGE_CARD_SOLD_LABEL,
    VILLAGE_EQUIPMENT_LABEL,
    VILLAGE_REMOVE_CANCEL_LABEL,
    VILLAGE_REMOVE_LABEL,
    VILLAGE_REMOVE_PICK_HINT,
    VILLAGE_SHOP_CARDS_LABEL,
    VILLAGE_SHOP_GEAR_LABEL,
    VILLAGE_SHOP_LEAVE_LABEL,
    VILLAGE_SHOP_TITLE,
    VILLAGE_SHOPKEEPER_EYEBROW,
    villageCounterNote,
    villagePurseLine,
    villageRefusalNote,
    villageRemovePriceLine,
    villageShopPosition,
} from '@/state/presenters/village.copy';
import { cardLane } from '@/state/presenters/lane-set.engine';
import type { VillageCounterResult } from '@/state/village/store-actions';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useTheme } from '@/theme/slate';

/** Size for a ware's description line on this screen (the inn's uppercase mono). */
const DESC_FONT_SIZE = 14;

/** The gear side's glyph, large on the chosen piece and small on a neighbour. */
const GEAR_GLYPH_MAIN = 64;
/** The slate gear stone's foot, and the room its words leave to its top and foot together (pt). */
const GEAR_STONE_FOOT = 16;
const GEAR_STONE_ROOM = 12 + GEAR_STONE_FOOT;
const GEAR_GLYPH_PEEK = 36;

/** The lane seal on the chosen card. */
const CARD_SEAL = 36;

type ShopSide = 'cards' | 'gear';

/**
 * The Shop screen.
 *
 * Purpose: render the village's card shop and gear counter, one ware at a
 * time, from the settlement view-model. Inputs: none (reads the store via
 * `useVillageCounter`; dispatches through `useGameActions`). Output: the
 * screen's element tree.
 */
export default function VillageShopScreen() {
    const styles = useStyles();
    const { vm, back } = useVillageCounter();
    const actions = useGameActions();
    const [removing, setRemoving] = useState(false);
    const [note, setNote] = useState<string | null>(null);
    const [chosenSide, setChosenSide] = useState<ShopSide>('cards');
    const [cardIndex, setCardIndex] = useState(0);
    const [gearIndex, setGearIndex] = useState(0);
    const [gearWords, setGearWords] = useState(0);
    const ink = useSlateInk();
    const slate = ink !== null;
    const { gold } = useTheme();

    /** Words a counter's result: what it cost, or why it was refused. */
    const report = (what: string, result: VillageCounterResult) => {
        setNote(result.ok ? villageCounterNote(what, result.spent) : villageRefusalNote(result.refusal));
    };

    if (!vm.active) {
        return (
            <ScreenBg scrollable={false} art="village">
                <View style={styles.flexOne} testID="village-shop-inactive" />
            </ScreenBg>
        );
    }

    const cards = vm.cardShop?.cards ?? [];
    const gear = vm.equipmentShop ?? [];
    const hasCards = cards.length > 0;
    const hasGear = gear.length > 0;
    // A village with one kind of ware shows that side and no toggle.
    const side: ShopSide = hasCards && hasGear ? chosenSide : hasGear ? 'gear' : 'cards';
    const cardAt = Math.min(cardIndex, Math.max(0, cards.length - 1));
    const gearAt = Math.min(gearIndex, Math.max(0, gear.length - 1));
    const card = cards[cardAt];
    const piece = gear[gearAt];
    // A camp's counters (the Carrier's Boots) bring no card removal.
    const removal = vm.camp ? null : vm.cardShop?.removal ?? null;
    // The removal list, while it is open: it stands where the wares do.
    const picking = removing && removal?.enabled ? removal : null;
    const shelf: ShopSide | null = picking ? null : side;

    return (
        <VillageCounterFrame
            title={VILLAGE_SHOP_TITLE}
            purse={villagePurseLine(vm.currency, vm.health, vm.maxHealth)}
            role="shopkeeper"
            keeperEyebrow={VILLAGE_SHOPKEEPER_EYEBROW}
            keeperLine={(side === 'gear' ? piece?.keeperLine : undefined) ?? vm.keepers.shopkeeper}
            backLabel={VILLAGE_SHOP_LEAVE_LABEL}
            onBack={back}
            testIDPrefix="village-shop"
            testIDBack="village-shop-back"
            page={picking ? 'remove' : 'wares'}
            foot={picking && (
                <BrassButton
                    label={VILLAGE_REMOVE_CANCEL_LABEL}
                    align="center"
                    accessibilityLabel="Keep every card"
                    onPress={() => setRemoving(false)}
                    testID="village-remove-cancel"
                    slate="no"
                />
            )}
            keeperExtra={removal && !picking && (
                <>
                    {slate ? (
                        <SlateRow
                            label={VILLAGE_REMOVE_LABEL}
                            detail={`${removal.price} SHILLINGS`}
                            detailTestID="village-remove-price"
                            accessibilityLabel={
                                removal.enabled
                                    ? `Remove a card for ${removal.price} shillings`
                                    : `Card removal unavailable: ${removal.refusal}`
                            }
                            disabled={!removal.enabled}
                            onPress={() => setRemoving(true)}
                            testID="village-remove"
                        />
                    ) : (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={
                            removal.enabled
                                ? `Remove a card for ${removal.price} shillings`
                                : `Card removal unavailable: ${removal.refusal}`
                        }
                        accessibilityState={{ disabled: !removal.enabled }}
                        disabled={!removal.enabled}
                        onPress={() => setRemoving(true)}
                        style={[styles.removeButton, !removal.enabled && styles.removeButtonRefused]}
                        testID="village-remove"
                    >
                        <Text style={styles.removeLabel}>{VILLAGE_REMOVE_LABEL}</Text>
                        <Text
                            style={[styles.removePrice, !removal.enabled && styles.removePriceRefused]}
                            testID="village-remove-price"
                        >
                            {removal.price} SHILLINGS
                        </Text>
                    </Pressable>
                    )}
                    {removal.refusal !== null && (
                        <Text style={[styles.refusal, ink?.ground.quiet]} testID="village-remove-refusal">{removal.refusal}</Text>
                    )}
                </>
            )}
        >
            {note !== null && (
                <Text style={[styles.note, ink?.ground.words]} testID="village-note">{note}</Text>
            )}

            <View style={styles.sideRow}>
                <Text style={[styles.sectionLabel, ink?.ground.quiet]} testID="village-shop-section">
                    {picking ? VILLAGE_REMOVE_LABEL : side === 'cards' ? VILLAGE_CARD_SHOP_LABEL : VILLAGE_EQUIPMENT_LABEL}
                </Text>
                {!picking && hasCards && hasGear && (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={
                            side === 'cards' ? `${VILLAGE_SHOP_GEAR_LABEL}: show the weapons and armor` : `${VILLAGE_SHOP_CARDS_LABEL}: show the cards`
                        }
                        onPress={() => setChosenSide(side === 'cards' ? 'gear' : 'cards')}
                        style={slate ? styles.toggleStone : styles.toggle}
                        testID="village-shop-toggle"
                    >
                        {slate && <SlatePiece piece="k2-tag" scale={0.12} />}
                        {/* The side that is up wears the gold line: "you are here". */}
                        <View style={slate && [styles.toggleLine, { borderBottomColor: side === 'cards' ? gold.fill : 'transparent' }]}>
                            <Text style={[styles.toggleHalf, side === 'cards' && styles.toggleOn, ink?.stone.words]}>{VILLAGE_SHOP_CARDS_LABEL}</Text>
                        </View>
                        <Text style={[styles.toggleSlash, ink?.stone.quiet]}> / </Text>
                        <View style={slate && [styles.toggleLine, { borderBottomColor: side === 'gear' ? gold.fill : 'transparent' }]}>
                            <Text style={[styles.toggleHalf, side === 'gear' && styles.toggleOn, ink?.stone.words]}>{VILLAGE_SHOP_GEAR_LABEL}</Text>
                        </View>
                    </Pressable>
                )}
            </View>

            {shelf === 'cards' && card && (
                <View testID="village-card-shop">
                    <ShopCarousel
                        count={cards.length}
                        index={cardAt}
                        headRoom={MARK_OVERHANG_LARGE}
                        onIndex={setCardIndex}
                        renderMain={(w, h) => (
                            <View testID={`village-card-${card.cardId}`}>
                                <CombatCardFace card={card.face} width={w} height={h} />
                                <LaneSeal laneId={cardLane(card.cardId)?.id} size={CARD_SEAL} style={styles.cardSeal} />
                            </View>
                        )}
                        renderPeek={(i, w, h) => <CombatCardFace card={cards[i]!.face} width={w} height={h} />}
                        counterText={villageShopPosition(cardAt, cards.length)}
                        testIDStage="village-shop-stage"
                        testIDCounter="village-shop-counter"
                        testIDPrev="village-shop-peek-prev"
                        testIDNext="village-shop-peek-next"
                    />
                    {slate && !card.sold && (
                        <SlateText role="count" size={16} style={styles.slatePrice} testID={`village-card-${card.cardId}-price`}>{`${card.price} SHILLINGS`}</SlateText>
                    )}
                    <BrassButton
                        label={card.sold ? VILLAGE_CARD_SOLD_LABEL : VILLAGE_CARD_BUY_LABEL}
                        slate="yes"
                        detail={card.sold ? undefined : `${card.price} SHILLINGS`}
                        disabled={!card.enabled}
                        onPress={() => report(`Bought ${card.name}`, actions.buyVillageCard(card.cardId))}
                        align="center"
                        accessibilityLabel={
                            card.enabled
                                ? `Buy ${card.name} for ${card.price} shillings`
                                : `${card.name} unavailable: ${card.refusal ?? VILLAGE_CARD_SOLD_LABEL}`
                        }
                        style={slate ? undefined : styles.buy}
                        testID={`village-card-${card.cardId}-buy`}
                        testIDDetail={`village-card-${card.cardId}-price`}
                    />
                    {card.refusal !== null && !card.sold && (
                        <Text style={[styles.refusal, ink?.ground.quiet]} testID={`village-card-${card.cardId}-refusal`}>{card.refusal}</Text>
                    )}
                </View>
            )}

            {shelf === 'gear' && piece && (
                <View testID="village-equipment-shop">
                    <ShopCarousel
                        count={gear.length}
                        index={gearAt}
                        least={slate ? gearWords + GEAR_STONE_ROOM : 0}
                        onIndex={setGearIndex}
                        renderMain={(w, h) => (
                            <GearBox slate={slate} width={w} height={h} testID={`village-equipment-${piece.pieceId}-panel`} onWords={setGearWords}>
                                <ItemGlyph category="equipment" sub={piece.sub} itemId={piece.pieceId} size={GEAR_GLYPH_MAIN} ink={ink?.stone.words.color} />
                                <Text style={[styles.gearName, ink?.stone.title]}>{piece.name}</Text>
                                <Text style={[styles.wareDesc, ink?.stone.quiet]}>{piece.sub}</Text>
                                {piece.effect !== null && (
                                    <Text style={[styles.wareEffect, ink?.stone.words]} testID={`village-equipment-${piece.pieceId}-effect`}>{piece.effect}</Text>
                                )}
                            </GearBox>
                        )}
                        renderPeek={(i, w, h) => (
                            <GearBox slate={slate} width={w} height={h}>
                                <ItemGlyph category="equipment" sub={gear[i]!.sub} itemId={gear[i]!.pieceId} size={GEAR_GLYPH_PEEK} ink={ink?.stone.words.color} />
                            </GearBox>
                        )}
                        counterText={villageShopPosition(gearAt, gear.length)}
                        testIDStage="village-gear-stage"
                        testIDCounter="village-gear-counter"
                        testIDPrev="village-gear-peek-prev"
                        testIDNext="village-gear-peek-next"
                    />
                    {slate && !piece.sold && (
                        <SlateText role="count" size={16} style={styles.slatePrice} testID={`village-equipment-${piece.pieceId}-price`}>{`${piece.price} SHILLINGS`}</SlateText>
                    )}
                    <BrassButton
                        label={piece.sold ? VILLAGE_CARD_SOLD_LABEL : VILLAGE_CARD_BUY_LABEL}
                        slate="yes"
                        detail={piece.sold ? undefined : `${piece.price} SHILLINGS`}
                        disabled={!piece.enabled}
                        onPress={() => report(`Bought ${piece.name}`, actions.buyVillageEquipment(piece.pieceId))}
                        align="center"
                        accessibilityLabel={
                            piece.enabled
                                ? `Buy ${piece.name} for ${piece.price} shillings`
                                : `${piece.name} unavailable: ${piece.refusal ?? VILLAGE_CARD_SOLD_LABEL}`
                        }
                        style={slate ? undefined : styles.buy}
                        testID={`village-equipment-${piece.pieceId}`}
                        testIDDetail={`village-equipment-${piece.pieceId}-price`}
                    />
                    {piece.refusal !== null && !piece.sold && (
                        <Text style={[styles.refusal, ink?.ground.quiet]} testID={`village-equipment-${piece.pieceId}-refusal`}>{piece.refusal}</Text>
                    )}
                </View>
            )}

            {picking && (
                <View testID="village-remove-sheet">
                    <Text style={[styles.priceHint, ink?.ground.words]} testID="village-remove-next">
                        {villageRemovePriceLine(picking.price, picking.nextPrice)}
                    </Text>
                    <Text style={[styles.emptyNote, ink?.ground.quiet]}>{VILLAGE_REMOVE_PICK_HINT}</Text>
                    {picking.cards.map(c => slate ? (
                        <SlateRow
                            key={c.cardId}
                            label={`${c.name}${c.count > 1 ? ` ×${c.count}` : ''}`}
                            accessibilityLabel={`Remove ${c.name} from the deck`}
                            onPress={() => {
                                setRemoving(false);
                                report(`Removed ${c.name}`, actions.removeVillageCard(c.cardId));
                            }}
                            style={styles.removeStone}
                            testID={`village-remove-card-${c.cardId}`}
                        />
                    ) : (
                        <TouchableOpacity
                            key={c.cardId}
                            accessibilityRole="button"
                            accessibilityLabel={`Remove ${c.name} from the deck`}
                            onPress={() => {
                                setRemoving(false);
                                report(`Removed ${c.name}`, actions.removeVillageCard(c.cardId));
                            }}
                            style={styles.removeRow}
                            testID={`village-remove-card-${c.cardId}`}
                        >
                            <Text style={styles.removeName}>
                                {c.name}{c.count > 1 ? ` ×${c.count}` : ''}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </VillageCounterFrame>
    );
}

/** A weapon or armor on show: the old bordered box, or a stone in slate. */
function GearBox({ slate, width, height, testID, onWords, children }: {
    slate: boolean;
    width: number;
    height: number;
    testID?: string;
    /** Told how tall the stone's glyph and words stand, so the stone can be made to hold them. */
    onWords?: (height: number) => void;
    children: React.ReactNode;
}) {
    const styles = useStyles();
    const size = { width, height };
    if (slate) {
        return (
            <SlatePanel style={[styles.gearStone, size]} testID={testID}>
                <View style={styles.gearWords} onLayout={onWords && ((e) => onWords(Math.ceil(e.nativeEvent.layout.height)))} testID={testID && `${testID}-words`}>{children}</View>
            </SlatePanel>
        );
    }
    return <View style={[styles.gearPanel, size]} testID={testID}>{children}</View>;
}

const useStyles = makeStyles((AXM) => ({
    sideRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 8 },
    sectionLabel: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
        flexShrink: 1,
    },
    toggle: {
        flexDirection: 'row',
        borderWidth: 2,
        borderColor: AXM.bone,
        backgroundColor: AXM.bg,
        paddingVertical: 4,
        paddingHorizontal: 10,
    },
    toggleHalf: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 14, letterSpacing: TYPE_ROLES.button.letterSpacing, color: AXM.bone },
    toggleOn: { color: AXM.sulfur },
    toggleSlash: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 14, color: AXM.ash },
    // Half off the card's right edge and never under its foot, which the carousel clips.
    cardSeal: { position: 'absolute', right: -CARD_SEAL / 2, bottom: SEAL_OVER_LEDGER },
    buy: { marginTop: 4 },
    slatePrice: { textAlign: 'center', marginTop: 4, marginBottom: 6 },
    toggleStone: { flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingVertical: 6, paddingHorizontal: 14 },
    toggleLine: { borderBottomWidth: 3 },
    removeStone: { marginBottom: 4 },
    gearStone: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, paddingTop: 12, paddingBottom: GEAR_STONE_FOOT },
    gearWords: { alignSelf: 'stretch', alignItems: 'center', gap: 4 },
    // A refused counter names its reason under it, in the inn's reason voice
    // (`/rest` `offerReason`): shown, never hidden.
    refusal: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 13,
        lineHeight: 18,
        color: AXM.bone,
        marginTop: 2,
        marginBottom: 6,
        textAlign: 'center',
    },
    note: { fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 14, color: AXM.sulfur, marginTop: 4 },
    priceHint: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.sulfur, marginTop: 10, marginBottom: 4 },
    gearPanel: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        padding: 8,
        borderWidth: 2,
        borderColor: AXM.bone,
        backgroundColor: AXM.bg,
    },
    gearName: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 19, color: AXM.parchment, letterSpacing: TYPE_ROLES.smallTitle.letterSpacing, textAlign: 'center' },
    removeButton: {
        borderWidth: 2,
        borderColor: AXM.bone,
        backgroundColor: AXM.bg,
        paddingVertical: 6,
        paddingHorizontal: 10,
    },
    removeButtonRefused: { borderColor: AXM.ash },
    removeLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 14, letterSpacing: TYPE_ROLES.button.letterSpacing, color: AXM.parchment },
    removePrice: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.sulfur, marginTop: 2 },
    removePriceRefused: { color: AXM.bone, opacity: 0.6 },
    removeRow: {
        borderWidth: 1,
        borderColor: AXM.ash,
        backgroundColor: AXM.bg,
        padding: 8,
        marginBottom: 4,
    },
    removeName: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 16, color: AXM.parchment },
    emptyNote: { fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 14, color: AXM.bone, marginBottom: 6 },
    wareDesc: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: DESC_FONT_SIZE, color: AXM.bone, textTransform: 'uppercase', textAlign: 'center' },
    // The effect line is the piece's load-bearing text, so it takes full parchment.
    wareEffect: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: DESC_FONT_SIZE,
        color: AXM.parchment,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
        textAlign: 'center',
    },
    flexOne: { flex: 1 },
}));
