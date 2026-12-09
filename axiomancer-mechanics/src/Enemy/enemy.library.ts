/**
 * Enemy library — the roster.
 *
 * Act 1's foes, plus the `sandbag-01` dev dummy:
 *   - Float-Eye (L1, normal) — out of Chapter 1; the later Act 1 maps stage it; HP phases.
 *   - The Gallows Crow, the Net-Mender and the Crane-Hook (normals) —
 *     Chapter 1's fields and quays, bound per node in `MapEvents/content.ts`;
 *     HP phases.
 *   - The Brine-Widow, the Lamprey-Knot and the Curfew-Ringer (normals) —
 *     the long pier and the town; HP phases.
 *   - The Green Jelly (L5, normal, reworked) — the town's fight;
 *     HP phases.
 *   - The Wreck-Picker and the Smokehouse Gutter (normals) — the cliffs and
 *     the hamlet; the Tithe-Collector (elite) — one of the sea cave's two
 *     elites, drawn per run; HP phases.
 *   - The Cave Choir (L5, elite) — the sea cave's other elite, drawn per run;
 *     HP phases and its VERSE count.
 *   - The Lamplighter and the Wrecker (L7, elites) — the lighthouse path's
 *     two elites, drawn per run; HP phases, its lamp and its Bait.
 *   - The Toll-Keeper and the Tide-Gate (L8, elites) — the keep causeway's
 *     two elites, one drawn per run; HP phases, the TOLL and the TIDE.
 *   - The Death Beholder (L8, boss) — every region's door fight.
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
    text: '5 damage. If your GUARD blocks all of it, the eye copies your GUARD as its own WARD.',
    damage: 5, rider: { kind: 'guard-to-ward' },
};
const SHUT_LID: EnemyMove = {
    name: 'Shut Lid', kind: 'defend',
    text: 'WARD 8. While shut it cannot see: the next status you put on it lasts 1 turn longer.',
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
    text: '8 damage. If you are under half VITAE: 12 damage, and the crow MENDs 4.',
    damage: 8, rider: { kind: 'below-half-vitae', damage: 12, mend: 4 },
};
const TAKE_WING: EnemyMove = {
    name: 'Take Wing', kind: 'defend',
    text: 'WARD 6. If you do not hit it this turn, its next attack gains +3.',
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
    text: 'MEND 6 and it SCOURs one status off itself.',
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
    text: 'WARD 10.',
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
/** Keening's BRINE: 3, and 5 in its second phase. */
function keening(brine: number): EnemyMove {
    return { name: 'Keening', kind: 'attack', text: `4 damage and BRINE ${brine}.`, damage: 4, brine };
}
const BLACK_VEIL: EnemyMove = {
    name: 'Black Veil', kind: 'defend',
    text: 'WARD 6. While veiled, your HEAL is halved.',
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
    text: 'WARD 5 and MEND 4.',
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
    text: 'WARD 8.',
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
    text: 'WARD 8.',
    ward: 8,
};
const HUSH: EnemyMove = {
    name: 'Hush', kind: 'status',
    text: 'TANGLE 2.',
    tangle: 2,
};

// The cliffs and hamlet: the Wreck-Picker's hoard and the Smokehouse Gutter's fire.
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
    text: 'WARD 3 per hoarded card.',
    rider: { kind: 'hoard-ward', ward: 3 },
};
const GULL_CALL: EnemyMove = {
    name: 'Gull-call', kind: 'status',
    text: 'SEIZED on a random die.',
    undertow: 'random',
};

