/**
 * Keyword registry — the player-facing combat vocabulary.
 *
 * The registry is `KEYWORD_GLOSS` below: only words a live card, item,
 * hazard or die prints. No fixed count.
 *
 * The doctrine: "every mechanic is a terse, learnable KEYWORD" over "the
 * count is exactly 30" — a mechanic without a keyword here is the bug (see
 * the card-face-honesty guard test). The engine keeps its thematic effect
 * names as lore; this module is the PRESENTATION-layer mapping the board,
 * card faces, glossary, and combat log read instead. Pure, with no
 * dependencies.
 *
 * Why mobile-side: a player-facing label is presentation (ADR-0001/0003 — the
 * engine owns truth, mobile owns how it reads). Never rename engine effect ids
 * for player text — map them here.
 *
 * Keywords are stored Title-Case; display sites uppercase where they want the
 * pop (card face, glossary header). The combat log uses Title-Case directly.
 */

import { BARNACLE_SACRIFICE } from '../../../axiomancer-mechanics/src/Cards/library/enemy-curses.cards';
import { RESERVE_MAX, RESERVE_PIP_CAP } from '../../../axiomancer-mechanics/src/Combat/combat.dice';

/** Effect id → keyword (Title-Case). The CARD vocabulary. */
const EFFECT_KEYWORD: Record<string, string> = {
    // ── The effect-backed keywords ──
    // Printed by the grey office's Word.
    debuff_vulnerable: 'Vulnerable',
    // Placed by a foe's move; the status row reads it.
    debuff_shock: 'Shock',
};

/**
 * SUPPORT effect ids (items / consumables / the Cards token system — tagged
 * `support`/`non-card` in the effect libraries). NOT card keywords and NOT in
 * the keyword glossary; mapped so the combat log never prints a raw id.
 */
const SUPPORT_KEYWORD: Record<string, string> = {
    // Empty: no live support effect needs a label.
};

/** Verb class → keyword for cards whose action is the keyword itself. */
const VERB_KEYWORD: Record<string, string> = {
    defend: 'Guard',
};

/**
 * Special-mechanic kind → keyword (Title-Case). `EFFECT_KEYWORD` covers
 * effect-backed cards; this covers a card whose PAID identity is a
 * `specialMechanics` verb, so the face can print `KEYWORD · value` instead of
 * an ambiguous "DEBUFF / buff yourself" line. Currently empty.
 *
 * Kinds the face prints through their own face kind or plain rules text
 * (guard/barrier, the die verbs, `deal`, and every kind whose
 * keyword left with the card purge) are intentionally absent. The mobile
 * KW-3 lint lists each one with its reason.
 */
const MECHANIC_KEYWORD: Record<string, string> = {
    // `deal` deliberately has NO keyword row: "Deal 24" is plain English (MTG's
    // rule: keyword what compresses), and GUARD prints as its own word in the
    // paid line. Both are listed in KINDS_WITHOUT_MECHANIC_KEYWORD.
};

const GUARD_RULE = 'Prevents 1 DEAL damage per stack of GUARD.';

/** The foe's GUARD chip and its popup: the same rule, fading on the foe's turn. */
export const FOE_GUARD_GLOSS = `${GUARD_RULE} Fades at the start of the foe's next turn.`;

/**
 * Keyword → a short, general definition (the glossary rule). The card's own
 * numbers live on the face/preview; this explains the keyword.
 *
 * The table holds only words something live prints: cards, items, a map
 * hazard, the dice system and the foes' moves.
 *
 * Every definition is T's own wording: it says only what happens,
 * and reads the same whichever side bears the effect.
 */
