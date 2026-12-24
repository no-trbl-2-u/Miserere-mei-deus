/**
 * THE BLOOD PRICE TRIAL SET — "I pay in my own blood for power."
 *
 * The 30 cards of the Blood Price trial set (`plan/ballots/rehearsal-blood-price.md`):
 * 25 kept from the rehearsal ballot on 2026-10-11 and five SACRIFICE cards T
 * added in revision 2 the same day (ids ending `n`, in the slots of the five
 * Curse cards that revision cut), plus the grey Curse. Three sub-lanes of
 * ten: Payoff (P), Engine (E) and Misc (M). Ids are `bp-<slot><option>`.
 *
 * The grey Curse stays defined for foes to add later. No card in the lane
 * adds one, and it is in no lane, reward pool or deck.
 *
 * A removable trial set (plan/revamp/cards.md → "The trial set"): this file
 * is the whole set, and `cards.library.ts` registers it in one line. The
 * engine pieces the cards use (Global, Curse, SACRIFICE, WAIVE, EXILE, HEAL,
 * TETHER, LEECH) are general systems in `Combat/combat.card-program.ts`;
 * nothing outside this file and its own test names a card here.
 *
 * Colour is what the PAID line's main effect lands on: damage to the foe is
 * body (red), anything on you is mind (blue), a status on the foe is heart
 * (purple). Printed text uses number tokens (`card-program.types.ts`) so a
 * face prints the number the player's stats make it.
 *
 * This file is data-only.
 */

import type { Card, CardAspect, CardRank, CardType } from '../types';
import type { CardProgram, ProgramCtx, ProgramLine } from '../card-program.types';
import type { CardLane, TrialSet } from '../card.lanes';
import { spellPaidScale, upgradeScale, type UpgradeScale } from '../card-upgrade.scale';

const ADDED = '2026-10-11';

/** The grey Curse's id. */
const CURSE_ID = 'bp-curse';

const RED: CardAspect = 'body';
const BLUE: CardAspect = 'mind';
const PURPLE: CardAspect = 'heart';

/** A Global's trigger amount in print: `X`, or `X +2` once upgraded. */
const xPlus = (u: UpgradeScale): string => (u.plus > 0 ? `X +${u.plus}` : 'X');

const L = (text: string, run: (c: ProgramCtx) => void, extra?: Partial<ProgramLine>): ProgramLine => ({ text, run, ...extra });

interface Entry {
    slot: string;
    type: CardType;
    color: CardAspect;
    /** The card's lines at an upgrade level (Phase UP1b): payoffs and their
     *  caps go through `u`; costs (SACRIFICE, TETHER, EXILE) never do. */
    program: (u: UpgradeScale) => CardProgram;
    /** The card's name, read off what it does (Phase UP1a). The slot is the id, never the name. */
    name: string;
    /** The card's rank when it is not Ash (1), as its text earns it (`rankForCard`) or as named by hand. Rarity, and so its upgrade limit, derives from it. */
    rank?: CardRank;
    /** A Spell's PAID payoffs before the Spell law raised them (`Card.spellLawBaseline`). */
    spellLaw?: Readonly<Record<string, number>>;
}

/** Blood for Blood's PAID X cap, and how much each upgrade raises it (T, 2026-10-23). */
export const BLOOD_FOR_BLOOD_X_CAP = 12;
export const BLOOD_FOR_BLOOD_X_CAP_STEP = 3;

/** Name Your Price's PAID X cap: 15 as a discard card, 21 once the Spell law
 *  raised it a MAGNITUDE step (T, 2026-10-24). */
export const NAME_YOUR_PRICE_X_CAP = 21;

/** A Spell's PAID scale: one step past the card's upgrade level (`spellPaidScale`). */
const S = spellPaidScale;
/** A Spell's PAID line EXILEs (the Spell law). */
const EX: Partial<ProgramLine> = { exile: true };

const SUB_LANE: Record<string, string> = { P: 'Payoff', E: 'Engine', M: 'Misc' };