const SMOKE_LASH: EnemyMove = {
    name: 'Smoke Lash', kind: 'attack',
    text: '6 damage. Adds the INFERNO on it to the hit and gains that much WARD.',
    damage: 6, rider: { kind: 'inferno-feed' },
};
const GUT_HOOK: EnemyMove = {
    name: 'Gut Hook', kind: 'attack',
    text: '7 damage. If it gets through your GUARD: BARNACLE.',
    damage: 7, rider: { kind: 'barnacle-on-hit' },
};
const HANG_TO_CURE: EnemyMove = {
    name: 'Hang to Cure', kind: 'defend',
    text: 'MEND 8, but it is VULNERABLE 25% next turn.',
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
            text: '6 damage, +4 for each card you scrapped this turn and +2 for each Lien in your hand.',
            damage: 6, rider: { kind: 'assess', perScrap: 4, perLien: 2 },
        }
        : {
            name: 'Assess', kind: 'attack',
            text: '6 damage, +3 for each card you scrapped this turn.',
            damage: 6, rider: { kind: 'assess', perScrap: 3 },
        };
}
/** Garnish: 6, takes 2 Conviction (+4 with none to take); from the second phase +2 per Lien. */
function garnish(later: boolean): EnemyMove {
    return {
        name: 'Garnish', kind: 'attack',
        text: `6 damage and takes 2 Conviction. With none to take: +4 damage.${later ? ' +2 for each Lien in your hand.' : ''}`,
        damage: 6,
        rider: later ? { kind: 'garnish', take: 2, bonus: 4, perLien: 2 } : { kind: 'garnish', take: 2, bonus: 4 },
    };
}
const LEDGER_SHIELD: EnemyMove = {
    name: 'Ledger Shield', kind: 'defend',
    text: 'WARD equal to twice your Conviction.',
    rider: { kind: 'ward-per-conviction', per: 2 },
};
const LIEN: EnemyMove = {
    name: 'Lien', kind: 'status',
    text: 'A Lien (a BARNACLE Curse) goes into your hand. His attacks gain +2 for each Lien in your hand.',
    barnacle: 1,
};
const SEIZE_GOODS: EnemyMove = {
    name: 'Seize Goods', kind: 'attack',
    text: '5 damage. Takes the top card of your discard until he dies.',
    damage: 5, rider: { kind: 'hoard-pick', cards: 1, from: 'top' },
};

// The Cave Choir (phase EN1j), the sea cave's second elite: numbers authored
// at level 3 (`PHASES_AUTHORED_LEVEL.elite`).

const HYMN: EnemyMove = {
    name: 'Hymn', kind: 'attack',
    text: '3 damage, 2 hits. +1 VERSE.',
    damage: 3, hits: 2, rider: { kind: 'verse-gain', verse: 1 },
};
const THE_PEWS: EnemyMove = {
    name: 'The Pews', kind: 'defend',
    text: 'WARD 10.',
    ward: 10,
};
const CRESCENDO: EnemyMove = {
    name: 'Crescendo', kind: 'attack',
    text: 'One hit of 2 damage per VERSE.',
    rider: { kind: 'verse-hit', damage: 2 },
};
const SEA_WATER_PSALM: EnemyMove = {
    name: 'Sea-Water Psalm', kind: 'status',
    text: '2 BARNACLE Curses into your hand.',
    barnacle: 2,
};
const ANTIPHON: EnemyMove = {
    name: 'Antiphon', kind: 'unknown',
    text: 'Answers your last turn. If you attacked, The Pews. If you guarded, a Hymn worth +2 VERSE.',
    rider: { kind: 'antiphon', ward: 10, damage: 3, hits: 2, verse: 2 },
};

// The Toll-Keeper and the Tide-Gate (phase EN1l), the keep causeway's two
// elites: numbers authored at level 3 (`PHASES_AUTHORED_LEVEL.elite`).

