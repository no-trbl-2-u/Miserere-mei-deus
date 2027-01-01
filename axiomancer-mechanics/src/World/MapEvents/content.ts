/**
 * MapEvent pool content for the Act 1 maps (breakwater, charcoal-wood,
 * beacon-crags, lantern-deep).
 *
 * Each authored node (bw-<code> / cw-N / bc-N / ld-N) gets a single-entry pool override
 * so the dispatcher reproduces (and extends) the authored events
 * `processNode` fires. Each later region's one village (`ACT1_ANVIL_NODES`)
 * carries the paid rest, the card shop and the Anvil; the Breakwater has two. A
 * node listed in `ACT1_WAYPOINT_NODES` gets no pool at all: it is an empty
 * waypoint, which reveals its roads and resolves to nothing.
 *
 * This file side-effects on import: `src/World/index.ts` imports it
 * for that side effect, so consumers of the package get the pools
 * registered automatically when they touch the world barrel.
 */

import type { BootsPairId } from '../boots';
import {
    registerMapEventPool,
    registerNodeScene,
    setNodeEventPoolOverride,
} from './resolve-map-event';
import type { CutscenePayload, LootCacheActionLines, MapEventPayload, MapEventPool, NodeScene, QuestGiver } from './types';
import type { EnemySlug } from '../../Enemy/enemy.library';
import type { EnemyDifficulty } from '../../Enemy/types';
import type { HazardText } from '../Hazard/hazard.types';
import { BLACKSMITH_WITNESS_VARIANTS } from '../Blacksmith/blacksmith.content';
import { breakwaterChapter } from '../Continents/Coastal-Village/breakwater-chapter';
import { BREAKWATER_CHAPTER_QUESTLINE_ID } from '../breakwater-chapter.questline';

// ─── Shared builders (Act 1) ─────────────────────────────────────────────────
//
// The builders the Act 1 maps share.

export function hazardPool(nodeId: string, description: string): MapEventPool {
    return {
        id: `${nodeId}.hazard`,
        entries: [{ kind: 'hazard', weight: 1, payload: { kind: 'hazard', damage: 2, description } }],
    };
}

/**
 * One cache's authored content: its one-liner, its currency and its two
 * action lines. A cache T has not written yet carries
 * `PLACEHOLDER_CACHE_ACTIONS` (`./types`) on both choices, never invented flavour;
 * `cache-action-lines.engine.test.ts` fails a cache carrying neither.
 */
export interface AuthoredLootCache {
    currency: number;
    description: string;
    actions: LootCacheActionLines;
}

/**
 * T's two action lines, for the cave cache (`cw-6`), verbatim (T, 2026-11-06).
 * The card choice reads the runes; the goods choice loots the dead.
 */
export const CAVE_CACHE_ACTIONS: LootCacheActionLines = Object.freeze({
    card: 'Read the runes inside the cave',
    item: 'Plunder the corpses left by the previous patrons',
});

// The Breakwater's five caches, in `LOOT_NODES` order: the pier end, the boat
// sheds, the riverbank, the old watchtower (level 6 country, as the strongbox)
// and the high pass (level 2 country, as the jar). Each says what the coin was
// and whose, and its two action lines say what you do for each choice.
export const COAST_LOOT_CACHES: ReadonlyArray<AuthoredLootCache> = [
    {
        currency: 8,
        description: 'A purse of shillings snagged in the netting at the pier end. Its owner went into the water in a winter gale, and the tide brought back only this.',
        actions: { card: 'Read the knots the drowned man tied in the netting', item: 'Cut the purse free and say nothing, as the town does' },
    },
    {
        currency: 12,
        description: 'A strongbox under the pilings of the boat sheds. The hamlet hides here what it strips from the drowned before the town\'s book can count it, and at the year\'s end they draw lots for it over supper.',
        actions: { card: 'Read the lots chalked under the lid', item: 'Take what the hamlet hid. Leave the wedding ring. Someone comes down at night to look for it' },
    },
    {
        currency: 6,
        description: 'A jar wedged among the stones where the river drops what it carries. The town sends its children along the bank after each flood to turn out the pockets of what comes down, and they missed this.',
        actions: { card: 'Read the flood marks scored into the bank stones', item: 'Empty the jar the river kept' },
    },
    {
        currency: 12,
        description: 'The men of the watch put their pay in a box against the spring, to stand the relief a drink when it came. The box is under the fallen stair, and it is all there.',
        actions: { card: 'Read the last page of the watch\'s log', item: 'Take the pay they saved for the relief' },
    },
    {
        currency: 6,
        description: 'A purse jammed deep in a cleft below the toll hut. A mother hid it there from the toll men and then could not trust them with it, and took her children back down the mountain. It held the whole toll.',
        actions: { card: 'Read the names scratched into the toll hut wall', item: 'Take what she would not trust the toll men with' },
    },
];
export function lootCachePool(nodeId: string, cache: AuthoredLootCache): MapEventPool {
    return {
        id: `${nodeId}.loot-cache`,
        entries: [{
            kind: 'loot-cache', weight: 1,
            payload: { kind: 'loot-cache', currency: cache.currency, description: cache.description, actions: cache.actions },
        }],
    };
}

// A village with all three counters: the paid rest, the card shop and the
// Anvil. The mobile village screen opens the Anvil from this payload and seeds the session from the player's live rail
// and wallet (`state/blacksmith/store-actions.ts`). The village names are the
// node labels of each later map's beat sheet (`ANVIL_VILLAGE_NAMES`).
function anvilVillagePool(nodeId: string, description: string): MapEventPool {
    return villagePool(nodeId, ANVIL_VILLAGE_NAMES[nodeId] ?? 'The Smithy', description);
}

/** A village named `villageName` with all three counters (the paid rest, the card shop, the Anvil). */
export function villagePool(nodeId: string, villageName: string, description: string): MapEventPool {
    return {
        id: `${nodeId}.village`,
        entries: [{
            kind: 'village', weight: 1,
            payload: {
                kind: 'village',
                villageName,
                rest: true,
                cardShop: true,
                anvil: { variants: BLACKSMITH_WITNESS_VARIANTS },
                description,
            },
        }],
    };
}

export function campRestPool(nodeId: string, description: string, dream?: string): MapEventPool {
    return {
        id: `${nodeId}.rest`,
        entries: [{
            // A cavern camp is never an inn.
            kind: 'rest', weight: 1,
            payload: { kind: 'rest', shelter: 'camp', description, ...(dream ? { dream } : {}) },
        }],
    };
}

function damageHazardPool(nodeId: string, damage: number, description: string): MapEventPool {
    return {
        id: `${nodeId}.hazard`,
        entries: [{
            kind: 'hazard', weight: 1,
            payload: { kind: 'hazard', damage, description },
        }],
    };
}

function currencyLootPool(nodeId: string, currency: number, description: string, actions: LootCacheActionLines): MapEventPool {
    return {
        id: `${nodeId}.loot-cache`,
        entries: [{
            kind: 'loot-cache', weight: 1,
            payload: { kind: 'loot-cache', currency, description, actions },
        }],
    };
}

// ─── The Anvil, once per region ──────────────────────────────────────────────
//
// One village with an Anvil counter sits on one node near each later Act 1
// region's exit, a step from its door fight: the Charcoal Wood's well, the
// Beacon Crags' falls and the Lantern Deep's forge (column 4). The Breakwater
// has two, its harbour town and its walled manor (`BREAKWATER_ANVIL_NODES`).
// Same engine, budget and witness variants everywhere. Each village's
// description is its host's line, shown under the host's portrait on the
// village hub; the smith speaks on the Anvil screen (`blacksmith.copy.ts`).

/** The Breakwater's two villages' host lines, one each. */
const BREAKWATER_HOST_LINES: Readonly<Record<string, string>> = {
    'bw-t4': 'The harbour town keeps one lane lit for strangers, with the inn, the shop and the forge on it, and shutters on the rest. Behind the shutters the town counts your coin through the gap and lays wagers on the sum.',
    'bw-m5': 'The manor was built before the lamp was sold, when a wall was only for the wind. Its gate stands open still, and every candle in its windows is marked down the side.',
};
export const ACT1_ANVIL_NODES: Readonly<Record<string, string>> = {
    'charcoal-wood': 'cw-18',
    'beacon-crags':  'bc-12',
    'lantern-deep':  'ld-14',
};
const ANVIL_VILLAGE_NAMES: Readonly<Record<string, string>> = {
    'cw-18': 'The Well',
    'bc-12': 'The Falls',
    'ld-14': 'The Forge',
};
const ANVIL_NODE_IDS: ReadonlySet<string> = new Set(Object.values(ACT1_ANVIL_NODES));

/** The Breakwater's two Anvil villages; every village on its node list is one of them. */
export const BREAKWATER_ANVIL_NODES: readonly string[] = ['bw-t4', 'bw-m5'];

// ─── Empty waypoints ─────────────────────────────────────────────────────────
//
// The nodes that held a gathering event until the kind was cut. They carry no
// pool: arriving reveals their roads and resolves to nothing, and the map
// draws them as a waypoint. The later chapters' plots re-author them. The
// Breakwater has none: every node on its list carries a pool
// (`BREAKWATER_CHAPTER_POOLS`).
export const ACT1_WAYPOINT_NODES: Readonly<Record<string, readonly string[]>> = {
    'charcoal-wood': ['cw-4', 'cw-8', 'cw-14'],
    'beacon-crags':  ['bc-7'],
    'lantern-deep':  ['ld-7'],
};
const WAYPOINT_NODE_IDS: ReadonlySet<string> = new Set(Object.values(ACT1_WAYPOINT_NODES).flat());

/** One node's scene slot, keyed by its map: a row of `NODE_SCENES`. */
export interface NodeSceneEntry { continent: string; map: string; nodeId: string; scene: NodeScene }

// ─── The Breakwater (Act 1, map 1) ───────────────────────────────────────────
//
// T's Chapter 1 map (`Continents/Coastal-Village/breakwater-chapter.ts`): 43
// nodes, one pool each but the windmill, by the node list's board kind
// (`plan/116-bw1-breakwater-rebuild.md`).
//
// Each fight node binds one foe at one level (`BW_ENCOUNTER_FOES`, T's
// Breakwater table). Placeholders until T's sessions: the elites are the
// Green Jelly, the Saint Beneath is the chapter boss at the door fight's
// level (EN3b, 2026-11-07);
// hazards are the shared damage hazard; rests, loot caches and villages
// come from the shared builders, and the scenes sit in `BW_NODE_SCENES`.
// Every hazard, rest and dream line is the node's own (`BREAKWATER_HAZARD_LINES`,
// `BREAKWATER_REST_LINES`, `BREAKWATER_REST_DREAMS`).