/** An uncapped line's upgrade growth (T, 2026-10-26: no caps): a flat MAGNITUDE
 *  bonus, "+2" a step, printed only once the card is upgraded. */
const mPlus = (u: UpgradeScale): string => (u.plus > 0 ? ` +${u.plus}` : '');
/** The same for an INTENSITY line (LEECH): +1 a step. */
const iBonus = (u: UpgradeScale): number => u.i(1) - 1;
const iPlus = (u: UpgradeScale): string => (iBonus(u) > 0 ? `, +${iBonus(u)}` : '');

const ENTRIES: Entry[] = [
    // ── PAYOFF: benefits for sacrificing ─────────────────────────────────────
    { slot: 'p-01a', name: 'Forfeit Strike', type: 'attack', color: RED, rank: 2, program: u => ({
        free: L(`SACRIFICE 2, DEAL {deal:${u.m(7)}}`, c => { c.sacrifice(2); c.deal(u.m(7)); }),
        paid: L(`SACRIFICE 4, DEAL {deal:${u.m(16)}}`, c => { c.sacrifice(4); c.deal(u.m(16)); }) }) },
    { slot: 'p-02a', name: 'Scar Tissue', type: 'skill', color: BLUE, rank: 2, program: u => ({
        free: L(`SACRIFICE 2, GUARD {guard:${u.m(7)}}`, c => { c.sacrifice(2); c.guard(u.m(7)); }),
        paid: L(`SACRIFICE 4, GUARD {guard:${u.m(16)}}`, c => { c.sacrifice(4); c.guard(u.m(16)); }) }) },
    { slot: 'p-03a', name: 'Cornered', type: 'attack', color: RED, rank: 3, program: u => ({
        free: L(`DEAL {deal:${u.m(3)}} or {deal:${u.m(6)}} at half your VITAE`, c => { c.deal(c.q.atHalf ? u.m(6) : u.m(3)); }),
        paid: L(`DEAL {deal:${u.m(6)}} or {deal:${u.m(14)}} at half your VITAE`, c => { c.deal(c.q.atHalf ? u.m(14) : u.m(6)); }) }) },
    // Reworked by T 2026-10-14: the half-VITAE gate left it dead above half.
    // The PAID line's own SACRIFICE counts toward the VITAE lost this round,
    // and the heal is unscaled (an already-resolved number, like P-07b).
    // The Spell law (T, 2026-10-24) raised "twice" to "three times".
    { slot: 'p-04c', name: 'Returned Twofold', type: 'spell', color: BLUE, rank: 3, spellLaw: { heal: 20 }, program: u => ({
        free: L(`HEAL {heal:${u.m(10)}}`, c => { c.heal(u.m(10)); }),
        paid: L('SACRIFICE 10, HEAL 3× the VITAE you lost this turn. EXILE', c => {
            c.sacrifice(10);
            c.heal(3 * c.q.lostThisRound, { exact: true });
        }, { exile: true }) }) },
    { slot: 'p-05b', name: 'Shared Wound', type: 'spell', color: PURPLE, rank: 3, spellLaw: { vulnerable: 50 }, program: u => ({
        free: L(`SACRIFICE 3, VULNERABLE {vuln:${u.m(20)}}% for 1 turn`, c => { c.sacrifice(3); c.vulnerable(u.m(20), 1); }),
        paid: L(`SACRIFICE 6, VULNERABLE {vuln:${S(u).m(50)}}% for 2 turns. EXILE`, c => { c.sacrifice(6); c.vulnerable(S(u).m(50), 2); }, EX) }) },
    { slot: 'p-06d', name: 'Collect the Debt', type: 'skill', color: PURPLE, rank: 2, program: u => ({
        free: L(`GUARD {guard:${u.m(3)}}`, c => { c.guard(u.m(3)); }),
        paid: L(`LEECH 1 for each 10 VITAE missing${iPlus(u)}`, c => { c.leech(Math.floor(c.q.missing / 10) + iBonus(u)); }) }) },
    { slot: 'p-07b', name: 'Full Tally', type: 'attack', color: RED, program: u => ({
        free: L(`DEAL half the VITAE you lost this combat${mPlus(u)}`, c => { c.deal(Math.floor(c.q.lostThisCombat / 2) + u.plus, { exact: true }); }),
        paid: L(`DEAL = the VITAE you lost this combat${mPlus(u)}. EXILE`, c => { c.deal(c.q.lostThisCombat + u.plus, { exact: true }); }, { exile: true }) }) },
    { slot: 'p-08d', name: 'Binding Vow', type: 'skill', color: PURPLE, rank: 3, program: u => ({
        free: L(`SACRIFICE 2, CONVICTION ${u.i(2)}`, c => { c.sacrifice(2); c.conviction(u.i(2)); }),
        paid: L('TETHER 3, SACRIFICE 4', c => { c.tether(3); c.sacrifice(4); }) }) },
    { slot: 'p-09b', name: 'Uneven Trade', type: 'spell', color: RED, rank: 3, spellLaw: { deal: 12, vulnerable: 25 }, program: u => ({
        free: L(`SACRIFICE 4, DEAL {deal:${u.m(6)}}`, c => { c.sacrifice(4); c.deal(u.m(6)); }),
        paid: L(`SACRIFICE 8, DEAL {deal:${S(u).m(12)}}, VULNERABLE {vuln:${S(u).m(25)}}% for 1 turn. EXILE`, c => { c.sacrifice(8); c.deal(S(u).m(12)); c.vulnerable(S(u).m(25), 1); }, EX) }) },
    { slot: 'p-10c', name: 'Callus', type: 'global', color: RED, rank: 3, program: u => ({
        global: { trigger: 'sac', text: `DEAL ${xPlus(u)}`, run: (c, n) => { c.deal(n + u.plus); } } }) },

    // ── ENGINE: helps you trigger SACRIFICE ──────────────────────────────────
    { slot: 'e-01n', name: 'Bloodletting', type: 'spell', color: BLUE, rank: 2, spellLaw: { conviction: 4 }, program: u => ({
        free: L(`SACRIFICE 3, CONVICTION ${u.i(2)}`, c => { c.sacrifice(3); c.conviction(u.i(2)); }),
        paid: L(`SACRIFICE 6, CONVICTION ${S(u).i(4)}. EXILE`, c => { c.sacrifice(6); c.conviction(S(u).i(4)); }, EX) }) },
    // No payoff number: SACRIFICE and TETHER are costs, so an upgrade
    // changes nothing here (Phase UP1b leaves this card to T).
    { slot: 'e-02d', name: 'Pinpricks', type: 'skill', color: PURPLE, rank: 3, program: () => ({
        free: L('SACRIFICE 1, SACRIFICE 1', c => { c.sacrifice(1); c.sacrifice(1); }),
        paid: L('TETHER 2, SACRIFICE 1, SACRIFICE 1, SACRIFICE 1', c => { c.tether(2); for (let i = 0; i < 3; i++) c.sacrifice(1); }) }) },
    { slot: 'e-03d', name: 'Slow Drip', type: 'global', color: PURPLE, rank: 4, program: u => ({
        global: { trigger: 'turn', text: `SACRIFICE 2, LEECH {leech:${u.i(1)}}`,
            run: c => { c.sacrifice(2); c.leech(u.i(1)); } } }) },
    { slot: 'e-04c', name: 'Remission', type: 'spell', color: BLUE, rank: 2, spellLaw: { conviction: 1 }, program: u => ({
        free: L(`GUARD {guard:${u.m(3)}}`, c => { c.guard(u.m(3)); }),
        paid: L(`WAIVE, CONVICTION ${S(u).i(1)}. EXILE`, c => { c.sacModifier({ kind: 'next-free', count: 1 }); c.conviction(S(u).i(1)); }, EX) }) },
    { slot: 'e-05n', name: 'Open Vein', type: 'skill', color: PURPLE, rank: 5, program: u => ({
        free: L('TETHER 2, SACRIFICE 2', c => { c.tether(2); c.sacrifice(2); }),
        paid: L(`TETHER 3, SACRIFICE 4, LEECH {leech:${u.i(2)}}`, c => { c.tether(3); c.sacrifice(4); c.leech(u.i(2)); }) }) },
    { slot: 'e-06b', name: 'Double-Edged', type: 'attack', color: RED, rank: 2, program: u => ({
        free: L(`DEAL {deal:${u.m(6)}}, SACRIFICE 2`, c => { c.deal(u.m(6)); c.sacrifice(2); }),
        paid: L(`DEAL {deal:${u.m(9)}}, twice; SACRIFICE 2 after each`, c => { c.deal(u.m(9)); c.sacrifice(2); c.deal(u.m(9)); c.sacrifice(2); }) }) },
    { slot: 'e-07b', name: 'Raised Stakes', type: 'spell', color: BLUE, rank: 2, spellLaw: { conviction: 2 }, program: u => ({
        free: L('2× your next SACRIFICE this turn', c => { c.sacModifier({ kind: 'next-double' }); }),
        paid: L(`2× your next SACRIFICE this turn, CONVICTION ${S(u).i(2)}. EXILE`, c => { c.sacModifier({ kind: 'next-double' }); c.conviction(S(u).i(2)); }, EX) }) },
    // The library's first rare (Phase UP1c): Skull, three upgrades. FREE grows
    // by the scale. PAID by T's ruling (2026-10-23): X's cap rises by 3 per
    // upgrade (12, 15, 18, 21; the one cost an upgrade may grow) and the third
    // upgrade turns 3X into 4X. Its rank is named by hand, above the Tooth
    // its text earns (the rank fence's pinned row gives the reason).
    { slot: 'e-08n', name: 'Blood for Blood', type: 'attack', color: RED, rank: 5, program: u => {
        const cap = BLOOD_FOR_BLOOD_X_CAP + BLOOD_FOR_BLOOD_X_CAP_STEP * u.level;
        const mult = u.level >= 3 ? 4 : 3;
        return {
            free: L(`SACRIFICE 3, DEAL {deal:${u.m(9)}}`, c => { c.sacrifice(3); c.deal(u.m(9)); }),
            paid: L(`SACRIFICE X (max ${cap}), DEAL ${mult}× X`, c => { const x = c.sacrificeX(cap); c.deal(mult * x); }),
        };
    } },
    { slot: 'e-09n', name: 'Crimson Pact', type: 'global', color: RED, rank: 3, program: u => ({
        global: { trigger: 'sac', text: `+${xPlus(u)} to your next DEAL this turn`,
            run: (c, n) => { c.empowerNextDeal(n + u.plus); } } }) },
    // No payoff number an upgrade grows, as Pinpricks. The Spell law raised
    // the X cap the TETHER reads its damage from, 15 to 21 (as Blood for
    // Blood's cap grows); an upgrade still leaves it alone.
    { slot: 'e-10d', name: 'Name Your Price', type: 'spell', color: PURPLE, rank: 3, spellLaw: { sacrificeX: 15 }, program: () => ({
        free: L('TETHER 1, SACRIFICE 2', c => { c.tether(1); c.sacrifice(2); }),
        paid: L(`TETHER 1, SACRIFICE X (max ${NAME_YOUR_PRICE_X_CAP}). EXILE`, c => { c.tether(1); c.sacrificeX(NAME_YOUR_PRICE_X_CAP); }, EX) }) },

    // ── MISC: related utility ────────────────────────────────────────────────
    { slot: 'm-01d', name: 'Siphon', type: 'skill', color: PURPLE, rank: 3, program: u => ({
        free: L(`HEAL {heal:${u.m(3)}}`, c => { c.heal(u.m(3)); }),
        paid: L(`LEECH {leech:${u.i(4)}}`, c => { c.leech(u.i(4)); }) }) },
    { slot: 'm-02b', name: 'Reclaim', type: 'attack', color: RED, rank: 2, program: u => ({
        free: L(`DEAL {deal:${u.m(2)}}, HEAL damage dealt`, c => { const d = c.deal(u.m(2)); c.heal(d, { exact: true }); }),
        paid: L(`DEAL {deal:${u.m(6)}}, HEAL damage dealt`, c => { const d = c.deal(u.m(6)); c.heal(d, { exact: true }); }) }) },
    { slot: 'm-03d', name: 'Gorge', type: 'skill', color: PURPLE, rank: 3, program: u => ({
        free: L(`GUARD {guard:${u.m(3)}}`, c => { c.guard(u.m(3)); }),
        paid: L(`LEECH {leech:${u.i(3)}} or {leech:${u.i(6)}} at half your VITAE`, c => { c.leech(c.q.atHalf ? u.i(6) : u.i(3)); }) }) },
    { slot: 'm-04n', name: 'Transfusion', type: 'skill', color: BLUE, rank: 3, program: u => ({
        free: L(`SACRIFICE 3, HEAL {heal:${u.m(6)}} at the start of your next turn`, c => { c.sacrifice(3); c.healNextTurn(u.m(6)); }),
        paid: L(`SACRIFICE 5, HEAL {heal:${u.m(12)}} at the start of your next turn`, c => { c.sacrifice(5); c.healNextTurn(u.m(12)); }) }) },
    { slot: 'm-05b', name: 'Grim Resolve', type: 'skill', color: BLUE, rank: 3, program: u => ({
        free: L(`GUARD {guard:${u.m(3)}}, CONVICTION ${u.i(1)}`, c => { c.guard(u.m(3)); c.conviction(u.i(1)); }),
        paid: L(`CONVICTION ${u.i(2)} or ${u.i(4)} at half your VITAE`, c => { c.conviction(c.q.atHalf ? u.i(4) : u.i(2)); }) }) },
    { slot: 'm-06c', name: 'Not Yet', type: 'skill', color: BLUE, rank: 2, program: u => ({
        free: L(`HEAL {heal:${u.m(2)}}`, c => { c.heal(u.m(2)); }),
        paid: L(`VITAE cannot go below 1 this turn, HEAL {heal:${u.m(5)}} next turn. EXILE`, c => { c.deathWard(); c.healNextTurn(u.m(5)); }, { exile: true }) }) },
    { slot: 'm-07a', name: 'Feeding Mark', type: 'spell', color: PURPLE, rank: 4, spellLaw: { vulnerable: 25, drain: 2 }, program: u => ({
        free: L(`VULNERABLE {vuln:${u.m(10)}}% for 1 turn, DEAL {deal:${u.m(3)}}`, c => { c.vulnerable(u.m(10), 1); c.deal(u.m(3)); }),
        paid: L(`VULNERABLE {vuln:${S(u).m(25)}}% for 2 turns, HEAL {heal:${S(u).m(2)}} each time the foe loses VITAE for 2 turns. EXILE`, c => { c.vulnerable(S(u).m(25), 2); c.drain(S(u).m(2), 2); }, EX) }) },
    { slot: 'm-08d', name: 'Nothing Wasted', type: 'global', color: PURPLE, rank: 4, program: u => ({
        global: { trigger: 'sac', text: `LEECH {leech:${u.i(1)}}`,
            run: c => { c.leech(u.i(1)); } } }) },
    { slot: 'm-09a', name: 'Brimming', type: 'skill', color: BLUE, rank: 2, program: u => ({
        free: L(`HEAL {heal:${u.m(4)}}, GUARD = HEAL over max VITAE`, c => { c.heal(u.m(4), { overflowToGuard: true }); }),
        paid: L(`HEAL {heal:${u.m(10)}}, GUARD = HEAL over max VITAE`, c => { c.heal(u.m(10), { overflowToGuard: true }); }) }) },
    // Uncapped (T, 2026-10-26), PAID is twice the damage taken: as a plain
    // discard card it would read the damage once (30 at the Spell law probe).
    { slot: 'm-10a', name: 'Repaid in Kind', type: 'spell', color: RED, spellLaw: { foeLoses: 30 }, program: u => ({
        free: L(`The foe loses VITAE = the damage you took last turn${mPlus(u)}`, c => { c.foeLoses(c.q.takenLastTurn + u.plus); }),
        paid: L(`The foe loses VITAE = 2× damage you took last turn${mPlus(u)}. EXILE`, c => { c.foeLoses(2 * c.q.takenLastTurn + u.plus); }, EX) }) },
];