const LEVY: EnemyMove = {
    name: 'Levy', kind: 'attack',
    text: '5 damage + TOLL.',
    damage: 5, rider: { kind: 'toll-levy', damage: 1 },
};
const STRONGBOX: EnemyMove = {
    name: 'Strongbox', kind: 'defend',
    text: 'WARD 10.',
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
const DOUBLE_LEVY: EnemyMove = {
    name: 'Levy', kind: 'attack',
    text: '5 damage + double TOLL.',
    damage: 5, rider: { kind: 'toll-levy', damage: 2 },
};

const WASH_OVER: EnemyMove = {
    name: 'Wash Over', kind: 'attack',
    text: '4 damage + TIDE.',
    damage: 4, rider: { kind: 'tide-wash', damage: 1 },
};
const SLUICE: EnemyMove = {
    name: 'Sluice', kind: 'defend',
    text: 'WARD 3 per TIDE.',
    rider: { kind: 'tide-ward', ward: 3 },
};
const GATE_UNDERTOW: EnemyMove = {
    name: 'Undertow', kind: 'status',
    text: 'SEIZED on 1 die.',
    undertow: 'mind',
};
const WASH_OVER_HIGH: EnemyMove = {
    name: 'Wash Over', kind: 'attack',
    text: '4 damage + TIDE. Hits twice at TIDE 4+.',
    damage: 4, rider: { kind: 'tide-wash', damage: 1, twiceAt: 4 },
};
const WASH_OVER_FLOOD: EnemyMove = {
    name: 'Wash Over', kind: 'attack',
    text: '4 damage + TIDE. Hits twice at TIDE 4+. TIDE now rises 2 a turn.',
    damage: 4, rider: { kind: 'tide-wash', damage: 1, twiceAt: 4, rise: 2 },
};

// The lighthouse path's elites (phase EN1k): numbers authored at level 3
// (`PHASES_AUTHORED_LEVEL.elite`). The Lamplighter's lamp starts Lit.

const WICK_LASH: EnemyMove = {
    name: 'Wick-Lash', kind: 'attack',
    text: '6 damage. If Lit, INFERNO 2 on you.',
    damage: 6, rider: { kind: 'wick-lash', inferno: 2, dark: 0 },
};
const SHUTTER: EnemyMove = {
    name: 'Shutter', kind: 'defend',
    text: 'Goes Dark, WARD 12.',
    ward: 12, rider: { kind: 'lamp', to: 'dark' },
};
const GLARE: EnemyMove = {
    name: 'Glare', kind: 'status',
    text: 'VULNERABLE 25% for 1 turn. Lit only.',
    vulnerable: { pct: 25, turns: 1 }, rider: { kind: 'lit-only' },
};
const WICK_LASH_2: EnemyMove = {
    name: 'Wick-Lash', kind: 'attack',
    text: '6 damage, +3 while Dark. If Lit, INFERNO 2 on you.',
    damage: 6, rider: { kind: 'wick-lash', inferno: 2, dark: 3 },
};
const SHUTTER_2: EnemyMove = {
    name: 'Shutter', kind: 'defend',
    text: 'WARD 12. Goes Dark every other time, and Lit the time between.',
    ward: 12, rider: { kind: 'lamp', to: 'flip' },
};
// The last loop plays "Anything" in the dark: its moves telegraph UNKNOWN and hit +3.
const WICK_LASH_3: EnemyMove = {
    name: 'Wick-Lash', kind: 'unknown',
    text: '9 damage, +3 while Dark.',
    damage: 9, rider: { kind: 'wick-lash', inferno: 0, dark: 3 },
};
const SHUTTER_3: EnemyMove = {
    name: 'Shutter', kind: 'unknown',
    text: 'WARD 12. The lamp stays out.',
    ward: 12,
};

const WRECKERS_BAIT: EnemyMove = {
    name: "Wrecker's Bait", kind: 'unknown',
    text: 'Reads your turn end. With GUARD up it takes WARD 14. Without, 12 damage.',
    rider: { kind: 'bait', ward: 14, damage: 12 },
};
const CUDGEL: EnemyMove = {
    name: 'Cudgel', kind: 'attack',
    text: '7 damage. If it gets through your GUARD, BARNACLE.',
    damage: 7, rider: { kind: 'barnacle-if-through', barnacle: 1 },
};
const ROPE: EnemyMove = {
    name: 'Rope', kind: 'status',
    text: 'TANGLE 2.',
    tangle: 2,
};
const SALVAGE_HOOK: EnemyMove = {
    name: 'Salvage Hook', kind: 'attack',
    text: '6 damage and steals a banked die.',
    damage: 6, rider: { kind: 'steal-banked-die', tangle: 0 },
};
const CUDGEL_3: EnemyMove = {
    name: 'Cudgel', kind: 'attack',
    text: '10 damage. If it gets through your GUARD, BARNACLE.',
    damage: 10, rider: { kind: 'barnacle-if-through', barnacle: 1 },
};
const SALVAGE_HOOK_3: EnemyMove = {
    name: 'Salvage Hook', kind: 'attack',
    text: '9 damage and steals a banked die.',
    damage: 9, rider: { kind: 'steal-banked-die', tangle: 0 },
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
    description: 'An eye that outlived its head. It has watched so long it has developed opinions, and one of them is about you.',
    level: 1,
    baseStats: { body: 1, mind: 1, heart: 1 },
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'It closes. Its opinion of you stays open.',
        finish: 'The eye goes dull, still looking at you.',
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
        brutal: 'The eye closes for the first time in its long career, and does not reopen.',
        quiet:  'It blinks once — a thing it had been saving — and settles into the dark.',
        ironic: 'It watched the blow arrive from very far away, and disagreed with it to the end.',
    },
    causeLines: {
        brutal: 'It saw the opening before you made it. It had seen it for some time.',
        broken: 'You cannot outlast a thing whose whole vocation is waiting.',
        quiet:  'You look at it a moment too long, and it wins the exchange of looking.',
    },
    addedIn: ADDED,
    tags: ['early-game', 'enemy'],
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
        finish: 'It runs out across the stone and keeps nothing.',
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
    journalEntry: {
        id: 'codex-green-jelly',
        title: 'The Face Broker',
        body:
            'Every bargain she has struck is recorded in a face she keeps and cannot wear. ' +
            'She does not want your death. She wants a reflection that stops flinching. ' +
            'The tide pays its debts in other people\'s features.',
    },
    finalBlowLines: {
        brutal: 'The stolen reflections leave her all at once, a spring tide of other people\'s faces.',
        quiet:  'She wades out past her depth, and for once nothing in the water looks back.',
        ironic: 'She reached for your reflection and found your resolve wearing it.',
    },
    causeLines: {
        brutal: 'She holds up the face you make at the end, and keeps it.',
        broken: 'Bargain by bargain, you trade away the parts of you that were winning.',
        quiet:  'You catch your reflection in her tide pool and it does not follow you home.',
    },
    addedIn: ADDED,
    tags: ['early-game', 'enemy'],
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
    // lines, 75%, 50% and 25% (`PHASE_LINES.boss`). The 50% stage is a DRAFT
    // for T to rewrite.
    stages: [
        {
            at: { vitaePct: 0.75 },
            name: 'EVERY DOOR HE REMEMBERS',
            text: 'He shuts one more. You did not know it was open until you heard it.',
            threatBonus: 0.3,
        },
        {
            at: { vitaePct: 0.5 },
            // DRAFT (Claude): name, text and number for T to rewrite.
            name: 'THE HINGES TURN INWARD',
            text: 'He turns the room on its pins. Every way out now opens toward him.',
            threatBonus: 0.2,
        },
        {
            at: { vitaePct: 0.25 },
            name: 'WHAT SHUTS, STAYS SHUT',
            text: 'He kneels lower. Bronze finds the seam of the room and the room stops having a far side.',
            heal: { pct: 0.15 },
            threatBonus: 0.5,
        },
    ],
    finalBlowLines: {
        brutal: 'The hinge-priest comes apart at every joint at once. Ten thousand doors, unheld, swing open somewhere.',
        quiet:  'He folds shut along his own seams, the way a door closes on an empty room, and stays closed.',
        ironic: 'He remembered every door that ever shut. He had no doctrine for one that simply walked through him.',
    },
    causeLines: {
        brutal: 'The threshold arrives at you, all bronze and precedent, and closes.',
        broken: 'Room by room he narrows the argument until the only door left open is the one behind you.',
        quiet:  'You pause to knock. In his chapel, knocking is consent to the terms of the house.',
    },
    journalEntry: {
        id: 'codex-death-beholder',
        title: 'The Hinge-Priest',
        body:
            'The house needed something to believe in its doors, so it built a believer. ' +
            'He was assembled from the hinges of every argument that ever closed — each ' +
            'joint a refusal, oiled and kept. His liturgy is short: what shuts, stays ' +
            'shut. He kneels because a kneeling thing is a door at rest, and he has ' +
            'been at rest, facing the entrance, for a very long time.',
    },
    addedIn: APORIA_ADDED,
    tags: ['early-game', 'boss', 'enemy'],
});