/** The Breakwater's elite, pinned low like every Act 1 fight. */
export const BW_ELITE_LEVEL = 3;

/**
 * The Saint Beneath's level at the Sea Keep. T wants the player at level
 * 8-10 on arrival, so the Saint fights at its full authored 320 VITAE
 * (no level scaling under 8).
 */
export const BW_DOOR_LEVEL = 8;

/** A board kind: what each node of the node list is. */
export type BreakwaterChapterKind =
    | 'start' | 'village' | 'quest' | 'boss' | 'elite' | 'hazard'
    | 'fight' | 'rest' | 'loot' | 'travel';

/** Each node's board kind and place (the node list's Kind and Place columns). */
export const BREAKWATER_CHAPTER_KINDS: Readonly<Record<string, { kind: BreakwaterChapterKind; place: string }>> = {
    'bw-w1': { kind: 'start',    place: 'Windmill' },
    'bw-w2': { kind: 'fight',    place: 'Gallows crossroads' },
    'bw-w3': { kind: 'fight',    place: 'Field road' },
    'bw-w4': { kind: 'rest',     place: 'West cliff road' },
    'bw-w5': { kind: 'elite',    place: 'Keep causeway' },
    'bw-k1': { kind: 'quest',    place: 'Keep gate' },
    'bw-k2': { kind: 'boss',     place: 'Sea keep' },
    'bw-h1': { kind: 'fight',    place: 'Quay end' },
    'bw-h2': { kind: 'fight',    place: 'Crane quay' },
    'bw-h3': { kind: 'fight',    place: 'Harbour light pier' },
    'bw-h4': { kind: 'hazard',   place: 'The wreck' },
    'bw-h5': { kind: 'rest',     place: 'Moored ship' },
    'bw-h6': { kind: 'travel',   place: 'Sea cave mouth' },
    'bw-h7': { kind: 'fight',    place: 'Long pier' },
    'bw-h8': { kind: 'loot',     place: 'Pier end' },
    'bw-c0': { kind: 'travel',   place: 'Cave face' },
    'bw-c1': { kind: 'elite',    place: 'Sea cave' },
    'bw-c2': { kind: 'quest',    place: 'Fishermen\'s camp' },
    'bw-t1': { kind: 'fight',    place: 'Harbour steps' },
    'bw-t2': { kind: 'fight',    place: 'Bridge approach' },
    'bw-t3': { kind: 'fight',    place: 'Town gate' },
    'bw-t4': { kind: 'village',  place: 'Harbour town' },
    'bw-t5': { kind: 'hazard',   place: 'Back lanes' },
    'bw-t6': { kind: 'fight',    place: 'Upper town' },
    'bw-b1': { kind: 'quest',    place: 'River bridge' },
    'bw-b2': { kind: 'travel',   place: 'Far bank' },
    'bw-l1': { kind: 'fight',    place: 'Cliff crossroads' },
    'bw-l2': { kind: 'hazard',   place: 'Clifftop chapel' },
    'bw-l3': { kind: 'rest',     place: 'Cliff road' },
    'bw-l4': { kind: 'elite',    place: 'Lighthouse path' },
    'bw-l5': { kind: 'quest',    place: 'Lighthouse' },
    'bw-d1': { kind: 'fight',    place: 'Fishing hamlet' },
    'bw-d2': { kind: 'loot',     place: 'Boat sheds' },
    'bw-d3': { kind: 'fight',    place: 'Hamlet rise' },
    'bw-d4': { kind: 'hazard',   place: 'Tower switchbacks' },
    'bw-d5': { kind: 'loot',     place: 'Old watchtower' },
    'bw-m1': { kind: 'fight',    place: 'South fork' },
    'bw-m2': { kind: 'hazard',   place: 'River meadow' },
    'bw-m3': { kind: 'loot',     place: 'Riverbank' },
    'bw-m4': { kind: 'hazard',   place: 'Manor road' },
    'bw-m5': { kind: 'village',  place: 'Walled manor' },
    'bw-p1': { kind: 'hazard',   place: 'Foothills' },
    'bw-p3': { kind: 'loot',     place: 'High pass' },
};

/** The four quest nodes: their place in the chain and their refusal line. */
const QUEST_NODES: Readonly<Record<string, { node: number; description: string; turnInLine?: string; lockedLine: string; giver: QuestGiver }>> = {
    'bw-c2': {
        node: 2,
        description: 'Abel Corse says, Ask the man in the tower who lit it. The master would know that much.',
        turnInLine: 'Abel Corse says, Seven living. Tell her that her brother is one of the seven. The master lives too. Tell her the master will not come home.',
        lockedLine: 'The men by the fire look past you. You were not sent, and they have nothing for one who was not sent.',
        giver: { name: 'Abel Corse', portrait: 'fishermen-elder' },
    },
    'bw-l5': {
        node: 3,
        description: 'Enoch Marrable says, Take it. I will enter it as lost overboard.',
        turnInLine: 'Enoch Marrable says, Entered as lit. It was not lit. Your man saw the sea door under the keep, standing open, and the light of it laid along the head. They paid me a key when they took the lamp. I have not used it.',
        lockedLine: 'Enoch Marrable is at his log and does not lift his head. He has no word for one who brings him no question.',
        giver: { name: 'Enoch Marrable', portrait: 'lighthouse-keeper' },
    },
    'bw-k1': {
        node: 4,
        description: 'Serjeant Dunmore says, The stair goes down. Keep to the wall. Do not look into the light. Do not. He draws the bar and does not watch you go.',
        turnInLine: 'Serjeant Dunmore says, None to pass without the key. That is the key. Then those are the orders. If he knows you in there, tell him. No. Tell him nothing. Pass.',
        lockedLine: 'The serjeant does not move from the gate. None to pass without the key, he says, and you have no key.',
        giver: { name: 'Serjeant Dunmore', portrait: 'gate-warden' },
    },
    'bw-b1': {
        node: 5,
        description: 'Tolliver Pease says, Is he done. No, I would feel it in the chain. The far bank pays the keep across this bridge and a penny in the shilling stops with me, so I will not hurry you, and you will not hurry me.',
        turnInLine: 'Tolliver Pease says, Well. He is done, then. I heard it in the chain, it has gone slack as a widow\'s purse. Cross. No charge. There is no one left to charge it to.',
        lockedLine: 'Tolliver Pease pats the chain as he would a dog. Not while he sits in that house, he says, and offers you the stool.',
        giver: { name: 'Tolliver Pease', portrait: 'bridge-keeper' },
    },
};

/** The loot caches, as indexes into the shared coastal caches. */
const LOOT_NODES: Readonly<Record<string, number>> = { 'bw-h8': 0, 'bw-d2': 1, 'bw-m3': 2, 'bw-d5': 3, 'bw-p3': 4 };

/** The travel nodes: the sea cave passage both ways, and the far bank on to the Charcoal Wood. */
const TRAVEL: Readonly<Record<string, MapEventPayload>> = {
    'bw-h6': {
        kind: 'travel', destination: { node: 'bw-c0' },
        prompt: 'The sea cave runs under the cliff to a cove no boat could find. The men of the lost boat could walk up it to the town in an hour. They have not. The master will not go, and they will not leave him.',
    },
    'bw-c0': {
        kind: 'travel', destination: { node: 'bw-h6' },
        prompt: 'The cave runs back up under the cliff to the harbour, where the town waits on what the sea brings in. Behind you the cold light in the weed wakes and goes out.',
    },
    'bw-b2': {
        kind: 'travel', destination: { map: 'charcoal-wood', continent: 'coastal-continent' },
        prompt: 'Behind you Tolliver Pease keeps a chain gone slack. Ahead the road runs into a wood full of smoke.',
    },
};

/** A Breakwater village: an Anvil village, refused for a node `BREAKWATER_ANVIL_NODES` does not name. */
export function breakwaterVillagePool(nodeId: string, place: string): MapEventPool {
    if (!BREAKWATER_ANVIL_NODES.includes(nodeId)) {
        throw new Error(`content: Breakwater village ${nodeId} is not in BREAKWATER_ANVIL_NODES`);
    }
    return villagePool(nodeId, place, BREAKWATER_HOST_LINES[nodeId]!);
}

function single(nodeId: string, payload: MapEventPayload): MapEventPool {
    return { id: `${nodeId}.${payload.kind}`, entries: [{ kind: payload.kind, weight: 1, payload }] };
}

/**
 * The foe and level each Breakwater fight node binds (T's Breakwater table,
 * every foe under level 10; a zone's two foes alternate across its nodes).
 * Every `fight` node has a row; the sea cave's elite draws are in
 * `BW_ELITE_DRAWS`. EN3b (2026-11-07) recast the chapter: six new faces hold
 * six cut foes' nodes at their levels, and the five nodes of the four benched
 * with no face (Float-Eye, Gallows Crow, Curfew-Ringer, Smokehouse Gutter) are
 * refilled by duplication: `bw-t3` takes a Brine-Widow and `bw-d1` a
 * Net-Mender (keepers), while `bw-w2` and `bw-m1` take a Quay-Crab and
 * `bw-w3` a Coralback (repeats of new recast faces). The ten foes cut from the
 * chapter stay in the library but are placed in none of these tables (T,
 * 2026-11-06: "they're just not in chapter 1").
 */
export const BW_ENCOUNTER_FOES: Readonly<Record<string, ActOneFoe>> = {
    // Fields & south road, level 2.
    'bw-w2': { slug: 'quay-crab', level: 2 },
    'bw-w3': { slug: 'coralback', level: 2 },
    'bw-m1': { slug: 'quay-crab', level: 2 },
    // The quays, level 3.
    'bw-h1': { slug: 'net-mender', level: 3 },
    'bw-h2': { slug: 'quay-crab', level: 3 },
    'bw-h3': { slug: 'net-mender', level: 3 },
    // The long pier and harbour steps, level 4.
    'bw-h7': { slug: 'brine-widow', level: 4 },
    'bw-t1': { slug: 'coralback', level: 4 },
    // The town, level 5.
    'bw-t2': { slug: 'bilge-stalker', level: 5 },
    'bw-t3': { slug: 'brine-widow', level: 5 },
    'bw-t6': { slug: 'coralback', level: 5 },
    // The cliffs and the hamlet, level 6.
    'bw-l1': { slug: 'bilge-stalker', level: 6 },
    'bw-d1': { slug: 'net-mender', level: 6 },
    'bw-d3': { slug: 'bilge-stalker', level: 6 },
};

