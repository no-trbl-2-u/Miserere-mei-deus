/**
 * Enemy library — the roster.
 *
 * Act 1's foes, plus the `sandbag-01` dev dummy. Where each one stands is
 * `World/MapEvents/content.ts`; this list is only who is placed and who is not.
 *   - The Breakwater's normals: the Quay-Crab, the Coralback, the Net-Mender,
 *     the Brine-Widow and the Bilge-Stalker. HP phases.
 *   - The Breakwater's elites, drawn per run at the sea cave (the Cave Choir,
 *     the Tithe-Collector, the Saltwick Swarm), the lighthouse path (the
 *     Lamplighter, the Wrecker) and the keep causeway (the Wreckmaster, the
 *     Tide-Gate); HP phases, and each its own counter.
 *   - The Saint Beneath (boss) — the sea keep.
 *   - Float-Eye (normal) and the Green Jelly (normal, staged as an elite) —
 *     the Charcoal Wood, the Beacon Crags and the Lantern Deep; HP phases.
 *   - The Death Beholder (boss) — placed on no map; the labyrinth's bosses and
 *     tests still fight it.
 *   - The Beacon Crags' own foes: the Rimed Climber (normal, `bc-11`), the
 *     Lightless Brother (elite, drawn per run against the Green Jelly at
 *     `bc-8`) and their lord, the Beaconward (boss, the door fight `bc-15`).
 *   - The Collier (boss) — the Charcoal Wood's door fight (`cw-17`), its lord.
 *   - The Charcoal Wood's own foes: the Night-Seller (normal, `cw-16` and
 *     `cw-19`) and the Root-Wife (elite, drawn per run against the Green Jelly
 *     at `cw-12`).
 *   - The seven foes cut from Chapter 1 now stand later: the Gallows Crow
 *     (`cw-5`) and the Smokehouse Gutter (`cw-10`) in the Charcoal Wood, the
 *     Toll-Keeper (`bc-10`, a two-phase normal) and the Crane-Hook (`bc-13`) in
 *     the Beacon Crags, the Lamprey-Knot (`ld-3`), the Wreck-Picker (`ld-12`)
 *     and the Curfew-Ringer (`ld-13`) in the Lantern Deep.
 *   - The Lantern Deep's own: the Tallyman (normal, `ld-11`), who lends
 *     Pledges, and the Lampwright (elite), drawn per run against the Green
 *     Jelly at the central aqueduct (`ld-8`), whose WARD is hot iron, and
 *     their lord, the Creditor (the Act Boss, the door fight `ld-16`), who lends.
 *
 * A `phases` foe plays T's moves: a fixed loop per phase, a DANGER on
 * each phase change, the enemy words as move fields and one conditional
 * `rider` per move (`Combat/combat.enemy-riders.ts`). Its numbers are
 * authored at its tier's level (`PHASES_AUTHORED_LEVEL`) and scale with its
 * level. The Death Beholder keeps its deck for now.
 *
 * Difficulty is tier (`normal → elite → boss`, driving the threat-damage
 * multiplier, XP and the encounter generator's adaptive level band), authored
 * level, and THE CLOCK — every telegraphed hit escalates each round past
 * `THREAT_ESCALATION_GRACE`. `xpReward` falls back to
 * `level × DEFAULT_XP_BY_DIFFICULTY[difficulty]`.
 */

import { createEnemy, enemyStatBudget } from './index';
import { EnemyMove } from './types';

const ADDED = '2026-07-06';

/** Provenance stamp for the W-01 labyrinth-boss batch the Act 1 boss's numbers came from. */
const APORIA_ADDED = '2026-07-07';

/** Provenance stamp for Chapter 1's normals (T's Breakwater Bestiary picks). */
const CHAPTER1_ADDED = '2026-10-30';

// ─── Chapter 1 moves (T's Breakwater Bestiary, 2026-10-30) ───────────────────
//
// Kinds are the telegraph kinds; numbers are authored at level 2.

const LONG_LOOK: EnemyMove = {
    name: 'Long Look', kind: 'attack',
    text: '6 damage, +2 for each card you leave unplayed in your hand.',
    damage: 6, rider: { kind: 'unplayed-card-bonus', damage: 2 },
};
const AFTERIMAGE: EnemyMove = {
    name: 'Afterimage', kind: 'attack',
    text: '5 damage. If your GUARD blocks all of it, the eye gains GUARD equal to yours.',
    damage: 5, rider: { kind: 'guard-to-ward' },
};
const SHUT_LID: EnemyMove = {
    name: 'Shut Lid', kind: 'defend',
    text: 'GUARD 8. While shut it cannot see: the next status you put on it lasts 1 turn longer.',
    ward: 8, rider: { kind: 'lengthen-next-status', turns: 1 },
};
const STARE: EnemyMove = {
    name: 'Stare', kind: 'status',
    text: 'You are VULNERABLE 25% for 1 turn.',
    vulnerable: { pct: 25, turns: 1 },
};

const PECK_THE_DEBT: EnemyMove = {
    name: 'Peck the Debt', kind: 'attack',
    text: '3 damage, 2 hits. Each hit that gets through steals 1 Conviction.',
    damage: 3, hits: 2, rider: { kind: 'steal-conviction-per-hit', amount: 1 },
};
const CARRION_DIVE: EnemyMove = {
    name: 'Carrion Dive', kind: 'attack',
    text: '8 damage. If you are under half VITAE: 12 damage, and the crow HEALs 4.',
    damage: 8, rider: { kind: 'below-half-vitae', damage: 12, mend: 4 },
};
const TAKE_WING: EnemyMove = {
    name: 'Take Wing', kind: 'defend',
    text: 'GUARD 6. If you do not hit it this turn, its next attack gains +3.',
    ward: 6, rider: { kind: 'unhit-next-attack-bonus', damage: 3 },
};
const SHINY_THING: EnemyMove = {
    name: 'Shiny Thing', kind: 'status',
    text: 'Steals one banked die. With none banked: TANGLE 1.',
    rider: { kind: 'steal-banked-die', tangle: 1 },
};

const CAST_NET: EnemyMove = {
    name: 'Cast Net', kind: 'attack',
    text: '5 damage and TANGLE 1.',
    damage: 5, tangle: 1,
};
const HAUL_IN: EnemyMove = {
    name: 'Haul In', kind: 'attack',
    text: '6 damage. If you are TANGLED: 11 damage, and the tangle ends.',
    damage: 6, rider: { kind: 'if-tangled', damage: 11 },
};
const MEND_THE_NET: EnemyMove = {
    name: 'Mend the Net', kind: 'defend',
    text: 'HEAL 6 and it SCOURs one status off itself.',
    enemyHeal: 6, enemyCleanse: 1,
};
const GILL_HOOK: EnemyMove = {
    name: 'Gill-hook', kind: 'status',
    text: 'A BARNACLE Curse goes into your hand.',
    barnacle: 1,
};

const SWING: EnemyMove = {
    name: 'Swing', kind: 'attack',
    text: '8 damage. Your GUARD counts half against it.',
    damage: 8, rider: { kind: 'half-guard' },
};
const LOCK_THE_BRAKE: EnemyMove = {
    name: 'Lock the Brake', kind: 'defend',
    text: 'GUARD 10.',
    ward: 10,
};
const HOIST: EnemyMove = {
    name: 'Hoist', kind: 'status',
    text: 'SEIZED: your body die is lifted out of your next roll.',
    undertow: 'body',
};
/** Counterweight's second hit: 6, and 9 in its second phase. */
function counterweight(later: number): EnemyMove {
    return {
        name: 'Counterweight', kind: 'attack',
        text: `4 damage now, ${later} more next turn unless you deal 10+ to it this turn.`,
        damage: 4, rider: { kind: 'delayed-hit', damage: later, unless: 10 },
    };
}

const SALT_THE_WOUND: EnemyMove = {
    name: 'Salt the Wound', kind: 'attack',
    text: '5 damage, doubled if you carry any status.',
    damage: 5, rider: { kind: 'double-if-status' },
};
/** Keening's BRITTLE: 3, and 5 in its second phase. */
function keening(brittle: number): EnemyMove {
    return { name: 'Keening', kind: 'attack', text: `4 damage and BRITTLE ${brittle}.`, damage: 4, brittle };
}
const BLACK_VEIL: EnemyMove = {
    name: 'Black Veil', kind: 'defend',
    text: 'GUARD 6. While veiled, your HEAL is halved.',
    ward: 6, rider: { kind: 'veil' },
};
const MOURNING: EnemyMove = {
    name: 'Mourning', kind: 'status',
    text: 'You are VULNERABLE 25% for 2 turns.',
    vulnerable: { pct: 25, turns: 2 },
};

const LATCH: EnemyMove = {
    name: 'Latch', kind: 'attack',
    text: '4 damage and LEECH 2 on you: it heals what you lose.',
    damage: 4, leech: 2,
};
/** Writhe's hits: 3, and 4 in its second phase. */
function writhe(hits: number): EnemyMove {
    return { name: 'Writhe', kind: 'attack', text: `2 damage, ${hits} hits.`, damage: 2, hits };
}
const KNOT_UP: EnemyMove = {
    name: 'Knot Up', kind: 'defend',
    text: 'GUARD 5 and HEAL 4.',
    ward: 5, enemyHeal: 4,
};
const MOUTHFUL: EnemyMove = {
    name: 'Mouthful', kind: 'status',
    text: 'LEECH 3 on you.',
    leech: 3,
};

/** Engulf holds one card, and two in the second phase. */
function engulf(cards: number): EnemyMove {
    return {
        name: 'Engulf', kind: 'attack',
        text: `5 damage. The next ${cards === 1 ? 'card you play is' : `${cards} cards you play are`} HELD inside it until it dies or its DANGER fires.`,
        damage: 5, rider: { kind: 'engulf-hold', cards },
    };
}
const SHOW_YOU_YOUR_FACE: EnemyMove = {
    name: 'Show You Your Face', kind: 'attack',
    text: 'Deals what you dealt it last turn, up to 10.',
    rider: { kind: 'mirror-dealt', cap: 10 },
};
const SETTLE: EnemyMove = {
    name: 'Settle', kind: 'defend',
    text: 'GUARD 8.',
    ward: 8,
};
const REFLECTION: EnemyMove = {
    name: 'Reflection', kind: 'status',
    text: 'Copies the last status you put on it back onto you.',
    rider: { kind: 'copy-last-status' },
};

const TOLL: EnemyMove = {
    name: 'Toll', kind: 'attack',
    text: '4 damage, +2 for every Toll already rung this fight (the count shows).',
    damage: 4, rider: { kind: 'toll-count', damage: 2 },
};
const CLAPPER: EnemyMove = {
    name: 'Clapper', kind: 'attack',
    text: '7 damage, +4 if you played 3+ cards this turn.',
    damage: 7, rider: { kind: 'many-plays-bonus', damage: 4, cards: 3 },
};
const BAR_THE_DOOR: EnemyMove = {
    name: 'Bar the Door', kind: 'defend',
    text: 'GUARD 8.',
    ward: 8,
};
const HUSH: EnemyMove = {
    name: 'Hush', kind: 'status',
    text: 'TANGLE 2.',
    tangle: 2,
};

// The Ossuary and the footbridge smokehouse: the Wreck-Picker's hoard and the Smokehouse Gutter's fire.
/** Pick Over takes one card into the hoard, two in the second phase. */
function pickOver(cards: number): EnemyMove {
    return {
        name: 'Pick Over', kind: 'attack',
        text: `5 damage. Takes ${cards === 1 ? 'a random card' : `${cards} random cards`} from your discard into its hoard.`,
        damage: 5, rider: { kind: 'hoard-pick', cards, from: 'random' },
    };
}
const HURL_FLOTSAM: EnemyMove = {
    name: 'Hurl Flotsam', kind: 'attack',
    text: '3 damage per card in its hoard.',
    rider: { kind: 'hoard-hurl', damage: 3 },
};
const HIDE_IN_THE_HOARD: EnemyMove = {
    name: 'Hide in the Hoard', kind: 'defend',
    text: 'GUARD 3 per hoarded card.',
    rider: { kind: 'hoard-ward', ward: 3 },
};
const GULL_CALL: EnemyMove = {
    name: 'Gull-call', kind: 'status',
    text: 'SEIZED on a random die.',
    undertow: 'random',
};

const SMOKE_LASH: EnemyMove = {
    name: 'Smoke Lash', kind: 'attack',
    text: '6 damage. Adds the INFERNO on it to the hit and gains that much GUARD.',
    damage: 6, rider: { kind: 'inferno-feed' },
};
const GUT_HOOK: EnemyMove = {
    name: 'Gut Hook', kind: 'attack',
    text: '7 damage. If it gets through your GUARD: BARNACLE.',
    damage: 7, rider: { kind: 'barnacle-on-hit' },
};
const HANG_TO_CURE: EnemyMove = {
    name: 'Hang to Cure', kind: 'defend',
    text: 'HEAL 8, but it is VULNERABLE 25% next turn.',
    enemyHeal: 8, rider: { kind: 'self-vulnerable', pct: 25, turns: 1 },
};
const CHOKING_SMOKE: EnemyMove = {
    name: 'Choking Smoke', kind: 'status',
    text: 'TANGLE 2.',
    tangle: 2,
};

// The sea cave's Tithe-Collector: the LEDGER reads what you scrap and spend.
/** Assess: 6, +3 per card scrapped this turn; from the second phase +4, and +2 per Lien. */
function assess(later: boolean): EnemyMove {
    return later
        ? {
            name: 'Assess', kind: 'attack',
            text: '21 damage, +4 for each card you scrapped this turn and +2 for each Lien in your hand.',
            damage: 21, rider: { kind: 'assess', perScrap: 4, perLien: 2 },
        }
        : {
            name: 'Assess', kind: 'attack',
            text: '21 damage, +3 for each card you scrapped this turn.',
            damage: 21, rider: { kind: 'assess', perScrap: 3 },
        };
}
/** Garnish: 6, takes 2 Conviction (+4 with none to take); from the second phase +2 per Lien. */
function garnish(later: boolean): EnemyMove {
    return {
        name: 'Garnish', kind: 'attack',
        text: `21 damage and takes 2 Conviction. With none to take: +10 damage.${later ? ' +2 for each Lien in your hand.' : ''}`,
        damage: 21,
        rider: later ? { kind: 'garnish', take: 2, bonus: 10, perLien: 2 } : { kind: 'garnish', take: 2, bonus: 10 },
    };
}
const LEDGER_SHIELD: EnemyMove = {
    name: 'Ledger Shield', kind: 'defend',
    text: 'GUARD equal to twice your Conviction.',
    rider: { kind: 'ward-per-conviction', per: 2 },
};
const LIEN: EnemyMove = {
    name: 'Lien', kind: 'status',
    text: 'A Lien (a BARNACLE Curse) goes into your hand. His attacks gain +2 for each Lien in your hand.',
    barnacle: 1,
};
const SEIZE_GOODS: EnemyMove = {
    name: 'Seize Goods', kind: 'attack',
    text: '18 damage. Takes the top card of your discard until he dies.',
    damage: 18, rider: { kind: 'hoard-pick', cards: 1, from: 'top' },
};

// The Cave Choir (phase EN1j), the sea cave's second elite: numbers authored
// at level 3 (`PHASES_AUTHORED_LEVEL.elite`).

const HYMN: EnemyMove = {
    name: 'Hymn', kind: 'attack',
    text: '12 damage, 2 hits. +1 VERSE.',
    damage: 12, hits: 2, rider: { kind: 'verse-gain', verse: 1 },
};
const THE_PEWS: EnemyMove = {
    name: 'The Pews', kind: 'defend',
    text: 'GUARD 10.',
    ward: 10,
};
const CRESCENDO: EnemyMove = {
    name: 'Crescendo', kind: 'attack',
    text: 'One hit of 7 damage per VERSE.',
    rider: { kind: 'verse-hit', damage: 7 },
};
const SEA_WATER_PSALM: EnemyMove = {
    name: 'Sea-Water Psalm', kind: 'status',
    text: '2 BARNACLE Curses into your hand.',
    barnacle: 2,
};
const ANTIPHON: EnemyMove = {
    name: 'Antiphon', kind: 'unknown',
    text: 'Answers your last turn. If you attacked, The Pews. If you guarded, a Hymn worth +2 VERSE.',
    rider: { kind: 'antiphon', ward: 10, damage: 12, hits: 2, verse: 2 },
};

// The Toll-Keeper (a normal, authored at level 2) and the Tide-Gate (the keep
// causeway's elite, authored at level 3, `PHASES_AUTHORED_LEVEL`).

const LEVY: EnemyMove = {
    name: 'Levy', kind: 'attack',
    text: '5 damage + TOLL.',
    damage: 5, rider: { kind: 'toll-levy', damage: 1 },
};
const STRONGBOX: EnemyMove = {
    name: 'Strongbox', kind: 'defend',
    text: 'GUARD 10.',
    ward: 10,
};
const WRIT: EnemyMove = {
    name: 'Writ', kind: 'status',
    text: 'A Writ (BARNACLE) Curse into your hand.',
    barnacle: 1,
};
const DISTRAIN: EnemyMove = {
    name: 'Distrain', kind: 'attack',
    text: '4 damage and takes a random card from your hand until you pay the TOLL.',
    damage: 4, rider: { kind: 'distrain' },
};

const WASH_OVER: EnemyMove = {
    name: 'Wash Over', kind: 'attack',
    text: '24 damage + TIDE.',
    damage: 24, rider: { kind: 'tide-wash', damage: 1 },
};
const SLUICE: EnemyMove = {
    name: 'Sluice', kind: 'defend',
    text: 'GUARD 3 per TIDE.',
    rider: { kind: 'tide-ward', ward: 3 },
};
const GATE_UNDERTOW: EnemyMove = {
    name: 'Undertow', kind: 'status',
    text: 'SEIZED on 1 die.',
    undertow: 'mind',
};
const WASH_OVER_HIGH: EnemyMove = {
    name: 'Wash Over', kind: 'attack',
    text: '24 damage + TIDE. Hits twice at TIDE 4+.',
    damage: 24, rider: { kind: 'tide-wash', damage: 1, twiceAt: 4 },
};
const WASH_OVER_FLOOD: EnemyMove = {
    name: 'Wash Over', kind: 'attack',
    text: '24 damage + TIDE. Hits twice at TIDE 4+. TIDE now rises 2 a turn.',
    damage: 24, rider: { kind: 'tide-wash', damage: 1, twiceAt: 4, rise: 2 },
};

// The lighthouse path's elites (phase EN1k): numbers authored at level 3
// (`PHASES_AUTHORED_LEVEL.elite`). The Lamplighter's lamp starts Lit.