/** Fields & south road: lives on the crossroads gibbet. */
export const GallowsCrow = createEnemy({
    id: 'enemy-gallows-crow',
    portraitAsset: 'gallows-crow',
    name: 'Gallows Crow',
    description: 'Lives on the crossroads gibbet, collecting what the hanged still owed.',
    level: 2,
    baseStats: enemyStatBudget(2),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'It flies back to the gibbet. You still owe.',
        finish: 'Feathers settle at the crossroads. Nothing is collected.',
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
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
});

/** The quays: an iron dock crane that swings on its own. */
export const CraneHook = createEnemy({
    id: 'enemy-crane-hook',
    portraitAsset: 'crane-hook',
    name: 'Crane-Hook',
    description: 'An iron dock crane that swings on its own and lifts whatever is owed.',
    level: 3,
    baseStats: enemyStatBudget(3),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'The hook swings away, empty.',
        finish: 'The iron stops. What it was lifting comes down.',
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
            // Keening's BRINE rises to 5.
            moves: [SALT_THE_WOUND, keening(5), BLACK_VEIL, MOURNING],
        },
    ],
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
});

/** The harbour steps: a ball of lampreys knotted round a pier pile. */
export const LampreyKnot = createEnemy({
    id: 'enemy-lamprey-knot',
    portraitAsset: 'lamprey-knot',
    name: 'Lamprey-Knot',
    description: 'A ball of lampreys knotted round a pier pile, feeding on the tide line.',
    level: 4,
    baseStats: enemyStatBudget(4),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'The knot slides off the pile and waits for the tide.',
        finish: 'It comes undone, mouth by mouth.',
    },
    logic: 'balanced',
    phases: [
        { moves: [LATCH, writhe(3), KNOT_UP, MOUTHFUL] },
        {
            danger: {
                name: 'Unravel', kind: 'danger',
                text: '4 damage per turn of LEECH left on you, then it lets go.',
                rider: { kind: 'leech-turns-damage', damage: 4 },
            },
            // Writhe rises to 4 hits.
            moves: [LATCH, writhe(4), KNOT_UP, MOUTHFUL],
        },
    ],
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy'],
});