const KEYWORD_GLOSS: Record<string, string> = {
    // ── Utility ──
    Guard: `${GUARD_RULE} Fades at the start of your next turn.`,
    Heal: 'Restore VITAE equal to HEAL.',
    // ── The cost and its handling ──
    Sacrifice: 'Pay VITAE as a casting cost equal to SACRIFICE.',
    Waive: 'The next SACRIFICE this turn costs no VITAE. SACRIFICE triggers still activate.',
    Exile: 'Send the card to the EXILE pile instead of the discard.',
    // ── Cards ──
    Draw: 'DRAW cards from the top of your deck equal to DRAW.',
    Discard: 'Remove a card from the hand.',
    Retrieve: 'Add a random card from the discard pile to your hand.',
    // ── Affliction ──
    Vulnerable: 'Take extra damage equal to the percentage of VULNERABLE. On you, at most 30%.',
    Shock: 'When dealt damage from DEAL, take additional damage equal to SHOCK. SHOCK is decremented by 1 each turn.',
    Leech: 'Lose VITAE equal to the stack of LEECH each turn. The opponent HEALS the amount lost and LEECH is decremented by 1.',
    Storm: 'Lose VITAE equal to STORM each turn. STORM is then incremented by 1.',
    Inferno: 'Lose VITAE equal to INFERNO at the start of the turn. INFERNO is then decremented by 1.',
    Blizzard: 'Each attack deals less damage equal to BLIZZARD. BLIZZARD is decremented by 1 each turn after its first.',
    Frozen: 'Take double damage from the next DEAL of a card that is not grey. Triggers when BLIZZARD blocks the whole attack.',
    Tether: 'Each SACRIFICE also damages the opponent equal to the VITAE paid. TETHER is decremented by 1 each turn.',
    // ── Answers ──
    Thorns: 'When attacked, DEAL damage equal to THORNS. THORNS is decremented by 1 each attack.',
    Reflect:
        "When attacked, DEAL damage equal to the percentage of REFLECT applied to the attack's value before GUARD. "
        + 'Damage is not prevented.',
    // ── The Merciful ──
    Radiance: 'Restore VITAE equal to RADIANCE, then DEAL the amount restored.',
    Mercy:
        'The opponent HEALS equal to MERCY then increase the MERCY stack. The first MERCY sets a timer for 3 turns. '
        + 'Each turn decrement the counter. When the timer ends, DEAL damage equal to 2× the MERCY stack.',
    // ── Foe moves ──
    Scour: 'Remove statuses from the user equal to SCOUR. BLIZZARD and MERCY stay.',
    Brittle: "Each GUARD gained is reduced by BRITTLE. Decrement BRITTLE at the end of the opponent's turn.",
    Tangle:
        'The next cards you play cannot be FREE, equal to TANGLE. Each PAID card removes 1. '
        + "The rest ends with the opponent's turn.",
    Seized: 'The named die does not roll next turn.',
    Barnacle:
        'Add a Barnacle to your hand. '
        + `Barnacle: SACRIFICE ${BARNACLE_SACRIFICE} or spend a body die on any card to EXILE this card.`,
    Unbroken:
        "If any GUARD remains after the opponent's turn, trigger the effect that follows "
        + 'at the start of your next turn.',
    // ── Dice ──
    Pip: `Adds 2 intensity, or 5 GUARD, per PIP, on grey cards only. A Reserve die gains 1 PIP each turn, up to ${RESERVE_PIP_CAP}.`,
    Boon: "Powers a card of the die's color and triggers your weapon special, if you wear one.",
    Hone: 'Add a mana face to a die. Upgrade acquired at the Blacksmith.',
    Temper: 'Turn a mana face into a BOON face. Upgrade acquired at the Blacksmith.',
};

/**
 * The registry keywords a printed line names in UPPERCASE. Returns
 * Title-Case registry keywords in text order, deduped; [] when nothing
 * resolves.
 */
export function keywordsInText(text: string | null | undefined): string[] {
    if (!text) return [];
    const out: string[] = [];
    const seen = new Set<string>();
    for (const run of text.match(/[A-Z]{2,}/g) ?? []) {
        const title = run.charAt(0) + run.slice(1).toLowerCase();
        const kw = KEYWORD_GLOSS[title] ? title : null;
        if (!kw || seen.has(kw)) continue;
        seen.add(kw);
        out.push(kw);
    }
    return out;
}

/** The keyword for an engine effect id, or null if unmapped. */
export function keywordForEffect(effectId: string | null | undefined): string | null {
    if (!effectId) return null;
    return EFFECT_KEYWORD[effectId] ?? SUPPORT_KEYWORD[effectId] ?? null;
}

/** The keyword a verb class grants directly (e.g. defend → Guard), or null. */
export function keywordForVerb(verbClass: string | null | undefined): string | null {
    if (!verbClass) return null;
    return VERB_KEYWORD[verbClass] ?? null;
}

/** The keyword a special-mechanic kind headlines, or null for kinds that
 *  carry their own face kind (guard/rupture/forge/…) or no keyword at all. */
export function keywordForMechanic(kind: string | null | undefined): string | null {
    if (!kind) return null;
    return MECHANIC_KEYWORD[kind] ?? null;
}

/**
 * Every mechanic kind that carries a keyword badge. Exported so the
 * KW-2 lint can check the REVERSE drift — a mapping row surviving the engine
 * kind it described — without keeping its own copy of this table.
 */