const WICK_LASH: EnemyMove = {
    name: 'Wick-Lash', kind: 'attack',
    text: '36 damage. If Lit, INFERNO 2 on you.',
    damage: 36, rider: { kind: 'wick-lash', inferno: 2, dark: 0 },
};
const SHUTTER: EnemyMove = {
    name: 'Shutter', kind: 'defend',
    text: 'Goes Dark, GUARD 12.',
    ward: 12, rider: { kind: 'lamp', to: 'dark' },
};
const GLARE: EnemyMove = {
    name: 'Glare', kind: 'status',
    text: 'VULNERABLE 25% for 1 turn. Lit only.',
    vulnerable: { pct: 25, turns: 1 }, rider: { kind: 'lit-only' },
};
const WICK_LASH_2: EnemyMove = {
    name: 'Wick-Lash', kind: 'attack',
    text: '36 damage, +3 while Dark. If Lit, INFERNO 2 on you.',
    damage: 36, rider: { kind: 'wick-lash', inferno: 2, dark: 3 },
};
const SHUTTER_2: EnemyMove = {
    name: 'Shutter', kind: 'defend',
    text: 'GUARD 12. Goes Dark every other time, and Lit the time between.',
    ward: 12, rider: { kind: 'lamp', to: 'flip' },
};
// The last loop plays "Anything" in the dark: its moves telegraph UNKNOWN and hit +3.
const WICK_LASH_3: EnemyMove = {
    name: 'Wick-Lash', kind: 'unknown',
    text: '32 damage, +3 while Dark.',
    damage: 32, rider: { kind: 'wick-lash', inferno: 0, dark: 3 },
};
const SHUTTER_3: EnemyMove = {
    name: 'Shutter', kind: 'unknown',
    text: 'GUARD 12. The lamp stays out.',
    ward: 12,
};

const WRECKERS_BAIT: EnemyMove = {
    name: "Wrecker's Bait", kind: 'unknown',
    text: 'Reads your turn end. With GUARD up it takes GUARD 14. Without, 36 damage.',
    rider: { kind: 'bait', ward: 14, damage: 36 },
};
const CUDGEL: EnemyMove = {
    name: 'Cudgel', kind: 'attack',
    text: '36 damage. If it gets through your GUARD, BARNACLE.',
    damage: 36, rider: { kind: 'barnacle-if-through', barnacle: 1 },
};
const ROPE: EnemyMove = {
    name: 'Rope', kind: 'status',
    text: 'TANGLE 2.',
    tangle: 2,
};
const SALVAGE_HOOK: EnemyMove = {
    name: 'Salvage Hook', kind: 'attack',
    text: '32 damage and steals a banked die.',
    damage: 32, rider: { kind: 'steal-banked-die', tangle: 0 },
};
const CUDGEL_3: EnemyMove = {
    name: 'Cudgel', kind: 'attack',
    text: '38 damage. If it gets through your GUARD, BARNACLE.',
    damage: 38, rider: { kind: 'barnacle-if-through', barnacle: 1 },
};
const SALVAGE_HOOK_3: EnemyMove = {
    name: 'Salvage Hook', kind: 'attack',
    text: '34 damage and steals a banked die.',
    damage: 34, rider: { kind: 'steal-banked-die', tangle: 0 },
};

// ─── The roster ───────────────────────────────────────────────────────────────

/**
 * The library's smallest stat block. HAND-SET 1/1/1 (15 HP at L1); many
 * hermetic e2e tests depend on the exact
 * `maxHealth = 15`, so keep this block at 1/1/1.
 */
export const FloatEye = createEnemy({
    id: 'enemy-float-eye',
    portraitAsset: 'float-eye',
    name: 'Float-Eye',
    description:
        'A lone eye adrift at the height of a face. It turns to any flame you carry and will ' +
        'not turn from it. Lights are few now and every one is owed for, and it means to miss ' +
        'none of them.',
    level: 1,
    baseStats: { body: 1, mind: 1, heart: 1 },
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'It turns from your flame to your face and holds there a moment. Then it drifts back into the dark, looking.',
        finish: 'It drops and lies open, still turned to the flame you carry. It never once looked at your face. It would have, given time.',
    },
    logic: 'balanced',
    // Reworked (T, 2026-10-30): it punishes a full hand and a big final blow.
    phases: [
        { moves: [LONG_LOOK, AFTERIMAGE, SHUT_LID, STARE] },
        {
            danger: {
                name: 'The Long Career', kind: 'danger',
                text: 'Hits back for half the damage you dealt it last turn.',
                rider: { kind: 'half-dealt-last-turn' },
            },
            // Shut Lid leaves the pool; Long Look rises to +3 per unplayed card.
            moves: [
                { ...LONG_LOOK, text: '6 damage, +3 for each card you leave unplayed in your hand.', rider: { kind: 'unplayed-card-bonus', damage: 3 } },
                AFTERIMAGE, STARE,
            ],
        },
    ],
    finalBlowLines: {
        brutal: 'The eye goes like a struck lamp glass, and the dark it was watching comes in over the place where it hung.',
        quiet: 'The lid comes down at last. It hangs a moment longer, shut, and then it sinks to the ground and lies there.',
        ironic: 'So small a blow, and it saw it coming the whole way. Watching was all it was ever for.',
    },
    causeLines: {
        brutal: 'It sees the opening before you do. You fall where it can watch you, and it watches, and that is all the witness you are given.',
        broken: 'It does not tire and you do. You came all this way to be seen, and at the end the one thing looking at you cannot forgive anything.',
        quiet: 'A glancing touch, no more, and you go down. It lowers itself to look at your face and not your flame. The flame lies by your hand, still lit.',
    },
    addedIn: ADDED,
    tags: ['early-game', 'enemy'],
    journalEntry: {
        id: 'journal-float-eye',
        title: 'Float-Eye',
        body:
            'Under the Lamp no one kept a watch, for there was nothing a watchman could see that ' +
            'the light had not seen before him. When it was lowered and cut up and sold, the ' +
            'seeing went out of the land with it. The eyes came after. No one asked from where. ' +
            'They gathered wherever a light was kept and turned to it and would not look away, ' +
            'and they wanted no wage and no sleep. Those who had paid for a piece of the Lamp ' +
            'were quick to see the use in that. They set the eyes along the roads and the stairs ' +
            'and over the lamps of those who owed, and the eyes kept watch for them. Nothing has ' +
            'looked at the eyes since the Lamp came down.',
    },
    mercyEntry: {
        id: 'mercy-float-eye',
        title: 'Float-Eye',
        body:
            'Spared, it did not follow the flame. For the first time since it came into the world ' +
            'it turned from a light to a face, and held there, and the face did not turn away. ' +
            'The lid came down halfway, slow, as on an eye near to sleep, and opened again. ' +
            'Whatever it had been before, something had looked back at it once, and it seemed to ' +
            'remember the shape of that. No one else was there to see it. Then it drifted off ' +
            'into the dark at the height it always kept, which is the height of a man standing.',
    },
});

export const GreenJelly = createEnemy({
    id: 'enemy-green-jelly',
    portraitAsset: 'green-jelly',
    name: 'Green Jelly',
    description:
        'A green clot of jelly the size of a cart, clear enough to read through. Things it has ' +
        'eaten hang in it, half gone, still facing the way they faced. It is in no hurry. Neither were they.',
    level: 5,
    baseStats: enemyStatBudget(5, { heart: 4, body: 1, mind: 2 }),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'It settles, slow as cooling wax, and lets you go.',
        finish: 'It runs out across the ground and keeps nothing. What it kept is yours now to leave, and you leave it, face down where it fell.',
    },
    logic: 'strategic',
    // Reworked (T, 2026-10-30): a town normal that keeps what it eats. Its
    // second phase begins at the 30% line.
    phases: [
        { moves: [engulf(1), SHOW_YOU_YOUR_FACE, SETTLE, REFLECTION] },
        {
            danger: {
                name: 'Spit It Out', kind: 'danger',
                text: 'Every HELD card drops into your discard, 4 damage per card.',
                rider: { kind: 'spit-held', damage: 4 },
            },
            // Engulf holds 2 cards.
            moves: [engulf(2), SHOW_YOU_YOUR_FACE, SETTLE, REFLECTION],
        },
    ],
    spareStory: {
        flagSet: 'spared-green-jelly',
    },
    causeLines: {
        brutal: 'It takes you in whole and turns you to face the way you were facing. You were looking back. You stay looking back.',
        broken: 'It takes a little of you with every blow you strike, and keeps it, and shows it to you. At the end there is more of you in it than out.',
        quiet: 'One small hold more, and you go under. It keeps you whole, as it keeps them all. Your lips stay parted on the thing you came to confess.',
    },
    addedIn: ADDED,
    tags: ['early-game', 'enemy'],
    journalEntry: {
        id: 'journal-green-jelly',
        title: 'Green Jelly',
        body:
            'It lay in the low places before there were graves, a clear thing that settled where ' +
            'water settles and took in whatever came down to it. Under the Lamp it held little, ' +
            'for little then was lost. After the Lamp came down the dead began to come to it, by ' +
            'the spade and by the fall and by the water. It took each one in and kept it whole ' +
            'and left it facing the way it faced when it came, and it let nothing take them ' +
            'after, not root nor rot nor tide. Those who had lost someone learned where to look. ' +
            'They came and stood at the edge and found the face they wanted, near enough to ' +
            'touch. It would not give it back. It does not know how to give. It keeps.',
    },
    mercyEntry: {
        id: 'mercy-green-jelly',
        title: 'Green Jelly',
        body:
            'Let go, it drew in upon itself and settled lower in its bed, and the dead in it ' +
            'turned with it, slow, and came to rest facing the way they had faced. Nothing was ' +
            'dropped. Nothing was given up. There was no one at the edge to see it. Near the ' +
            'surface a hand hung open, held out the way a hand is held to be helped up a step, ' +
            'and it kept the hand so.',
    },
    finalBlowLines: {
        brutal: 'It parts around the blow and does not close again. What it held comes slowly down through it and lies on the bottom, still facing the way it faced.',
        quiet: 'It slackens and spreads and goes thin as water in a dish. The dead in it settle to the bottom one by one, in no hurry.',
        ironic: 'A small blow, and it gives way all at once, the way a skin gives way on cooling milk. It had held everything else for years.',
    },
});

/**
 * The region boss — every Act 1 region's door fight. Its stages are a boss
 * phase change, not keywords.
 */
export const DeathBeholder = createEnemy({
    id: 'enemy-death-beholder',
    portraitAsset: 'death-beholder',
    name: 'The Death Beholder',
    description:
        'An eye that outlived its seeing. The sockets are empty, and the gaze comes out of them ' +
        'anyway, heavier for having nothing left to look through. It does not blink. ' +
        'It has nothing left to close.',
    level: 8,
    baseStats: enemyStatBudget(8, { heart: 1, body: 3, mind: 2 }),
    mapName: 'lantern-deep',
    difficulty: 'boss',
    logic: 'boss',
    vitae: 320,
    // A boss has four phases (T, 2026-10-29): three stage breaks at the boss
    // lines, 75%, 50% and 25% (`PHASE_LINES.boss`).
    stages: [
        {
            at: { vitaePct: 0.75 },
            name: 'EVERY DOOR HE REMEMBERS',
            threatBonus: 0.3,
        },
        {
            at: { vitaePct: 0.5 },
            name: 'WHAT HE SAW THROUGH IT',
            threatBonus: 0.2,
        },
        {
            at: { vitaePct: 0.25 },
            name: 'WHAT SHUTS, STAYS SHUT',
            heal: { pct: 0.15 },
            threatBonus: 0.5,
        },
    ],
    causeLines: {
        brutal: 'The gaze comes down on you with all the weight of what he saw, and you are one more thing it looks at. You came to be seen. You are.',
        broken: 'Door by door he turns you back, until you are too worn to lift what you came to take. It lies a reach away, and you look at it, as he did.',
        quiet: 'Something small gives out in you and you go down at his door. He does not look. Nothing you are is as bright as what he holds.',
    },
    addedIn: APORIA_ADDED,
    tags: ['early-game', 'boss', 'enemy'],
    journalEntry: {
        id: 'journal-death-beholder',
        title: 'The Death Beholder',
        body:
            'Past the river three men held pieces of the Lamp, one buried in a kiln, one carried ' +
            'up a stair, one taken in pledge. A true piece shows what is there and leaves ' +
            'nothing in shadow. It showed each of them what his country stood on, and what he had ' +
            'done to stand there, and none of them could stop looking. Their people paid, as all ' +
            'people pay now, and never saw by it. Year on year the looking took the rest of them, ' +
            'the eyes first and then the men behind them. What was left kept the door. The ' +
            'penitent came through each door in turn and took the piece out of its keeping. The ' +
            'looking went on a while after, at the place where the piece had been.',
    },
    finalBlowLines: {
        brutal: 'The gaze breaks off like a rope cut under load. What stares out of the sockets now is only the dark, the same dark that is everywhere else.',
        quiet: 'He settles, and the weight goes out of the gaze. You take up the piece he looked into so long, and you do not look into it.',
        ironic: 'A small blow ends it. He had looked so long at one light that he never saw the hand that came for it.',
    },
});

/** The Charcoal Wood's gibbet (`cw-5`). */
export const GallowsCrow = createEnemy({
    id: 'enemy-gallows-crow',
    portraitAsset: 'gallows-crow',
    name: 'Gallows Crow',
    description:
        'It sits the arm of the wood\'s gibbet, last of a roost that fattened there when the law it served was still remembered. The last rope rotted through. Hunger has made it bold, and it looks at you as its kind looked at the hanged.',
    level: 2,
    baseStats: enemyStatBudget(2),
    mapName: 'charcoal-wood',
    difficulty: 'normal',
    mercyLines: {
        spare: 'It flies up to the bare arm and settles where the rope was. The winter will finish what you would not.',
        finish: 'You finish what the winters began. It was the last of its roost, and the arm stands empty over the road, worn smooth in one place where their feet held.',
    },
    logic: 'balanced',
    phases: [
        { moves: [PECK_THE_DEBT, CARRION_DIVE, TAKE_WING, SHINY_THING] },
        {
            danger: {
                name: 'Murder of Crows', kind: 'danger',
                text: 'One 2-damage hit per 2 cards in your discard (at least 3 hits).',
                damage: 2, rider: { kind: 'hits-per-discard', per: 2, min: 3 },
            },
            // Peck the Debt becomes 3 hits.
            moves: [
                { ...PECK_THE_DEBT, text: '3 damage, 3 hits. Each hit that gets through steals 1 Conviction.', hits: 3 },
                CARRION_DIVE, TAKE_WING, SHINY_THING,
            ],
        },
    ],
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy'],
    journalEntry: {
        id: 'journal-gallows-crow',
        title: 'Gallows Crow',
        body:
            'Its roost came to the gibbet when the gibbet was new, and for an age the wood fed them. They grew many and loud, and at evening the arm was black with them. Then the law the gibbet served went out of use, and no one could say when or why, and the ropes hung empty and greyed in the weather. The roost thinned by winters, the young first and then the old. One spring the last rope rotted through and what hung there came down into the ditch by itself, and the rains carried it off before the bird could reach it. It has not left the arm since. It does not know what else a crow is for.',
    },
    mercyEntry: {
        id: 'mercy-gallows-crow',
        title: 'Gallows Crow',
        body:
            'Spared, it went back up to the arm and walked the length of it to where the knot had been. It worked at the grey stub of rope with its beak, as the old birds taught it to work at a knot until the knot gave. The stub gave nothing. It is a hand of hemp gone hard as horn. The crow works at it each dusk all the same, and no one comes by the wood to see it at its work. In the morning there is a little more grey fibre on the road.',
    },
    finalBlowLines: {
        brutal: 'The blow takes it off the arm in a burst of black, and the feathers come down over the wood for a long time after. There is no one left of its kind to call.',
        quiet: 'It drops to the road and lies there light as a glove. Hunger had done most of the work before you came.',
        ironic: 'A small blow, and enough. There was little left in it but feathers and the habit of waiting.',
    },
    causeLines: {
        brutal: 'You came this road to be seen and forgiven. You lie under the old gibbet, and the one eye that comes down to look at you is round and black, and it is only hungry.',
        broken: 'It takes a little at each pass and you go on paying, as you have paid for everything since you set out. At last you kneel under the arm where the rope hung, and it collects.',
        quiet: 'One peck, small as a coin. It is enough. You go down at the foot of the gibbet with your hand still out, as though there were something left to pay.',
    },
});

/** The quays: a drowned fisherman still mending his net. */
export const NetMender = createEnemy({
    id: 'enemy-net-mender',
    portraitAsset: 'net-mender',
    name: 'Net-Mender',
    description:
        'The harbour works in the dark, and so does he. He mends by feel as the living do along the quay, and he has not noticed that he went down with the last net he mended. The knots are still good.',
    level: 3,
    baseStats: enemyStatBudget(3),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'He goes back to his net. It will not hold.',
        finish: 'The net comes loose at last, and he goes with it.',
    },
    logic: 'balanced',
    phases: [
        { moves: [CAST_NET, HAUL_IN, MEND_THE_NET, GILL_HOOK] },
        {
            danger: {
                name: 'The Whole Catch', kind: 'danger',
                text: '3 damage per card in your hand, then TANGLE 2.',
                tangle: 2, rider: { kind: 'hand-size-damage', damage: 3 },
            },
            // Cast Net and Haul In always come back to back.
            moves: [CAST_NET, HAUL_IN],
        },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-net-mender',
        title: 'Net-Mender',
        body:
            'He mended for the boats of the inner mole all his life, at the same bollard, and his ' +
            'hands could tie a sound knot in a gale without his eyes. The night the sea came up ' +
            'the harbour steps to the third stair he was at his bollard with a net across his ' +
            'knees. When the water went down he was not there and the net was. The town took the ' +
            'net, for it was good work and no one would waste it. He came for it the next dusk ' +
            'and has come every dusk since.',
    },
    mercyEntry: {
        id: 'mercy-net-mender',
        title: 'Net-Mender',
        body:
            'Spared, he sat down at his bollard and held the net out, the way he used to hold it ' +
            'out to the boys who came to learn. He showed the knot once, slowly, and his fingers ' +
            'went through the cord and the cord did not mind them. He has shown it to no one in ' +
            'thirty years. The boys he taught are the men who coil line on the quay in the dark, ' +
            'and they do not look his way.',
    },
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy'],
    finalBlowLines: {
        brutal: 'The blow takes him off the bollard and into the harbour, and the water closes over him without a sound. The net stays on the stones. The knots are as sound as the day he tied them.',
        quiet: 'He lays the net across his knees and his hands go still on the cord. The tide comes up the harbour steps to the first stair tonight, and no farther.',
        ironic: 'It takes very little. Most of him went the night the water reached the third stair, and only the habit of dusk had kept the rest at the bollard.',
    },
    causeLines: {
        brutal: 'His net closes over you knot by knot, and every knot holds. The men coiling line on the quay were his boys once. He taught them this knot. They do not look up.',
        broken: 'He works at you as he worked a torn net, one mesh at a time through the whole dusk, never hurried. By full dark there is nothing left of you to mend. He folds the net across his knees.',
        quiet: 'One cord across the throat, no thicker than mending twine. You go down at his bollard, where he went down. In the morning the town will find the net and take it home. It is good work.',
    },
});