/** The town: rings it to bed. */
export const CurfewRinger = createEnemy({
    id: 'enemy-curfew-ringer',
    portraitAsset: 'curfew-ringer',
    name: 'Curfew-Ringer',
    description: 'Rings the town to bed. Anyone still out after the bell is fair game.',
    level: 5,
    baseStats: enemyStatBudget(5),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'The bell stays quiet. Tonight you may walk.',
        finish: 'The rope goes slack. The town is not told to sleep.',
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
});

/** The cliffs: strips what the sea brings in, and what you carry. */
export const WreckPicker = createEnemy({
    id: 'enemy-wreck-picker',
    portraitAsset: 'wreck-picker',
    name: 'Wreck-Picker',
    description: 'A cliff scavenger who strips what the sea brings in, and what you carry.',
    level: 6,
    baseStats: enemyStatBudget(6),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'They drop what they took and go back to the rocks.',
        finish: 'The sea will strip this one too.',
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
});

/** The hamlet: gutted and hung on the smoking racks, still working. */
export const SmokehouseGutter = createEnemy({
    id: 'enemy-smokehouse-gutter',
    portraitAsset: 'smokehouse-gutter',
    name: 'Smokehouse Gutter',
    description: 'Something gutted and hung on the hamlet\'s smoking racks, still working.',
    level: 6,
    baseStats: enemyStatBudget(6),
    mapName: 'breakwater',
    difficulty: 'normal',
    mercyLines: {
        spare: 'It goes back up on its rack, still working.',
        finish: 'The racks hold one less. The smoke does not notice.',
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
});

/** The sea cave's elite: the town's tithe, followed down to the cave. */
export const TitheCollector = createEnemy({
    id: 'enemy-tithe-collector',
    portraitAsset: 'tithe-collector',
    name: 'The Tithe-Collector',
    description:
        'Every light on this coast is owed for, and someone must call to collect. He no longer remembers why he must. His will went from him many moons ago, but the collecting did not.',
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
                text: '3 damage per LEDGER, then the LEDGER clears.',
                rider: { kind: 'audit', damage: 3 },
            },
            moves: [LIEN, assess(true), garnish(true)],
        },
        {
            danger: {
                name: 'Foreclose', kind: 'danger',
                text: 'Takes all your Conviction, then 2 damage and WARD 2 for each point taken.',
                rider: { kind: 'foreclose', damage: 2, ward: 2 },
            },
            moves: [SEIZE_GOODS, assess(true)],
        },
    ],
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
});