export function mechanicKeywordKeys(): readonly string[] {
    return Object.keys(MECHANIC_KEYWORD);
}

/** The general glossary definition for a keyword, or null. */
export function keywordGloss(keyword: string | null | undefined): string | null {
    if (!keyword) return null;
    return KEYWORD_GLOSS[keyword] ?? null;
}

/** Every registered keyword name (Title-Case). The KW-6/KW-1/KW-5 lints
 *  assert against this list — it IS the registry, not a copy of it. */
export function allRegistryKeywords(): readonly string[] {
    return Object.keys(KEYWORD_GLOSS);
}

/**
 * KW-7 — the "systems glossary": engine tokens that are systems, not card
 * keywords (Conviction, Reserve/Pips, WILD/X), but that the player still
 * reads on cards and threshold lines.
 *
 * No opened card prints these (T, 2026-11-01); the Rules Glossary in Settings
 * lists them first, ahead of every registered keyword, and they are read by the board
 * glossary below and by the keyword atlas and its drift check
 * (`scripts/content-drift.mjs`), the single source of truth for system terms.
 */
export const SYSTEM_GLOSSARY: readonly { term: string; def: string }[] = [
    { term: 'CONVICTION ◆', def: 'A spend-anytime resource banked from unspent dice and overflow. It never decays.' },
    { term: 'RESERVE & PIPS', def: 'Up to 2 dice held between phases instead of played. Each gains +1 pip per phase it survives, spent for extra intensity or Guard.' },
    { term: 'WILD / X', def: "A WILD die counts as any color. A dead X die powers nothing, unlike an X on a card's line, which means the amount varies." },
    { term: 'GLOBAL', def: 'Stays in play and fires on its trigger (⟳ your turn starts, 🩸 you SACRIFICE): 3 turns played FREE, the whole combat played PAID. Copies stack.' },
    { term: 'READING A LINE', def: 'Steps resolve left to right, and a full stop parts a cost from what it pays for. Debuffs land on the foe.' },
    { term: 'HALF YOUR VITAE', def: 'At half your VITAE means at half your max VITAE or less.' },
    { term: 'ELEMENTS', def: 'INFERNO, BLIZZARD and STORM are the elements.' },
    { term: 'SPLIT TILE', def: "A card's corner is its FREE play, with no die. A corner split in two does both halves, the left one first." },
    { term: 'HEXAGON', def: "A corner hexagon: your FREE play is the PAID line, but with the hexagon's number where PAID has its boxed one." },
    { term: 'HEXAGON n|m', def: "Two numbers in one hexagon are one or the other, never both. They take the two boxed places of the PAID line, left to right." },
    { term: 'TWO HEXAGONS', def: 'Two corner hexagons replace two amounts of the PAID line, in print order. An amount is a number, "all", ½ for "half", or 1× for a bare stat.' },
    { term: 'BOXED NUMBER', def: "A boxed PAID amount is one the FREE hexagon swaps. EXILE and DISCARD on a PAID line are the PAID play's alone." },
    { term: 'CURSE', def: 'A dead card that holds a hand slot until it leaves your hand. It cannot be scrapped.' },
    { term: 'HOLDS', def: 'GUARD holds: you have taken no damage this turn. A card that works "while GUARD holds" stops the moment a hit gets through.' },
];

// ── The board glossary ───────────────────────────────────────────────────────
//
// Words and marks the combat board shows with no text of their own (the
// Conviction chip, the dice faces, the piles, the globals row). A sighted
// player touches one and the shared plaque opens its entry.
// ONE source: an entry the systems glossary or the keyword registry already
// defines is looked up here, never copied, so the card detail and the board
// cannot drift. The numbers an entry states come from the engine constants.

/** Every term the board can open. */
export type BoardTermId =
    | 'conviction' | 'boon' | 'mana' | 'miss' | 'banked' | 'ghost'
    | 'xdie' | 'xvaries' | 'piles' | 'global';

export interface BoardGlossEntry {
    /** The plaque's heading, uppercase. */
    title: string;
    /** The rule, one or two short sentences. */
    def: string;
    /** One more short sentence the rule needs, or null. */
    more: string | null;
}

/** A system-glossary definition by term name (the board never copies it). */
function systemDef(term: string): string {
    const hit = SYSTEM_GLOSSARY.find((s) => s.term === term);
    return hit ? hit.def : '';
}