/** The Beacon Crags' quarry (`bc-13`): an iron crane that swings on its own. */
export const CraneHook = createEnemy({
    id: 'enemy-crane-hook',
    portraitAsset: 'crane-hook',
    name: 'Crane-Hook',
    description:
        'An iron crane at the quarry lip, raised to bring the blocks up before any cutter. It swings of itself now. Its hook goes down into the flooded cut, and what comes up is what the man at its brake once chose.',
    level: 3,
    baseStats: enemyStatBudget(3),
    mapName: 'beacon-crags',
    difficulty: 'normal',
    mercyLines: {
        spare: 'The hook swings out over the deep water and dips, and comes back empty. It learned that from the man at the brake.',
        finish: 'The jib comes down across the lip and the hook goes slack in the water, where it once dipped a cutter off. By morning the overseers have rigged it again for stone.',
    },
    logic: 'balanced',
    phases: [
        { moves: [SWING, counterweight(6), LOCK_THE_BRAKE, HOIST] },
        {
            danger: {
                name: 'Drop the Load', kind: 'danger',
                text: '15 damage. If you block all of it, the crane is VULNERABLE 50% for 2 turns.',
                damage: 15, rider: { kind: 'self-vulnerable-on-block', pct: 50, turns: 2 },
            },
            // Counterweight's second hit grows to 9.
            moves: [SWING, counterweight(9), LOCK_THE_BRAKE, HOIST],
        },
    ],
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy'],
    journalEntry: {
        id: 'journal-crane-hook',
        title: 'Crane-Hook',
        body:
            'The overseers raised it in a fat year, with iron paid for out of every cutter\'s account, so that a block might be on the cart in one day and not three. A cutter from the lower face fell into the flooded cut and took hold of the hook among the chalked blocks as it rose. The man at the brake looked to the overseer, and the overseer shook his head. The brake man swung the block out over the deep water and dipped it once, and the cutter let go. Then he swung it home and set the block on the cart, and it was dry. The crane has swung of itself since that night. It has never again brought a block up.',
    },
    mercyEntry: {
        id: 'mercy-crane-hook',
        title: 'Crane-Hook',
        body:
            'Let go, the hook went down into the water under the lip and stayed there, and the chain ran out until it was taut. It held so a long while, as a hand holds that has been told to let go and will not. Then it came up. There was nothing on it but weed and a twist of wet cloth gone the colour of the cut. No one at the face turned to look. The crane set the cloth down on the stones, carefully, where the blocks go.',
    },
    finalBlowLines: {
        brutal: 'The jib breaks at the pin and the hook goes into the flooded cut with all its chain behind it. The overseers will fish for that iron before they fish for any man.',
        quiet: 'The brake catches and holds. The hook hangs still over the dark water, a little out from the lip, where the man at the brake once held it for a cutter to let go.',
        ironic: 'A light blow, and the iron stops. It was raised to lift what the quarry could sell, and you were never worth its weight.',
    },
    causeLines: {
        brutal: 'The hook takes you under the arm and swings you out over the deep water, and dips once. You let go, as the cutter did. On the cart the blocks are dry.',
        broken: 'Swing by swing it weighs you, and each time finds you lighter. At the last it lifts you as easily as a block, and the overseers would rather have had the block.',
        quiet: 'A small knock from the hook, no more than it gives a cask settling. You sit down on the quarry stones, and the hook goes on swinging over you, looking for something worth the lift.',
    },
});

/** The long pier: she waits at the pier end with a fist of salt. */
export const BrineWidow = createEnemy({
    id: 'enemy-brine-widow',
    portraitAsset: 'brine-widow',
    name: 'Brine-Widow',
    description:
        'The pier keeps one rule: the cargo comes in before any man in the water. The night her husband went over the side, she held the rope and kept to the rule. She walks the pier yet, and every swimmer she meets is him.',
    level: 4,
    baseStats: enemyStatBudget(4),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'She opens her fist. The salt falls, and she waits on.',
        finish: 'Her fist stays shut. No one comes back for her.',
    },
    logic: 'balanced',
    phases: [
        { moves: [SALT_THE_WOUND, keening(3), BLACK_VEIL, MOURNING] },
        {
            danger: {
                name: 'Throw the Salt', kind: 'danger',
                text: 'Strips your THORNS, REFLECT and INFERNO, then 3 damage for each one stripped.',
                rider: { kind: 'strip-weather-hits', damage: 3 },
            },
            // Keening's BRITTLE rises to 5.
            moves: [SALT_THE_WOUND, keening(5), BLACK_VEIL, MOURNING],
        },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-brine-widow',
        title: 'Brine-Widow',
        body:
            'She married a pier hand in the year the herring ran so thick the boats came in low ' +
            'as coffins. He was a poor swimmer and a fine singer. The night he went over the side ' +
            'she was on the rope with the other wives, and the cargo was wine. They brought in ' +
            'every cask, and she counted them in aloud, for it was her turn to count. Afterward ' +
            'the book gave her his share and a widow\'s share both. She has spent neither.',
    },
    mercyEntry: {
        id: 'mercy-brine-widow',
        title: 'Brine-Widow',
        body:
            'Let go, she looked at her own palm, where a rope burned across it once and left a ' +
            'mark gone white with age. She looked at it as though someone else had left it there. ' +
            'Then she walked to the pier end and sat with her feet over the water, as wives sit ' +
            'who wait for a boat and not for a man. She hummed under her breath a song with no ' +
            'words left in it. He was the singer. She only ever learned the tune.',
    },
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy'],
    finalBlowLines: {
        brutal: 'She goes over the pier edge the way he went, and the water takes her without a mark. The mooring rings sit cold along the planks. The pier is older than its rule and will outlast it.',
        quiet: 'She sits down on the planks with her shut fist in her lap. Below her the tide works at the piles, as it worked before there was a pier to stand on.',
        ironic: 'She counts the blow in under her breath, as she once counted the casks in aloud. One. The tally comes out right this time.',
    },
    causeLines: {
        brutal: 'She takes you for him. She keeps to the rope as she kept to it that night, and the cargo comes in first. You go under within reach of the planks. She counts aloud. It is her turn.',
        broken: 'Hour on hour she wears you down along the long pier, patient as a wife on a rope. When you fall at last she kneels and studies your face a long while. It is not his. It never is.',
        quiet: 'One grain of salt too many, and you go down at the pier end. She hums over you the tune he used to sing. She never learned the words.',
    },
});

/** The Lantern Deep's drowned temple (`ld-3`): a ball of lampreys knotted round a pillar. */
export const LampreyKnot = createEnemy({
    id: 'enemy-lamprey-knot',
    portraitAsset: 'lamprey-knot',
    name: 'Lamprey-Knot',
    description:
        'Lampreys knotted round a pillar of the drowned temple, where the sea\'s drowned stand to wait for the altar under the water. The knot has learned the hour of the standing. The ferrymen sit on the stair above to watch it feed.',
    level: 4,
    baseStats: enemyStatBudget(4),
    mapName: 'lantern-deep',
    difficulty: 'normal',
    mercyLines: {
        spare: 'It slides off the pillar into the black water to wait for dark and the next one made fast there. On the stair above, the ferrymen groan and go home.',
        finish: 'It comes undone mouth by mouth and drifts off the stair in pieces. The pillar is bare to the stone. Tonight the sea will bring another of its drowned to stand there, and the ferrymen will go home, and sleep.',
    },
    logic: 'balanced',
    phases: [
        { moves: [LATCH, writhe(3), KNOT_UP, MOUTHFUL] },
        {
            danger: {
                name: 'Unravel', kind: 'danger',
                text: '4 damage per LEECH on you, then it lets go.',
                rider: { kind: 'leech-damage', damage: 4 },
            },
            // Writhe rises to 4 hits.
            moves: [LATCH, writhe(4), KNOT_UP, MOUTHFUL],
        },
    ],
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy'],
    journalEntry: {
        id: 'journal-lamprey-knot',
        title: 'Lamprey-Knot',
        body:
            'They were common lampreys of the river mouth once, and came down into the Deep in a hungry year, in the wake of the drowned. It is the custom that the drowned, once the boots are off them, are made fast to the pillar at the foot of the nave stair to wait for dark and the long walk to the altar. The water there is cold and keeps them. The lampreys learned the hour of the making fast. In time they knotted round that one pillar and would not leave it. The ferrymen who had first pick of the boots came down after with their bread, to sit on the stair and watch the knot at its supper.',
    },
    mercyEntry: {
        id: 'mercy-lamprey-knot',
        title: 'Lamprey-Knot',
        body:
            'Let go, the knot slid from the pillar and lay a while on the black water at the foot of the nave, each mouth working at nothing. Then the lampreys drew apart one from another, slowly, as if each had forgotten there were others. Some went out with the current. Some went back to the pillar. One climbed the lowest stair on its belly as far as the water let it and lay with its mouth against the stone where the ferrymen sit. There was no one on the stair. It found the crumbs.',
    },
    finalBlowLines: {
        brutal: 'You tear it from the pillar in one pull and it comes apart across the stair, the mouths still working at the stone. Above, the ferrymen cheer, as they cheer the feeding.',
        quiet: 'It slackens and slides down the pillar to the waterline and hangs there. A ferryman on the stair throws a crust at it to see it move, and it does not.',
        ironic: 'A small blow loosens it. The whole Deep fed it every night, and a stranger comes down the stair and takes it off the book.',
    },
    causeLines: {
        brutal: 'It knots about you at the foot of the nave and holds you under at the pillar, where the drowned are made fast. In the morning a ferryman takes your boots, and is pleased with them.',
        broken: 'Mouth by mouth it takes what it wants, and you go on climbing the nave stair, and each step is higher than the last. You sit down on one. The water comes up to it.',
        quiet: 'One more mouth finds you, no harder than a kiss. You lie down at the foot of the nave among the drowned waiting for dark. There is a rope by you, coiled ready.',
    },
});

/** The Lantern Deep's fortress gate (`ld-13`): rings it to bed. */
export const CurfewRinger = createEnemy({
    id: 'enemy-curfew-ringer',
    portraitAsset: 'curfew-ringer',
    name: 'Curfew-Ringer',
    description:
        'He rings the fortress in at dusk, and the gate goes down behind him and the bar goes across. No door opens after the bell. He kept that rule once against his wife\'s knocking. It is past the bell, and you are out.',
    level: 5,
    baseStats: enemyStatBudget(5),
    mapName: 'lantern-deep',
    difficulty: 'normal',
    mercyLines: {
        spare: 'The bell stays still in his hand. He goes home through the dark and sits on his own step, and does not knock.',
        finish: 'The bell falls in the lane and rings once on the stones, and every bar in the street goes down. Nobody comes out to him. He taught them that.',
    },
    logic: 'balanced',
    phases: [
        { moves: [TOLL, CLAPPER, BAR_THE_DOOR, HUSH] },
        {
            danger: {
                name: 'Curfew', kind: 'danger',
                text: 'Next turn you can play at most 2 cards.',
                rider: { kind: 'curfew', cards: 2 },
            },
            // Toll comes every other turn.
            moves: [TOLL, CLAPPER, TOLL, BAR_THE_DOOR, TOLL, HUSH],
        },
    ],
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy'],
    journalEntry: {
        id: 'journal-curfew-ringer',
        title: 'Curfew-Ringer',
        body:
            'He was the fortress\'s bellman. The bell was first rung the winter the lamp was sold, by order of the Creditor\'s clerks, so that no window would show toward the Deep on a night a debt came due. No one was to be on the wall to see what came of it. He rang it well and was proud of it. The rule was that no door opens after the bell, for any knocking. One evening his wife went down to the slag heaps for kindling and the dark came in and she was late. He heard her at the door. He kept the bar down, because the street was listening and because it was his bell. In the morning she was sitting on the step with her back to the door and her apron full of wood. He burned the wood. It was a poor year and there was no other.',
    },
    mercyEntry: {
        id: 'mercy-curfew-ringer',
        title: 'Curfew-Ringer',
        body:
            'Spared, he did not ring. He stood in the lane with the bell held against his coat and the clapper in his fist, and the dusk went on past its hour. In one house someone said a neighbour\'s name across the lane in an ordinary voice. Then he went home. He did not go in. He sat down on his own step with his back to his own door, and stayed there until it was light, to learn how cold the stone gets.',
    },
    finalBlowLines: {
        brutal: 'You strike him down in the lane and the bell goes ringing down the wall. Behind the shutters every bar is already drawn. At his own door the bar is down, and no one is inside to lift it.',
        quiet: 'He sits down in the lane with the bell in his lap and covers its mouth with his hand, so that it will not ring for him. Then he is still.',
        ironic: 'A small blow, and he goes down as softly as a man knocking at a door he knows will not open.',
    },
    causeLines: {
        brutal: 'The bell comes down on you and you fall against a door. You knock. Inside someone sets down a spoon, very carefully, so as not to be heard.',
        broken: 'You go down the lane door by door with the bell behind you, and knock at each, and each house is at its supper. At the last you sit down with your back to the door.',
        quiet: 'One stroke of the bell, no louder than the fortress at its supper. You lie down on a stranger\'s step. The bar behind the door has been down since dusk.',
    },
});

/** The Lantern Deep's ossuary (`ld-12`): strips what the dead leave, and what you carry. */
export const WreckPicker = createEnemy({
    id: 'enemy-wreck-picker',
    portraitAsset: 'wreck-picker',
    name: 'Wreck-Picker',
    description:
        'Under the Creditor\'s stacks lie the bones of those who died owing, and she has sorted them since she was small enough to be let down first. She has more hands now than she was born with, and all of them pick.',
    level: 6,
    baseStats: enemyStatBudget(6),
    mapName: 'lantern-deep',
    difficulty: 'normal',
    mercyLines: {
        spare: 'She lets go of what she took and goes back down among the stacks. The dead have more to give her than you ever will.',
        finish: 'You put her down among the stacks she taught the children to work. By the next sorting they have her boots off, quick and sure, as she showed them. Nobody looks at her face.',
    },
    logic: 'balanced',
    phases: [
        { moves: [pickOver(1), HURL_FLOTSAM, HIDE_IN_THE_HOARD, GULL_CALL] },
        {
            danger: {
                name: 'Everything Washes Up', kind: 'danger',
                text: '4 damage per hoarded card, then the cards go back to your hand.',
                rider: { kind: 'hoard-return', damage: 4 },
            },
            // Pick Over takes 2 cards.
            moves: [pickOver(2), HURL_FLOTSAM, HIDE_IN_THE_HOARD, GULL_CALL],
        },
    ],
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy'],
    journalEntry: {
        id: 'journal-wreck-picker',
        title: 'Wreck-Picker',
        body:
            'She was let down among the dead in her sixth year, the smallest in the ossuary, and her mother called from the rim which boots to take. Her hands were quick and sure, and the Creditor\'s book set a fuller share against her house for it. After that the mothers sent their children to her to learn the buckles. She taught them on the dead in the order the clerks stacked them, the best boots first, and never to look at a face, for a face slows the hands. She sorted the ossuary all her life. In a hungry spring she went down alone at the flood and the water came in over her. It gave her back on the next flood with hands enough to strip a vault alone.',
    },
    mercyEntry: {
        id: 'mercy-wreck-picker',
        title: 'Wreck-Picker',
        body:
            'Let go, she went back down among the stacks and crouched in the dust with all her hands spread, as she taught the children to crouch. The water brought her a boot with nothing in it. She worked the laces loose all the same, quick and sure, and set it on a ledge above the stacks beside the others. There are some hundreds on that ledge. Her own feet are bare. They always were.',
    },
    finalBlowLines: {
        brutal: 'She goes down hard among the bones and the black water comes up over her as it comes up over everything in the Deep. The bones were here before the ledger and keep no count of their own.',
        quiet: 'She folds down in the dust with her hands still spread for whatever the water brings next. The water brings nothing. It is not obliged to.',
        ironic: 'So small a blow, and she is only one more thing sorted into the stacks.',
    },
    causeLines: {
        brutal: 'She has the boots off you before you are cold, then the belt, then the pack, quick and sure. The water comes for the rest. She does not look at your face. She was never taught to.',
        broken: 'Piece by piece she takes what you carry, until your hands are as empty as the boots on her ledge. You came down to the stacks like everyone in the Deep. Everything is entered at last.',
        quiet: 'One small blow among the bones and you lie down. She is already at your laces. Somewhere above you a mother at a rim would once have called down which pair to take.',
    },
});

/** The Charcoal Wood's footbridge (`cw-10`): gutted and hung on the smoking racks, still working. */
export const SmokehouseGutter = createEnemy({
    id: 'enemy-smokehouse-gutter',
    portraitAsset: 'smokehouse-gutter',
    name: 'Smokehouse Gutter',
    description:
        'The smokehouse by the footbridge has had no eels in two years and the racks hang empty in a thin smoke. Its gutter keeps the bench yet. His face has gone yellow and hard like the fish he split, and his knife wants work.',
    level: 6,
    baseStats: enemyStatBudget(6),
    mapName: 'charcoal-wood',
    difficulty: 'normal',
    mercyLines: {
        spare: 'He goes back to his bench and his thin smoke. There will be no eels this year either, and the knife will keep.',
        finish: 'He goes down by the fire he kept in all the hungry winter for whoever came in cold. No one feeds it now. By morning the clearing\'s one warm room is cold, and his knife lies wiped on the bench.',
    },
    logic: 'balanced',
    phases: [
        { moves: [SMOKE_LASH, GUT_HOOK, HANG_TO_CURE, CHOKING_SMOKE] },
        {
            danger: {
                name: 'Light the Racks', kind: 'danger',
                text: 'INFERNO 4 on both sides.',
                rider: { kind: 'inferno-both', amount: 4 },
            },
            // Gut Hook always lands its BARNACLE.
            moves: [
                SMOKE_LASH,
                { name: 'Gut Hook', kind: 'attack', text: '7 damage and a BARNACLE Curse, always.', damage: 7, barnacle: 1 },
                HANG_TO_CURE, CHOKING_SMOKE,
            ],
        },
    ],
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy'],
    journalEntry: {
        id: 'journal-smokehouse-gutter',
        title: 'Smokehouse Gutter',
        body:
            'He split eels at the smokehouse bench from the year he could hold a knife, and in a good season the racks hung so thick the smoke could not find the door. Then the eels stopped. The reeve keeps a book of the fire owed with a share for every house, and the clearing sent to ask to be written down lower. The reeve said the shares were set in their grandfathers\' time and could not be cut again. That winter he kept the fire in on brushwood with nothing on the racks, because a cold smokehouse does not open again. On the hungriest night he lay down by the fire for its warmth and the smoke went on working. It kept him as it kept everything hung in it. In the morning he went back to the bench.',
    },
    mercyEntry: {
        id: 'mercy-smokehouse-gutter',
        title: 'Smokehouse Gutter',
        body:
            'Spared, he went back to the bench and laid his knife beside it, and wiped the board with the flat of his hand as though there were scales on it. There were none. He fed the fire from a stack of alder and stood in the smoke where it was thickest and turned slowly, as the fish were turned on the racks, so that it would take him evenly. He does not eat. He keeps the fire in for whoever in the clearing comes in cold. The door is propped open with an empty eel cask.',
    },
    finalBlowLines: {
        brutal: 'You open him along the seam of his apron and there is nothing in him but smoke. Two hungry winters had the rest long before you came.',
        quiet: 'He sits down on his bench. The cold that came into the clearing with the second winter comes into the smokehouse now, and the fire does not hold it off.',
        ironic: 'The smoke kept him through two winters with nothing to eat. It cannot keep him past so small a cut.',
    },
    causeLines: {
        brutal: 'He opens you on the bench with the knife he kept sharp for eels that never came, and hangs you where the smoke is thickest. His racks have been empty two years. He is glad of the work.',
        broken: 'The smoke gets into you turn by turn until you cannot tell your breath from his fire. You came in out of the cold like the rest of the clearing. It is warm, at least.',
        quiet: 'A small cut, and you sit down by his fire because it is the only warm place in this wood. He wipes the knife on his apron. He does not hurry. There are no eels to get to.',
    },
});