/** The sea cave's second elite (phase EN1j): the drowned congregation. */
export const CaveChoir = createEnemy({
    id: 'enemy-cave-choir',
    portraitAsset: 'cave-choir',
    name: 'The Cave Choir',
    description:
        'The sea took them as they rowed home from the chapel on the cliff, the whole congregation in one boat in one squall. Under the cliff they hold the service still. The hymn is heard but ignored by those who know better.',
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
                text: 'SEIZED on 2 dice, then 8 damage.',
                // Heart and Mind: the Body die stays, to shake off the Psalm's Barnacles.
                undertow: ['heart', 'mind'], damage: 8,
            },
            moves: [CRESCENDO, HYMN, SEA_WATER_PSALM],
        },
        {
            danger: {
                name: 'Amen', kind: 'danger',
                text: 'Spends every VERSE: 3 damage per VERSE, and it MENDs the same.',
                rider: { kind: 'verse-amen', damage: 3 },
            },
            moves: [ANTIPHON, CRESCENDO],
        },
    ],
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
});

/** The keep causeway's elite (phase EN1l): the TOLL rises each turn until you pay it. */
export const TollKeeper = createEnemy({
    id: 'enemy-toll-keeper',
    portraitAsset: 'toll-keeper',
    name: 'The Toll-Keeper',
    description: 'Nobody crosses the causeway without paying. He has never once been paid in coin.',
    level: 8,
    baseStats: enemyStatBudget(8),
    mapName: 'breakwater',
    difficulty: 'elite',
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
        {
            danger: {
                name: 'Seize the Causeway', kind: 'danger',
                text: 'TOLL doubles, then 2 damage per TOLL.',
                rider: { kind: 'toll-seize', damage: 2 },
            },
            moves: [DOUBLE_LEVY, DISTRAIN],
        },
    ],
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy', 'elite'],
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
                text: 'TIDE jumps to 5, then 3 damage per TIDE.',
                rider: { kind: 'tide-surge', damage: 3, to: 5 },
            },
            moves: [WASH_OVER_HIGH, SLUICE],
        },
        {
            danger: {
                name: 'The Gate Opens', kind: 'danger',
                text: 'TIDE to 0 and 18 damage, then it is VULNERABLE 50% for 2 turns.',
                damage: 18, rider: { kind: 'tide-ebb', to: 0, pct: 50, turns: 2 },
            },
            moves: [WASH_OVER_FLOOD],
        },
    ],
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
});

/** One of the lighthouse path's two elites (phase EN1k): LIT or DARK. */
export const Lamplighter = createEnemy({
    id: 'enemy-lamplighter',
    portraitAsset: 'lamplighter',
    name: 'The Lamplighter',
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
                text: 'TANGLE 3, MEND 8, and it goes Lit.',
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
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
    journalEntry: {
        id: 'journal-lamplighter',
        title: 'The Lamplighter',
        body:
            'He came to the tower as a boy to sweep and was never more than that. The lamp wanted ' +
            'no oil and no trimming, so the work was all in the glass and the stair, and he did ' +
            'both and was glad of them. He was on the stair the evening the lamp went down past ' +
            'him on the shoulders of paid men. He stood aside to let it by. He did not think to ' +
            'ask where it was going. He has never forgiven himself for standing aside, and so he ' +
            'climbs.',
    },
    mercyEntry: {
        id: 'mercy-lamplighter',
        title: 'The Lamplighter',
        body:
            'Spared, he held up his lantern to see who had let him go, as he held it up on the ' +
            'stair for the men going by. The flame in it is a common flame, bought in the town, ' +
            'and he pays for it every week, as every light on this coast is paid for. He has paid ' +
            'since the night of the sale and kept every receipt in his coat. Then he turned and ' +
            'went on up the path, late, and careful of the loose step near the top.',
    },
    addedIn: CHAPTER1_ADDED,
    tags: ['early-game', 'enemy', 'elite'],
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
                text: '4 damage per card in your hand.',
                rider: { kind: 'hand-size-damage', damage: 4 },
            },
            moves: [WRECKERS_BAIT, SALVAGE_HOOK, WRECKERS_BAIT],
        },
        {
            danger: {
                name: 'Strip the Wreck', kind: 'danger',
                text: 'Takes your banked dice and 4 Conviction, WARD 4 per thing taken.',
                rider: { kind: 'strip-wreck', conviction: 4, ward: 4 },
            },
            moves: [CUDGEL_3, SALVAGE_HOOK_3, WRECKERS_BAIT],
        },
    ],
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
// Voice: each new entry is description-only, exactly as Chapter 1's fourteen
// stand-ins are today (T, 2026-11-06, question 4) — one drafted line read off
// its portrait, for T to rewrite, and no `finalBlowLines` or `causeLines`.
// The normals keep a drafted Spare/Finish pair because the mercy check is
// gameplay, not prose, and `aftermath-lines.engine.test.ts` requires one of
// every normal. The boss carries T's journal page (a boss must have one) and
// no mercy lines (a boss is never spared).

