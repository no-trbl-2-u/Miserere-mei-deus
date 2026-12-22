/**
 * The lane sets as the screens say them. Every count comes from the engine
 * (`wornSetCounts`, `setProgress`, `laneSlotCount`); this file only picks the
 * lane to name and the words to use. Pure: state in, strings out.
 */

import {
    CARD_LANES,
    SET_SIZE,
    equipmentLaneId,
    getCardLane,
    laneRewardPool,
    laneSlotCount,
    relicLaneId,
    setProgress,
    wornSetCounts,
    type CardLane,
    type Character,
    type Equipment,
} from '@mechanics';

import {
    SET_COMPLETE_LINE,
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

/** The dock's one set: the lane's name and its counted pieces. */
export interface DockSet {
    laneName: string;
    filled: number;
    total: number;
    /** Read by a screen reader in place of the pips. */
    a11yLabel: string;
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

/** The set the dock shows: the most pieces worn, a tie going to registry order. */
export function dockSet(player: Character): DockSet | null {
    const { lanes, worn } = leadingLanes(player);
    const lane = lanes[0];
    if (lane === undefined) return null;
    const filled = Math.min(worn, SET_SIZE);
    return { laneName: lane.name, filled, total: SET_SIZE, a11yLabel: setWornLine(lane.name, filled, SET_SIZE) };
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