/** The sea cave's elite: the town's tithe, followed down to the cave. */
export const TitheCollector = createEnemy({
    id: 'enemy-tithe-collector',
    portraitAsset: 'tithe-collector',
    name: 'The Tithe-Collector',
    description:
        'Every light on this coast is owed for, and someone must call to collect. He was a clerk of the town\'s book once. He went down into this cave to make a count come right, and he is counting yet.',
    level: 5,
    baseStats: enemyStatBudget(5),
    mapName: 'breakwater',
    difficulty: 'elite',
    logic: 'balanced',
    phases: [
        {
            moves: [assess(false), garnish(false), LEDGER_SHIELD],
        },
        {
            danger: {
                name: 'Audit', kind: 'danger',
                text: '6 damage per LEDGER, then the LEDGER clears.',
                rider: { kind: 'audit', damage: 6 },
            },
            moves: [LIEN, assess(true), garnish(true)],
        },
        {
            danger: {
                name: 'Foreclose', kind: 'danger',
                text: 'Takes all your Conviction, then 3 damage and GUARD 2 for each point taken.',
                rider: { kind: 'foreclose', damage: 3, ward: 2 },
            },
            moves: [SEIZE_GOODS, assess(true)],
        },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-tithe-collector',
        title: 'The Tithe-Collector',
        body:
            'He was a clerk on the hulk where the town keeps its book, and his was the hand that ' +
            'kept the column headed tithe. After each wreck he counted the drowned onto the page ' +
            'and saw them rowed by night to the sea door. One winter the count came short by one ' +
            'and the due could not be made. The council sent him down to the sea cave to find ' +
            'what the tide had hidden. He did not come up. Another hand keeps the column now, but ' +
            'the collecting is still his.',
    },
    mercyEntry: {
        id: 'mercy-tithe-collector',
        title: 'The Tithe-Collector',
        body:
            'Spared, he stood and waited to be paid. It is the one thing left in him that knows ' +
            'how to wait. When nothing came he reached into his robe and drew out a page, folded ' +
            'small and gone brown, and held it out. It was the column for the winter he went ' +
            'down, in his own hand. The last line was not a name. It was the one owed, and beside ' +
            'it the mark of who owed it, and the mark was his. He had counted himself in to make ' +
            'the number.',
    },
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'elite', 'enemy'],
    mercyLines: {
        spare: 'He waits in the wet to be paid, and nothing comes, and he goes on waiting. The cave fills and empties around him as it did before there was a town to owe.',
        finish: 'He goes without a sound, the way a sum closes. Once he made the count come right with his own mark, and you have only finished the work for him.',
    },
    finalBlowLines: {
        brutal: 'He goes down on the cave floor and the tide fills the hollow where he fell. Water has come into this cave twice a day since before anyone kept a count of anything.',
        quiet: 'He sits back against the cave wall with one hand inside his robe, over something folded small. The sea goes in and out at the cave mouth. It owes no one.',
        ironic: 'So small a blow, after so long a sum. He goes down as a clerk sets down his pen at the end of the day, and the cave has no one to hand the page to.',
    },
    causeLines: {
        brutal: 'He writes you onto the page where the drowned go, in a hand that does not shake, and still the count does not come right. He will be down here until it does. He blots the line.',
        broken: 'He takes you a little at a time, a due here and a due there, as the town takes from each house. When nothing is left to take he marks you paid. It is the only kindness in him.',
        quiet: 'One small sum, and you are under. He bends and goes through your pockets with a clerk\'s care, and finds nothing, and writes that down too.',
    },
});

/** The sea cave's second elite (phase EN1j): the drowned congregation. */
export const CaveChoir = createEnemy({
    id: 'enemy-cave-choir',
    portraitAsset: 'cave-choir',
    name: 'The Cave Choir',
    description:
        'The sea took them as they rowed home from the chapel on the cliff, the whole congregation in one boat in one squall. Under the cliff they hold the service still. The town has learned not to hear the hymn.',
    level: 5,
    baseStats: enemyStatBudget(5),
    mapName: 'breakwater',
    difficulty: 'elite',
    logic: 'strategic',
    phases: [
        { moves: [HYMN, THE_PEWS, HUSH] },
        {
            danger: {
                name: 'Toll for the Drowned', kind: 'danger',
                text: 'SEIZED on 2 dice, then 24 damage.',
                // Heart and Mind: the Body die stays, to shake off the Psalm's Barnacles.
                undertow: ['heart', 'mind'], damage: 24,
            },
            moves: [CRESCENDO, HYMN, SEA_WATER_PSALM],
        },
        {
            danger: {
                name: 'Amen', kind: 'danger',
                text: 'Spends every VERSE: 7 damage per VERSE, and it HEALs the same.',
                rider: { kind: 'verse-amen', damage: 7 },
            },
            moves: [ANTIPHON, CRESCENDO],
        },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-cave-choir',
        title: 'The Cave Choir',
        body:
            'In the year the chapel was turned to face the keep the shore folk went to worship by ' +
            'water, for the cliff road was long. On the first feast after the turning they rowed ' +
            'home together in one boat, singing the new hymn the paid priest had taught them, a ' +
            'hymn to the lord beneath the keep. The squall came off the land. Not one of them ' +
            'could swim, it being thought ill luck on this coast to learn. They took the new hymn ' +
            'down with them and they have it yet.',
    },
    mercyEntry: {
        id: 'mercy-cave-choir',
        title: 'The Cave Choir',
        body:
            'Spared, the two who led the singing fell silent, and the voices behind them in the ' +
            'dark fell silent one by one. They held out what they had carried home from the ' +
            'altar, a brass flower and a ring of church keys, as though the boat were just come ' +
            'in and the warden must take them back. No warden came. They set the things down on ' +
            'the wet stone. Then they sang the old hymn, the one to the rising sun, and they ' +
            'could not remember all of it.',
    },
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy', 'elite'],
    mercyLines: {
        spare: 'They fall silent and let you go, and take up the hymn again behind you. They were taught it well, and they were taught nothing else.',
        finish: 'The two who led the singing go last, holding the church keys out to you as though you were the warden come to take them back. Not one of them could swim.',
    },
    finalBlowLines: {
        brutal: 'The voices break off in the middle of a verse and the drowned go down among the rocks like hymnals dropped along a pew. The priest who taught them that verse was paid to teach it.',
        quiet: 'The hymn thins to two voices and then to none. Up on the cliff the chapel still faces the keep, where it was turned to face, and its door is shut on the sea side.',
        ironic: 'A small blow, and the hymn stops. The priest was paid to turn the altar and paid to teach the new words, and they paid for both with the whole boat. Nobody else paid anything.',
    },
    causeLines: {
        brutal: 'They close over you in the dark and sing you under, the new hymn, every word of it. You cannot swim either. Hardly anyone on this coast can. It was thought ill luck to learn.',
        broken: 'Verse by verse they wear you down until you breathe in time with them. By the last verse you know the words. You will sing them at the next service, for the lord beneath the keep.',
        quiet: 'One low note, and you go down among them on the wet stone. Someone presses a brass flower into your hand, as though you had rowed home from the altar with it.',
    },
});

/** The Beacon Crags' toll gate (`bc-10`), a two-phase normal: the TOLL rises each turn until you pay it. */
export const TollKeeper = createEnemy({
    id: 'enemy-toll-keeper',
    portraitAsset: 'toll-keeper',
    name: 'The Toll-Keeper',
    description:
        'A booth of stones keeps the gate across the stair, and he keeps the booth. He asks his toll in coin of a mountain that never had any, and it rises while you stand there. No one has ever paid him in coin.',
    level: 3,
    baseStats: enemyStatBudget(3),
    mapName: 'beacon-crags',
    difficulty: 'normal',
    logic: 'strategic',
    phases: [
        { moves: [LEVY, STRONGBOX, WRIT] },
        {
            danger: {
                name: 'Compound Interest', kind: 'danger',
                text: '4 damage per Curse in your hand, deck and discard.',
                rider: { kind: 'curse-count-hit', damage: 4 },
            },
            moves: [LEVY, DISTRAIN],
        },
    ],
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy'],
    mercyLines: {
        spare: 'He stands aside and lets the stair go on up. What you paid him he counts as paid, though it was never coin.',
        finish: 'You put him down in the door of the booth, under four hundred and eleven marks. The pots of the houses he turned back are stacked by the hearth, scoured clean. He never cooked in one.',
    },
    journalEntry: {
        id: 'journal-toll-keeper',
        title: 'The Toll-Keeper',
        body:
            'He was the youngest of the men who kept the booth at the gate on the stair in the hungry years. Families came up the stair from the valley with their bedding on their backs, and the men asked a toll in coin. Few had any. The coin went into the older men\'s purses, and he was given the cooking pots of those who could not pay, and cut a mark on the booth wall for each house turned back. The men laid wagers on how far down the road each house would get before it sat down. When no more came up the others went down with what they had taken. He stayed, for he had never been paid. The snow shut the door on him that winter. The marks come to four hundred and eleven.',
    },
    mercyEntry: {
        id: 'mercy-toll-keeper',
        title: 'The Toll-Keeper',
        body:
            'Spared, he stood aside from the stair, which he never once did in life, and held out his hand. What the fight had cost he counted as paid. He went into the booth and cut one more mark on the wall below the hundreds, the first mark there for anyone let by. Then he sat down in the door to wait for coin, with the sword across his knees and the hand still out.',
    },
    finalBlowLines: {
        brutal: 'He comes apart in the door of the booth, plate from plate, and the wind off the stair goes through what is left. The stair was here before any toll and it takes no notice.',
        quiet: 'He sits down in the door of the booth with his sword across his knees, as he sat the winter the snow came. The stair is quiet. No one is coming up.',
        ironic: 'He asked coin of everyone who came up the road and never once got it. A small blow settles the account, and that is not coin either.',
    },
    causeLines: {
        brutal: 'You pay and pay and the toll is never met. He takes the last of you at the door of the booth and cuts your mark on the wall among the hundreds. Then he turns you back down the stair.',
        broken: 'Turn by turn the toll climbs past anything you carry. You pay it in blood because you have no coin, as no one on this mountain ever had. He writes you down as one who could not pay.',
        quiet: 'One small blow and you sit down in the snow below the booth, as the families sat who came up with their bedding on their backs. He does not watch you go. He never watched any of them.',
    },
});

// ─── The Beacon Crags' own foes ──────────────────────────────────────────────
//
// The Rimed Climber (a normal, authored at level 2) ropes itself to you at the
// arch bridge: its Fall Together hits for the VITAE it is missing and costs it
// some of its own. The Lightless Brother (the ruined chapel's elite, drawn
// against the Green Jelly, authored at level 3) reads NAMES, wards and hits
// per NAME, and strips the light you put on him. Their words are drafts for T.

const CRAGS_ADDED = '2026-12-22';

const ICE_AXE: EnemyMove = {
    name: 'Ice-Axe', kind: 'attack',
    text: '7 damage, +3 if you gained no GUARD this turn.',
    damage: 7, rider: { kind: 'no-guard-bonus', damage: 3 },
};
const ROPE_UP: EnemyMove = {
    name: 'Rope Up', kind: 'defend',
    text: 'GUARD 8. UNBROKEN: SHOCK 1.',
    ward: 8, unbroken: { shock: 1 },
};
const WHITEOUT: EnemyMove = {
    name: 'Whiteout', kind: 'status',
    text: 'BRITTLE 2.',
    brittle: 2,
};
const FALL_TOGETHER: EnemyMove = {
    name: 'Fall Together', kind: 'danger',
    text: 'Damage equal to a quarter of the VITAE it is missing. Then it loses a tenth of its own.',
    rider: { kind: 'missing-vitae-hit', per: 4, self: 10 },
};

const READ_A_NAME: EnemyMove = {
    name: 'Read a Name', kind: 'status',
    text: 'NAMES +1.',
    rider: { kind: 'names-read', names: 1 },
};
const VIGIL: EnemyMove = {
    name: 'Vigil', kind: 'defend',
    text: 'GUARD 4 per NAME.',
    rider: { kind: 'names-ward', ward: 4 },
};
const SNUFF: EnemyMove = {
    name: 'Snuff', kind: 'attack',
    text: '6 damage, +2 per NAME. If you have a status on him, he SCOURs 1.',
    damage: 6, rider: { kind: 'names-snuff', damage: 2, scour: 1 },
};
const PUT_DOWN_WHAT_YOU_CARRY: EnemyMove = {
    name: 'Put Down What You Carry', kind: 'danger',
    text: 'TANGLE 3. SEIZED: your heart die sits out your next roll.',
    tangle: 3, undertow: 'heart',
};
const THE_YOUNGEST_NAME_LAST: EnemyMove = {
    name: 'The Youngest Name Last', kind: 'danger',
    text: '4 damage per NAME, then his NAMES clear.',
    rider: { kind: 'names-call', damage: 4 },
};

/** The arch bridge (`bc-11`): roped to you, the harder you hit it, the harder it falls. */
export const RimedClimber = createEnemy({
    id: 'enemy-rimed-climber',
    portraitAsset: 'rimed-climber',
    name: 'The Rimed Climber',
    description:
        'He took the old road down the gorge the winter the keystone went, roped to the man behind him, ' +
        'and the arch was not there. The rime has him now. He climbs back up the rope to whoever comes, and ties on.',
    level: 12,
    baseStats: enemyStatBudget(12),
    mapName: 'beacon-crags',
    difficulty: 'normal',
    mercyLines: {
        spare: 'He unties the rope from your belt with stiff fingers and lets it fall into the gorge. He sits down at the broken arch and does not climb again.',
        finish: 'He goes over the edge with the rope tied to nothing. The wind takes him down the gorge by the old road, the way he meant to go.',
    },
    logic: 'balanced',
    phases: [
        { moves: [ICE_AXE, ROPE_UP, WHITEOUT] },
        { danger: FALL_TOGETHER, moves: [ICE_AXE, ROPE_UP, WHITEOUT] },
    ],
    addedIn: CRAGS_ADDED,
    tags: ['early-game', 'enemy'],
    journalEntry: {
        id: 'journal-rimed-climber',
        title: 'The Rimed Climber',
        body:
            'He was a drover from the valley and knew the old road down the gorge in the dark. In the ' +
            'hungry month the Beaconward broke out the keystone so that every climber must pass his gate. ' +
            'The drover did not know it. He went down by the arch with his brother roped behind him and the ' +
            'grain money on his belt. Where the arch had been there was wind. His brother held him all that ' +
            'night and cut the rope at morning to save himself. The rime took the drover where he hung. Now ' +
            'he climbs to whoever crosses and ties on.',
    },
    mercyEntry: {
        id: 'mercy-rimed-climber',
        title: 'The Rimed Climber',
        body:
            'Spared, he sat down at the broken arch with the end of the rope in his lap. He turned it over ' +
            'in his hands, the clean cut his brother made. He did not tie on to anyone after. Climbers ' +
            'going round by the gate saw him there all that winter, looking at the cut, and none of them stopped.',
    },
    finalBlowLines: {
        brutal: 'The rope parts and he drops into the gorge without a sound. The rime comes off him on the way down and the wind takes it.',
        quiet: 'He sits down at the edge of the broken arch with the rope across his knees. The cut end is clean. He looks at it until the frost closes his eyes.',
        ironic: 'So small a blow, and he finishes the road down the gorge he set out on that winter.',
    },
    causeLines: {
        brutal: 'He ties on to you and goes over the edge, and the rope takes you after him. The gorge is deep. You both reach the bottom of it.',
        broken: 'Every blow you land, the rope pulls harder, and he drags you to the edge a step at a time. In the end you go over together.',
        quiet: 'One small pull at the rope and you are at the edge, and then past it. The wind is cold in the gorge. Somewhere above you a man cuts the rope.',
    },
});

/** The ruined chapel's elite (`bc-8`), drawn per run against the Green Jelly: he reads the names in the dark. */
export const LightlessBrother = createEnemy({
    id: 'enemy-lightless-brother',
    portraitAsset: 'lightless-brother',
    name: 'The Lightless Brother',
    description:
        'A brother of the house that will not buy a light, come down to the ruined chapel to keep vigil. ' +
        'He reads the names of the dead over the font in the dark, the youngest name last. He does not need to see them.',
    level: 13,
    baseStats: enemyStatBudget(13),
    mapName: 'beacon-crags',
    difficulty: 'elite',
    mercyLines: {
        spare: 'He bows his head and goes on reading the names over the font, low, in the dark. He has come to the youngest and does not look up as you go.',
        finish: 'He goes down by the font with a name still in his mouth. The brothers on the cliff read his name that night, and the novices say it back.',
    },
    logic: 'strategic',
    phases: [
        { moves: [READ_A_NAME, VIGIL, SNUFF] },
        { danger: PUT_DOWN_WHAT_YOU_CARRY, moves: [READ_A_NAME, VIGIL, SNUFF] },
        { danger: THE_YOUNGEST_NAME_LAST, moves: [READ_A_NAME, VIGIL, SNUFF] },
    ],
    addedIn: CRAGS_ADDED,
    tags: ['early-game', 'enemy', 'elite'],
    journalEntry: {
        id: 'journal-lightless-brother',
        title: 'The Lightless Brother',
        body:
            'He came to the house on the cliff as a novice and learned its rule, that the brothers keep the ' +
            'dark and do not buy a light. Each night they read out the names of those who froze rather than ' +
            'buy fire, and the novices said them back, the youngest name last. In the hard winter the ' +
            'climbers came down dead from the beacon and were laid in the font of the ruined chapel. The ' +
            'brothers had no names for them. He went down to learn them. He keeps them there still in the ' +
            'dark, and puts out any light that comes.',
    },
    mercyEntry: {
        id: 'mercy-lightless-brother',
        title: 'The Lightless Brother',
        body:
            'Spared, he went back up the cliff to the house and took his place at the reading. When the ' +
            'youngest name came round he added one more, a girl of seven from the chapel font. The brothers ' +
            'said it back. He did not go down to the chapel again.',
    },
    finalBlowLines: {
        brutal: 'He falls against the font and the water closes over his hands. The names stop. In the dark nobody is left to read them.',
        quiet: 'He kneels by the font and says the last name very low, the youngest. Then he puts his hand over his mouth and is still.',
        ironic: 'So small a blow, and the house that would not buy a light loses one more brother to the dark.',
    },
    causeLines: {
        brutal: 'He puts you down in the dark beside the font, among the climbers. He does not light a candle for you. He does not need one to learn your name.',
        broken: 'Name after name he reads, and each one weighs on you, until you carry more of the dead than of yourself. You put it all down at last, as the brothers asked.',
        quiet: 'One small blow, and you sit down by the font among the climbers. He reads your name over you with the others. You are the newest, and he reads it last.',
    },
});

