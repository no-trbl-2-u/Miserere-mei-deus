/**
 * The lane sets as the screens say them. Every count comes from the engine
 * (`wornSetCounts`, `setProgress`, `laneSlotCount`); this file only picks the
 * sets to name, their glass colours and the words to use. Pure: state in,
 * view data out.
 */

import {
    CARD_LANES,
    EQUIPMENT_LANE,
    GREY_LANE,
    SET_SIZE,
    deckLaneIds,
    equipmentLaneId,
    getCardLane,
    laneCardCount,
    laneRewardPool,
    laneSlotCount,
    relicLaneId,
    relicLibrary,
    setProgress,
    wornSetCounts,
    type CardLane,
    type Character,
    type Equipment,
} from '@mechanics';

import { HUE } from '@/theme/axm';

import {
    SET_COMPLETE_LINE,
    laneHeldLine,
    rewardSetLine,
    setNextAtFive,
    setNextAtThree,
    setNoKeyLine,
    setWornLine,
} from './lane-set.copy';

/** The item detail's set lines; `next` is null when the piece cannot count yet. */
export interface ItemSetLines {
    line: string;
    next: string | null;
}

/** A set that counts: what it is called, how much of it is worn, its glass. */
export interface WornSet {
    laneId: string;
    name: string;
    worn: number;
    total: number;
    glass: string;
}

/** The six home colours, dealt to the sets by their place in the registry. */
const GLASS_HOMES: readonly string[] = [
    HUE.glassRed,
    HUE.glassOchre,
    HUE.glassJade,
    HUE.glassUltramarine,
    HUE.glassViolet,
    HUE.glassRose,
];

/**
 * The lane a card belongs to, an upgraded copy read as its base card, or null
 * for a card in none (a Barnacle).
 */
export function cardLane(cardId: string, lanes: readonly CardLane[] = CARD_LANES): CardLane | null {
    const [laneId] = deckLaneIds([cardId], lanes);
    return laneId === undefined ? null : getCardLane(laneId, lanes) ?? null;
}

/** What the seal on an offered card says: its lane, and how much of it the deck holds. */
export interface HeldLane {
    laneId: string;
    /** The deck's cards in that lane, upgraded copies too. */
    count: number;
    /** The count in words, for a hold and a screen reader. */
    line: string;
}

/**
 * The lane of an offered card and how many of `deck`'s cards are in it, or null
 * for a card in no lane.
 *
 * @param cardId - The offered card.
 * @param deck   - The deck's card ids before this card (`buildCombatDeck`).
 */
export function heldLane(cardId: string, deck: readonly string[], lanes: readonly CardLane[] = CARD_LANES): HeldLane | null {
    const lane = cardLane(cardId, lanes);
    if (lane === null) return null;
    const count = laneCardCount(lane.id, deck, lanes);
    return { laneId: lane.id, count, line: laneHeldLine(count, lane.name) };
}

/** Weapon and armor ids to their set's lane id. */
type EquipmentLanes = Readonly<Record<string, string>>;

/** A piece as far as its set goes: a weapon, armor or relic. */
type SetPiece = Pick<Equipment, 'id'> & Partial<Pick<Equipment, 'slot' | 'laneId'>>;

/** The registry without the grey office, which is not a set. */
function setLanes(lanes: readonly CardLane[]): CardLane[] {
    return lanes.filter(lane => lane.id !== GREY_LANE.id);
}

/**
 * The set a piece belongs to, or null for a piece in none. The registry, relic
 * and equipment arguments let tests pass invented sets.
 */
export function pieceSet(
    item: SetPiece,
    lanes: readonly CardLane[] = CARD_LANES,
    relics: readonly Equipment[] = relicLibrary,
    equipment: EquipmentLanes = EQUIPMENT_LANE,
): string | null {
    const id = item.slot === 'relic' ? relicLaneId(item, lanes, relics) : equipment[item.id];
    return setLanes(lanes).find(lane => lane.id === id)?.id ?? null;
}

/**
 * The glass of each counted set, by lane id. Each takes its home colour; where
 * two share one, the set whose first relic sits further right takes the next
 * colour that no counted set holds.
 */