/** Provenance stamp for the EN3 recast's six new faces. */
const RECAST_ADDED = '2026-11-07';

/** Communion: 2 damage per Curse you carry, or a BARNACLE Curse if you carry none. */
const COMMUNION: EnemyMove = {
    name: 'Communion', kind: 'attack',
    text: '2 damage per Curse in your hand, deck and discard. With none, a BARNACLE Curse goes into your hand instead.',
    rider: { kind: 'curse-count-hit', damage: 2, barnacleIfNone: 1 },
};

/** The Faithful Gather: it heals and strips one status off itself. */
const THE_FAITHFUL_GATHER: EnemyMove = {
    name: 'The Faithful Gather', kind: 'defend',
    text: 'MEND 10 and it SCOURs one status off itself.',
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
                text: '2 BARNACLE, then TANGLE 1 per card in your hand.',
                barnacle: 2, rider: { kind: 'hand-size-tangle', per: 1 },
            },
            moves: [COMMUNION, THE_FAITHFUL_GATHER, HEAR_ME],
        },
        {
            // P-02a, a random draw from the open ballot narrator-chapter1-5 (T, 2026-11-23); T's verdict replaces it.
            entry: { name: 'THE ROWS STIR', text: 'The drowned he kept laid out in rows turn their faces toward you.' },
            danger: {
                name: 'Tithe of the Drowned', kind: 'danger',
                text: '2 BARNACLE, then 3 damage per card in your hand.',
                barnacle: 2, rider: { kind: 'hand-size-damage', damage: 3 },
            },
            moves: [COMMUNION, THE_FAITHFUL_GATHER, HEAR_ME],
        },
        {
            // P-03b, a random draw from the open ballot narrator-chapter1-5 (T, 2026-11-23); T's verdict replaces it.
            entry: { name: 'WHAT HE BOUGHT', text: 'He bought the light to keep it safe. He will not let it go, and he takes you down with it.' },
            danger: {
                name: 'Pull Under', kind: 'danger',
                text: '16 damage. If you are under half VITAE: 24 damage, and it MENDs 12.',
                damage: 16, rider: { kind: 'below-half-vitae', damage: 24, mend: 12 },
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
});

// ─── Five recast foes play moves of their own (MV1d) ──────────────────────────
//
// Each foe below used to copy a benched foe's moves. These are theirs alone and
// share no name with any other foe's. Numbers are T's picks; no retune.

// The Wreckmaster (elite, authored at level 3).
const SABRE_AND_PISTOL: EnemyMove = {
    name: 'Sabre and Pistol', kind: 'attack',
    text: '7 damage, +4 if you played 3+ cards this turn.',
    damage: 7, rider: { kind: 'many-plays-bonus', damage: 4, cards: 3 },
};
const RIPOSTE: EnemyMove = {
    name: 'Riposte', kind: 'defend',
    text: 'WARD 10. UNBROKEN: DEAL 4 twice.',
    ward: 10, unbroken: { damage: 4, hits: 2 },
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
    text: 'Takes up to 4 Conviction, WARD 4 per Conviction taken. BARNACLE 1.',
    barnacle: 1, rider: { kind: 'take-conviction-ward', conviction: 4, ward: 4 },
};