// ─── The Beacon Crags' lord: Silas Penhallow, the Beaconward ────────────────
//
// A region boss (authored at the boss's level 2), four HP phases on the boss
// lines. Every die you pay is fire on his stair: three or more paid in a turn
// raise his SIGNAL at his next turn start, and Light the Beacon hits harder
// per SIGNAL. Have You Seen Him (UNKNOWN: its result is yours) takes a banked
// Reserve die, or with none banked raises the SIGNAL. His words are drafts for T.

const LIGHT_THE_BEACON: EnemyMove = {
    name: 'Light the Beacon', kind: 'attack',
    text: '6 damage, +4 per SIGNAL.',
    damage: 6, rider: { kind: 'signal-hit', damage: 4 },
};
const WATCH_THE_STAIR: EnemyMove = {
    name: 'Watch the Stair', kind: 'defend',
    text: 'GUARD 11. UNBROKEN: SHOCK 1.',
    ward: 11, unbroken: { shock: 1 },
};
const HAVE_YOU_SEEN_HIM: EnemyMove = {
    name: 'Have You Seen Him', kind: 'unknown',
    text: 'Takes your newest banked Reserve die. With none banked, SIGNAL +1.',
    rider: { kind: 'signal-ask', signal: 1 },
};
const BEACON_LOOP: readonly EnemyMove[] = [LIGHT_THE_BEACON, WATCH_THE_STAIR, HAVE_YOU_SEEN_HIM];

/** The Stone Gate (`bc-15`), the Beacon Crags' door: he lights the beacon for every fire you pay. */
export const Beaconward = createEnemy({
    id: 'enemy-beaconward',
    portraitAsset: 'beaconward',
    name: 'The Beaconward',
    description: 'He lights the beacon for every fire that comes up the stair, for a master he has never seen.',
    level: 20,
    baseStats: enemyStatBudget(20),
    mapName: 'beacon-crags',
    difficulty: 'boss',
    logic: 'boss',
    vitae: 181,
    // Attack, defend and UNKNOWN from the first phase; each DANGER opens its
    // phase at the boss lines (75%, 50%, 25%).
    phases: [
        { moves: [...BEACON_LOOP] },
        {
            entry: { name: 'THE GLASS TURNS', text: 'He climbs to the iron house and turns the glass down the shaft. Under the mountain something sees it.' },
            danger: {
                name: 'The Glass Turns', kind: 'danger',
                text: 'SIGNAL +2. SHOCK 2.',
                shock: 2, rider: { kind: 'signal-gain', signal: 2 },
            },
            moves: [...BEACON_LOOP],
        },
        {
            entry: { name: 'HE ASKS', text: 'He has not spoken in all the years of the gate. He comes down a step and asks you, Have you seen him.' },
            danger: {
                name: 'Fire on the Stair', kind: 'danger',
                text: '8 damage per SIGNAL, then his SIGNAL clears.',
                rider: { kind: 'signal-call', damage: 8 },
            },
            moves: [...BEACON_LOOP],
        },
        {
            entry: { name: 'THE GLASS GOES DOWN', text: 'The beacon gutters out. He opens his coat on his piece, and its light is on his hands and on yours.' },
            danger: {
                name: 'He Lights It From His Piece', kind: 'danger',
                text: 'INFERNO 4 on both of you.',
                rider: { kind: 'inferno-both', amount: 4 },
            },
            moves: [LIGHT_THE_BEACON, LIGHT_THE_BEACON, HAVE_YOU_SEEN_HIM],
        },
    ],
    addedIn: CRAGS_ADDED,
    tags: ['early-game', 'boss', 'enemy'],
    journalEntry: {
        id: 'journal-beaconward',
        title: 'Silas Penhallow, the Beaconward',
        body:
            'He was given the stone gate in a hard year, and a piece of the Lamp to carry, and no word of whom ' +
            'the signal was for. He was told to light the beacon when fire came up the stair. He lit it for ' +
            'pedlars and for pilgrims and for a child with a coal in a pot. He broke the arch in the hungry ' +
            'month so that none would pass unseen. He turned the glass down the shaft as he was bidden. He ' +
            'watched the stair until the watching took his eyes. No one ever came up out of the mountain to tell him it was enough.',
    },
    finalBlowLines: {
        brutal: 'He goes down on the stair with his coat open and the piece rolls from his hand. The beacon above burns on a while without him, then it goes out.',
        quiet: 'He sits down on the top step of his gate and looks down the stair, the way he always looked. You take the piece from his hand. He does not ask again.',
        ironic: 'So small a blow, and the man who watched for every fire on the stair never saw the one that came for him.',
    },
    causeLines: {
        brutal: 'He lights the beacon one more time, from you. The glass turns down the shaft, and under the mountain something sees your fire go out.',
        broken: 'Every die you paid was fire on his stair, and he signalled every one. Something below has counted them. You sit down at the gate and wait to see who comes.',
        quiet: 'You lie on the stair with the wind on you. He bends to your face and looks at it a long while. He asks you, Have you seen him. You have not.',
    },
});

/** The keep causeway's second elite (phase EN1l): the TIDE rises each turn, and at low tide it is VULNERABLE. */
export const TideGate = createEnemy({
    id: 'enemy-tide-gate',
    portraitAsset: 'tide-gate',
    name: 'The Half-Taken',
    description:
        'He was left on the tide line as an offering for the one in the keep, and the sea came for him and took only half. It comes back each tide for the rest. He waits on the causeway to be finished.',
    level: 8,
    baseStats: enemyStatBudget(8),
    mapName: 'breakwater',
    difficulty: 'elite',
    logic: 'strategic',
    phases: [
        { moves: [WASH_OVER, SLUICE, GATE_UNDERTOW] },
        {
            danger: {
                name: 'Spring Tide', kind: 'danger',
                text: 'TIDE jumps to 5, then 10 damage per TIDE.',
                rider: { kind: 'tide-surge', damage: 10, to: 5 },
            },
            moves: [WASH_OVER_HIGH, SLUICE],
        },
        {
            danger: {
                name: 'The Gate Opens', kind: 'danger',
                text: 'TIDE to 0 and 44 damage, then it is VULNERABLE 50% for 2 turns.',
                damage: 44, rider: { kind: 'tide-ebb', to: 0, pct: 50, turns: 2 },
            },
            moves: [WASH_OVER_FLOOD],
        },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-tide-gate',
        title: 'The Half-Taken',
        body:
            'He was a fisherman\'s grown son with no boat of his own and a debt on his father\'s. ' +
            'In a lean year, when the due to the keep fell short, the council drew lots for what ' +
            'the town would leave on the causeway, and the lot falls by household and not by ' +
            'name. His father drew it. His father walked him out at the ebb and set him down ' +
            'among the loaves and the spoons and told him to wait, and went home. He waited. The ' +
            'tide came in to his waist and went out again, and took what it took.',
    },
    mercyEntry: {
        id: 'mercy-tide-gate',
        title: 'The Half-Taken',
        body:
            'Spared, he thanked no one. He asked, in the plain voice of a young man who has been ' +
            'patient a long while, whether it would be the next tide. No answer came. He turned ' +
            'on his staff and looked along the causeway toward the town, where his father\'s house ' +
            'still stands and the lots are still drawn. Then he looked at the keep itself. He ' +
            'chose the keep. It was the first time in his life anyone had let him choose.',
    },
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy', 'elite'],
    mercyLines: {
        spare: 'You leave him the other half. He looks along the causeway to the town and then to the keep, and no one tells him which. He goes toward the keep.',
        finish: 'You finish him and he thanks you, as he thanked no one before, and the tide comes in over the loaves and takes the rest. No one goes up to tell the house that drew the lot.',
    },
    finalBlowLines: {
        brutal: 'You finish what the sea began, and he does not lift a hand against it. In the town his father\'s door is shut, and the set of spoons on the shelf is one short.',
        quiet: 'He goes down among the loaves and the spoons where his father set him, and the tide comes in past his waist and does not stop there this time. He was told to wait. He waited.',
        ironic: 'So little is left of him that the smallest blow will do. His father walked him out here at the ebb, told him to wait and went home. Someone has come for him at last. It is you.',
    },
    causeLines: {
        brutal: 'He bears you down at the tide line among the loaves and the spoons and keeps you there for the sea, as he was set there for it. The water takes half of you. It will be back.',
        broken: 'Tide after tide he wears at you, patient as a son told to wait. By the last ebb you lie where his father set him down. No one walks out from the town to see. No one ever did.',
        quiet: 'A small wave, no higher than your waist, and you go down among the offerings. He looks at you as his father looked at him once, before turning for home.',
    },
});

/** One of the lighthouse path's two elites (phase EN1k): LIT or DARK. */
export const Lamplighter = createEnemy({
    id: 'enemy-lamplighter',
    portraitAsset: 'lamplighter',
    name: 'The Glass-Boy',
    description:
        'He climbs the lighthouse path each night with a lantern, as though the tower were lit and he were late to it. He swept the lamp room before the lamp was sold, and the winters since have taken all of him but the habit.',
    level: 7,
    baseStats: enemyStatBudget(7),
    mapName: 'breakwater',
    difficulty: 'elite',
    logic: 'strategic',
    phases: [
        { moves: [WICK_LASH, SHUTTER, GLARE] },
        {
            danger: {
                name: 'Lure Light', kind: 'danger',
                text: 'TANGLE 3, HEAL 8, and it goes Lit.',
                tangle: 3, enemyHeal: 8, rider: { kind: 'lamp', to: 'lit' },
            },
            moves: [WICK_LASH_2, SHUTTER_2, GLARE],
        },
        {
            danger: {
                name: 'The Lamp Goes Out', kind: 'danger',
                text: 'Dark for the rest of the fight.',
                rider: { kind: 'lamp', to: 'out' },
            },
            moves: [WICK_LASH_3, SHUTTER_3],
        },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-lamplighter',
        title: 'The Glass-Boy',
        body:
            'He came to the tower as a boy to sweep and was never more than that. The lamp wanted ' +
            'no oil and no trimming, so the work was all in the glass and the stair, and he did ' +
            'both and was glad of them. He was on the stair the evening the lamp went down past ' +
            'him on a short chain, in a paid man\'s fist. He stood aside to let it by. He did not think to ' +
            'ask where it was going. He has never forgiven himself for standing aside, and so he ' +
            'climbs.',
    },
    mercyEntry: {
        id: 'mercy-lamplighter',
        title: 'The Glass-Boy',
        body:
            'Spared, he held up his lantern to see who had let him go, as he held it up on the ' +
            'stair for the men going by. The flame in it is a common flame, bought in the town, ' +
            'and he pays for it every week, as every light on this coast is paid for. He has paid ' +
            'since the night of the sale and kept every receipt in his coat. Then he turned and ' +
            'went on up the path, late, and careful of the loose step near the top.',
    },
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy', 'elite'],
    mercyLines: {
        spare: 'He goes on up the path with his lantern, late to a dark tower whose glass still wants sweeping. The warden passes him on the stair each dusk and does not look up.',
        finish: 'You finish him and the lantern goes over, and out of his coat spill the receipts, a week to each, for flame carried up to a lamp that was gone. The wind takes them down the cliff.',
    },
    finalBlowLines: {
        brutal: 'He goes down on the path and the lantern rolls to the edge and stops there, still lit. Above you the tower stands as it has always stood, a long dark shape against the dark.',
        quiet: 'He sits on the step with the lantern between his knees and looks up the path. The tower is dark. It is no darker tonight than any night since the lamp came down the stair.',
        ironic: 'A small blow is enough. He stands aside for it, as he once stood aside on the stair, and lets it by.',
    },
    causeLines: {
        brutal: 'He stands aside on the path to let you fall, as he stood aside on the stair to let the lamp go by. He did not ask where it was going. He does not ask after you either.',
        broken: 'All the way up the path he wears at you, patient as a boy with a broom. By the top step there is little left of you, and he sweeps it aside as he swept the stair.',
        quiet: 'A small flame, bought in the town, and it is enough. You go down on the loose step near the top. He holds the lantern over you a moment, as if to see who it was.',
    },
});

/** The lighthouse path's other elite (phase EN1k): its Bait reads your turn end. */
export const Wrecker = createEnemy({
    id: 'enemy-wrecker',
    portraitAsset: 'wrecker',
    name: 'The Wrecker',
    description:
        'The town has lived on what the rocks bring in for longer than it has had a name. Out on the lighthouse path that living has taken a shape of its own, and it walks the cliff and watches the sea for sails.',
    level: 7,
    baseStats: enemyStatBudget(7),
    mapName: 'breakwater',
    difficulty: 'elite',
    logic: 'strategic',
    phases: [
        { moves: [WRECKERS_BAIT, CUDGEL, ROPE] },
        {
            danger: {
                name: 'Onto the Rocks', kind: 'danger',
                text: '7 damage per card in your hand.',
                rider: { kind: 'hand-size-damage', damage: 7 },
            },
            moves: [WRECKERS_BAIT, SALVAGE_HOOK, WRECKERS_BAIT],
        },
        {
            danger: {
                name: 'Strip the Wreck', kind: 'danger',
                text: 'Takes your banked dice and 4 Conviction, GUARD 4 per thing taken.',
                rider: { kind: 'strip-wreck', conviction: 4, ward: 4 },
            },
            moves: [CUDGEL_3, SALVAGE_HOOK_3, WRECKERS_BAIT],
        },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-wrecker',
        title: 'The Wrecker',
        body:
            'No one man made it. It was made a little at a time, by every family that went out on ' +
            'the cliff with a lantern on a night of storm and waited, and by every hand that was ' +
            'glad in the morning. The want of it gathered there as rain gathers in a hollow. When ' +
            'the lamp was sold the town needed no lanterns on the cliff, for the dark did the ' +
            'work. The want was left standing with nothing to hold. It took the shape of the one ' +
            'who held the lantern, and kept the shape, and left out the man.',
    },
    mercyEntry: {
        id: 'mercy-wrecker',
        title: 'The Wrecker',
        body:
            'Spared, it did not go, for it was made for no road. It stood at the cliff edge with ' +
            'its face to the sea and the hollow in it where a man should be, and the wind came ' +
            'through that hollow with a low sound like a name called across water. Down in the ' +
            'town a shutter opened. Someone looked up at the cliff a long moment, as their ' +
            'grandfather did on nights of storm, and then the shutter closed. It waits for that, ' +
            'every night. It is all the thanks it was ever given.',
    },
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy', 'elite'],
    mercyLines: {
        spare: 'It turns back to the sea and keeps its watch. Tomorrow the town will divide whatever comes in by household, as it always has, and thank no one.',
        finish: 'You finish it at the cliff edge, and the low sound the wind made in it stops, a sound like a name no one in the town remembers. Below, a shutter stays closed.',
    },
    finalBlowLines: {
        brutal: 'It comes apart at the cliff edge like a lantern let fall, and the wind goes on through where it stood. In the morning the town goes down to the rocks regardless, and every house takes its share.',
        quiet: 'It sinks down at the cliff edge with its face still to the sea. Every house in the town made a little of it, and not one house comes up the path to look.',
        ironic: 'A small blow empties it. There was little in it but what the town put there. The dark does its work now, and the town sleeps through the storms and counts the shares at breakfast.',
    },
    causeLines: {
        brutal: 'It brings you in on the rocks as it brought in every sail, and by morning the town is down on the shingle with its sacks. Someone takes your boots. Someone is glad. It is a poor year.',
        broken: 'Storm after storm it worked the cliff for this, and it works you the same way, without hurry, until nothing of you is left standing. Then it turns its face back to the sea. It has no other.',
        quiet: 'A little push at the cliff edge is all it takes. You go down to the rocks the town has lived on, and in the morning a child is sent down first, for the boots.',
    },
});

// ─── Chapter 1's recast faces (EN3, T 2026-11-06) ────────────────────────────
//
// T settled six new portraits onto six cut foes' slots. Each entry below is
// its cut foe's numbers under a new id, name, description and portrait key:
// `level`, `baseStats`, `difficulty`, `logic` and (except the boss, which now
// plays its own moves) `phases` are COPIED VERBATIM. No cut foe is deleted —
// all ten stay in the library, placed nowhere in Chapter 1 (T: "they're just
// not in chapter 1").
//
// Voice: every foe in the library carries a description, a journal, its
// aftermath lines (`finalBlowLines`, `causeLines`) and, when it can be spared
// (a normal or an elite), a mercy entry and a Spare/Finish pair.
// `aftermath-lines.engine.test.ts` fails on any foe missing one. The boss
// carries T's journal page and no mercy fields (a boss is never spared).

/** Provenance stamp for the EN3 recast's six new faces. */
const RECAST_ADDED = '2026-11-07';

/** Communion: 5 damage per Curse you carry, or 3 BARNACLE Curses if you carry none, so shedding them is the answer to the next one. */
const COMMUNION: EnemyMove = {
    name: 'Communion', kind: 'attack',
    text: '5 damage per Curse in your hand, deck and discard. With none, 3 BARNACLE Curses go into your hand instead.',
    rider: { kind: 'curse-count-hit', damage: 5, barnacleIfNone: 3 },
};

/** The Faithful Gather: it heals and strips one status off itself. */
const THE_FAITHFUL_GATHER: EnemyMove = {
    name: 'The Faithful Gather', kind: 'defend',
    text: 'HEAL 10 and it SCOURs one status off itself.',
    enemyHeal: 10, enemyCleanse: 1,
};

/** Hear Me: the Heart and Mind dice sit out your next roll. */
const HEAR_ME: EnemyMove = {
    name: 'Hear Me', kind: 'status',
    text: 'SEIZED: your heart and mind dice sit out your next roll.',
    undertow: ['heart', 'mind'],
};

