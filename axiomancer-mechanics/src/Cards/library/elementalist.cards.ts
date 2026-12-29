/**
 * THE ELEMENTALIST TRIAL SET — the weather in play.
 *
 * The 30 kept cards of the Elementalist rehearsal ballot
 * (`plan/ballots/rehearsal-elementalist.md`, "as kept, with T's notes
 * applied"), at the sims' adjusted numbers (`plan/ballots/elementalist-sims.md`:
 * DEAL and INFERNO halved, STORM trimmed, M-07's VULNERABLE per STORM doubled).
 * Three sub-lanes of ten: Payoff (P), Engine (E) and Misc (M), and T's own
 * Self-Immolation (T, 2026-12-28), the 31st card. Ids are `el-<slot><option>`;
 * T's own cards are `el-m-10n` and `el-e-11n`. Each card carries its action
 * name (phase CA3e; the names table in `plan/phases/phase_CA3_lane_card_art.md`).
 *
 * A removable trial set (plan/revamp/cards.md → "The trial set"): this file
 * is the whole set, and `cards.library.ts` registers it in one line. The
 * weather (INFERNO, BLIZZARD, FROZEN, STORM) and DRAW are general systems in
 * `Combat/combat.elements.ts` and `Combat/combat.card-program.ts`; nothing
 * outside this file and its own test names a card here.
 *
 * Colour by job (the sims' table): a hit is red (body), a wall, heal or
 * utility card blue (mind), an affliction (the main payoff an element or
 * VULNERABLE) purple (heart). 9 red, 11 blue, 11 purple.
 *
 * Numbers, until T's revisions:
 *   - DEAL, GUARD, HEAL and VULNERABLE print as number tokens and scale
 *     with the stats, as live. INFERNO, BLIZZARD and STORM are unscaled.
 *   - A number a line reads off the fight ("GUARD 1× foe's
 *     BLIZZARD") is added unscaled, as an already-resolved number.
 *   - One upgrade, as commons: DEAL, GUARD, HEAL, VULNERABLE and their caps
 *     take the MAGNITUDE step; INFERNO, BLIZZARD, STORM, the STORM's growth
 *     and Conviction take the INTENSITY step (+1). DRAW and the multipliers
 *     ("2×", "+2 for each BLIZZARD spent") hold, so a card whose
 *     only numbers are those upgrades to the same card (Blood Price's
 *     Pinpricks precedent); its own test names them. INFERNO "on you" is a
 *     cost, so it holds as a SACRIFICE does.
 *
 * A Global has one effect: played FREE it stays 3 turns, PAID the whole
 * combat (T's note on P-10 and M-08; every Global since 2026-11-01).
 *
 * This file is data-only.
 */

import type { Card, CardAspect, CardRank, CardType } from '../types';
import type { CardProgram, ProgramCtx, ProgramLine } from '../card-program.types';
import type { CardLane, TrialSet } from '../card.lanes';
import { spellPaidScale, upgradeScale, type UpgradeScale } from '../card-upgrade.scale';

const ADDED = '2026-10-24';

const RED: CardAspect = 'body';
const BLUE: CardAspect = 'mind';
const PURPLE: CardAspect = 'heart';

const L = (text: string, run: (c: ProgramCtx) => void, extra?: Partial<ProgramLine>): ProgramLine => ({ text, run, ...extra });

/** A Spell's PAID scale: one step past the card's upgrade level (`spellPaidScale`).
 *  A DRAW is not on the upgrade scale, so a Spell's DRAW is written one higher. */
const S = spellPaidScale;
/** A Spell's PAID line EXILEs (the Spell law, T, 2026-10-24). */
const EX: Partial<ProgramLine> = { exile: true };

interface Entry {
    /** The ledger slot, `P-01`. */
    slot: string;
    /** The kept option, `b`; `new` for T's own card. */
    option: string;
    /** T's action name for the card (a verb, no animals; the lane's names table). */
    name: string;
    type: CardType;
    color: CardAspect;
    program: (u: UpgradeScale) => CardProgram;
    /** The card's rank when it is not Ash (1), as its text earns it (`rankForCard`). Rarity, and so its upgrade limit, derives from it. */
    rank?: CardRank;
    /** A Spell's PAID payoffs before the Spell law raised them (`Card.spellLawBaseline`). */
    spellLaw?: Readonly<Record<string, number>>;
    /** The day the card joined the set, when it was not with the first 30. */
    added?: string;
}

/** A start-of-turn Global: one effect, FREE or PAID. */
function turnGlobal(text: string, body: (c: ProgramCtx) => void, stormGrowth?: number): CardProgram {
    return { global: { trigger: 'turn', text, run: c => body(c), ...(stormGrowth ? { stormGrowth } : {}) } };
}