/**
 * The elite nodes' draws (phase EN1j): each elite node names one to three foes,
 * and with several the map's seeded pool roll (`rollPool`, run once on arrival
 * from the run's RNG) picks one with equal odds. Every elite node has its row now
 * (EN1j, EN1k, EN1l); one with no row would keep the Green Jelly staged as an
 * elite. Levels are T's Breakwater table, every foe under level 10.
 */
export const BW_ELITE_DRAWS: Readonly<Record<string, readonly ActOneFoe[]>> = {
    // The sea cave, level 5: the Cave Choir (EN1j), the Tithe-Collector (EN1h) or Saltwick Swarm (MV1d), a third each.
    'bw-c1': [
        { slug: 'cave-choir', level: 5 },
        { slug: 'tithe-collector', level: 5, difficulty: 'elite' },
        { slug: 'saltwick-swarm', level: 5 },
    ],
    // The lighthouse path, level 7: the Lamplighter or the Wrecker (EN1k).
    'bw-l4': [{ slug: 'lamplighter', level: 7 }, { slug: 'wrecker', level: 7 }],
    // The keep causeway, level 8 (phase EN1l): the Wreckmaster or the Tide-Gate.
    'bw-w5': [{ slug: 'wreckmaster', level: 8 }, { slug: 'tide-gate', level: 8 }],
};

/**
 * An elite node's pool: one `encounter` entry per foe, each `weight: 1`, so
 * the map's pool roll draws each with equal odds. One to three foes; any other
 * count is an authoring error.
 */
export function eliteDrawPool(nodeId: string, foes: readonly ActOneFoe[]): MapEventPool {
    if (foes.length < 1 || foes.length > 3) {
        throw new Error(`breakwater: elite ${nodeId} names ${foes.length} foes; an elite node draws one to three`);
    }
    return { id: `${nodeId}.encounter`, entries: foes.map(foe => cwEncounterPool(nodeId, foe).entries[0]!) };
}

/** The pool for one node of the new map, by its board kind; the start node has none. */
function poolFor(nodeId: string): MapEventPool | null {
    const { kind, place } = BREAKWATER_CHAPTER_KINDS[nodeId]!;
    switch (kind) {
        case 'start':    return null;
        case 'fight': {
            const foe = BW_ENCOUNTER_FOES[nodeId];
            if (!foe) throw new Error(`breakwater: fight ${nodeId} has no row in BW_ENCOUNTER_FOES`);
            return cwEncounterPool(nodeId, foe);
        }
        case 'elite': {
            const draw = BW_ELITE_DRAWS[nodeId];
            if (draw) return eliteDrawPool(nodeId, draw);
            return cwEncounterPool(nodeId, { slug: 'green-jelly', level: BW_ELITE_LEVEL, difficulty: 'elite' });
        }
        case 'boss':     return cwEncounterPool(nodeId, { slug: 'saint-beneath', level: BW_DOOR_LEVEL, isBoss: true });
        case 'hazard':   return hazardPool(nodeId, nodeLine(BREAKWATER_HAZARD_LINES, nodeId, kind));
        case 'rest':     return campRestPool(nodeId, nodeLine(BREAKWATER_REST_LINES, nodeId, kind), BREAKWATER_REST_DREAMS[nodeId]);
        case 'loot':     return lootCachePool(nodeId, COAST_LOOT_CACHES[LOOT_NODES[nodeId]!]!);
        case 'village':  return breakwaterVillagePool(nodeId, place);
        case 'travel':   return single(nodeId, TRAVEL[nodeId]!);
        case 'quest': {
            const q = QUEST_NODES[nodeId]!;
            return single(nodeId, {
                kind: 'quest', questline: BREAKWATER_CHAPTER_QUESTLINE_ID,
                node: q.node, description: q.description, lockedLine: q.lockedLine, giver: q.giver,
                ...(q.turnInLine !== undefined ? { turnInLine: q.turnInLine } : {}),
            });
        }
    }
}

/** A node's own line from a per-node table; a node the table misses is an authoring error. */
function nodeLine(table: Readonly<Record<string, string>>, nodeId: string, kind: string): string {
    const line = table[nodeId];
    if (line === undefined) throw new Error(`breakwater: ${kind} ${nodeId} has no line of its own`);
    return line;
}

/** Each Breakwater hazard's line, keyed by node id: what the place does to you. */
export const BREAKWATER_HAZARD_LINES: Readonly<Record<string, string>> = Object.freeze({
    'bw-m2': 'The river has been over the meadow and gone back. It left a grey silt washed down off the far bank, and under it the ground is soft as gruel and takes you to the knee.',
    'bw-p1': 'In the hungry years the toll men pulled down the cairns on the foothill path, so that none found the way up but by their guiding. The scree goes out from under you where the cairns stood.',
    'bw-m4': 'A walled road toward the lit windows of the manor. The light does not reach the road. The ruts are axle deep and black with standing water, and the walls give you nothing to hold.',
    'bw-h4': 'The ebb is short. The swell runs in through the gap where the tooth is gone and lifts the boat and drops her, and the weed on the reef goes out from under you like wet hide.',
    'bw-t5': 'The back lanes run steep and unlit, and no lamp hangs at any corner, for a lamp is owed for. The cobbles are greased with fish oil. The shutters stay closed whatever you call out.',
    'bw-l2': 'The chapel sits crooked on its old footings where the town rolled it round, and the floor has opened along the seam. Under the cracks the cliff drops straight to the sea. You cross it on your knees, as the town does.',
    'bw-d4': 'The path doubles back up the face of the head, and rain has taken its edge in bites. Where it is gone you go on hands and knees, with the sea working at the rock below.',
});

/**
 * A Breakwater hazard node's own title and nine lines, keyed by node id. The
 * wreck and the tower switchbacks have no entry: the hazards their puzzles
 * were cut from already speak of that ground. Read it through
 * `hazardTextAtNode`, never directly, so a node it misses gets the pooled text.
 */
export const BREAKWATER_HAZARD_TEXTS: Readonly<Record<string, HazardText>> = Object.freeze({
    'bw-m2': {
        title: 'THE SOFT GROUND',
        scenario: 'The river has gone back to its bed, and what it left behind looks like ground. It will bear a crow. It will bear a dog. It waits for something heavier.',
        intro: 'The silt lets go of each leg slowly, with a sound like breath, and every step out is paid for with a deeper one. The hard ground comes no nearer.',
        boardHeadline: 'THE SILT HOLDS',
        safeBoardNote: 'test each step and keep moving',
        riskBoardNote: 'run the open silt, both meters',
        safeRouteName: 'THE SLOW WADE',
        riskRouteName: 'THE OPEN SILT',
        safeRouteDesc: 'One combined meter. Feel for the firm places, lean, and drag each leg out after you. Slow and cold, and the silt takes its share.',
        riskRouteDesc: 'Straight over, before the silt can close on your feet. Both meters, and no standing still.',
    },
    'bw-p1': {
        title: 'THE PULLED CAIRNS',
        scenario: 'Each cairn on this path marked a place where the slope would hold. The toll men pulled them down in the hungry years, and charged for the knowing.',
        intro: 'The scree moves when you move. Stones go by you down the hill and you hear them for a long while after. Some at the bottom would not pay, and some could not.',
        boardHeadline: 'THE SCREE RUNS',
        safeBoardNote: 'feel out the old cairn stones',
        riskBoardNote: 'run the loose slope, both meters',
        safeRouteName: 'THE CAIRN STONES',
        riskRouteName: 'THE LOOSE SLOPE',
        safeRouteDesc: 'One combined meter. Hands and knees from one scattered cairn to the next, and trust no stone you have not leaned on.',
        riskRouteDesc: 'Up the scree faster than it can carry you down. Both meters, and the slope does not wait.',
    },
    'bw-m4': {
        title: 'THE BLACK RUTS',
        scenario: 'The carts have gone up to the manor by this road since the wall was raised, heavy going up and empty coming down. The ruts they wore have never dried.',
        intro: 'You go in to the thigh where the road looked level. The water is black and has a skin on it. Ahead the windows are lit, and no one has come to them.',
        boardHeadline: 'THE RUTS DEEPEN',
        safeBoardNote: 'keep to the strip between the ruts',
        riskBoardNote: 'wade the ruts straight on, both meters',
        safeRouteName: 'BETWEEN THE RUTS',
        riskRouteName: 'THE BLACK WATER',
        safeRouteDesc: 'One combined meter. One foot before the other along the strip the wheels left, in the dark. It is long, and it is slick.',
        riskRouteDesc: 'Down into the black water, and shoulder through it to the gate. Both meters, and the bottom is not where you think.',
    },
    'bw-t5': {
        title: 'THE UNLIT LANES',
        scenario: 'The lanes run steep between shut houses. When someone falls here in the night the whole street hears it, and in the morning the stones are washed.',
        intro: 'Your feet go from under you on the oil. You call out, and behind the nearest shutter the talk stops until you have done. Then it goes on.',
        boardHeadline: 'NO SHUTTER OPENS',
        safeBoardNote: 'feel along the walls from door to door',
        riskBoardNote: 'run the steep lane blind, both meters',
        safeRouteName: 'DOOR TO DOOR',
        riskRouteName: 'THE STEEP LANE',
        safeRouteDesc: 'One combined meter. Keep a hand to the wall and count the doors as you pass. None will open, but they are something to hold.',
        riskRouteDesc: 'Take the lane at a run, before the oil can have your feet. Both meters, in the dark, with no one coming.',
    },
    'bw-l2': {
        title: 'THE OPEN SEAM',
        scenario: 'The town rolled its chapel round to look upon the keep, and no one looked to the footings. The floor has parted since. They kneel on either side of the seam and do not speak of it.',
        intro: 'Cold air comes up through the cracks and it smells of the sea. Far down something white goes back and forth on the rock. The floor leans a little toward the opening.',
        boardHeadline: 'THE FLOOR PARTS',
        safeBoardNote: 'cross on your knees, a hand at a time',
        riskBoardNote: 'jump the open seam, both meters',
        safeRouteName: 'ON YOUR KNEES',
        riskRouteName: 'OVER THE SEAM',
        safeRouteDesc: 'One combined meter. Go down as the town goes down, spread your weight, and keep your eyes on the far wall. It is slow.',
        riskRouteDesc: 'Stand up on the leaning floor and jump. Both meters, and the sea is a long way under.',
    },
});