/** Chapter 1's boss: four HP phases of its own, the Death Beholder's numbers only in its VITAE. */
export const SaintBeneath = createEnemy({
    id: 'enemy-saint-beneath',
    portraitAsset: 'saint-beneath',
    name: 'The Saint Beneath',
    description:
        'He bought the harbour\'s lamp and sat down beside it to keep it safe. Thirty years ' +
        'have done to him what the sea does to anything left in it. The town still prays to ' +
        'him. They no longer remember his name, and neither does he.',
    level: 8,
    baseStats: enemyStatBudget(8, { heart: 1, body: 3, mind: 2 }),
    mapName: 'breakwater',
    difficulty: 'boss',
    logic: 'boss',
    vitae: 320,
    // Attack, defend and status from the first phase; each DANGER opens its
    // phase at the boss lines (75%, 50%, 25%).
    phases: [
        { moves: [COMMUNION, THE_FAITHFUL_GATHER, HEAR_ME] },
        {
            // P-01b, a random draw from the open ballot narrator-chapter1-5 (T, 2026-11-23); T's verdict replaces it.
            entry: { name: 'THE SEA REMEMBERS HIM', text: 'The tide comes up through the floor at his call, as it came for everything he was given.' },
            danger: {
                name: 'Swell', kind: 'danger',
                text: '3 BARNACLE, then TANGLE 1 per card in your hand.',
                barnacle: 3, rider: { kind: 'hand-size-tangle', per: 1 },
            },
            moves: [COMMUNION, THE_FAITHFUL_GATHER, HEAR_ME],
        },
        {
            // P-02a, a random draw from the open ballot narrator-chapter1-5 (T, 2026-11-23); T's verdict replaces it.
            entry: { name: 'THE ROWS STIR', text: 'The drowned he kept laid out in rows turn their faces toward you.' },
            danger: {
                name: 'Tithe of the Drowned', kind: 'danger',
                text: '2 BARNACLE, then 14 damage per card in your hand.',
                barnacle: 2, rider: { kind: 'hand-size-damage', damage: 14 },
            },
            moves: [COMMUNION, THE_FAITHFUL_GATHER, HEAR_ME],
        },
        {
            // P-03b, a random draw from the open ballot narrator-chapter1-5 (T, 2026-11-23); T's verdict replaces it.
            entry: { name: 'WHAT HE BOUGHT', text: 'He bought the light to keep it safe. He will not let it go, and he takes you down with it.' },
            danger: {
                name: 'Pull Under', kind: 'danger',
                text: '32 damage. If you are under half VITAE: 48 damage, and it HEALs 12.',
                damage: 32, rider: { kind: 'below-half-vitae', damage: 48, mend: 12 },
            },
            moves: [COMMUNION, THE_FAITHFUL_GATHER, HEAR_ME],
        },
    ],
    // J-01, T's approved journal (narrator-chapter1.md, 2026-11-12), word for word.
    journalEntry: {
        id: 'codex-saint-beneath',
        title: 'The Saint Beneath',
        body:
            'He was lord of the sea keep and no worse than the lords before him. When the council ' +
            'of the town came to sell the lamp from the tower he paid what they asked. He had it ' +
            'carried across the causeway at the ebb and set on the floor of a room with no ' +
            'window, and he sat down beside it to see what a man looked like who cast no shadow. ' +
            'He did not get up. The light took the edges from him year by year. It took his hands ' +
            'first and then his name, and it lengthened him and paled him and set scale upon him ' +
            'as the sea does with what it is given. The town fed him its drowned through the sea ' +
            'door and he kept each one whole, laid out in rows, and looked upon them with his ' +
            'eyes shut. They called him a saint because the ships still came. He never asked for ' +
            'anything. He never refused anything either.',
    },
    addedIn: RECAST_ADDED,
    tags: ['early-game', 'boss', 'enemy'],
    finalBlowLines: {
        brutal: 'He comes down across the rows of his drowned and lies among them as one of them. The lamp burns on at his side, and nothing in its light has a shadow, not the rows and not him.',
        quiet: 'He sinks down where he sat beside it, eyes shut. You lift the light from the floor, and the room with no window goes dark around him.',
        ironic: 'So small a blow, after thirty years. He bought the light to keep it safe, and he kept it safe, and a stranger carries it up the stair in one hand.',
    },
    causeLines: {
        brutal: 'You came down here to stand in the light and be seen. He lays you out among his drowned and looks upon you with his eyes open, the first thing he has looked at in thirty years.',
        broken: 'It is a long time in the light. The tide comes up through the floor and goes down, and your strength goes with it, a little each ebb, until you sit down beside the lamp as he did.',
        quiet: 'A small cold at the end, the sea come up to the ankle. You look down for your shadow out of old habit. There is the floor, and the light upon it, and your two feet.',
    },
});

// ─── Five recast foes play moves of their own (MV1d) ──────────────────────────
//
// Each foe below used to copy a benched foe's moves. These are theirs alone and
// share no name with any other foe's. An elite's hit is sized to cost a built
// Chapter 1 deck about a quarter of its VITAE over the fight.

// The Wreckmaster (elite, authored at level 3).
const SABRE_AND_PISTOL: EnemyMove = {
    name: 'Sabre and Pistol', kind: 'attack',
    text: '38 damage, +6 if you played 3+ cards this turn.',
    damage: 38, rider: { kind: 'many-plays-bonus', damage: 6, cards: 3 },
};
const RIPOSTE: EnemyMove = {
    name: 'Riposte', kind: 'defend',
    text: 'GUARD 10. UNBROKEN: DEAL 14 twice.',
    ward: 10, unbroken: { damage: 14, hits: 2 },
};
const PRESS_GANGED: EnemyMove = {
    name: 'Press-Ganged', kind: 'status',
    text: 'Steals one banked die. With none banked: TANGLE 2.',
    rider: { kind: 'steal-banked-die', tangle: 2 },
};
const RELOAD_UNDER_FIRE: EnemyMove = {
    name: 'Reload Under Fire', kind: 'danger',
    text: 'TANGLE 3 and 2 BARNACLE.',
    tangle: 3, barnacle: 2,
};
const TAKE_THE_COLOURS: EnemyMove = {
    name: 'Take the Colours', kind: 'danger',
    text: 'Takes up to 4 Conviction, GUARD 4 per Conviction taken. BARNACLE 1.',
    barnacle: 1, rider: { kind: 'take-conviction-ward', conviction: 4, ward: 4 },
};

// Saltwick Swarm (elite, authored at level 3).
const MANY_STINGS: EnemyMove = {
    name: 'Many Stings', kind: 'attack',
    text: '5 damage, 5 hits.',
    damage: 5, hits: 5,
};
const DRIFT_APART: EnemyMove = {
    name: 'Drift Apart', kind: 'defend',
    text: 'GUARD 8. UNBROKEN: SHOCK 1.',
    ward: 8, unbroken: { shock: 1 },
};
const STATIC_BLOOM: EnemyMove = {
    name: 'Static Bloom', kind: 'status',
    text: 'SHOCK 2.',
    shock: 2,
};
const DROWN_IN_LIGHT: EnemyMove = {
    name: 'Drown in Light', kind: 'danger',
    text: '8 damage per card in your hand, then TANGLE 2.',
    tangle: 2, rider: { kind: 'hand-size-damage', damage: 8 },
};
const THE_WHOLE_BLOOM: EnemyMove = {
    name: 'The Whole Bloom', kind: 'danger',
    text: 'DEAL 4, once per card in your discard. No minimum.',
    damage: 4, rider: { kind: 'hits-per-discard', per: 1, min: 0 },
};

// Quay-Crab (normal, authored at level 2).
const PINCER: EnemyMove = {
    name: 'Pincer', kind: 'attack',
    text: '7 damage. Your GUARD counts half against it.',
    damage: 7, rider: { kind: 'half-guard' },
};
const SHELL_UP: EnemyMove = {
    name: 'Shell Up', kind: 'defend',
    text: 'GUARD 10. UNBROKEN: BARNACLE 1.',
    ward: 10, unbroken: { barnacle: 1 },
};
const GRIP: EnemyMove = {
    name: 'Grip', kind: 'status',
    text: 'SEIZED: your body die sits out your next roll.',
    undertow: 'body',
};
const CLAMP_DOWN: EnemyMove = {
    name: 'Clamp Down', kind: 'danger',
    text: '10 damage. If you are under half VITAE: 16 damage, and it HEALs 4.',
    damage: 10, rider: { kind: 'below-half-vitae', damage: 16, mend: 4 },
};

// Coralback (normal, authored at level 2).
const CORAL_SPUR: EnemyMove = {
    name: 'Coral Spur', kind: 'attack',
    text: '6 damage. If it gets through your GUARD: BARNACLE.',
    damage: 6, rider: { kind: 'barnacle-on-hit' },
};
const CROWN_DOWN: EnemyMove = {
    name: 'Crown Down', kind: 'defend',
    text: 'GUARD 15. The next status you put on it lasts 1 turn longer.',
    ward: 15, rider: { kind: 'lengthen-next-status', turns: 1 },
};
const POLYP: EnemyMove = {
    name: 'Polyp', kind: 'status',
    text: 'A BARNACLE Curse goes into your hand.',
    barnacle: 1,
};
const CORAL_GROWS_OVER: EnemyMove = {
    name: 'Coral Grows Over', kind: 'danger',
    text: '3 damage per Curse in your hand, deck and discard. With none, a BARNACLE Curse goes into your hand instead.',
    rider: { kind: 'curse-count-hit', damage: 3, barnacleIfNone: 1 },
};

// Bilge-Stalker (normal, authored at level 2).
const QUICK_CLAWS: EnemyMove = {
    name: 'Quick Claws', kind: 'attack',
    text: '3 damage, 2 hits. Each hit that gets through steals 1 Conviction.',
    damage: 3, hits: 2, rider: { kind: 'steal-conviction-per-hit', amount: 1 },
};
const INTO_THE_DARK: EnemyMove = {
    name: 'Into the Dark', kind: 'defend',
    text: 'GUARD 8. If you do not hit it this turn, its next attack gains +3.',
    ward: 8, rider: { kind: 'unhit-next-attack-bonus', damage: 3 },
};
const STAGNANT: EnemyMove = {
    name: 'Stagnant', kind: 'status',
    text: 'BRITTLE 2.',
    brittle: 2,
};
const DRAG_UNDER: EnemyMove = {
    name: 'Drag Under', kind: 'danger',
    text: 'Next turn you can play at most 2 cards.',
    rider: { kind: 'curfew', cards: 2 },
};

/** The sea cave's third elite: five lit jellies drifting as one (EN3a; its own moves, MV1d). */
export const SaltwickSwarm = createEnemy({
    id: 'enemy-saltwick-swarm',
    portraitAsset: 'saltwick-swarm',
    name: 'Saltwick Swarm',
    description:
        'The cold glow in the cove weed, risen off the water. Fishermen once set their pots ' +
        'by it on nights the harbour showed no lamp. The cove took the pots and the men in a ' +
        'winter of storms.',
    level: 5,
    baseStats: enemyStatBudget(5, { heart: 4, body: 1, mind: 2 }),
    mapName: 'breakwater',
    difficulty: 'elite',
    logic: 'strategic',
    phases: [
        { moves: [MANY_STINGS, DRIFT_APART, STATIC_BLOOM] },
        { danger: DROWN_IN_LIGHT, moves: [MANY_STINGS, DRIFT_APART, STATIC_BLOOM] },
        { danger: THE_WHOLE_BLOOM, moves: [MANY_STINGS, DRIFT_APART, STATIC_BLOOM] },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-saltwick-swarm',
        title: 'Saltwick Swarm',
        body:
            'While the lamp burned on the head no one looked twice at the glow in the cove, for ' +
            'there was a better light to look by. After the sale the shore fishermen learned to ' +
            'read the weed instead, and where it burned brightest the lobster crowded, and for ' +
            'one season they did well by it. The next season the glow rose off the water and ' +
            'drifted, and the men followed it out past where the cove is safe. By its light each ' +
            'man saw his own shadow on the water. They looked at that and not at the rocks.',
    },
    mercyEntry: {
        id: 'mercy-saltwick-swarm',
        title: 'Saltwick Swarm',
        body:
            'Spared, the five drew apart and hung over the still water at the height of a man\'s ' +
            'chest, each where a lantern would hang at the bow of a boat. Five boats went out ' +
            'from the cove that winter and none came in. The lights keep the places, bow and bow ' +
            'and bow, and go out on the ebb in their order and come in again on the flood. They ' +
            'have never set a pot. They do not know the boats are gone. They only know where the ' +
            'light should be.',
    },
    addedIn: RECAST_ADDED,
    tags: ['early-game', 'enemy'],
    mercyLines: {
        spare: 'The five draw apart and hang over the still water where bow lanterns would hang. They keep watch for five boats the town never sent anyone out to look for.',
        finish: 'You put out the five one by one, and no light keeps the places of the men now. A cork float from somebody\'s pot knocks against the rocks in the dark.',
    },
    finalBlowLines: {
        brutal: 'You beat the five down into the weed until the cove is black. The men who followed it had a better light once. A man in the keep bought it, and sits by it where no boat can see.',
        quiet: 'The lights sink into the weed one after another, in the order the boats went out. By spring the town had let their moorings to other men.',
        ironic: 'It takes so little. A touch, and the last of the five goes out. The council let a greater light go with a show of hands.',
    },
    causeLines: {
        brutal: 'You follow the five out past the safe water as the shore men did. By their light you see your own shadow on the swell and you look at it, as they did, and not at the rocks.',
        broken: 'The stings come and come, each no worse than nettle, and you are a long time going under. The five gather at the height of a man\'s chest and keep your place now, with the others.',
        quiet: 'One small sting, cold, at the wrist. You put your hand in the water to ease it and the water is colder, and you do not take the hand out again.',
    },
});

/** The keep causeway's elite (EN3a; its own moves, MV1d). */
export const Wreckmaster = createEnemy({
    id: 'enemy-wreckmaster',
    portraitAsset: 'wreckmaster',
    name: 'The Wreckmaster',
    description:
        'The sea gives back what it takes, and not as it took it. He came ashore on the keep ' +
        'causeway with his orders still in him. He stands among the offerings on the tide ' +
        'line as though they were left for him.',
    level: 8,
    baseStats: enemyStatBudget(8),
    mapName: 'breakwater',
    difficulty: 'elite',
    logic: 'strategic',
    phases: [
        { moves: [SABRE_AND_PISTOL, RIPOSTE, PRESS_GANGED] },
        { danger: RELOAD_UNDER_FIRE, moves: [SABRE_AND_PISTOL, RIPOSTE, PRESS_GANGED] },
        { danger: TAKE_THE_COLOURS, moves: [SABRE_AND_PISTOL, RIPOSTE, PRESS_GANGED] },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-wreckmaster',
        title: 'The Wreckmaster',
        body:
            'He was master of a strange ship, one of those that still steer for a light on this ' +
            'head because the charts inland say it burns. His orders were to make the harbour by ' +
            'the third night, and he made it, on the rocks under the tower at the full of the ' +
            'tide. The town had his cargo in by morning, as the custom is, and his men after, and ' +
            'him last. He went by night to the sea door with the rest of the tithe. The sea door ' +
            'gave him back.',
    },
    mercyEntry: {
        id: 'mercy-wreckmaster',
        title: 'The Wreckmaster',
        body:
            'Spared, he lowered the sabre and stood straight on the causeway, as a master stands ' +
            'when the owners come aboard. Then he made his report. He gave it without a voice, in ' +
            'the old way of signals, the arm out and the arm across, and it told the course he ' +
            'held and the light he saw and the hour he struck. He has made that report to the ' +
            'keep every tide since. No one in the keep has ever sent down an answer, and he does ' +
            'not know he is dismissed.',
    },
    addedIn: RECAST_ADDED,
    tags: ['early-game', 'enemy', 'elite'],
    mercyLines: {
        spare: 'He lowers the sabre and makes his report to the keep in signals, arm out and arm across. Up on the causeway road a family has come down to watch, as they do most tides, and the children copy him.',
        finish: 'You finish him on the causeway with his report half made, his arm still out. Inland a woman still lays his place at table, because he wrote that he would make harbour by the third night.',
    },
    finalBlowLines: {
        brutal: 'You cut him down among the offerings with the sabre still in his fist. Up on the causeway road the family that comes down most tides to watch him goes home early, and complains of it.',
        quiet: 'He goes down on the causeway at the full of the tide, the hour he struck. On the head the warden writes, as he writes every night, that the light burned, and a ship is steering for it.',
        ironic: 'A small blow ends him. He made the harbour by the third night as ordered, and the town had him in its book by the fourth, in the column for the tithe, beneath his own cargo.',
    },
    causeLines: {
        brutal: 'He runs you through on the causeway and leaves you among the offerings on the tide line. You came here steering by a light as he did, and you made harbour as he did.',
        broken: 'He fights by the drill, sabre then pistol then sabre, and he does not tire, for the sea took that out of him. You do. At the last you kneel on the wet stones and he salutes.',
        quiet: 'A last shot from the pistol, small, at the shoulder. You sit down among the offerings to rest. Someone left a cup of milk there for the lord in the keep, and the salt has got into it.',
    },
});

/** The quays (EN3a; its own moves, MV1d). */
export const QuayCrab = createEnemy({
    id: 'enemy-quay-crab',
    portraitAsset: 'quay-crab',
    name: 'Quay-Crab',
    description:
        'It works the mud under the gallows and the mud under the quays, and it is not ' +
        'particular. What came down from the last rope came down to it. Nothing on this coast ' +
        'lets go of a thing once it has hold.',
    level: 3,
    baseStats: enemyStatBudget(3),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        // Ballot pick (random a/b, S-01 and S-02, open ballot narrator-chapter1-5; T's word 2026-11-23).
        spare: 'It lets go of the mud and backs under the quay. It will find something else to hold.',
        finish: 'The claw opens at last. The quay men will not miss it, only find the mud fuller.',
    },
    logic: 'balanced',
    phases: [
        { moves: [PINCER, SHELL_UP, GRIP] },
        { danger: CLAMP_DOWN, moves: [PINCER, SHELL_UP, GRIP] },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-quay-crab',
        title: 'Quay-Crab',
        body:
            'It was a common crab once, no bigger than a hand, and it lived as its kind live, on ' +
            'what the tide left. Then the gallows at the crossroads had work, and the work went ' +
            'on for an age, and what fell from the rope the rains carried down the ditch to the ' +
            'mud. It grew on that. It grew past the size of its kind and past their sense. When ' +
            'the last rope rotted through it went looking for what had fed it, and it found the ' +
            'quays, where the town keeps a custom that serves it as well.',
    },
    mercyEntry: {
        id: 'mercy-quay-crab',
        title: 'Quay-Crab',
        body:
            'It keeps a place in the mud under the crane quay, a hollow scraped clean, and it ' +
            'lays there the things it has held longest. A buckle off the gallows road. A boot heel. A finger bone it ' +
            'will not eat. Spared, it backed under the quay to that hollow, and turned ' +
            'each thing over in its claw, and set them down again in their order. It was never ' +
            'taught to count. It counts.',
    },
    addedIn: RECAST_ADDED,
    tags: ['early-game', 'enemy'],
    finalBlowLines: {
        brutal: 'The shell parts along a seam the winters opened years ago, and the claw keeps its hold on nothing. The tide comes in over it as the tide came in over all it fed on.',
        quiet: 'It was old past the age of its kind, and hungry, for the gallows has stood idle longer than anyone remembers. It sinks into the mud it worked and the mud does not tell it from the rest.',
        ironic: 'So small a blow, and it lets go. Age had loosened the grip long before you came, and the claw opens on a buckle it carried up from the gallows road.',
    },
    causeLines: {
        brutal: 'It takes you at the ankle and draws you under the quay where the light never reaches, and it is not particular. Your other boot stays on the steps, and the quay men step round it in the morning.',
        broken: 'It does not hurry. It fed on what the rope let fall a little at a time for an age, and it takes you so. You keep waiting for someone on the quay to look down. Nobody does.',
        quiet: 'It is a small grip, no worse than the ones before it, and you are the one who lets go. It never has. It carries a button from your coat to its hollow and sets it down in order.',
    },
});