export const BOARD_GLOSSARY: Readonly<Record<BoardTermId, BoardGlossEntry>> = {
    conviction: { title: 'CONVICTION ◆', def: systemDef('CONVICTION ◆'), more: 'The first two scraps a turn pay 1 each.' },
    boon: { title: 'BOON', def: KEYWORD_GLOSS.Boon, more: null },
    mana: {
        title: 'MANA',
        def: "A MANA face powers one paid line of a card of the die's color. It grants no Conviction.",
        more: null,
    },
    miss: {
        title: 'MISS',
        def: 'A MISS face is dead. It powers nothing and cannot be banked.',
        more: null,
    },
    banked: {
        title: 'BANKED DIE',
        def: systemDef('RESERVE & PIPS'),
        more: `A pip shows each phase it has survived, up to ${RESERVE_PIP_CAP}. The Reserve holds ${RESERVE_MAX}.`,
    },
    ghost: {
        title: 'GHOST DIE',
        def: 'A spare die kept until you spend it. It never rerolls, and spending it uses it up.',
        more: null,
    },
    xdie: {
        title: 'X DIE',
        def: 'A struck X die is dead. It powers nothing this round.',
        more: null,
    },
    xvaries: {
        title: 'X ON A CARD',
        def: "An X on a card's line, or varies, means the amount is set when you play it.",
        more: 'Open the card to read what sets it.',
    },
    piles: {
        title: 'DECK & DISCARD',
        def: 'The first pile is the cards you will draw. The second is the cards you have played.',
        more: 'An empty deck shuffles the discard back in.',
    },
    global: {
        title: 'GLOBAL',
        def: systemDef('GLOBAL'),
        more: '⏳n is the turns it has left. ∞ lasts the whole combat.',
    },
};

/** The live numbers a gloss prints under its rule. */
export interface BoardGlossLive {
    /** Conviction in hand (the chip). */
    conviction?: number;
    /** What a BOON (special) face does this fight: the worn weapon's payload, or that it only powers its card. */
    special?: string;
    /** A banked die's ripening pips. */
    pips?: number;
    deck?: number;
    discard?: number;
}

/** What the plaque prints for a set of terms: the first term is the heading,
 *  each later one a smaller section beneath it, and `live` the table's own
 *  numbers (null when the touch carried none). */
export interface BoardGlossView {
    title: string;
    sections: { title: string | null; def: string; more: string | null }[];
    live: string | null;
}

function liveLine(id: BoardTermId, live: BoardGlossLive | undefined): string | null {
    if (!live) return null;
    switch (id) {
        case 'conviction':
            return live.conviction === undefined ? null : `You hold ◆ ${live.conviction}.`;
        case 'boon':
            return live.special ?? null;
        case 'banked':
            return live.pips === undefined ? null : `This die holds ${live.pips} of ${RESERVE_PIP_CAP} pips.`;
        case 'piles':
            return live.deck === undefined || live.discard === undefined
                ? null : `Deck ${live.deck}, discard ${live.discard}.`;
        default:
            return null;
    }
}

/**
 * The plaque content for one touch: `ids` in order (the die's face, then
 * BANKED or GHOST), each term's rule from {@link BOARD_GLOSSARY}, and the live
 * numbers of whichever term carries one.
 */
export function boardGlossView(ids: readonly BoardTermId[], live?: BoardGlossLive): BoardGlossView {
    const entries = ids.map((id) => ({ id, entry: BOARD_GLOSSARY[id] }));
    const lines = entries
        .map(({ id }) => liveLine(id, live))
        .filter((l): l is string => l !== null);
    return {
        title: entries[0]?.entry.title ?? '',
        sections: entries.map(({ entry }, i) => ({
            title: i === 0 ? null : entry.title,
            def: entry.def,
            more: entry.more,
        })),
        live: lines.length > 0 ? lines.join(' ') : null,
    };
}

/**
 * The momentum popup's copy. The third node lights a MOMENTUM SURGE, which
 * forges a wild die the engine marks `floating`: the tray names that die
 * GHOST, so the popup says so (pinned by `keywords.board-glossary.test.ts`).
 */
export const MOMENTUM_GLOSS = {
    title: 'MOMENTUM',
    def: 'Play cards around the wheel: HEART, then BODY, then MIND (starting on any of them). '
        + 'Each right colour lights the next node. A wrong colour resets the wheel.',
    surge: 'Light the third node and the wheel SURGES: a wild ✦ GHOST die joins the tray. '
        + 'Drag it onto ANY card, regardless of colour, to power it.',
    meta: 'wrong colour resets · the GHOST die lasts until spent or the fight ends',
} as const;