function toCard(e: Entry): Card {
    const proposal = e.slot.toUpperCase();
    return {
        id: `bp-${e.slot}`,
        name: e.name,
        color: e.color,
        description: `Blood Price trial card, ${SUB_LANE[proposal[0]]} sub-lane.`,
        tier: 1, rank: e.rank ?? 1, cardType: e.type,
        targetType: e.color === BLUE ? 'self' : 'enemy',
        program: e.program(upgradeScale(0)),
        programAt: e.program,
        ...(e.spellLaw ? { spellLawBaseline: e.spellLaw } : {}),
        addedIn: ADDED,
        tags: ['blood-price', 'trial'],
    };
}

/** The first Curse (plan/revamp/cards.md, T's text): grey, any die. Never a reward. */
const GREY_CURSE: Card = {
    id: CURSE_ID,
    name: 'Grey Curse',
    color: 'any',
    description: 'A dead card that holds a hand slot until played. It cannot be scrapped.',
    tier: 1, rank: 1, cardType: 'curse', targetType: 'self',
    program: {
        free: L('SACRIFICE 5', c => { c.sacrifice(5); }),
        paid: L('SACRIFICE 10. EXILE', c => { c.sacrifice(10); }, { exile: true }),
    },
    addedIn: ADDED,
    tags: ['blood-price', 'trial', 'curse'],
};