/** The cliffs, the hamlet and the town (EN3a; its own moves, MV1d). */
export const BilgeStalker = createEnemy({
    id: 'enemy-bilge-stalker',
    portraitAsset: 'bilge-stalker',
    name: 'Bilge-Stalker',
    description:
        'It came up out of the hulls the town drags ashore. This has been a year of poor ' +
        'wrecks, and the town is thin and polite about it. This thing is neither. It hunts ' +
        'the roads to the chained bridge.',
    level: 6,
    baseStats: enemyStatBudget(6),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        // Ballot pick (random a/b, S-03 and S-04, open ballot narrator-chapter1-5; T's word 2026-11-23).
        spare: 'It crouches in the ditch and watches the shuttered houses. The town would feed it a stranger before it let it starve.',
        finish: 'It goes down in the bilge water. Nobody behind the shutters opens one to look.',
    },
    logic: 'balanced',
    phases: [
        { moves: [QUICK_CLAWS, INTO_THE_DARK, STAGNANT] },
        { danger: DRAG_UNDER, moves: [QUICK_CLAWS, INTO_THE_DARK, STAGNANT] },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-bilge-stalker',
        title: 'Bilge-Stalker',
        body:
            'It began in the black water that lies in the bottom of a wreck, where no light comes ' +
            'and the drowned settle. The town drags its wrecks above the tide line to break them ' +
            'for timber, and for a season it lived in one such hull and ate what the breakers ' +
            'left. Then the wrecks grew poor and the breakers left nothing. It came out hungry ' +
            'onto the roads. It goes toward the chained bridge for the smoke on the far bank, ' +
            'which it takes for cooking.',
    },
    mercyEntry: {
        id: 'mercy-bilge-stalker',
        title: 'Bilge-Stalker',
        body:
            'Spared, it crouched at the roadside and did not run. Close to, it is smaller than it ' +
            'seems in the leap, and its ribs go quick under the skin. It ate from the ditch, ' +
            'grass and a beetle and a strip of sailcloth, and watched the shuttered houses below ' +
            'with one round eye. Once a shutter opened a hand\'s width and a bowl was set out on ' +
            'the sill and the shutter closed. It did not go to the bowl. It has learned what the ' +
            'town puts out, and for whom.',
    },
    addedIn: RECAST_ADDED,
    tags: ['early-game', 'enemy'],
    finalBlowLines: {
        brutal: 'It breaks open on the road and black water runs out of it, the water from the bottoms of hulls, where no light ever came. The road takes it as it takes the rain.',
        quiet: 'It lies down in the ditch it hunted from, facing the far bank and the smoke it took for cooking. It goes on facing that way after.',
        ironic: 'A light blow fells it. It came up out of the dark of a hull to hunt the open road, and the open road was the end of it.',
    },
    causeLines: {
        brutal: 'It drags you into the ditch below the shuttered houses and eats. Up the hill a shutter opens a hand\'s width, and somebody sees, and the shutter closes.',
        broken: 'It is patient and you are not. It follows you down the road nip by nip, until you sit down in sight of the chain and do not get up. You were nearly across.',
        quiet: 'A small bite at the heel, hardly worth the binding. You bind it with a strip of sailcloth from the ditch and walk on, and by evening you are slow, and it is not.',
    },
});

/** The harbour steps and the upper town (EN3a; its own moves, MV1d). */
export const Coralback = createEnemy({
    id: 'enemy-coralback',
    portraitAsset: 'coralback',
    name: 'Coralback',
    description:
        'It climbs the harbour steps toward the upper town, where every window faces the ' +
        'keep. Its crown is the colour of fire, but warms nothing. The hard winters take the ' +
        'old ones at those windows, still looking at the keep.',
    level: 4,
    baseStats: enemyStatBudget(4),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        // Ballot pick (random a/b, S-05 and S-06, open ballot narrator-chapter1-5; T's word 2026-11-23).
        spare: 'It turns on the step and looks back down at the harbour a long while. By morning it is climbing again.',
        finish: 'The crown goes grey. Someone in the upper town will have it on a mantel by morning.',
    },
    logic: 'balanced',
    phases: [
        { moves: [CORAL_SPUR, CROWN_DOWN, POLYP] },
        { danger: CORAL_GROWS_OVER, moves: [CORAL_SPUR, CROWN_DOWN, POLYP] },
    ],
    // Its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-coralback',
        title: 'Coralback',
        body:
            'It grew under the harbour light pier when there was still a light there. Each dusk ' +
            'the flame in the fire pan fell across the water, and the coral on its back reached ' +
            'up toward it as weed reaches toward the sun. Then the council sold the lamp and the ' +
            'pan went cold. The crown kept the colour of the last fire it saw. It has climbed ' +
            'ever since toward any house that might hold a flame, and every house it reaches ' +
            'faces the keep.',
    },
    mercyEntry: {
        id: 'mercy-coralback',
        title: 'Coralback',
        body:
            'Let go, it did not climb on. It turned on the step and looked down the way it had ' +
            'come, to the harbour light pier and the cold iron post that stands on it. It held ' +
            'there a long while. Then it went down and not up, and laid its crown against the ' +
            'foot of the post as it lay once beneath the flame, and stayed until the tide came ' +
            'for it. By morning it was climbing again. It does not remember that it stopped.',
    },
    addedIn: RECAST_ADDED,
    tags: ['early-game', 'enemy'],
    finalBlowLines: {
        brutal: 'The crown breaks from its back and rolls down and lies on the bottom step, still the colour of the last fire it ever saw. The steps are older than the town and take no notice.',
        quiet: 'It goes still on the steps with its crown lifted toward the good houses, toward any flame. None of them is lit for it. The night comes down the steps and settles over it as over the stone.',
        ironic: 'A small blow is enough. It spent its life climbing toward a fire, and carried one on its back the whole way, and that one never warmed it either.',
    },
    causeLines: {
        brutal: 'You followed it up the steps because its crown was the one bright thing in the town. It turns at the top and bears you down. Your blood on the step is the same red.',
        broken: 'It wears you down a step at a time. You fall on the steps under the good houses. At a window an old woman faces the keep. She has not turned her head in days.',
        quiet: 'It is only a graze of coral, no worse than a cold morning. You sit down on the step to rest and look up at its crown, and it is the colour of fire, and you think you are warm.',
    },
});

// ─── The Lantern Deep's own foes ─────────────────────────────────────────────
//
// The Tallyman (normal, authored at level 2) teaches the Pledge one map
// before the Creditor. The Lampwright (elite, authored at level 3) teaches the
// WARD counters: his Quench is hot iron, and every DEAL into it burns you.
// Names and words are drafts for T.

/** Provenance stamp for the Lantern Deep's own foes. */
const DEEP_ADDED = '2026-12-22';

const CHALK: EnemyMove = {
    name: 'Chalk', kind: 'attack',
    text: '5 damage, +2 for each Pledge in your hand.',
    damage: 5, rider: { kind: 'pledge-hand-hit', damage: 2 },
};
const ADVANCE: EnemyMove = {
    name: 'Advance', kind: 'status',
    text: 'A Pledge goes into your hand.',
    rider: { kind: 'pledge-advance', pledges: 1 },
};
const CLOSE_THE_BOOK: EnemyMove = {
    name: 'Close the Book', kind: 'defend',
    text: 'GUARD 8. UNBROKEN: BARNACLE 1.',
    ward: 8, unbroken: { barnacle: 1 },
};
const CALL_IT_IN: EnemyMove = {
    name: 'Call It In', kind: 'danger',
    text: '5 damage for each Pledge you have played this fight.',
    rider: { kind: 'pledge-call', damage: 5 },
};

const HAMMER: EnemyMove = {
    name: 'Hammer', kind: 'attack',
    text: '8 damage.',
    damage: 8,
};
const QUENCH: EnemyMove = {
    name: 'Quench', kind: 'defend',
    text: 'GUARD 12. Until his next turn, each DEAL into it costs you 2 VITAE.',
    ward: 12, rider: { kind: 'hot-ward', damage: 2 },
};
const STAMP: EnemyMove = {
    name: 'Stamp', kind: 'status',
    text: 'SHOCK 2.',
    shock: 2,
};
const POUR_THE_CRADLE: EnemyMove = {
    name: 'Pour the Cradle', kind: 'danger',
    text: 'INFERNO 4 on both sides.',
    rider: { kind: 'inferno-both', amount: 4 },
};
const NUMBER_IT: EnemyMove = {
    name: 'Number It', kind: 'danger',
    text: '10 damage, +3 for each status on him.',
    damage: 10, rider: { kind: 'foe-status-hit', damage: 3 },
};

/** The Lantern Deep's mushroom forest (`ld-11`): the Creditor's tallyman, who lends. */
export const Tallyman = createEnemy({
    id: 'enemy-tallyman',
    portraitAsset: 'tallyman',
    name: 'The Tallyman',
    description:
        'The Creditor sends him among the mushrooms, the one thing in the Deep that owes nothing, and he finds a debt in them all the same. He presses a Pledge into your hand and chalks the sum on your coat before you have said yes.',
    level: 4,
    baseStats: enemyStatBudget(4),
    mapName: 'lantern-deep',
    difficulty: 'normal',
    mercyLines: {
        spare: 'He shuts the book on your page and goes back among the mushrooms. The sum stands. He will find you again at the gate.',
        finish: 'He goes down among the mushrooms with his chalk still in his fist. By the next bell another tallyman walks his round with his book, and your page is in it.',
    },
    logic: 'balanced',
    phases: [
        { moves: [CHALK, ADVANCE, CLOSE_THE_BOOK] },
        { danger: CALL_IT_IN, moves: [CHALK, ADVANCE, CLOSE_THE_BOOK] },
    ],
    addedIn: DEEP_ADDED,
    tags: ['enemy'],
    journalEntry: {
        id: 'journal-tallyman',
        title: 'The Tallyman',
        body:
            'He was born in the west tunnel to a man who owed eleven hundred feet. At nine he could chalk a foot faster than the clerks, and the Creditor took him from the tunnel for the knack and set him to the tally. He chalked his father\'s last foot himself and ruled it off. After that he walked the Deep with the book and a lump of chalk, and lent where he was bidden, a Pledge here and a Pledge there, small, so that none felt the weight until the book was called. He was the first to mark that the mushrooms owed nothing. He wrote them down as owing.',
    },
    mercyEntry: {
        id: 'mercy-tallyman',
        title: 'The Tallyman',
        body:
            'Spared, he sat down among the mushrooms with the book open on his knees and turned to your page and read it a long while. Then he wet his thumb and rubbed at the last line until the paper went thin as skin. The sum stood. He shut the book on it and sat on in the dark among the things that owe nothing, and did not chalk them.',
    },
    finalBlowLines: {
        brutal: 'He goes down in the soft rot under the mushrooms and the book falls open in the wet. The mushrooms grow over the page as they grow over everything. They do not read.',
        quiet: 'He sits down with his back to a stalk as pale as he is. The chalk drops from his fingers. Nothing here owes him anything now.',
        ironic: 'So small a sum, and he is ruled off.',
    },
    causeLines: {
        brutal: 'He chalks you down on the floor of the forest where you fall, the sum and the date and the mark beside it, and turns the page. The mushrooms come up through you by spring.',
        broken: 'Each Pledge you took he calls in, one and then another, until there is nothing left to set against them. He rules the line under you in a fine hand.',
        quiet: 'One small debt more and you lie down among the mushrooms. He stands over you a while with the chalk raised. Then he writes it in.',
    },
});

/** The Lantern Deep's central aqueduct (`ld-8`): drawn per run against the Green Jelly. The forge's iron, hot. */
export const Lampwright = createEnemy({
    id: 'enemy-lampwright',
    portraitAsset: 'lampwright',
    name: 'The Lampwright',
    description:
        'He casts the cradles the Creditor\'s lamps hang in and stamps each with its debt while the iron is red. He has come up out of the forge with the iron still hot. Lay a hand on it and it keeps the skin.',
    level: 5,
    baseStats: enemyStatBudget(5),
    mapName: 'lantern-deep',
    difficulty: 'elite',
    mercyLines: {
        spare: 'He goes back down the aqueduct toward the forge glow with his hammer on his shoulder. There are cradles to pour by morning, and numbers to stamp in them.',
        finish: 'He goes down in the dry channel and the iron on him hisses and goes dark. At the forge they will cast the next cradle without him, and stamp it all the same.',
    },
    logic: 'strategic',
    phases: [
        { moves: [HAMMER, QUENCH, STAMP] },
        { danger: POUR_THE_CRADLE, moves: [HAMMER, QUENCH, STAMP] },
        { danger: NUMBER_IT, moves: [HAMMER, QUENCH, STAMP] },
    ],
    addedIn: DEEP_ADDED,
    tags: ['elite', 'enemy'],
    journalEntry: {
        id: 'journal-lampwright',
        title: 'The Lampwright',
        body:
            'He came to the forge as an apprentice and was stamped on the hand like the rest, with the number of what his indenture cost. He learned to pour the cradles and to strike the debt into each before it cooled, and he was the best the forge had. The Creditor raised his number for that. He worked forty years to bring it down and never saw it fall, for the stamp on his hand was the one thing in the Deep he could not strike again. In the end he held the hand in the pour to take the number off. The iron kept the hand. It kept him.',
    },
    mercyEntry: {
        id: 'mercy-lampwright',
        title: 'The Lampwright',
        body:
            'Let go, he went back along the aqueduct to the forge and stood at the pour with the apprentices around him. He took up a cradle new from the mould and turned it in his iron hand and held the stamp over it a long while. Then he set the stamp down unstruck. Ivo Bask struck it after him and said the number.',
    },
    finalBlowLines: {
        brutal: 'He goes down in the aqueduct\'s dry bed and the iron of him cracks across like a cradle poured too cold. The stone does not warm.',
        quiet: 'He lowers himself to the channel floor as an old man sits down after a shift. The glow goes out of him slowly. It is dark in the Deep again.',
        ironic: 'All that iron, and so small a blow finds the one cold place in it.',
    },
    causeLines: {
        brutal: 'He lays you on the channel floor like a cradle on the anvil and strikes your number into you while you are still red.',
        broken: 'The iron takes a little of your skin with every blow you give it, until you have nothing left to strike with. He did not need to hit you at all.',
        quiet: 'One blow, small, and you sit down in the dry channel. He bends and presses his thumb to your hand, and it is hot, and it leaves a mark.',
    },
});

// ─── The Act Boss: Obadiah Strand, the Creditor ─────────────────────────────
//
// The Lantern Deep's lord and the Act Boss (authored at the boss's level 2),
// four HP phases on the boss lines. He lends: Advance puts a Pledge in your
// hand, and every Pledge played FREE raises his DEBT, which his Audit, his
// Books and every DANGER read. He opens at DEBT 0. Foreclose takes your banked
// dice for WARD; Distrain hits harder for each Pledge you still hold. His
// words are drafts for T.

const AUDIT: EnemyMove = {
    name: 'Audit', kind: 'attack',
    text: '30 damage, +8 per DEBT.',
    damage: 30, rider: { kind: 'debt-hit', damage: 8 },
};
const THE_BOOKS: EnemyMove = {
    name: 'The Books', kind: 'defend',
    text: 'GUARD 23, +11 per DEBT.',
    ward: 23, rider: { kind: 'debt-ward', ward: 11 },
};
const COMPOUND: EnemyMove = {
    name: 'Compound', kind: 'status',
    text: 'DEBT +1 for each Pledge in your hand.',
    rider: { kind: 'debt-compound', per: 1 },
};
const CREDITOR_DISTRAIN: EnemyMove = {
    name: 'Distrain', kind: 'attack',
    text: '23 damage, +11 for each Pledge in your hand.',
    damage: 23, rider: { kind: 'pledge-hand-hit', damage: 11 },
};
const CALL_THE_NOTE: EnemyMove = {
    name: 'Call the Note', kind: 'danger',
    text: '15 damage per DEBT, then his DEBT halves (round down).',
    rider: { kind: 'debt-call', damage: 15 },
};
const FORECLOSE: EnemyMove = {
    name: 'Foreclose', kind: 'danger',
    text: 'Takes every die you have banked. GUARD 15 per die taken.',
    rider: { kind: 'strip-wreck', conviction: 0, ward: 15 },
};
const EVERY_LAMPS_DEBT: EnemyMove = {
    name: 'Every Lamp\'s Debt', kind: 'danger',
    text: '60 damage, +23 per DEBT. With DEBT 0, no hit: he is VULNERABLE 50% for 2 turns instead.',
    damage: 60, rider: { kind: 'debt-every-lamp', damage: 23, pct: 50, turns: 2 },
};

/** The Ruined City (`ld-16`), the Lantern Deep's door and the Act Boss: he lends, and he calls it in. */
export const Creditor = createEnemy({
    id: 'enemy-creditor',
    portraitAsset: 'creditor',
    name: 'The Creditor',
    description: 'He holds the debt of every lamp in the land, and he will lend you more.',
    level: 8,
    baseStats: enemyStatBudget(8, { heart: 1, body: 3, mind: 2 }),
    mapName: 'lantern-deep',
    difficulty: 'boss',
    actBoss: true,
    logic: 'boss',
    vitae: 273,
    // He opens on the books: Advance, Audit and The Books from the first
    // phase; each DANGER opens its phase at the boss lines (75%, 50%, 25%).
    phases: [
        { moves: [ADVANCE, AUDIT, THE_BOOKS] },
        {
            entry: { name: 'HE READS YOU LIKE AN ACCOUNT', text: 'He turns a page and runs his finger down it to your name, and the finger stops there.' },
            danger: CALL_THE_NOTE,
            moves: [ADVANCE, AUDIT, THE_BOOKS, COMPOUND],
        },
        {
            entry: { name: 'FORECLOSURE', text: 'He rules a line under your account. Clerks you did not see come out of the stacks to take what you have put by.' },
            danger: FORECLOSE,
            moves: [ADVANCE, AUDIT, CREDITOR_DISTRAIN],
        },
        {
            entry: { name: 'HE TAKES UP THE PLEDGE', text: 'He shuts the books. He takes up the pledge from the desk and holds it to his eye, and the light of it reads every debt in the land.' },
            danger: EVERY_LAMPS_DEBT,
            moves: [AUDIT, AUDIT, ADVANCE],
        },
    ],
    addedIn: DEEP_ADDED,
    tags: ['early-game', 'boss', 'enemy'],
    journalEntry: {
        id: 'journal-creditor',
        title: 'Obadiah Strand, the Creditor',
        body:
            'He kept the city\'s books, and then he kept the debt of every lamp in the land. The burners\' ' +
            'smoke ran into his columns, and the crag tolls, and the ferry\'s fee. When a district missed ' +
            'its quarter he bricked its aqueduct shut and ruled the line. A piece of the Lamp came to him ' +
            'in pledge against a debt, and he took it as he took everything, and set it on his desk in ' +
            'the counting house. He read it as he read an account. It read him back. He read it until ' +
            'only the reading was left of him, and his pen stood wet in the ink.',
    },
    finalBlowLines: {
        brutal: 'He goes down across his desk and the books slide from it into the dark. You take the pledge out of his hand. It is the last piece, and it is yours now.',
        quiet: 'He sits back in his chair and lays the pledge on the open page as a man sets down what he has finished reading. You take it up. It is the last piece.',
        ironic: 'So small a sum to settle him. He held every lamp\'s debt in the land, and he could not cover this. The pledge is yours.',
    },
    causeLines: {
        brutal: 'He calls the note and you have nothing left to pay it with. He enters you in the book under the others, in the old fine hand, and blots the line.',
        broken: 'Each Pledge you took kept you standing one turn more. He let you take them. At the last he reads out the sum, and it is all of you.',
        quiet: 'You sit down on the counting house floor among the stacks. He does not look up from the book. He wets his pen and writes your name, and rules it off.',
    },
});