function glassColours(
    player: Character,
    counted: readonly CardLane[],
    lanes: readonly CardLane[],
    relics: readonly Equipment[],
    equipment: EquipmentLanes,
): Map<string, string> {
    const registry = setLanes(lanes);
    const home = (lane: CardLane) => registry.indexOf(lane) % GLASS_HOMES.length;
    const places = (player.equipment?.relics ?? []).map(relic =>
        relic ? pieceSet(relic, lanes, relics, equipment) : null);
    const leftToRight = [...counted].sort((a, b) => places.indexOf(a.id) - places.indexOf(b.id));

    const taken = new Map<number, string>();
    const displaced: CardLane[] = [];
    for (const lane of leftToRight) {
        if (taken.has(home(lane))) displaced.push(lane);
        else taken.set(home(lane), lane.id);
    }
    for (const lane of displaced) {
        let colour = home(lane);
        while (taken.has(colour) && taken.size < GLASS_HOMES.length) colour = (colour + 1) % GLASS_HOMES.length;
        taken.set(colour, lane.id);
    }
    return new Map([...taken].map(([colour, laneId]) => [laneId, GLASS_HOMES[colour]]));
}

/** Every set that counts, most pieces first, a tie in registry order. */
export function wornSets(
    player: Character,
    lanes: readonly CardLane[] = CARD_LANES,
    relics: readonly Equipment[] = relicLibrary,
    equipment: EquipmentLanes = EQUIPMENT_LANE,
): WornSet[] {
    const counts = wornSetCounts(player, lanes, relics, equipment);
    const counted = setLanes(lanes).filter(lane => (counts.get(lane.id) ?? 0) > 0);
    const glass = glassColours(player, counted, lanes, relics, equipment);
    return counted
        .map(lane => ({
            laneId: lane.id,
            name: lane.name,
            worn: Math.min(counts.get(lane.id)!, SET_SIZE),
            total: SET_SIZE,
            glass: glass.get(lane.id)!,
        }))
        .sort((a, b) => b.worn - a.worn);
}

/** Every set the player holds a piece of, worn or carried, in registry order. */
export function ownedSets(
    player: Character,
    lanes: readonly CardLane[] = CARD_LANES,
    relics: readonly Equipment[] = relicLibrary,
    equipment: EquipmentLanes = EQUIPMENT_LANE,
): { laneId: string; name: string }[] {
    const { weapon, armor, relics: wornRelics } = player.equipment ?? {};
    const held: readonly (SetPiece | null | undefined)[] = [
        weapon,
        armor,
        ...(wornRelics ?? []),
        ...(player.inventory ?? []).filter((item): item is Equipment => item.category === 'equipment'),
    ];
    const owned = new Set(held.map(piece => (piece ? pieceSet(piece, lanes, relics, equipment) : null)));
    return setLanes(lanes)
        .filter(lane => owned.has(lane.id))
        .map(lane => ({ laneId: lane.id, name: lane.name }));
}

function laneOf(item: Equipment): CardLane | undefined {
    const id = item.slot === 'relic' ? relicLaneId(item) : equipmentLaneId(item.id);
    return id === undefined ? undefined : getCardLane(id);
}

/** The set lines for a lane relic, weapon or armor, worn or carried; else null. */
export function itemSetLines(player: Character, item: Equipment): ItemSetLines | null {
    const lane = laneOf(item);
    if (lane === undefined) return null;
    const { worn, total, counted } = setProgress(player, lane.id);
    if (!counted && item.slot !== 'relic') return { line: setNoKeyLine(lane.name), next: null };
    const next = worn >= total ? SET_COMPLETE_LINE
        : worn >= 3 ? setNextAtFive(lane.name)
        : setNextAtThree(lane.name);
    return { line: setWornLine(lane.name, worn, total), next };
}

/** The counted lanes with the most pieces worn, registry order. */
function leadingLanes(player: Character): { lanes: CardLane[]; worn: number } {
    const counts = wornSetCounts(player);
    const worn = Math.max(0, ...counts.values());
    return { lanes: CARD_LANES.filter(lane => worn > 0 && counts.get(lane.id) === worn), worn };
}

/**
 * The draft's lane slot line for a normal fight's `offers`, or null when no set
 * fills a slot. The roll fills the lane slots first, so on a tie the lane named
 * is the one whose cards lead the offers. An elite draft has no lane slots and
 * must not be passed here.
 */
export function rewardLaneLine(player: Character, offers: readonly string[]): string | null {
    if (laneRewardPool(player.devRewardLaneIds ?? []).length > 0) return null;
    const { lanes, worn } = leadingLanes(player);
    const slots = Math.min(laneSlotCount(worn), offers.length);
    if (slots === 0) return null;
    const rolled = lanes.find(lane => {
        const pool = new Set(laneRewardPool([lane.id]));
        return offers.slice(0, slots).every(id => pool.has(id));
    });
    return rolled ? rewardSetLine(rolled.name, worn, SET_SIZE, slots) : null;
}