const LANE_CARDS: Card[] = ENTRIES.map(toCard);

/** The Blood Price lane: the 30 cards, and the 20-card test deck (revision 2, chosen by role). */
const BLOOD_PRICE_LANE: CardLane = Object.freeze({
    id: 'blood-price',
    name: 'Blood Price',
    cardIds: Object.freeze(LANE_CARDS.map(card => card.id)),
    // By role: 13 SACRIFICE sources; the payoffs they feed (Crimson Pact,
    // Callus, Nothing Wasted, the TETHER lines); WAIVE and the doubler behind them;
    // Transfusion and Brimming to pay the VITAE back. 7 red, 6 blue, 7 purple.
    testDeck: Object.freeze([
        'bp-p-01a', 'bp-e-06b', 'bp-e-08n', 'bp-p-09b', 'bp-e-09n', 'bp-p-10c', 'bp-m-02b',
        'bp-p-02a', 'bp-e-01n', 'bp-m-04n', 'bp-m-09a', 'bp-e-04c', 'bp-e-07b',
        'bp-e-05n', 'bp-e-02d', 'bp-e-10d', 'bp-e-03d', 'bp-p-08d', 'bp-p-05b', 'bp-m-08d',
    ]),
});

/** The Blood Price trial set. */
export const BLOOD_PRICE_SET: TrialSet = Object.freeze({
    id: 'blood-price',
    cards: Object.freeze([...LANE_CARDS, GREY_CURSE]),
    lanes: Object.freeze([BLOOD_PRICE_LANE]),
    // Blood for Blood's X cap rises 12, 15, 18, 21 (T, 2026-10-23).
    ruledCostGrowth: Object.freeze({ 'bp-e-08n': Object.freeze(['sacrificeX']) }),
});
