/**
 * Dead men's boots: nine pairs, one worn. Boots are not equipment: they are
 * never carried, never drop, count toward no lane set and change no fight.
 * Each is one convenience and one price on the map.
 *
 * A node holds at most one pair. Taking it leaves the worn pair in its place,
 * so walking back changes again. The run's record is `GameState.boots`; a save
 * without it wears the penitent's own boots (`'own'`), which do nothing.
 */

import type { GameState } from '../Game/types';
import type { MapName } from './map.library';
import type { NodeId } from './types';

export type BootsPairId =
    | 'sea' | 'pass' | 'quiet' | 'warden' | 'patron'
    | 'carrier' | 'shepherd' | 'gambler' | 'lamplighter';

/** A worn or standing pair: one of the nine, or the penitent's own. */
export type BootsId = BootsPairId | 'own';

export type BootsVisitor = 'stakeholder' | 'night-seller';

/** Where a pair is first come by: a node on the road, or a village visitor's hand. */
export type BootsSource =
    | { kind: 'node'; map: MapName; nodeId: NodeId }
    | { kind: 'visitor'; visitor: BootsVisitor };

export interface BootsPair {
    id: BootsPairId;
    name: string;
    /** Who lost them; reads after "You died in the boots of". Never a proper name. */
    owner: string;
    benefit: string;
    price: string;
    /** The benefit works once on each map; `used` records it. */
    onceAMap: boolean;
    source: BootsSource;
    /** True once the pair can be come by in play. A node pair not laid stands nowhere. */
    laid: boolean;
}

/** What the Patron's Boots pay a cache for both its offers. */
export const PATRON_BOOTS_FEE = 10;
/** Added to every price of the counters the Carrier's Boots bring to a camp. */
export const CARRIER_BOOTS_MARKUP = 2;
/** Cards in the new offer the Gambler's Boots throw for. */
export const GAMBLER_BOOTS_OFFER = 2;

const node = (map: MapName, nodeId: NodeId): BootsSource => ({ kind: 'node', map, nodeId });
const visitor = (name: BootsVisitor): BootsSource => ({ kind: 'visitor', visitor: name });

export const BOOTS_PAIRS: Readonly<Record<BootsPairId, BootsPair>> = {
    sea: {
        id: 'sea', name: 'Sea Boots', owner: 'a drowned man',
        benefit: 'Once a map, walk past a normal fight.',
        price: 'Your next camp offers no upgrade.',
        onceAMap: true, source: node('breakwater', 'bw-h5'), laid: false,
    },
    pass: {
        id: 'pass', name: 'Pass Boots', owner: 'a traveller the toll men stripped',
        benefit: 'Once a map, a hazard you fail costs nothing.',
        price: 'Hazards pay no XP while you wear them.',
        onceAMap: true, source: node('breakwater', 'bw-p3'), laid: false,
    },
    quiet: {
        id: 'quiet', name: 'Quiet Boots', owner: 'a parent with a sick child in the house',
        benefit: 'No one comes in the night, and a rest always heals.',
        price: 'No visitors at all, good or bad.',
        onceAMap: false, source: node('breakwater', 'bw-m3'), laid: false,
    },
    warden: {
        id: 'warden', name: "Warden's Boots", owner: 'a warden who sat down by a cradle',
        benefit: 'Once a map, rest again at a camp already used.',
        price: 'Your next won fight pays no wage.',
        onceAMap: true, source: node('charcoal-wood', 'cw-2'), laid: false,
    },
    patron: {
        id: 'patron', name: "Patron's Boots", owner: 'a man who could not pay the morning fee',
        benefit: 'A cache gives both its offers.',
        price: `${PATRON_BOOTS_FEE} shillings a cache.`,
        onceAMap: false, source: node('charcoal-wood', 'cw-6'), laid: false,
    },
    carrier: {
        id: 'carrier', name: "Carrier's Boots", owner: 'a carrier who knew every door on the coast road',
        benefit: "At a camp, the last village's shop comes to you.",
        price: `Everything there costs ${CARRIER_BOOTS_MARKUP} shillings more.`,
        onceAMap: false, source: node('charcoal-wood', 'cw-13'), laid: false,
    },
    shepherd: {
        id: 'shepherd', name: "Shepherd's Boots", owner: 'a shepherd',
        benefit: 'The map shows what every stop is.',
        price: "A fight does not say who is in it, and the foe's intent is hidden.",
        onceAMap: false, source: node('beacon-crags', 'bc-4'), laid: false,
    },
    gambler: {
        id: 'gambler', name: "Gambler's Boots", owner: 'a man who staked them',
        benefit: "Once a map, throw back a won fight's cards and see new ones.",
        price: 'The new offer has two cards, not three.',
        onceAMap: true, source: visitor('stakeholder'), laid: false,
    },
    lamplighter: {
        id: 'lamplighter', name: "Lamplighter's Boots", owner: 'a lamplighter',
        benefit: 'See what a cache holds before you choose.',
        price: 'Caches pay half their shillings.',
        onceAMap: false, source: visitor('night-seller'), laid: false,
    },
};