// Saltwick Swarm (elite, authored at level 3).
const MANY_STINGS: EnemyMove = {
    name: 'Many Stings', kind: 'attack',
    text: '1 damage, 5 hits.',
    damage: 1, hits: 5,
};
const DRIFT_APART: EnemyMove = {
    name: 'Drift Apart', kind: 'defend',
    text: 'WARD 8. UNBROKEN: SHOCK 1.',
    ward: 8, unbroken: { shock: 1 },
};
const STATIC_BLOOM: EnemyMove = {
    name: 'Static Bloom', kind: 'status',
    text: 'SHOCK 2.',
    shock: 2,
};
const DROWN_IN_LIGHT: EnemyMove = {
    name: 'Drown in Light', kind: 'danger',
    text: '3 damage per card in your hand, then TANGLE 2.',
    tangle: 2, rider: { kind: 'hand-size-damage', damage: 3 },
};
const THE_WHOLE_BLOOM: EnemyMove = {
    name: 'The Whole Bloom', kind: 'danger',
    text: 'DEAL 2, once per card in your discard. No minimum.',
    damage: 2, rider: { kind: 'hits-per-discard', per: 1, min: 0 },
};

// Quay-Crab (normal, authored at level 2).
const PINCER: EnemyMove = {
    name: 'Pincer', kind: 'attack',
    text: '7 damage. Your GUARD counts half against it.',
    damage: 7, rider: { kind: 'half-guard' },
};
const SHELL_UP: EnemyMove = {
    name: 'Shell Up', kind: 'defend',
    text: 'WARD 10. UNBROKEN: BARNACLE 1.',
    ward: 10, unbroken: { barnacle: 1 },
};
const GRIP: EnemyMove = {
    name: 'Grip', kind: 'status',
    text: 'SEIZED: your body die sits out your next roll.',
    undertow: 'body',
};
const CLAMP_DOWN: EnemyMove = {
    name: 'Clamp Down', kind: 'danger',
    text: '10 damage. If you are under half VITAE: 16 damage, and it MENDs 4.',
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
    text: 'WARD 15. The next status you put on it lasts 1 turn longer.',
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
    text: 'WARD 8. If you do not hit it this turn, its next attack gains +3.',
    ward: 8, rider: { kind: 'unhit-next-attack-bonus', damage: 3 },
};
const STAGNANT: EnemyMove = {
    name: 'Stagnant', kind: 'status',
    text: 'BRINE 2.',
    brine: 2,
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
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
            'It keeps a place in the mud below the gallows road, a hollow scraped clean, and it ' +
            'lays there the things it has held longest. A buckle. A boot heel. A finger bone it ' +
            'will not eat. Spared, it went back to that hollow and not to the quays, and turned ' +
            'each thing over in its claw, and set them down again in their order. It was never ' +
            'taught to count. It counts.',
    },
    addedIn: RECAST_ADDED,
    tags: ['early-game', 'enemy'],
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
        spare: 'It slips back under the hulls. The town will feed it a stranger before it starves.',
        finish: 'It goes down in the bilge water. Nobody behind the shutters opens one to look.',
    },
    logic: 'balanced',
    phases: [
        { moves: [QUICK_CLAWS, INTO_THE_DARK, STAGNANT] },
        { danger: DRAG_UNDER, moves: [QUICK_CLAWS, INTO_THE_DARK, STAGNANT] },
    ],
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
        spare: 'It climbs on toward the good houses. They will take it in for the crown.',
        finish: 'The crown goes grey. Someone in the upper town will have it on a mantel by morning.',
    },
    logic: 'balanced',
    phases: [
        { moves: [CORAL_SPUR, CROWN_DOWN, POLYP] },
        { danger: CORAL_GROWS_OVER, moves: [CORAL_SPUR, CROWN_DOWN, POLYP] },
    ],
    // FL1c (204.3): its story, told once it is beaten, and its mercy story, told once spared.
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
            'come, to the harbour and the pier and the cold iron post at the pier end. It held ' +
            'there a long while. Then it went down and not up, and laid its crown against the ' +
            'foot of the post as it lay once beneath the flame, and stayed until the tide came ' +
            'for it. By morning it was climbing again. It does not remember that it stopped.',
    },
    addedIn: RECAST_ADDED,
    tags: ['early-game', 'enemy'],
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
} as const;

export type EnemySlug = keyof typeof ENEMY_REGISTRY;

/** Every live enemy id. A save naming any other (a removed foe) re-points to Float-Eye. */
export const LIVE_ENEMY_IDS: ReadonlySet<string> = new Set(
    Object.values(ENEMY_REGISTRY).map(e => e.id),
);