// ─── The Charcoal Wood's own foes ─────────────────────────────────────────────
//
// The Night-Seller (a normal, authored at level 2) walks the clamps by night
// and charges for every round. The Root-Wife (the root graveyard's elite, drawn
// against the Green Jelly, authored at level 3) buries the top of your discard
// and gives it back at her DANGERs. Their words are drafts for T.

const WOOD_ADDED = '2026-12-21';

const RAKE_THE_CLAMP: EnemyMove = {
    name: 'Rake the Clamp', kind: 'attack',
    text: '6 damage, +2 for every round past the third.',
    damage: 6, rider: { kind: 'round-bonus', damage: 2, after: 3 },
};
const BANK: EnemyMove = {
    name: 'Bank', kind: 'defend',
    text: 'GUARD 9. UNBROKEN: BARNACLE 1.',
    ward: 9, unbroken: { barnacle: 1 },
};
const SELL_THE_NIGHT: EnemyMove = {
    name: 'Sell the Night', kind: 'status',
    text: 'INFERNO 2 on both sides.',
    rider: { kind: 'inferno-both', amount: 2 },
};
const THE_MORNING_FEE: EnemyMove = {
    name: 'The Morning Fee', kind: 'danger',
    text: '4 damage for every round so far, at most 24.',
    rider: { kind: 'round-fee', damage: 4, cap: 24 },
};

const GRASP: EnemyMove = {
    name: 'Grasp', kind: 'attack',
    text: '6 damage. If it gets through your GUARD, SEIZED: your body die sits out your next roll.',
    damage: 6, rider: { kind: 'seize-if-through', die: 'body' },
};
const GRAFT: EnemyMove = {
    name: 'Graft', kind: 'defend',
    text: 'GUARD 10. UNBROKEN: BARNACLE 1.',
    ward: 10, unbroken: { barnacle: 1 },
};
const BURY: EnemyMove = {
    name: 'Bury', kind: 'status',
    text: 'The top card of your discard is buried in her.',
    rider: { kind: 'bury', cards: 1 },
};
const TEND: EnemyMove = {
    name: 'Tend', kind: 'attack',
    text: 'HEAL 3 per buried card.',
    rider: { kind: 'bury-mend', mend: 3 },
};
const HARVEST: EnemyMove = {
    name: 'Harvest', kind: 'danger',
    text: 'HEAL 5 per buried card, then the buried cards come back to your hand.',
    rider: { kind: 'bury-mend', mend: 5, returns: true },
};
const FELLED_FOR_FIRE: EnemyMove = {
    name: 'Felled for Fire', kind: 'danger',
    text: '4 damage per buried card, then the buried cards come back to your hand.',
    rider: { kind: 'hoard-return', damage: 4 },
};

/** The rock chapel and the east cave (`cw-16`, `cw-19`): he sells the night by the hour. */
export const NightSeller = createEnemy({
    id: 'enemy-night-seller',
    portraitAsset: 'night-seller',
    name: 'The Night-Seller',
    description:
        'He walks the clamps after dark with a shovel of coals and a slate, and sells the night to ' +
        'whoever is out in it. The price is chalked by the hour. By morning it is more than anyone has.',
    level: 10,
    baseStats: enemyStatBudget(10),
    mapName: 'charcoal-wood',
    difficulty: 'normal',
    mercyLines: {
        spare: 'He chalks a price on his slate and wipes it out with his thumb. He goes off among the clamps and does not ask you for it.',
        finish: 'He goes down with his coals spilled round him in the ash. Nobody on the road pays the morning fee tonight, and nobody comes to collect it.',
    },
    logic: 'balanced',
    phases: [
        { moves: [RAKE_THE_CLAMP, BANK, SELL_THE_NIGHT] },
        { danger: THE_MORNING_FEE, moves: [RAKE_THE_CLAMP, BANK, SELL_THE_NIGHT] },
    ],
    addedIn: WOOD_ADDED,
    tags: ['early-game', 'enemy'],
    journalEntry: {
        id: 'journal-night-seller',
        title: 'The Night-Seller',
        body:
            'He was a burner\'s son and kept a clamp of his own before he could grow a beard. He learned ' +
            'early that fire sells best to a man who is already cold, and best of all near morning. So he ' +
            'left the clamp to others and went out after dark with a shovel of coals and a slate. He found ' +
            'travellers in the rock chapel and the caves and named the first hour cheap. Every hour after ' +
            'he chalked the price higher, and the cold did his talking for him. At dawn he came for the ' +
            'morning fee. Whoever could not pay he left where they sat, and took his coals back. One winter ' +
            'he sat down to reckon a long night and let his own coals go grey rather than spend one. He is ' +
            'out there yet with the slate, and the price has gone on rising.',
    },
    mercyEntry: {
        id: 'mercy-night-seller',
        title: 'The Night-Seller',
        body:
            'Spared, he went back among the clamps and sat down with the slate on his knee. He chalked a ' +
            'price on it and wiped it out, and chalked it lower, and lower again, until the slate was ' +
            'clean. Then he sat and looked at it a long while. He did not get up to sell. The coals in his ' +
            'shovel went grey at morning, unsold, and he let them.',
    },
    finalBlowLines: {
        brutal: 'He goes down in the ash with his coals scattered round him, still glowing. They are worth something, and nobody stoops for them.',
        quiet: 'He sits down on the step with his slate across his knees and the last price still chalked on it. The morning comes up grey and finds him owed.',
        ironic: 'So small a blow, and the night he sold so dear ends for him at no charge.',
    },
    causeLines: {
        brutal: 'He rakes you down across the coals and chalks the hour on his slate. By morning the price is more than you have, and he takes it all the same.',
        broken: 'The night goes on and the price goes up with it, hour on hour, and you pay in what you have. At dawn there is nothing left for the fee.',
        quiet: 'One more hour, cheap at the price. You sit down to wait for the morning and the cold sits down beside you. He chalks it on the slate.',
    },
});

/** The root graveyard's elite (`cw-12`), drawn per run against the Green Jelly: what she buries comes back. */
export const RootWife = createEnemy({
    id: 'enemy-root-wife',
    portraitAsset: 'root-wife',
    name: 'The Root-Wife',
    description:
        'She kneels among the graves with her hands in the soil to the wrist, and roots grow out ' +
        'between her fingers. What she buries comes up in the trees. When the burners fell them, it ' +
        'comes back.',
    level: 11,
    baseStats: enemyStatBudget(11),
    mapName: 'charcoal-wood',
    difficulty: 'elite',
    mercyLines: {
        spare: 'She kneels again and puts her hands back into the soil. The roots close over her wrists and she does not look up.',
        finish: 'She goes down among the graves and the roots let go of her hands. By spring the burners have cut the sapling she would not let them fell.',
    },
    logic: 'strategic',
    phases: [
        { moves: [GRASP, GRAFT, BURY] },
        { danger: HARVEST, moves: [GRASP, GRAFT, BURY] },
        { danger: FELLED_FOR_FIRE, moves: [GRASP, GRAFT, BURY, TEND] },
    ],
    addedIn: WOOD_ADDED,
    tags: ['early-game', 'enemy', 'elite'],
    journalEntry: {
        id: 'journal-root-wife',
        title: 'The Root-Wife',
        body:
            'She buried her husband in the root ground in a hard winter, the year the burners first cut ' +
            'the graves. In spring a sapling stood on him, and she would not let it be felled. She sat by ' +
            'it all that summer with her hands in the soil about its roots, and the roots took her hands ' +
            'and held them. The burners left her be, for there was other wood. Every grave she tended put ' +
            'up a tree, and every tree they cut and sold back to the mourners as fire by the night. She did ' +
            'not stop them. She only buried more, that there would be more to grow.',
    },
    mercyEntry: {
        id: 'mercy-root-wife',
        title: 'The Root-Wife',
        body:
            'Let go, she went back to the sapling on her husband\'s grave and knelt and put her hands to ' +
            'the soil. The roots came up round her wrists as they always do. She buried nothing that day. ' +
            'She sat with her head against the bark, and the burners passing with their saws went round ' +
            'her by the long way and did not cut it.',
    },
    finalBlowLines: {
        brutal: 'The roots tear out of her wrists and she goes down among the graves she kept. The soil takes her as it took the rest.',
        quiet: 'She lies down on her husband\'s grave with her hands still in the soil. In spring something grows there.',
        ironic: 'So small a cut, and she gives up the ground she would not give the burners in all her winters.',
    },
    causeLines: {
        brutal: 'She takes you by the wrist and the roots come up with her hand and hold you down. She buries you where the burners will cut next.',
        broken: 'She buries what you carry a piece at a time, and gives it back, and buries it again, until you are more in the ground than out of it.',
        quiet: 'One last grasp, and you sit down in the soft ground among the graves. The roots are patient. By spring there is a tree on you.',
    },
});

// ─── Absalom Tarr, the Collier: the Charcoal Wood's lord ──────────────────────
//
// The Wood's door fight (`cw-17`), a boss with four HP phases authored at
// level 2. He banks the kiln over his piece, and he looks: hit him when he
// looks, and break his WARD so his Rake stays small. His words are drafts for T.

const BANK_THE_KILN: EnemyMove = {
    name: 'Bank the Kiln', kind: 'defend',
    text: 'GUARD 15. UNBROKEN: BARNACLE 1.',
    ward: 15, unbroken: { barnacle: 1 },
};
const RAKE: EnemyMove = {
    name: 'Rake', kind: 'attack',
    text: '7 damage, +4 if his GUARD held through your last turn.',
    damage: 7, rider: { kind: 'ward-held-bonus', damage: 4 },
};
const LOOK: EnemyMove = {
    name: 'Look', kind: 'status',
    text: 'He is VULNERABLE 50% for 1 turn. SEIZED: your mind die sits out your next roll.',
    undertow: 'mind', rider: { kind: 'self-vulnerable', pct: 50, turns: 1 },
};
const SMOTHER: EnemyMove = {
    name: 'Smother', kind: 'danger',
    text: 'TANGLE 2, and INFERNO 3 on both sides.',
    tangle: 2, rider: { kind: 'inferno-both', amount: 3 },
};
const HER_SHOES_ON_THE_STEP: EnemyMove = {
    name: 'Her Shoes on the Step', kind: 'danger',
    text: '3 damage for each card in your discard.',
    damage: 3, rider: { kind: 'hits-per-discard', per: 1, min: 0 },
};
const ONLY_THE_LOOKING: EnemyMove = {
    name: 'Only the Looking', kind: 'danger',
    text: '17 damage. With no GUARD up, 25.',
    damage: 17, rider: { kind: 'unguarded-hit', damage: 25 },
};

/** The Charcoal Wood's lord, at the Wayside Cross (`cw-17`): he banks the kiln, then looks. */
export const Collier = createEnemy({
    id: 'enemy-collier',
    portraitAsset: 'collier',
    name: 'The Collier',
    description:
        'He banked the oldest kiln over his piece so as not to see what it showed him, and ' +
        'uncovered it every night to look.',
    level: 8,
    baseStats: enemyStatBudget(8, { heart: 1, body: 3, mind: 2 }),
    mapName: 'charcoal-wood',
    difficulty: 'boss',
    logic: 'boss',
    vitae: 176,
    phases: [
        { moves: [BANK_THE_KILN, RAKE, LOOK] },
        {
            entry: { name: 'THE KILN IS BANKED', text: 'He heaps the sod over the kiln mouth, and the smoke comes out low along the ground to meet you.' },
            danger: SMOTHER,
            moves: [BANK_THE_KILN, RAKE, LOOK],
        },
        {
            entry: { name: 'HE UNCOVERS IT', text: 'He rakes the sod back from the kiln, and a light comes up out of the ash that leaves nothing in shadow.' },
            danger: HER_SHOES_ON_THE_STEP,
            moves: [LOOK, RAKE, RAKE],
        },
        {
            entry: { name: 'ONLY THE LOOKING', text: 'He does not bank it again. He only looks.' },
            danger: ONLY_THE_LOOKING,
            moves: [RAKE, LOOK],
        },
    ],
    journalEntry: {
        id: 'journal-collier',
        title: 'The Collier',
        body:
            'Absalom Tarr was the first of the burners to sell fire by the night, and the richest. ' +
            'The winter his daughter took ill he had a full clamp burning and a buyer at the ring for ' +
            'every load of it, and he sold it all. She is in the rock chapel. Her shoes are on the ' +
            'step. When the piece came to him it showed him what his wood grew from, and her among it, ' +
            'and he could not bear it. He buried it in the oldest kiln under the wayside cross and ' +
            'banked the kiln over it so as not to see. Every night he uncovered it to look. He looked ' +
            'until nothing was left of him but the looking.',
    },
    addedIn: WOOD_ADDED,
    tags: ['early-game', 'boss', 'enemy'],
    finalBlowLines: {
        brutal: 'He goes down across the kiln mouth and the ash comes up round him. You reach past him into the heat and take out the piece he could not stop looking at.',
        quiet: 'He sits down by the kiln with his rake across his knees, as the burners sit by their clamps till morning. The looking goes out of him last.',
        ironic: 'So small a blow. He banked a kiln every night for years so as not to see, and he never once stopped seeing.',
    },
    causeLines: {
        brutal: 'He rakes you down into the ash of the oldest kiln and banks it over you as he banked it over the piece. Then he sits down to look.',
        broken: 'Night after night he banks the kiln and uncovers it, and you wear down between the two. At the last you lie in the ash where the heat is, and he does not look at you.',
        quiet: 'One small blow and you sit down by the kiln for the warmth. It is not free. Nothing in this wood is. He goes on looking past you at the ash.',
    },
});

// ─── Test fixture (NOT part of the roster) ───────────────────────────────────

/**
 * Punching-bag enemy used by hermetic tests that need a long-lived combat
 * encounter. It keeps body at 1 so body-defense damage assertions remain stable, while heart/mind carry the extra HP budget.
 * Kept separate from the roster so the encounter generator never selects it.
 */
export const Sandbag_01 = createEnemy({
    id: 'sandbag-01',
    name: 'Sandbag',
    description:
        'A practice dummy of stitched arguments, hung from a rope. It mumbles, ' +
        'rarely strikes back, and refuses to die quickly.',
    level: 10,
    baseStats: { body: 1, mind: 30, heart: 29 },
    mapName: 'breakwater',
    difficulty: 'simple',
    logic: 'random',
});

// ─── Library indices ──────────────────────────────────────────────────────────

/** Every production enemy, in tier order. */
export const EnemyLibrary = [
    FloatEye, GallowsCrow, NetMender, CraneHook, BrineWidow, LampreyKnot, GreenJelly, CurfewRinger,
    WreckPicker, SmokehouseGutter, TitheCollector, CaveChoir,
    Lamplighter, Wrecker,
    TollKeeper, TideGate,
    DeathBeholder,
    // Chapter 1's recast faces (EN3a). The cut foes above them stay.
    QuayCrab, Coralback, SaltwickSwarm, BilgeStalker,
    Wreckmaster,
    SaintBeneath,
    // The Beacon Crags' own foes.
    RimedClimber, LightlessBrother, Beaconward,
    // The Charcoal Wood's own foes.
    NightSeller, RootWife, Collier,
    // The Lantern Deep's own foes.
    Tallyman, Lampwright, Creditor,
] as const;

/**
 * An Act 1 region's wandering pool: the five named normals of Chapter 1's
 * recast roster (EN3b, 2026-11-07). The elites and the boss are pinned
 * per-node in `MapEvents/content.ts`, not drawn.
 *
 * Ten of Chapter 1's seventeen foes are deliberately out of the chapter (T,
 * 2026-11-06: "they're just not in chapter 1"): Float-Eye, Gallows Crow,
 * Crane-Hook, Lamprey-Knot, Green Jelly, Curfew-Ringer, Wreck-Picker,
 * Smokehouse Gutter, Toll-Keeper and Death Beholder. All ten stay in the
 * library with their art and frame sets and are drawn by no Breakwater node
 * and no wandering pool. Seven of them (Gallows Crow, Crane-Hook,
 * Lamprey-Knot, Curfew-Ringer, Wreck-Picker, Smokehouse Gutter, Toll-Keeper)
 * are staged by no map at all, so `orphanEnemies` reporting those seven as
 * unpooled is intent, not a defect. Float-Eye, Green Jelly and Death Beholder
 * are out of Chapter 1 only: the Charcoal Wood, Beacon Crags and Lantern Deep
 * still stage them, so they are live content and must not be deleted.
 */
const ACT1_POOL = [QuayCrab, NetMender, Coralback, BrineWidow, BilgeStalker];

/**
 * Per-map enemy pools used by the encounter generator. Act 1 draws the five Chapter 1 normals;
 * the parked Labyrinth keeps that pool so its parked tests run.
 */
export const EnemiesByMap = {
    'breakwater': ACT1_POOL,
    'charcoal-wood': ACT1_POOL,
    'beacon-crags': ACT1_POOL,
    'lantern-deep': ACT1_POOL,
    // Parked; unreachable while the vault door is sealed.
    'aporia-colonnade': ACT1_POOL,
    'aporia-archive': ACT1_POOL,
    'aporia-proof': ACT1_POOL,
} as const;

/**
 * Slug-keyed registry of enemy fixtures. Useful for hermetic tests, map-event
 * payloads and debug entry points that look an enemy up by short name.
 */
export const ENEMY_REGISTRY = {
    // Test fixture.
    sandbag: Sandbag_01,
    'float-eye':      FloatEye,
    'gallows-crow':   GallowsCrow,
    'net-mender':     NetMender,
    'crane-hook':     CraneHook,
    'brine-widow':    BrineWidow,
    'lamprey-knot':   LampreyKnot,
    'curfew-ringer':  CurfewRinger,
    'green-jelly':      GreenJelly,
    'wreck-picker':       WreckPicker,
    'smokehouse-gutter':  SmokehouseGutter,
    'tithe-collector':    TitheCollector,
    'cave-choir':     CaveChoir,
    'lamplighter':    Lamplighter,
    'wrecker':        Wrecker,
    'toll-keeper':    TollKeeper,
    'tide-gate':      TideGate,
    'death-beholder': DeathBeholder,
    // Chapter 1's recast faces (EN3a). Placed nowhere until 157.2 repoints
    // the node tables; the cut foes above keep their keys.
    'quay-crab':       QuayCrab,
    'coralback':       Coralback,
    'saltwick-swarm':  SaltwickSwarm,
    'bilge-stalker':   BilgeStalker,
    'wreckmaster':     Wreckmaster,
    'saint-beneath':   SaintBeneath,
    // The Beacon Crags' own foes.
    'rimed-climber':      RimedClimber,
    'lightless-brother':  LightlessBrother,
    'beaconward':         Beaconward,
    // The Charcoal Wood's own foes.
    'night-seller':    NightSeller,
    'root-wife':       RootWife,
    'collier':         Collier,
    // The Lantern Deep's own foes.
    'tallyman':        Tallyman,
    'lampwright':      Lampwright,
    'creditor':        Creditor,
} as const;

export type EnemySlug = keyof typeof ENEMY_REGISTRY;

/** Every live enemy id. A save naming any other (a removed foe) re-points to Float-Eye. */
export const LIVE_ENEMY_IDS: ReadonlySet<string> = new Set(
    Object.values(ENEMY_REGISTRY).map(e => e.id),
);