export const BOOTS_PAIR_IDS = Object.keys(BOOTS_PAIRS) as readonly BootsPairId[];

/** The run's boots. Absent from `GameState` until a pair is first taken. */
export interface BootsState {
    worn: BootsId;
    /** The pair standing on each node changed at, keyed `<map>:<nodeId>`. */
    left: Partial<Record<string, BootsId>>;
    /** Once-a-map uses spent, keyed `<pair>:<map>`. A swap never refills one. */
    used: readonly string[];
    /** Won fights that pay no wage (the Warden's price). */
    unpaidWins?: number;
    /** The Sea Boots' price is still owed: the next camp offers no upgrade. */
    campOwed?: boolean;
}

/** A pair standing on a node. */
export interface StandingBoots {
    map: MapName;
    nodeId: NodeId;
    boots: BootsId;
}

type BootsTable = Readonly<Record<BootsPairId, BootsPair>>;

const nodeKey = (map: MapName, nodeId: NodeId): string => `${map}:${nodeId}`;
const useKey = (pair: BootsPairId, map: MapName): string => `${pair}:${map}`;
const bootsOf = (state: Pick<GameState, 'boots'>): BootsState =>
    state.boots ?? { worn: 'own', left: {}, used: [] };

export function wornBoots(state: Pick<GameState, 'boots'>): BootsId {
    return bootsOf(state).worn;
}

export function isWearingBoots(state: Pick<GameState, 'boots'>, pair: BootsPairId): boolean {
    return wornBoots(state) === pair;
}

/** The pair standing on a node, or `null`. A node changed at answers for itself; else its laid source pair. */
export function bootsAt(
    state: Pick<GameState, 'boots'>,
    map: MapName,
    nodeId: NodeId,
    table: BootsTable = BOOTS_PAIRS,
): BootsId | null {
    const left = bootsOf(state).left[nodeKey(map, nodeId)];
    if (left) return left;
    const found = Object.values(table).find(
        (p) => p.laid && p.source.kind === 'node' && p.source.map === map && p.source.nodeId === nodeId,
    );
    return found?.id ?? null;
}

/** Every pair the player has left standing, on every map. */
export function leftBoots(state: Pick<GameState, 'boots'>): readonly StandingBoots[] {
    return Object.entries(bootsOf(state).left).map(([key, boots]) => {
        const [map, nodeId] = key.split(':') as [MapName, NodeId];
        return { map, nodeId, boots: boots! };
    });
}

/** True once the run has come by the pair: it is worn or stands where it was left. */
export function hasComeByBoots(state: Pick<GameState, 'boots'>, pair: BootsPairId): boolean {
    const boots = bootsOf(state);
    return boots.worn === pair || Object.values(boots.left).includes(pair);
}

/** Puts `boots` on at the player's node and stands the pair taken off there. */
function changeAt<S extends Pick<GameState, 'boots' | 'world'>>(state: S, boots: BootsId): S {
    const before = bootsOf(state);
    const { name, currentNode } = state.world.currentMap;
    const left = { ...before.left, [nodeKey(name, currentNode)]: before.worn };
    return { ...state, boots: { ...before, worn: boots, left } };
}

/** Swaps the worn pair for the one standing on the player's node. Same reference when none stands there. */
export function swapBoots<S extends Pick<GameState, 'boots' | 'world'>>(state: S, table: BootsTable = BOOTS_PAIRS): S {
    const { name, currentNode } = state.world.currentMap;
    const standing = bootsAt(state, name, currentNode, table);
    return standing && standing !== wornBoots(state) ? changeAt(state, standing) : state;
}

/** A pair handed over (a visitor's): it goes on and the worn pair stays on this node. Same reference when already come by. */
export function wearBoots<S extends Pick<GameState, 'boots' | 'world'>>(state: S, pair: BootsPairId): S {
    return hasComeByBoots(state, pair) ? state : changeAt(state, pair);
}

/** True when the worn pair is `pair`, works once a map, and has not worked on this map. */
export function bootsUseLeft(state: Pick<GameState, 'boots' | 'world'>, pair: BootsPairId): boolean {
    return isWearingBoots(state, pair)
        && BOOTS_PAIRS[pair].onceAMap
        && !bootsOf(state).used.includes(useKey(pair, state.world.currentMap.name));
}

/** Spends this map's use of the worn pair. Same reference when there is none to spend. */
export function spendBootsUse<S extends Pick<GameState, 'boots' | 'world'>>(state: S, pair: BootsPairId): S {
    if (!bootsUseLeft(state, pair)) return state;
    const boots = bootsOf(state);
    return { ...state, boots: { ...boots, used: [...boots.used, useKey(pair, state.world.currentMap.name)] } };
}