/** Each Breakwater rest's line, keyed by node id: where you sleep. */
export const BREAKWATER_REST_LINES: Readonly<Record<string, string>> = Object.freeze({
    'bw-w4': 'A ledge below the cliff road, out of the wind. Across the water the keep stands black and not one of its windows is lit, though something in it is burning. You sleep with your back to it.',
    'bw-h5': 'You sleep in a corner of the hulk\'s hold, among salvage chalked with the names of the houses it is owed to. The sea boots by your head are chalked with a child\'s name, in a child\'s hand.',
    'bw-l3': 'You sleep in the lee of a stone hut built for the tower\'s men. The town took its door and its roof slates the year the lamp was sold, there being no further need.',
});

/** The dream line each Breakwater rest shows while the night passes (ET1c), keyed by node id, one per rest. */
export const BREAKWATER_REST_DREAMS: Readonly<Record<string, string>> = Object.freeze({
    'bw-w4': 'You dream of the walkers on the heath going in file toward the cresset, and of snow filling their tracks so that none who came after could follow, and none did.',
    'bw-h5': 'You dream of the drowned being rowed out to the keep\'s sea door by night, and they sit up in the boats in their bare feet and look back at the town.',
    'bw-l3': 'You dream of the tower lit. Its light lies on the water and the water is full of boats coming home, and not one casts a shadow, and not one comes any nearer.',
});

/** The 42 pools, in map-definition order: every node but the windmill, whose own event is none. */
export const BREAKWATER_CHAPTER_POOLS: ReadonlyArray<{ nodeId: string; pool: MapEventPool }> =
    breakwaterChapter.nodes.flatMap(n => {
        const pool = poolFor(n.id);
        return pool ? [{ nodeId: n.id, pool }] : [];
    });

/**
 * The Breakwater's scene slots, played once a run before each node's own
 * event: T's 22 approved Chapter 1 scenes, S-01 to S-22 of
 * `plan/ballots/narrator-chapter1.md`, one entry per scene, each panel one
 * line, copied as the ledger has it (`scripts/narrator-verdicts.test.mjs`
 * reads them back). The windmill opens the chapter and gives the chain's
 * first step. A scene with no picture of its own shows the picture of the
 * nearest scene that has one (fewest roads on the map, a tie to the first of
 * the windmill, the chapel, the watchtower, the pass) until T supplies art
 * (T to confirm). No scene has a `description`: the ledger has none.
 */