const ENTRIES: Entry[] = [
    // ── PAYOFF: benefits for having the elements up ──────────────────────────
    { slot: 'P-01', option: 'b', name: 'Strike the Burning', type: 'attack', color: RED, rank: 3, program: u => ({
        free: L(`DEAL {deal:${u.m(3)}}`, c => { c.deal(u.m(3)); }),
        paid: L(`DEAL {deal:${u.m(4)}} or {deal:${2 * u.m(4)}} if the foe has INFERNO`, c => {
            c.deal(u.m(4) * (c.q.foeInferno > 0 ? 2 : 1));
        }) }) },
    { slot: 'P-02', option: 'b', name: 'Burn Together', type: 'attack', color: RED, rank: 2, program: u => ({
        free: L(`DEAL {deal:${u.m(3)}}`, c => { c.deal(u.m(3)); }),
        paid: L(`DEAL {deal:${u.m(9)}}, INFERNO ${u.i(5)}, INFERNO 3 on you`, c => {
            c.deal(u.m(9)); c.inferno(u.i(5)); c.inferno(3, 'self');
        }) }) },
    // T: no max on either line.
    { slot: 'P-03', option: 'a', name: 'Raise the Drift', type: 'skill', color: BLUE, rank: 2, program: () => ({
        free: L("GUARD 1× foe's BLIZZARD", c => { c.guard(0, { plus: c.q.blizzard }); }),
        paid: L("GUARD 2× foe's BLIZZARD", c => { c.guard(0, { plus: 2 * c.q.blizzard }); }) }) },
    { slot: 'P-04', option: 'a', name: 'Shatter the Frost', type: 'attack', color: RED, rank: 2, program: u => ({
        free: L(`DEAL {deal:${u.m(2)}}, BLIZZARD ${u.i(2)}`, c => { c.deal(u.m(2)); c.blizzard(u.i(2)); }),
        paid: L(`Spend all the foe's BLIZZARD, DEAL {deal:${u.m(3)}} +2 for each spent`, c => {
            const b = c.spendBlizzard(); c.deal(u.m(3), { plus: 2 * b });
        }) }) },
    // The trigger does not grow the STORM (the sims' reading).
    // The Spell law (T, 2026-10-24): the STORM is triggered twice, not once.
    { slot: 'P-05', option: 'b', name: 'Call Lightning Twice', type: 'spell', color: RED, rank: 2, spellLaw: { deal: 4 }, program: u => ({
        free: L(`STORM ${u.i(2)}`, c => { c.storm(u.i(2)); }),
        paid: L("DEAL 2× foe's STORM. EXILE", c => { c.deal(2 * c.q.storm, { exact: true }); }, EX) }) },
    { slot: 'P-06', option: 'b', name: 'Ride the Gale', type: 'skill', color: BLUE, rank: 3, program: u => ({
        free: L(`GUARD {guard:${u.m(3)}}, DRAW 1`, c => { c.guard(u.m(3)); c.draw(1); }),
        paid: L(`GUARD {guard:${u.m(5)}} + the foe's STORM, DRAW 1`, c => {
            c.guard(u.m(5), { plus: c.q.storm }); c.draw(1);
        }) }) },
    { slot: 'P-07', option: 'a', name: 'Sear the Frozen', type: 'attack', color: RED, rank: 4, program: u => ({
        free: L(`DEAL {deal:${u.m(3)}}, INFERNO ${u.i(1)}`, c => { c.deal(u.m(3)); c.inferno(u.i(1)); }),
        paid: L(`DEAL {deal:${u.m(5)}}, INFERNO ${u.i(2)} or ${2 * u.i(2)} if the foe is FROZEN`, c => {
            const frozen = c.q.frozen;
            c.deal(u.m(5)); c.inferno(u.i(2) * (frozen ? 2 : 1));
        }) }) },
    { slot: 'P-08', option: 'b', name: 'Stir the Thundersnow', type: 'skill', color: PURPLE, rank: 3, program: u => ({
        free: L(`BLIZZARD ${u.i(2)}, STORM ${u.i(1)}`, c => { c.blizzard(u.i(2)); c.storm(u.i(1)); }),
        paid: L("2× foe's BLIZZARD, 2× foe's STORM", c => { c.doubleBlizzardAndStorm(); }) }) },
    { slot: 'P-09', option: 'a', name: 'Hurl Your Fire', type: 'attack', color: RED, rank: 3, program: u => ({
        free: L(`INFERNO ${u.i(2)}, STORM ${u.i(1)}`, c => { c.inferno(u.i(2)); c.storm(u.i(1)); }),
        paid: L(`INFERNO 3 on you, DEAL {deal:${u.m(4)}} + your INFERNO + the foe's STORM`, c => {
            // The witness's reads do not move with the line, so the 3 is added by hand.
            const mine = c.q.yourInferno + 3; c.inferno(3, 'self');
            c.deal(u.m(4), { plus: mine + c.q.storm });
        }) }) },
    { slot: 'P-10', option: 'b', name: 'Bind the Three', type: 'global', color: RED, rank: 5, program: u => turnGlobal(
        `DEAL {deal:${u.m(3)}} if the foe has 2 or more elements`,
        c => { if (c.q.elementsOnFoe >= 2) c.deal(u.m(3)); }) },

    // ── ENGINE: puts the elements up and makes them grow ─────────────────────
    { slot: 'E-01', option: 'b', name: 'Wreathe in Flame', type: 'spell', color: PURPLE, rank: 2, spellLaw: { inferno: 4, guard: 5 }, program: u => ({
        free: L(`INFERNO ${u.i(2)}, GUARD {guard:${u.m(2)}}`, c => { c.inferno(u.i(2)); c.guard(u.m(2)); }),
        paid: L(`INFERNO ${S(u).w(4)}, GUARD {guard:${S(u).m(5)}}. EXILE`, c => { c.inferno(S(u).w(4)); c.guard(S(u).m(5)); }, EX) }) },
    { slot: 'E-02', option: 'c', name: 'Ignite the Wound', type: 'attack', color: RED, rank: 2, program: u => ({
        free: L(`DEAL {deal:${u.m(3)}}`, c => { c.deal(u.m(3)); }),
        paid: L(`DEAL {deal:${u.m(4)}}, INFERNO half the damage dealt`, c => {
            const d = c.deal(u.m(4)); c.inferno(Math.floor(d / 2));
        }) }) },
    { slot: 'E-03', option: 'b', name: 'Breathe Winter', type: 'spell', color: PURPLE, rank: 3, spellLaw: { blizzard: 6, draw: 1 }, program: u => ({
        free: L(`BLIZZARD ${u.i(2)}, DRAW 1`, c => { c.blizzard(u.i(2)); c.draw(1); }),
        paid: L(`BLIZZARD ${S(u).w(6)}, DRAW 2. EXILE`, c => { c.blizzard(S(u).w(6)); c.draw(2); }, EX) }) },
    { slot: 'E-04', option: 'c', name: 'Encase in Ice', type: 'skill', color: PURPLE, rank: 2, program: u => ({
        free: L(`BLIZZARD ${u.i(3)}`, c => { c.blizzard(u.i(3)); }),
        paid: L(`BLIZZARD ${u.i(5)}, GUARD 1× foe's BLIZZARD`, c => {
            const b0 = c.q.blizzard; c.blizzard(u.i(5)); c.guard(0, { plus: b0 + u.i(5) });
        }) }) },
    { slot: 'E-05', option: 'b', name: 'Gather the Storm', type: 'spell', color: PURPLE, rank: 3, spellLaw: { storm: 2, draw: 2 }, program: u => ({
        free: L(`STORM ${u.i(1)}, DRAW 1`, c => { c.storm(u.i(1)); c.draw(1); }),
        paid: L(`STORM ${S(u).w(2)}, DRAW 3. EXILE`, c => { c.storm(S(u).w(2)); c.draw(3); }, EX) }) },
    // T's note: a Global; while it is in play the STORM grows by 1 extra.
    { slot: 'E-06', option: 'a', name: 'Draw the Lightning', type: 'global', color: RED, rank: 3, program: u => turnGlobal(
        `the foe's STORM grows +${u.i(1)} more`,
        c => { c.stormGrowthMarker(u.i(1)); }, u.i(1)) },
    { slot: 'E-07', option: 'b', name: 'Scatter the Pages', type: 'skill', color: BLUE, rank: 3, program: () => ({
        free: L('DRAW 2', c => { c.draw(2); }),
        paid: L('DRAW 2, STORM 1× cards in your hand', c => {
            const h0 = c.q.handSize; c.draw(2);
            // Apply mode reads the hand after the draw; the witness's estimate assumes the draw landed.
            const h = c.q.handSize > h0 ? c.q.handSize : h0 + 2;
            c.storm(h);
        }) }) },
    // The Spell law (T, 2026-10-24): twice your INFERNO comes back as BLIZZARD and INFERNO. The INFERNO it lays is on the foe.
    { slot: 'E-08', option: 'c', name: 'Boil to Steam', type: 'spell', color: PURPLE, rank: 3, spellLaw: { blizzard: 4, inferno: 4 }, program: u => ({
        free: L(`BLIZZARD ${u.i(2)}, INFERNO ${u.i(1)}`, c => { c.blizzard(u.i(2)); c.inferno(u.i(1)); }),
        paid: L('Spend all your INFERNO. For each: BLIZZARD 2, INFERNO 2. EXILE', c => {
            const y = c.removeYourInferno(); c.blizzard(2 * y); c.inferno(2 * y);
        }, EX) }) },
    { slot: 'E-09', option: 'b', name: 'Bring the Hail', type: 'global', color: PURPLE, rank: 4, program: () => turnGlobal(
        "BLIZZARD half the foe's STORM",
        c => { c.blizzard(Math.floor(c.q.storm / 2)); }) },
    { slot: 'E-10', option: 'c', name: 'Trade Elements', type: 'spell', color: BLUE, rank: 3, spellLaw: { draw: 1 }, program: u => ({
        free: L(`DRAW 1, STORM ${u.i(1)}`, c => { c.draw(1); c.storm(u.i(1)); }),
        paid: L("Swap 2 of the foe's elements, DRAW 2. EXILE", c => { c.swapElements(); c.draw(2); }, EX) }) },
    // T's own card, words and numbers as T wrote them (2026-12-28). Its 12 is past the Spell step already.
    { slot: 'E-11', option: 'new', name: 'Self-Immolation', type: 'spell', color: PURPLE, rank: 3, added: '2026-12-29', spellLaw: { inferno: 8 }, program: u => ({
        free: L(`INFERNO ${u.i(3)}`, c => { c.inferno(u.i(3)); }),
        paid: L(`SACRIFICE 10, INFERNO ${u.i(12)}. EXILE`, c => { c.sacrifice(10); c.inferno(u.i(12)); }, EX) }) },

    // ── MISC: related utility ────────────────────────────────────────────────
    { slot: 'M-01', option: 'a', name: 'Douse the Flames', type: 'skill', color: BLUE, rank: 3, program: () => ({
        free: L('HEAL 1× your INFERNO, remove your INFERNO', c => {
            c.heal(0, { plus: c.q.yourInferno }); c.removeYourInferno();
        }),
        paid: L('HEAL 2× your INFERNO, remove your INFERNO', c => {
            c.heal(0, { plus: 2 * c.q.yourInferno }); c.removeYourInferno();
        }) }) },
    { slot: 'M-02', option: 'a', name: 'Cool the Burn', type: 'skill', color: BLUE, rank: 3, program: u => ({
        free: L(`HEAL {heal:${u.m(2)}} + the foe's BLIZZARD`, c => { c.heal(u.m(2), { plus: c.q.blizzard }); }),
        paid: L(`HEAL {heal:${u.m(4)}} + 2× foe's BLIZZARD`, c => { c.heal(u.m(4), { plus: 2 * c.q.blizzard }); }) }) },
    { slot: 'M-03', option: 'a', name: 'Study in Frost', type: 'skill', color: BLUE, rank: 3, program: u => ({
        free: L('DRAW 2', c => { c.draw(2); }),
        paid: L(`DRAW 2, BLIZZARD ${u.i(2)}, GUARD {guard:${u.m(2)}}`, c => {
            c.draw(2); c.blizzard(u.i(2)); c.guard(u.m(2));
        }) }) },
    { slot: 'M-04', option: 'a', name: 'Weave the Three', type: 'spell', color: PURPLE, rank: 5, spellLaw: { inferno: 3, blizzard: 3, storm: 3 }, program: u => ({
        free: L(`INFERNO ${u.i(1)}, BLIZZARD ${u.i(1)}, STORM ${u.i(1)}`, c => {
            const k = u.i(1); c.inferno(k); c.blizzard(k); c.storm(k);
        }),
        paid: L(`INFERNO ${S(u).w(3)}, BLIZZARD ${S(u).w(3)}, STORM ${S(u).w(3)}. EXILE`, c => {
            const k = S(u).w(3); c.inferno(k); c.blizzard(k); c.storm(k);
        }, EX) }) },
    { slot: 'M-05', option: 'c', name: 'Read the Elements', type: 'skill', color: BLUE, rank: 2, program: u => ({
        free: L(`DRAW 1, CONVICTION ${u.i(1)}`, c => { c.draw(1); c.conviction(u.i(1)); }),
        paid: L(`DRAW 1, CONVICTION ${u.i(2)} for each element the foe has`, c => {
            c.draw(1); c.conviction(u.i(2) * c.q.elementsOnFoe);
        }) }) },
    { slot: 'M-06', option: 'a', name: 'Brace in Rime', type: 'skill', color: BLUE, rank: 3, program: u => ({
        free: L(`GUARD {guard:${u.m(4)}} or {guard:${2 * u.m(4)}} if the foe is FROZEN`, c => { c.guard(u.m(4) * (c.q.frozen ? 2 : 1)); }),
        paid: L(`GUARD {guard:${u.m(9)}} or {guard:${2 * u.m(9)}} if the foe is FROZEN`, c => { c.guard(u.m(9) * (c.q.frozen ? 2 : 1)); }) }) },
    { slot: 'M-07', option: 'b', name: 'Pin with Lightning', type: 'spell', color: PURPLE, rank: 3, spellLaw: { vulnerable: 40 }, program: u => ({
        free: L(`STORM ${u.i(1)}`, c => { c.storm(u.i(1)); }),
        paid: L(`VULNERABLE {vuln:${S(u).m(10)}}% for 2 turns, for each STORM the foe has. EXILE`, c => {
            c.vulnerable(S(u).m(10) * c.q.storm, 2);
        }, EX) }) },
    { slot: 'M-08', option: 'c', name: 'Turn with the Wind', type: 'global', color: PURPLE, rank: 4, program: u => turnGlobal(
        `STORM ${u.i(1)}, DRAW 1`,
        c => { c.storm(u.i(1)); c.draw(1); }) },
    { slot: 'M-09', option: 'c', name: 'Spit Fire', type: 'skill', color: BLUE, rank: 3, program: () => ({
        free: L('HEAL half your INFERNO, move half your INFERNO to the foe', c => {
            c.heal(0, { plus: Math.floor(c.q.yourInferno / 2) }); c.moveYourInferno('half');
        }),
        paid: L('HEAL 1× your INFERNO, move 1× your INFERNO to the foe', c => {
            c.heal(0, { plus: c.q.yourInferno }); c.moveYourInferno('all');
        }) }) },
    // T's own card, written in sitting 3's general note.
    { slot: 'M-10', option: 'new', name: 'Drink the Rain', type: 'global', color: BLUE, rank: 4, program: u => turnGlobal(
        `STORM ${u.i(1)}, HEAL 1× foe's STORM`,
        c => { const s0 = c.q.storm; c.storm(u.i(1)); c.heal(0, { plus: s0 + u.i(1) }); }) },
];

/** The card id of a slot: `el-p-01b`; T's own cards end in `n` (`el-m-10n`). */
const idOf = (e: Entry): string => `el-${e.slot.toLowerCase()}${e.option === 'new' ? 'n' : e.option}`;

function toCard(e: Entry): Card {
    return {
        id: idOf(e),
        name: e.name,
        color: e.color,
        description: '',
        tier: 1, rank: e.rank ?? 1, cardType: e.type,
        targetType: e.color === BLUE ? 'self' : 'enemy',
        program: e.program(upgradeScale(0)),
        programAt: e.program,
        ...(e.spellLaw ? { spellLawBaseline: e.spellLaw } : {}),
        addedIn: e.added ?? ADDED,
        tags: ['elementalist', 'trial'],
    };
}

const LANE_CARDS: Card[] = ENTRIES.map(toCard);

/** The card id of a ledger slot. */
const slotId = (slot: string): string => {
    const e = ENTRIES.find(x => x.slot === slot);
    if (!e) throw new Error(`no Elementalist slot ${slot}`);
    return idOf(e);
};

/** The Elementalist lane: the 31 cards, and the 20-card test deck. */
const ELEMENTALIST_LANE: CardLane = Object.freeze({
    id: 'elementalist',
    name: 'Elementalist',
    cardIds: Object.freeze(LANE_CARDS.map(card => card.id)),
    // T, 2026-10-24: the sims' best-played 20, taken within each colour.
    // 7 red, 7 blue, 6 purple, one copy each.
    testDeck: Object.freeze([
        'P-10', 'P-02', 'P-07', 'P-05', 'E-02', 'P-04', 'P-09',
        'M-10', 'E-07', 'M-09', 'P-03', 'P-06', 'M-05', 'M-06',
        'M-08', 'E-09', 'M-04', 'P-08', 'E-04', 'E-05',
    ].map(slotId)),
});

/** The Elementalist trial set. */
export const ELEMENTALIST_SET: TrialSet = Object.freeze({
    id: 'elementalist',
    cards: Object.freeze(LANE_CARDS),
    lanes: Object.freeze([ELEMENTALIST_LANE]),
});