export const BW_NODE_SCENES: ReadonlyArray<NodeSceneEntry> = [
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-w1',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'windmill-headland',
                lines: [
                    'Before the roads there was one Lamp over all this country. It hung above a mountain inland from a chain of four hundred links and burned without oil or tending, and whatever stood beneath it cast no shadow, neither man nor beast nor standing stone. I know the count of the links. The shadows it forbade did not perish. They went into the sea, and the folk of this coast call them the Owed.',
                    'Then the Lamp was let down and broken, and the pieces were carried off like the relics of a murdered saint to the houses of those who could pay. You come to the coast in the age that followed, on foot, through fields gone to thistle and dock and the grey stalks of a grain no one has sown since the Lamp came down. The sea beyond is black from shore to rim.',
                    'A windmill stands on the headland with its sails lashed and its stones still. Below it lies a walled harbour built against a reef that curves out of the surf pale and toothed, and on the far head a tower with no fire in it. A woman waits in the door of the mill.',
                    'Ann Greave says, You are going down. Am I wrong. I am not. A boat of ours did not come in last night and my brother is in her, and who in that town has an hour to walk the shore and look. No one. So it is you. She looks at your hands and then at the road. Find her men, she says, and she does not say it twice.',
                ],
                effect: { giveQuestStep: { questline: BREAKWATER_CHAPTER_QUESTLINE_ID, step: 1 } },
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-w2',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'gallows-crossroads',
                lines: [
                    'At the crossroads stands a frame of grey oak with an iron cresset hung from its arm, to bring walkers in off the heath. When the fires failed the walkers yet came, in snow and in fog, and they lie under the cairns along the ditch where the frost found them.',
                    'Their shadows did not lie down with them. On a clear night you may see those yet upon the heath, thirty one, walking in file toward a fire that is not there.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-h1',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'harbour-quay',
                lines: [
                    'After dusk the harbour goes on working. Men coil line by the feel of it and step from gunwale to gunwale with no lantern among them. You go down among the tarred hulls and the stacked creels and the nets hung like the cerements of some drowned order, and no one calls out. Beyond the mole the sea heaves under the stars and gives none of them back.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-h3',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'harbour-quay',
                lines: [
                    'On the pier stands an iron post with a fire pan at its head, where a flame was kindled each dusk from the lamp in the tower. Thirty years gone the council sat one evening and sold that lamp to the lord of the keep by a show of hands. Each house that raised a hand was paid in coin, and no word of it was sent to the ships.',
                    'That night the sea came up the harbour steps as far as the third stair and stood there until morning, black and without wave, and went down again.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-h4',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'wreck-reef',
                lines: [
                    'She lies on the outer reef with her back broken across it. At the ebb you can see the sockets, each wider than a well, and the boat lies in the gap where a tooth is gone, and the swell goes in and out of her like breath. Her nets are aboard and her oars are shipped and there is no one in her.',
                    'Whatever owned this jaw was dead before the sea was salt. The town calls it the Gape and fishes in its lee.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-h5',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'harbour-quay',
                lines: [
                    'A hulk lies chained at the inner mole and in her great cabin the town keeps its book. Each wreck has a page. The shares are set down by household, and the custom is written at the head of every leaf, that no swimmer is to be taken from the water until the cargo is in.',
                    'They hold to it. When the cargo is ashore the children are let down among the drowned before any grown man, that they may have first choice of the boots, and the mothers stand at the rail and call down which to take. The drowned, when the boots are off them, are rowed by night to the sea door of the keep. The book calls this the tithe and has a column for it.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-c0',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'sea-cave',
                lines: [
                    'The cave lets you out beneath the cliff into a cove no boat could find. The water lies still as poured lead. Where the swell turns the weed a cold fire wakes in it and runs and goes out, green and without heat, and by that light you see your own shadow on the shingle. It lies as a shadow should. You stand a while and look at it.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-c2',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'sea-cave',
                lines: [
                    'Seven men sit about a fire of wreckwood far back under the overhang, where the sea cannot see it, and the eighth sits apart with his back to it. That is Abel Corse, who was master of the boat. He does not turn.',
                    'Abel Corse says, Wind north and east, backing. Nine fathom on the lead and shoaling. Forty years the master has brought her in by the feel of the bottom. That night there was a light on the head, white, and nothing in the boat cast a shadow by it, and the master put the helm over and stood in for it like a man going home.',
                    'He says, The boy was in the bow to call the rocks. Eleven years old, the master\'s daughter\'s son. He called them. He called them twice. The master said, Hush, it is lit. The sea gave the boy back on the second tide and the men put him under stones above the wrack, and they keep a watch on the stones.',
                    'He has the boy\'s bow line in his lap. He has coiled it and shaken it out and coiled it again since they came ashore, and he is coiling it now.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-t2',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'river-bridge',
                lines: [
                    'The river comes down to the sea east of the town and one bridge crosses it, with a chain drawn across at the height of your chest. On the far bank the country lies low and wooded and a smoke stands over it from end to end like a second and lower sky. No bird crosses in either direction. The water runs clear to midstream and beyond midstream it runs grey, and the two do not mingle.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-t4',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'harbour-town',
                lines: [
                    'The herring did not come this year nor the year before. What the nets bring up now is black and boneless and is put back with a prayer. The town sits to its supper behind closed shutters, and the bowls are shallow and the children quiet, and the old go early to bed that they may be hungry in their sleep and not in company.',
                    'Hob Lathe keeps the inn. He says very low, You will want a bed. It is the quiet season. It has been the quiet season some while. He sets the bowl before you as if it might wake.',
                    'Verity Scole keeps the shop. She says, Salt, a peck, two shillings. Line, the fathom, a penny. Talk is a shilling the quarter hour and you have had a third of one. Across the lane Osric Kell stands at a cold forge and looks at the iron you carry. He says, Poor, and goes back in.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-t6',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'harbour-town',
                lines: [
                    'Above the lanes the houses are tall and built of dressed stone. Every window in the street looks west along the shore toward the keep, and in each a chair is set, and at evening the chairs are filled. There is not one pane in all that hill of glass that faces the sea.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-l2',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'clifftop-chapel',
                lines: [
                    'The chapel on the cliff was built to face the rising sun. The town drew it round on rollers in one summer to look upon the keep. The priest who would not carry the altar across was put out on the cliff road in January, and the one who came after was paid.',
                    'Where the altar lamp hung they have hung a glass float filled with seawater from under the keep, and at night it is very faintly white. They kneel beneath it to the lord of that house and call him the Saint Beneath.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-l3',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'lighthouse',
                lines: [
                    'The road runs along the cliff top through thrift and short grass and the wind comes clean off the water. Ahead the tower stands unlit against the sky. It is a single bone, hollowed, and the stair winds up inside it where the marrow was. Two hundred and six steps to the lamp room. You did not ask. The seventh from the top is loose and was loose before any lamp was carried up it.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-l5',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'lighthouse',
                lines: [
                    'The warden of the tower is Enoch Marrable and he climbs it at dusk every night of the year. He trims no wick, for there is none. He stands his watch beside the empty mount and at dawn he comes down and writes in the log.',
                    'He turns the book that you may see it. Enoch Marrable says, Fourteenth of the month. Wind south west, fresh. Lit at the sixth hour, burned clear, doused at dawn. Thirty years and no entry missed. Remark the hand.',
                    'The town pays him four shillings a week to write it. Each quarter the log goes inland to the men who draw the charts, and the charts yet show a light on this head, and the masters of strange ships yet steer for it with their crews asleep below. He is proud of the hand.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-w5',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'keep-gate',
                lines: [
                    'A causeway of fitted stone runs out to the keep and the tide covers it twice in a day. Along the wrack line the town has left what it leaves. Loaves gone green, a bell with no tongue, a comb, a christening spoon.',
                    'Beyond these the Owed stand in the shallows in their hundreds, in the shapes of men and of cattle, facing the keep, and the tide goes through them.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-k1',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'keep-gate',
                lines: [
                    'The gate of the keep is oak banded in iron and a serjeant stands before it in a coat too heavy for the season. Serjeant Dunmore says, None to pass without the key. None to pass without the key. Those are the orders and I have them by heart.',
                    'There is a grate low in the gate. Each evening he kneels and puts bread through it and something on the other side takes the bread. His son went in at sixteen to serve the lord of the place. The boy\'s shadow came out again the same evening, alone, and it has stood at the foot of the serjeant\'s bed every night for four winters.',
                    'Dunmore says, He was a talker. You could not get your word in. None to pass without. He stops there. Behind the gate something breathes, slow and wet, and the serjeant brushes the crumbs from his knee.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-k2',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'sea-keep',
                lines: [
                    'The stair goes down and not up. Under the keep is a round room with one door to the sea, shut now, and the lamp of the harbour burns on the bare floor, white and soundless. You look for your shadow and there is the floor and the light upon it.',
                    "The lord of the place lies beyond the lamp. Thirty years in that light have taken the edges from him, and he is grown long and pale and scaled, with an old man's face still set in the front of him, its eyes shut. About him on the floor lie the tithes of all those years, laid out in rows, and not one of them has been let to rot.",
                    'He turns toward you what serves him for a face. I know what was paid for this room, and by whom, to the shilling.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-d5',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'old-watchtower',
                lines: [
                    'The tower on the north head was manned against a fleet that was said to be coming. Six men and stores for a season. The relief was to follow in the spring. The log is still on the table and the entries go on for three years in a smaller and smaller hand, and the last of them say only fog, and fog, and wind north, and fog.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-b1',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'river-bridge',
                lines: [
                    'At the bridge head a small man sits on a stool beside the chain with a pot of something warm. Tolliver Pease says, Sit, sit. You want across. Everyone wants across. What will you give me to lift it. No, keep it, I cannot be bought. I have been bought already and the man was prompt.',
                    'He says, While he sits in that house the chain stays drawn, and I would not cross if I were you, and I am not, thank God. Look at that smoke. Does that look like a country. He laughs and the river goes on under him in its two colours, bearing nothing.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-p3',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'high-pass',
                lines: [
                    'The pass is the one road inland and there is a hut of stones at the top of it. In the hungry years families walked up from the coast with what they could carry. Men waited at the hut and asked a toll in coin of people who had only ever been paid in fish. Those who could not pay were relieved of their cooking pot. They turned back.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-m5',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'walled-manor',
                lines: [
                    'The manor stands inside its own wall and there are candles in the windows, tallow, bought dear from inland. No one at the gate asks your name or your road. A fire is lit for you and you sit before it, and for one night the dark is a thing that stands outside a wall.',
                ],
            },
        },
    },
    {
        continent: 'coastal-continent', map: 'breakwater', nodeId: 'bw-b2',
        scene: {
            before: {
                kind: 'cutscene',
                scene: 'river-bridge',
                lines: [
                    'From the far bank you look back. The keep is dark and the tower is dark. What you carried out of that room is the whole of the harbour\'s lamp, a splinter of the Lamp no longer than your thumb, white and cold to hold. The town has watched you go.',
                    'At nightfall they come out along the cliff with timber and pitch. You watch them build the fire with their own hands on the head above the reef.',
                    'Then they go down to the rail and stand in a row with their children before them and wait, and someone has brought the book. Ann Greave stands at the rail with her brother beside her and holds his sleeve. Beyond the reef the black water has begun to move toward the fire.',
                    'Other coasts have built the same fire, and I have each one entered, and what came to it. Inland a mountain you had taken for cloud shows one point of fire near its summit, and it was not there at dusk.',
                ],
            },
        },
    },
];

// ─── The Charcoal Wood (Act 1, map 2) ────────────────────────────────────────
//
// The Charcoal Wood uses the shared builders (hazard and loot, the caverns'
// camp) and the northern forest's roster. It
// adds no enemy, NPC, item or event kind of its own. Every line follows the
// Charcoal Wood beat sheet in `content/story/story-overview.md`: each node's
// stop, job and speaker, in the order a player meets them.
//
// Kind spread over 20 nodes: 7 encounter, 3 rest, 3 loot-cache,
// 3 empty waypoints, 1 hazard, 1 village (the Anvil, cw-18), 1 start node
// (an empty waypoint with an arrival scene in its slot), 1 travel. The northern forest's roster is level 9 and up, so
// every fight here is pinned to an absolute level:
// normals at 10 early and 11 late, the elite at 11, the Collier at 21
// (`docs/reports/chapter2-4-enemies.md`).

/**
 * One pinned Act 1 fight. Float-Eye takes the normal fights, the Green Jelly
 * one mid-region node, each region's lord its door fight (the Saint Beneath, the
 * Collier, the Beaconward and the Creditor). A node with
 * no line of its own falls back to the foe's own description.
 */
/**
 * One authored Act 1 fight. `eliteRelicDrops` is an elite's own relic drop
 * list; every Act 1 elite leaves it absent until T authors the lists, so each
 * draws from the whole elite-only pool.
 */
export interface ActOneFoe {
    slug: EnemySlug; level: number; description?: string; isBoss?: boolean; eliteRelicDrops?: string[];
    /** The tier the slot stages the foe at, when it is not the foe's own (an elite slot). */
    difficulty?: EnemyDifficulty;
}

const CW_FIGHT_LEVEL_EARLY = 10;
const CW_FIGHT_LEVEL_LATE = 11;
const CW_DOOR_LEVEL = 21;

/**
 * Arrival over the river bridge from the Breakwater, told in panels. Like the
 * Breakwater's scenes it has no `description`: the panels are the scene.
 */
const cwArrival: CutscenePayload = {
    kind: 'cutscene',
    scene: 'charcoal-wood-arrival',
    lines: [
        'The bridge is two hundred and twelve paces from the chain to the far bank. I walked it both ways before ever a chain was drawn across it. At the middle the water under you turns from clear to grey. The smoke that stood over this country all down the coast comes to meet you, and it smells of wet sod and of what lies under the sod.',
        'Clearings cut in rings. Clamps smoking under sod. The burners are black to the eyes and they do not look up. Each mound breathes at a seam where the turf is cut back, and a man sits by every one with a rake across his knees and will sit there until morning, and in the morning he will be paid.',
        'There was no fire to sell in this country once, for the Lamp hung over it and that was light enough for any man. I stood under it. I looked down and there was nothing at my feet, no shadow, and I did not think it strange. I was young and supposed it would hang there always.',
    ],
};

export function cwEncounterPool(nodeId: string, foe: ActOneFoe): MapEventPool {
    return {
        id: `${nodeId}.encounter`,
        entries: [{
            kind: 'encounter', weight: 1,
            payload: {
                kind: 'encounter', enemySlug: foe.slug, isBoss: foe.isBoss ?? false, level: foe.level, description: foe.description,
                ...(foe.eliteRelicDrops ? { eliteRelicDrops: [...foe.eliteRelicDrops] } : {}),
                ...(foe.difficulty ? { difficulty: foe.difficulty } : {}),
            },
        }],
    };
}

/** The root graveyard's line. It names no foe: the node draws one of two. */
const CW_ROOT_GRAVEYARD_LINE = 'The burying ground the wood grows from. The burners fell what roots in the graves and sell it to the mourners as fire by the night. Something here keeps the rest.';

export const CW_ENCOUNTER_FOES: Record<string, ActOneFoe> = {
    // c1 — the gibbet
    'cw-5':  {
        slug: 'gallows-crow', level: CW_FIGHT_LEVEL_EARLY,
        description: 'The gibbet’s cage hangs empty and turns on its chain with no wind to turn it. The last of the roost sits its arm, and looks at you as its kind looked at the hanged.',
    },
    // c2 — the stone circle, the footbridge
    'cw-7':  {
        slug: 'float-eye', level: CW_FIGHT_LEVEL_EARLY,
        description: 'Stones older than the Lamp stand in a ring, and the burners go around it. Under the Lamp they cast no shadow. I stood among them and saw it.',
    },
    'cw-10': {
        slug: 'smokehouse-gutter', level: CW_FIGHT_LEVEL_EARLY,
        description: 'The footbridge went soft in the thaw and a burner’s handcart went through it with the load still roped on. He did not let go of the shafts. Beyond it a smokehouse keeps a thin fire, and a man at its bench with a knife.',
    },
    // c3 — the root graveyard: the elite node, drawn per run (`CW_ELITE_DRAWS`); this row is its Green Jelly
    'cw-12': {
        slug: 'green-jelly', level: CW_FIGHT_LEVEL_LATE, difficulty: 'elite',
        description: CW_ROOT_GRAVEYARD_LINE,
    },
    // c4 — the rock chapel, the wayside cross, the east cave: the Night-Seller sells the night at two of them
    'cw-16': {
        slug: 'night-seller', level: CW_FIGHT_LEVEL_LATE,
        description: 'A chapel cut into the rock. The Collier’s daughter lies here. He sold the fire that would have kept her through that winter. Her shoes are still on the step.',
    },
    // The door fight, alone in its column: the exit's only way in. Its lord is named here.
    'cw-17': {
        slug: 'collier', level: CW_DOOR_LEVEL, isBoss: true,
        description: 'Under the wayside cross the oldest kiln is banked over the piece Absalom Tarr, the Collier, buried there. Each night he covered it so as not to see, and each night he uncovered it to look. Now only the looking is left.',
    },
    'cw-19': {
        slug: 'night-seller', level: CW_FIGHT_LEVEL_LATE,
        description: 'Caves lie in the south where many have entered only to exit as a shadow of who they once were. They went in to wait out the cold.',
    },
};

/**
 * The Charcoal Wood's elite node, drawn per run as the Breakwater's are: the
 * root graveyard (`cw-12`) holds the Green Jelly (its `CW_ENCOUNTER_FOES`
 * row) or the Root-Wife, with equal odds, at the same level and line.
 */
export const CW_ELITE_DRAWS: Readonly<Record<string, readonly ActOneFoe[]>> = {
    'cw-12': [
        CW_ENCOUNTER_FOES['cw-12']!,
        { slug: 'root-wife', level: CW_FIGHT_LEVEL_LATE, description: CW_ROOT_GRAVEYARD_LINE },
    ],
};

/**
 * All three rests are CAMPS: inns live inside settlements, and the
 * wood has none (the hunting lodge is shut; you sleep on its porch).
 */
const CW_CAMP_NODES: Record<string, string> = {
    'cw-9':  'The hunting lodge is barred and you sleep on its porch under the antlers nailed there. Under the Lamp no one hunted, for nothing could hide, and so nothing ran. I remember the deer standing in the open like cattle.',
    'cw-11': 'A cottage stands on stilts above the flood ground, and whoever built it left the ladder down for the next one. You climb and pull it up after you and sleep above the water, and nothing below can reach.',
    'cw-15': 'Caleb Sowerby, the burners’ reeve, gives the price before he gives his name. He says, The first night at the fire is free. That is how the second is sold. Then he says, Evening, and makes room for you on the log.',
};

const CW_HAZARD_NODES: Record<string, string> = {
    'cw-3':  'Before the shrine the bowls hold charcoal where a pilgrim once left bread, for here even prayer is paid in fire. The flags are laid thin over the old kiln pits, and they give under you.',
};

/** The ruined tower's two action lines: the card choice climbs, the goods choice searches the warden. */
const CW_TOWER_CACHE_ACTIONS: LootCacheActionLines = Object.freeze({
    card: 'Climb the bare wall to the cradle and see what the warden watched for',
    item: 'Search the warden’s coat where he sat down beside the cradle',
});

/** The hermit's hut's two action lines: the card choice reads, the goods choice takes from the shelf. */
const CW_HERMIT_CACHE_ACTIONS: LootCacheActionLines = Object.freeze({
    card: 'Sit at the cold hearth and read what the hermit scratched above it',
    item: 'Take what the hermit left on his shelf, and leave the kindling be',
});

const CW_LOOT_NODES: Record<string, AuthoredLootCache> = {
    'cw-2':  {
        currency: 8, actions: CW_TOWER_CACHE_ACTIONS,
        description: 'A roofless watch tower with an empty iron cradle at its crown. One winter its warden sat beside the cradle with nothing to burn, and the cold took him there. The burners have since pulled its beams for the kilns.',
    },
    // The cave cache, with T's own two action lines.
    'cw-6':  {
        currency: 6, actions: CAVE_CACHE_ACTIONS,
        description: 'The burners let this cave by the night to those who cannot buy fire, and collect at dawn. Whoever could not pay is here yet. Their nights are tallied in charcoal over runes older than the Lamp, and the dead are still charged.',
    },
    'cw-13': {
        currency: 12, actions: CW_HERMIT_CACHE_ACTIONS,
        description: 'A hermit lived in this hut without fire, by his own choosing, and kept a hearth laid that he never once lit. The kindling is dry yet. He is gone, and he did not say where.',
    },
};

/** The well's host line: Hester Coyle keeps the one free water in the wood. */
const CW_WELL_LINE = 'The village stands round a well, the one water in the wood the burners do not sell by the bucket. Hester Coyle keeps it. She says, It will not warm you. It will not light. It is only water, and it is free.';

/**
 * The stair cave — the Charcoal Wood's door, on to the Beacon Crags (Act 1,
 * map 3; re-pointed from fishing-village when the mountains shipped in M3c).
 * The first cross-continent step in Act 1: a plain travel event.
 */
const cwStairCave: MapEventPool = {
    id: 'cw-20.travel',
    entries: [{
        kind: 'travel', weight: 1,
        payload: {
            kind: 'travel',
            destination: { map: 'beacon-crags', continent: 'northern-continent' },
            prompt: 'A stair is cut up through the southern cliff, four hundred and eighty steps. I counted them before the Lamp came down. In your coat the harbour’s splinter and the Collier’s piece will not lie quiet together. Above the last step the beacon burns.',
        },
    }],
};

const CHARCOAL_WOOD_POOLS: ReadonlyArray<{ nodeId: string; pool: MapEventPool }> =
    (() => {
        const out: Array<{ nodeId: string; pool: MapEventPool }> = [];
        for (let i = 1; i <= 20; i++) {
            const nodeId = `cw-${i}`;
            if (nodeId === 'cw-1') {
                continue;
            } else if (nodeId === 'cw-20') {
                out.push({ nodeId, pool: cwStairCave });
            } else if (ANVIL_NODE_IDS.has(nodeId)) {
                out.push({ nodeId, pool: anvilVillagePool(nodeId, CW_WELL_LINE) });
            } else if (CW_CAMP_NODES[nodeId]) {
                out.push({ nodeId, pool: campRestPool(nodeId, CW_CAMP_NODES[nodeId]!) });
            } else if (WAYPOINT_NODE_IDS.has(nodeId)) {
                continue;
            } else if (CW_HAZARD_NODES[nodeId]) {
                out.push({ nodeId, pool: hazardPool(nodeId, CW_HAZARD_NODES[nodeId]!) });
            } else if (CW_LOOT_NODES[nodeId]) {
                out.push({ nodeId, pool: lootCachePool(nodeId, CW_LOOT_NODES[nodeId]!) });
            } else {
                const draw = CW_ELITE_DRAWS[nodeId];
                const foe = CW_ENCOUNTER_FOES[nodeId];
                if (!foe) throw new Error(`charcoal-wood: ${nodeId} has no authored event kind or foe.`);
                out.push({ nodeId, pool: draw ? eliteDrawPool(nodeId, draw) : cwEncounterPool(nodeId, foe) });
            }
        }
        return out;
    })();

// ─── The Beacon Crags (Act 1, map 3) ─────────────────────────────────────────
//
// The mountains use the caverns' roster and its camp, hazard and
// loot builders. They add three foes of their own (the Rimed Climber at the
// arch bridge, the Lightless Brother drawn at the ruined chapel, the Beaconward
// at the stone gate) and no NPC, item or event kind; the
// one-line descriptions and the two arrival lines sit on the plate's landmarks (see
// `Continents/Northern-Continent/beacon-crags.ts`).
//
// Kind spread over 17 nodes: 6 encounter, 3 rest, 2 loot-cache, 1 empty waypoint,
// 2 hazard, 1 village (the Anvil, bc-12), 1 start node (an empty waypoint with
// an arrival scene in its slot), 1 travel.
// Every fight is pinned to an absolute level, one step above the Charcoal
// Wood: normals at 12, the elite at 13, the Beaconward at 27.

const BC_FIGHT_LEVEL = 12;
const BC_ELITE_LEVEL = 13;
const BC_DOOR_LEVEL = 27;

/** Arrival up the Charcoal Wood's stair, on the crag road. */
const bcArrival: CutscenePayload = {
    kind: 'cutscene',
    scene: 'beacon-crags-arrival',
    lines: [
        'The stair comes out of the cliff at last onto a road cut along the face of the crag, and the wind is waiting there. Below and behind you the wood smokes in its rings, and past it the coast lies grey at the rim of the world. You did not count the steps. I did.',
        'Above you on the summit the beacon burns. It is the one point of fire you saw from the far bank of the river, on a mountain you had taken for cloud, and it is close now. It burns in an iron house, and the house is built with its back to the valley.',
        'The valley lies below in the dark from wall to wall and not one light shows in it, not a farm, not a ford, not a shepherd’s lamp. Whatever the beacon warns, it does not warn them.',
    ],
    description: 'The crag road at the head of the stair, under a beacon that burns with its back to the valley.',
};

/** The ruined chapel's line. It names no foe: the node draws one of two. */
const BC_RUINED_CHAPEL_LINE = 'The climbers who took the beacon for the Lamp were brought here when the mountain had done with them, and laid in the font for want of ground. Something patient keeps them. Tamsin was seven. Her mitten is on the rim.';

/** Every Beacon Crags fight, pinned (`cwEncounterPool` builds the pool). */
export const BC_ENCOUNTER_FOES: Record<string, ActOneFoe> = {
    // c1 — the summit beacon
    'bc-2':  {
        slug: 'float-eye', level: BC_FIGHT_LEVEL,
        description: 'The beacon\'s glass is turned down a shaft into the mountain, and frost has rimed the eyes that watch it. It was lit the night you carried the harbour\'s piece over the bridge, onto the road to the stair. It was lit for you.',
    },
    // c3 — the ruined chapel: the elite node, drawn per run (`BC_ELITE_DRAWS`); this row is its Green Jelly. The toll gate.
    'bc-8':  {
        slug: 'green-jelly', level: BC_ELITE_LEVEL, difficulty: 'elite',
        description: BC_RUINED_CHAPEL_LINE,
    },
    'bc-10': {
        slug: 'toll-keeper', level: BC_FIGHT_LEVEL,
        description: 'A toll gate across the stair, the bar down and the booth shut. Its keepers sat out a winter in there for climbers who never came. They are in it still, the cash box between them.',
    },
    // c4 — the arch bridge (the Rimed Climber), the quarry
    'bc-11': {
        slug: 'rimed-climber', level: BC_FIGHT_LEVEL,
        description: 'An old stone arch carried the road down the gorge by the easy way. The Beaconward broke out its keystone so that every climber must pass his gate. He did it in the hungry month, with the valley’s grain on the far side.',
    },
    'bc-13': {
        slug: 'crane-hook', level: BC_FIGHT_LEVEL,
        description: 'Debtors cut the quarry by the block, each block chalked with the sum it pays. The stone goes down the mountain to the city that holds the debt. The overseers keep a book on which cutter will clear his account first. No one has collected.',
    },
    // c5 — the stone gate: the door fight, alone in its column: the exit's only way in.
    // The Beaconward, the Crags' lord, holds it.
    'bc-15': {
        slug: 'beaconward', level: BC_DOOR_LEVEL, isBoss: true,
        description: 'Silas Penhallow, the Beaconward, keeps the stone gate. He has watched the stair until his eyes emptied and lit the beacon for every fire that came up it. He never saw the one he lit it for. He asks you, Have you seen him.',
    },
};

/**
 * The Beacon Crags' elite node, drawn per run as the Breakwater's are: the
 * ruined chapel (`bc-8`) holds the Green Jelly (its `BC_ENCOUNTER_FOES` row)
 * or the Lightless Brother, with equal odds, at the same level and line.
 */
export const BC_ELITE_DRAWS: Readonly<Record<string, readonly ActOneFoe[]>> = {
    'bc-8': [
        BC_ENCOUNTER_FOES['bc-8']!,
        { slug: 'lightless-brother', level: BC_ELITE_LEVEL, description: BC_RUINED_CHAPEL_LINE },
    ],
};

/** All three rests are CAMPS: inns live inside settlements. */
const BC_CAMP_NODES: Record<string, string> = {
    'bc-4':  'You sleep in the fold among the ewes, for the shepherds keep no fire to share. They pay the beacon in tallow by the head of the flock. The Beaconward takes it, and in a thin year he takes the lambs.',
    // The house that will not buy a light: Brother Aldous makes the offer once.
    'bc-6':  'The brothers keep the dark by rule and each night read out those who froze rather than buy fire. The novices say them back, the youngest name last. Brother Aldous says, We do not buy light. Put down what you carry and stay.',
    'bc-14': 'The inn stands empty with its door on the latch. On the hearth a fire is laid, and the coin for it is on the mantel, left by someone who meant to come back. You light it. No one comes.',
};

const BC_HAZARD_NODES: Record<string, { damage: number; description: string }> = {
    'bc-3':  { damage: 2, description: 'A lake hangs in a bowl of rock above a drop of a thousand feet, frozen from shore to lip. The beacon’s spill lies on the ice. Below, in all the valley, not one light answers it. The ice is thin at the lip.' },
    'bc-9':  { damage: 3, description: 'A rope bridge spans the gorge, its planks grey and lashed with gut. I count them for you as you go, a hundred and sixty, and the hundred and ninth is gone. The gap is where I said. The wind swings the bridge under you.' },
};

const BC_LOOT_NODES: Record<string, AuthoredLootCache> = {
    'bc-5':  {
        currency: 12,
        description: 'A castle on the crag stands with its gate open to the wind. Its lord sold his lamp to the city below to pay what he owed, and then he left. Nothing is in it but what he could not carry.',
        actions: { card: 'Read the bill of sale nailed beside the empty bracket', item: 'Take what was too heavy for him to carry' },
    },
    'bc-16': {
        currency: 14,
        description: 'The bridge runs into the cliff and through it and out again over the gorge. For a hundred and four paces the wind cannot find you. Someone rested here before you and left a pack against the wall.',
        actions: { card: 'Read the names scratched into the tunnel wall', item: 'Open the pack left against the wall' },
    },
};

/** The falls village's host line: Ruth Ancell keeps its door. */
const BC_FALLS_LINE = 'The village sits under the falls, and the water is loud enough to sleep by. Ruth Ancell keeps the door. She says, Where are you bound. To the gate, then. They all are. Sit first.';

/**
 * The glacier shrine — the Beacon Crags' door. A stair down under the ice into
 * the Lantern Deep (M3d; it led to fishing-village until the underworld
 * shipped).
 */
const bcGlacierShrine: MapEventPool = {
    id: 'bc-17.travel',
    entries: [{
        kind: 'travel', weight: 1,
        payload: {
            kind: 'travel',
            destination: { map: 'lantern-deep', continent: 'northern-continent' },
            prompt: 'A stair goes down under the ice behind the shrine. At the bottom the great light hangs on its chain over the giant, and you hear him breathe before you see him. Slow. I should not know that.',
        },
    }],
};

const BEACON_CRAGS_POOLS: ReadonlyArray<{ nodeId: string; pool: MapEventPool }> =
    (() => {
        const out: Array<{ nodeId: string; pool: MapEventPool }> = [];
        for (let i = 1; i <= 17; i++) {
            const nodeId = `bc-${i}`;
            if (nodeId === 'bc-1') {
                continue;
            } else if (nodeId === 'bc-17') {
                out.push({ nodeId, pool: bcGlacierShrine });
            } else if (ANVIL_NODE_IDS.has(nodeId)) {
                out.push({ nodeId, pool: anvilVillagePool(nodeId, BC_FALLS_LINE) });
            } else if (BC_CAMP_NODES[nodeId]) {
                out.push({ nodeId, pool: campRestPool(nodeId, BC_CAMP_NODES[nodeId]!) });
            } else if (WAYPOINT_NODE_IDS.has(nodeId)) {
                continue;
            } else if (BC_HAZARD_NODES[nodeId]) {
                const h = BC_HAZARD_NODES[nodeId]!;
                out.push({ nodeId, pool: damageHazardPool(nodeId, h.damage, h.description) });
            } else if (BC_LOOT_NODES[nodeId]) {
                const l = BC_LOOT_NODES[nodeId]!;
                out.push({ nodeId, pool: currencyLootPool(nodeId, l.currency, l.description, l.actions) });
            } else {
                const draw = BC_ELITE_DRAWS[nodeId];
                const foe = BC_ENCOUNTER_FOES[nodeId];
                if (!foe) throw new Error(`beacon-crags: ${nodeId} has no authored event kind or foe.`);
                out.push({ nodeId, pool: draw ? eliteDrawPool(nodeId, draw) : cwEncounterPool(nodeId, foe) });
            }
        }
        return out;
    })();

// ─── The Lantern Deep (Act 1, map 4) ─────────────────────────────────────────
//
// The underworld uses the caverns like the Beacon Crags do: the roster and the
// camp, hazard and loot builders. It adds three foes of its own (the Tallyman
// at the mushroom forest, the Lampwright drawn at the central aqueduct, the
// Creditor, the Act Boss, at the ruined city) and no NPC, item or event kind;
// the one-line descriptions and the two arrival lines
// sit on the plate's landmarks (see
// `Continents/Northern-Continent/lantern-deep.ts`).
//
// Kind spread over 18 nodes: 7 encounter, 3 rest, 1 loot-cache, 1 empty waypoint,
// 2 hazard, 1 village (the Anvil, ld-14), 1 start node (an empty waypoint with
// an arrival scene in its slot), 2 sealed
// doors (the vault door and the deep stair). The door fight is the Act Boss;
// the deep stair opens only once he is beaten. Every fight is pinned to an
// absolute level: normals at 13 above the aqueducts and 14 below them, the
// elite at 14. The Act Boss, like each region's lord, is pinned one or two
// levels over a full clear's arrival; his numbers, not his level, set the check
// (`docs/reports/chapter2-4-enemies.md`).

const LD_FIGHT_LEVEL_EARLY = 13;
const LD_FIGHT_LEVEL_LATE = 14;
const LD_ELITE_LEVEL = 14;
const LD_DOOR_LEVEL = 31;

/** Arrival down the Beacon Crags' stair, through the cavern roof. */
const ldArrival: CutscenePayload = {
    kind: 'cutscene',
    scene: 'lantern-deep-arrival',
    lines: [
        'The stair from under the ice comes out through the roof of a cavern and goes down the rock face with no rail. Far below a light hangs on a chain in the dark, low and yellow, and under it lies something so large you take it for country.',
        'Nine hundred and twelve steps to the floor. I counted them once, going down, and I have not climbed them since. I am near now. The pieces in your coat shift against each other as you descend, as dogs will turn toward a house they know.',
    ],
    description: 'The surface stair comes down through the cavern roof. Far below, a light hangs over something too large to be country, and I am near now.',
};

/** Every Lantern Deep fight, pinned (`cwEncounterPool` builds the pool). */
export const LD_ENCOUNTER_FOES: Record<string, ActOneFoe> = {
    // c1 — the drowned temple, the cathedral
    'ld-3':  { slug: 'lamprey-knot', level: LD_FIGHT_LEVEL_EARLY },
    'ld-5':  { slug: 'float-eye', level: LD_FIGHT_LEVEL_EARLY },
    // c2 — the central aqueduct is the elite node: its draw is `LD_ELITE_DRAWS`.
    // c3 — the mushroom forest (the Tallyman), the ossuary
    'ld-11': { slug: 'tallyman', level: LD_FIGHT_LEVEL_LATE },
    'ld-12': { slug: 'wreck-picker', level: LD_FIGHT_LEVEL_LATE },
    // c4 — the fortress gate
    'ld-13': { slug: 'curfew-ringer', level: LD_FIGHT_LEVEL_LATE },
    // c5 — the ruined city: the door fight, on the last fight column. The Creditor, the Act Boss, holds it.
    'ld-16': {
        slug: 'creditor', level: LD_DOOR_LEVEL, isBoss: true,
        description: 'Obadiah Strand, the Creditor, holds the debt of every lamp in the land. He took a piece of the Lamp in pledge and read it like an account, until it had read him down to an empty eye. His pen stands in the ink.',
    },
};

/**
 * The Lantern Deep's elite node, drawn per run (`eliteDrawPool`, the map's
 * seeded pool roll on arrival): the central aqueduct holds the Green Jelly or
 * the Lampwright, an even chance. Neither row carries a node line, so each
 * shows its own description and the node names neither.
 */
export const LD_ELITE_DRAWS: Readonly<Record<string, readonly ActOneFoe[]>> = {
    'ld-8': [
        { slug: 'green-jelly', level: LD_ELITE_LEVEL, difficulty: 'elite' },
        { slug: 'lampwright', level: LD_ELITE_LEVEL },
    ],
};

/** All three rests are CAMPS: inns live inside settlements. */
const LD_CAMP_NODES: Record<string, string> = {
    'ld-2':  'Walter Marl says, The fee is a penny and it is the Creditor\'s. The water is black and slow and keeps what it takes. Twice this year the rope wore through halfway over. You sleep on the landing beside the bundles no one came back to claim.',
    'ld-10': 'In the market grotto light is sold by the hour and candles are weighed like flour. Everyone is thin. You sleep beside a stall whose keeper sold her last stub at dusk and sits on in the dark.',
    'ld-17': 'The lamplighters came down these stairs behind the Lamp and none climbed back. Their poles lean by the door, a glass cloth knotted at each hook. Forty one. There were forty two. You sleep beside them, and I do not count them again.',
};

/** The forge village's host line: Temperance Vosk keeps it for the Creditor. */
const LD_FORGE_LINE = 'The forge casts cradles for the Creditor\'s lamps and stamps each with its debt while still red. The apprentices are stamped too, on the hand. Temperance Vosk says, You owe the Creditor for the stair and the bed. It is not my doing.';

const LD_HAZARD_NODES: Record<string, { damage: number; description: string }> = {
    'ld-4':  { damage: 2, description: 'The north aqueduct runs dry along its whole length. When the district it fed missed one quarter\'s payment the Creditor had the sluice bricked shut, and the district drank what it could find. The lining has rotted to sponge underfoot.' },
    'ld-9':  { damage: 3, description: 'The giant lies asleep under the largest piece of the Lamp, which hangs on its chain above it and gutters. The giant casts no shadow on the rock. When the light dims it turns in its sleep, and the floor turns with it.' },
};

/** The west tunnel's two action lines: the card choice reads the tally, the goods choice the dead diggers' picks. */
const LD_TUNNEL_CACHE_ACTIONS: LootCacheActionLines = Object.freeze({
    card: 'Read the ruled columns, foot by foot, in that old fine hand',
    item: 'Go through the picks the dead diggers left, and the small ones beside them',
});

const LD_LOOT_NODES: Record<string, AuthoredLootCache> = {
    'ld-6':  { currency: 12, description: 'Debtors dig this tunnel by the foot and chalk each foot on the wall. When a digger dies his feet pass to his children, and the smallest are sent to the narrow end. The columns are ruled in an old and careful hand.', actions: LD_TUNNEL_CACHE_ACTIONS },
};

/**
 * The vault door — the Labyrinth's. The Labyrinth is parked, so the door is
 * sealed scenery (a cutscene) and `LabyrinthGate` never opens in play.
 */
const ldVaultDoor: MapEventPool = {
    id: 'ld-15.cutscene',
    entries: [{
        kind: 'cutscene', weight: 1,
        payload: {
            kind: 'cutscene',
            scene: 'vault-door',
            lines: [
                'A door is set in the rock, older than the city, and it has no keyhole and no handle and no seam you can find with your nails. The key the Breakwater was paid for its lamp would fit nothing here.',
                'No air comes under it and no sound. Whatever is behind it is not for this road, and not for this year. I will tell you when.',
            ],
            description: 'A sealed vault door in the rock with no keyhole. The key the Breakwater was paid for its lamp would fit nothing here, and the door is not yet yours to open.',
        },
    }],
};

/**
 * The deep stair — the Lantern Deep's door, sealed like the vault door. There
 * is no end-of-run state: the column is terminal.
 */
const ldDeepStair: MapEventPool = {
    id: 'ld-18.cutscene',
    entries: [{
        kind: 'cutscene', weight: 1,
        payload: {
            kind: 'cutscene',
            scene: 'deep-stair',
            lines: [
                'Past the ruined city the floor of the Deep breaks off, and a stair goes down into the dark, so steep it is more ladder than stair. At its head an old man sits on the top step with a lamplighter\'s pole across his knees. He is very thin. He has a shadow, and he has been waiting a long time.',
                'That man is me, and the pole is mine. I have told you this road from the windmill down, and told it true, and I have left out one thing. I was the last lamplighter. We kept the Lamp\'s chain and its glass, and the others called me the Keeper, for I kept the count. I was paid to let the Lamp down, and I took the coin, and I turned the winch.',
                'Four hundred links. I knew the count at the windmill because I counted them going. Then I kept the tally of what came after, every piece and every copy, who bought it and for how much, ruled in columns in my own hand. The debtors in the west tunnel chalk in my columns. That is how I knew the tower\'s steps and the bridge\'s planks before you trod them. The Creditor only holds the debts. The book is mine.',
                'I kept one more column. Every one you spared in the dark, where you thought no eye was left, I saw. Every one you finished, I saw. I wrote them both down. You came all this way to stand in a light and be seen and forgiven. You are seen. I am the one witness left, and I forgive nothing.',
                'The pieces in your coat have not lain quiet together since the Wood. They want to be whole. So do I. The light over the giant is failing, and when it goes out the giant wakes. I cannot carry the pieces down this stair. I have tried.',
                'So I ask it of you. Give them to me, the harbour\'s splinter and the Collier\'s piece and the Beaconward\'s and the Creditor\'s pledge. I hold out my hands. The palms are scored across where the chain ran through them, and the left thumbnail is split, from the winch.',
            ],
            description: 'At the head of the deep stair I wait for you in the flesh. I was paid to let the Lamp down, I kept the tally of every light and every mercy, and I ask you for the pieces.',
        },
    }],
};

const LANTERN_DEEP_POOLS: ReadonlyArray<{ nodeId: string; pool: MapEventPool }> =
    (() => {
        const out: Array<{ nodeId: string; pool: MapEventPool }> = [];
        for (let i = 1; i <= 18; i++) {
            const nodeId = `ld-${i}`;
            if (nodeId === 'ld-1') {
                continue;
            } else if (nodeId === 'ld-15') {
                out.push({ nodeId, pool: ldVaultDoor });
            } else if (nodeId === 'ld-18') {
                out.push({ nodeId, pool: ldDeepStair });
            } else if (ANVIL_NODE_IDS.has(nodeId)) {
                out.push({ nodeId, pool: anvilVillagePool(nodeId, LD_FORGE_LINE) });
            } else if (LD_CAMP_NODES[nodeId]) {
                out.push({ nodeId, pool: campRestPool(nodeId, LD_CAMP_NODES[nodeId]!) });
            } else if (WAYPOINT_NODE_IDS.has(nodeId)) {
                continue;
            } else if (LD_HAZARD_NODES[nodeId]) {
                const h = LD_HAZARD_NODES[nodeId]!;
                out.push({ nodeId, pool: damageHazardPool(nodeId, h.damage, h.description) });
            } else if (LD_LOOT_NODES[nodeId]) {
                const l = LD_LOOT_NODES[nodeId]!;
                out.push({ nodeId, pool: currencyLootPool(nodeId, l.currency, l.description, l.actions) });
            } else if (LD_ELITE_DRAWS[nodeId]) {
                out.push({ nodeId, pool: eliteDrawPool(nodeId, LD_ELITE_DRAWS[nodeId]!) });
            } else {
                const foe = LD_ENCOUNTER_FOES[nodeId];
                if (!foe) throw new Error(`lantern-deep: ${nodeId} has no authored event kind or foe.`);
                out.push({ nodeId, pool: cwEncounterPool(nodeId, foe) });
            }
        }
        return out;
    })();

// ─── node scenes (the slot before a node's own event) ───────────────────────
//
// A scene is registered per (continent, map, node) and plays once a run before
// the node's own event. Every Act 1 map opens on one at its start node; those
// have no pool, so the scene is followed by an empty waypoint.
// Add a map's scenes as rows of this table: `registerMapEventContent` walks it.

const NODE_SCENES: ReadonlyArray<NodeSceneEntry> = [
    ...BW_NODE_SCENES,
    { continent: 'coastal-continent', map: 'charcoal-wood', nodeId: 'cw-1', scene: { before: cwArrival } },
    { continent: 'northern-continent', map: 'beacon-crags', nodeId: 'bc-1', scene: { before: bcArrival } },
    { continent: 'northern-continent', map: 'lantern-deep', nodeId: 'ld-1', scene: { before: ldArrival } },
];

// ─── single registration entry point ─────────────────────────────────────────
//
// Every map registers through one idempotent function so the
// content-parity guard (`getShadowedNodeOverrideKeys`) can replay registration
// against a freshly-cleared registry deterministically. Every map has exactly
// one block. No node is authored twice.

/**
 * Registers every authored map-event pool + node override for the four
 * Act 1 maps. Self-invoked on import for the package's side-effect contract;
 * also exported so hermetic tests can replay it after
 * `_clearMapEventPoolRegistry()`.
 */
export function registerMapEventContent(): void {
    for (const { nodeId, pool } of BREAKWATER_CHAPTER_POOLS) {
        registerMapEventPool(pool);
        setNodeEventPoolOverride('coastal-continent', 'breakwater', nodeId, pool.id);
    }
    for (const { nodeId, pool } of CHARCOAL_WOOD_POOLS) {
        registerMapEventPool(pool);
        setNodeEventPoolOverride('coastal-continent', 'charcoal-wood', nodeId, pool.id);
    }
    for (const { nodeId, pool } of BEACON_CRAGS_POOLS) {
        registerMapEventPool(pool);
        setNodeEventPoolOverride('northern-continent', 'beacon-crags', nodeId, pool.id);
    }
    for (const { nodeId, pool } of LANTERN_DEEP_POOLS) {
        registerMapEventPool(pool);
        setNodeEventPoolOverride('northern-continent', 'lantern-deep', nodeId, pool.id);
    }
    for (const { continent, map, nodeId, scene } of NODE_SCENES) {
        registerNodeScene(continent, map, nodeId, scene);
    }
}

registerMapEventContent();

// ─── Dead men's boots ───
//
// Each finding belongs to the node the pair first stands on, or to the visitor
// who hands it over. The last lines are for a run's end.

/** What is seen where a pair first stands, or is first handed over. */
export const BOOTS_FINDINGS: Readonly<Partial<Record<BootsPairId, string>>> = {
    sea: 'The sea boots are tall and green and stiff with salt. They came off a drowned man, and a child has chalked a name on them to claim them, as the children may.',
    warden: 'The warden sits yet beside the empty cradle with his coat about him and his chin upon his chest. There was nothing left to burn. He will not rise, and his boots are whole.',
    quiet: 'On the bank lies a pair of boots soled with felt, such as are sewn for a house where a child is sick, that no board should speak. The river goes by them.',
    pass: 'The toll men have made a heap of boots at the head of the pass. Those who came short of the fee lost what coin they had and their boots besides, and were sent down the road unshod.',
    shepherd: 'Under the wall of the fold stands a pair of shepherd\'s boots, patched with hide and shaped to long walking. Whoever wore them could tell a ewe from a stone across the whole of a valley.',
    patron: 'The man by the wall could not pay at dawn, and the burners chalk him yet for every night he lies there. They leave his boots on him where each new lodger must step over them. The fee comes in early.',
    carrier: 'Inside the hermit\'s door stands a pair of carrier\'s boots, heeled and heeled again until little is left of the first leather. Whoever wore them knew every door on the coast road, and this door among them.',
    gambler: 'The boots are good calf and worn at the heel, and inside each is a chalk tally of the wagers they have stood, struck through one by one.',
    lamplighter: 'The boots are soled for long stairs and creased at the toe with much stooping. Whoever wore them climbed while others slept, and the stairs have not missed him.',
};

/** Said when a run ends in the pair. */
export const BOOTS_LAST_LINES: Readonly<Record<BootsPairId, string>> = {
    sea: 'You fell in a drowned man\'s boots. A child chose them at the water and chalked a name on them, that no grown man should take them. They were to be grown into.',
    gambler: 'You fell in boots that were put up on a wager and lost. Another held the stake, and after him you. The road does not ask whose they were.',
    warden: 'You fell in the boots of a warden who sat down by an empty cradle one winter and did not get up. The cold has no memory of him, nor will it of you.',
    carrier: 'You fell in a carrier\'s boots. Every door on the coast road has known them on its step. Not one of those doors will open to ask where you are.',
    pass: 'You fell in boots the toll men took from someone who came a coin short. They put them on the heap and never asked how that one fared on the road with bare feet.',
    quiet: 'You fell in soles of felt, made so that a sick child might sleep. They made no sound on the road. They make none now.',
    shepherd: 'You fell in a shepherd\'s boots. His people pay the beacon by the head of the flock, and in a thin year with the lambs, and they drive the lambs up with their own dogs.',
    lamplighter: 'You fell in a lamplighter\'s boots, soled for long stairs and creased at the toe with much stooping. They have come to the bottom of one more.',
    patron: 'You fell in the boots of a man who came up short at dawn and sat down to think how he might pay. He is thinking yet. You took them off him, and he is charged for tonight.',
};

/** The shoes on the step: stooped to, too small, put back. */
export const BOOTS_CHAPEL_LINE = 'The shoes are on the step where they were left, side by side. You stoop and try them. They are too small. You set them back as they stood, and the chapel says nothing.';
