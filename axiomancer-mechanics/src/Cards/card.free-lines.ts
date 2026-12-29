/**
 * THE FREE-LINE FLOOR REPORT — a probe, never a gate.
 *
 * Plays every lane card's FREE line once in an EMPTY fight state and once in a
 * PRIMED one through the live engine (`playCombatCard`), records what the line
 * did, and flags two things for T to read beside a health ballot:
 *
 *   - NOTHING: the line did nothing in the empty state.
 *   - FLOOR: an unconditional line whose effect is no more than the best grey
 *     FREE line's (the yardstick is measured, not typed: DEAL, GUARD and the
 *     VULNERABLE that the three grey starters do at the same fighter) and whose
 *     printed text names no keyword of its family.
 *
 * It also lists every lane card whose FREE line does a different EFFECT from
 * its PAID line. Effects are the verbs a line calls on the program context
 * (`ProgramCtx`), so the same effect at another number or duration is not a
 * difference, a SACRIFICE, DISCARD or EXILE cost is not an effect, and a
 * keyword a line only reads (`ctx.q`) is not an effect.
 *
 * Nothing here fails on a flag: the report is read by a person.
 *
 * The EMPTY state: turn 1, full VITAE, no statuses on either side, nothing
 * dealt or taken, empty discard and EXILE, the played card alone in hand.
 * The PRIMED state: the foe holds 3 of every status a line reads (INFERNO,
 * BLIZZARD, STORM, FROZEN, MERCY) at three quarters of its VITAE; you hold half
 * your VITAE, 3 GUARD, 3 THORNS, 3 INFERNO on you alone, 3 VITAE lost, taken,
 * dealt and healed this turn, a Curse and three more cards in hand, and cards
 * in discard and EXILE for the lines that move them.
 */

import type { Card } from './types';
import type { ProgramCtx, ProgramQuery } from './card-program.types';
import { CARD_LANES, type CardLane } from './card.lanes';
import { cardLibrary, getCardById } from './cards.library';
import { createCharacter } from '../Character';
import { Sandbag_01 } from '../Enemy/enemy.library';
import { deepClone } from '../Utils';
import { setSeed } from '../Utils/rng';
import {
    initializeCombatEncounter, rollEncounterDice, playCombatCard, freeLineBlock, PROGRAM_KIT,
} from '../Combat/combat.engine';
import {
    initProgramLedger, programTurnStart, programPaySacrifice, type ProgramLedger,
} from '../Combat/combat.card-program';
import { freeDetailText } from '../Combat/combat.card-text';
import { programFaceText } from '../Combat/combat.cards';
import type { CombatEncounterState } from '../Combat/combat.encounter.types';

const SEED = 1;
const FOE_VITAE = 200;
/** The SACRIFICE a 🩸 Global is probed with. */
const PROBE_SACRIFICE = 3;
const PROBE_STATS = { heart: 5, body: 5, mind: 5 } as const;
const FILLER = 'grey-strike';
/** The library's own Curse (a trial set's), found by type so no set's id is named here. */
const CURSE: string | undefined = cardLibrary.find(c => c.cardType === 'curse')?.id;

export type ProbeKind = 'empty' | 'primed';

/** What a line changed, by key (non-zero entries only). */
export type ProbeChanges = Readonly<Record<string, number>>;

export interface LineOutcome {
    /** False when the engine refused the line (a printed condition, a floor). */
    readonly played: boolean;
    /** The refusal, when `played` is false. */
    readonly refused?: string;
    readonly changes: ProbeChanges;
    /** The changes in the card voice, or `nothing`, or `refused: why`. */
    readonly text: string;
}

export type FloorFlag = 'nothing-empty' | 'nothing-both' | 'at-or-under-grey';

export interface FreeLineRow {
    readonly laneId: string;
    readonly laneName: string;
    readonly cardId: string;
    readonly name: string;
    readonly cardType: Card['cardType'];
    readonly freeText: string;
    readonly paidText: string;
    readonly empty: LineOutcome;
    readonly primed: LineOutcome;
    /** The line reads the fight or carries a printed condition. */
    readonly conditional: boolean;
    readonly flags: readonly FloorFlag[];
    /** Effect keywords on the FREE line, cost verbs and reads left out. */
    readonly freeEffects: readonly string[];
    readonly paidEffects: readonly string[];
    /** A Global has one effect for both lines; it is out of the FREE-vs-PAID table. */
    readonly isGlobal: boolean;
}

export interface GreyYardstick {
    readonly deal: number;
    readonly guard: number;
    readonly vulnerablePct: number;
    readonly vulnerableTurns: number;
}

export interface FreeLineReport {
    readonly yardstick: GreyYardstick;
    readonly rows: readonly FreeLineRow[];
    /** Rows whose FREE line does a different effect from the PAID line. */
    readonly differs: readonly FreeLineRow[];
}

// ── The line recorder: effect verbs, and what a line reads ─────────────────

/** Verbs that are costs, not effects. */
const COST_VERBS: ReadonlySet<string> = new Set(['sacrifice', 'sacrificeX', 'discard', 'discardRandom', 'discardHand']);

/** The keyword each effect verb prints as. A verb not listed prints in capitals. */
const VERB_KEYWORD: Readonly<Record<string, string>> = Object.freeze({
    deal: 'DEAL', guard: 'GUARD', heal: 'HEAL', healNextTurn: 'HEAL', healToFull: 'HEAL',
    healsPlus: 'HEAL', healsTimes: 'HEAL', vulnerable: 'VULNERABLE', foeLoses: 'foe loses VITAE',
    tether: 'TETHER', leech: 'LEECH', empowerNextDeal: 'next DEAL', conviction: 'CONVICTION',
    addCurse: 'Curse', playCurseFromHandWaived: 'Curse', returnCurseFromDiscard: 'Curse', exileCurseFromHand: 'Curse',
    sacModifier: 'WAIVE', deathWard: 'death ward', drain: 'HEAL on hit',
    inferno: 'INFERNO', removeYourInferno: 'INFERNO', moveYourInferno: 'INFERNO',
    blizzard: 'BLIZZARD', spendBlizzard: 'BLIZZARD', storm: 'STORM', triggerStorm: 'STORM',
    doubleBlizzardAndStorm: 'BLIZZARD and STORM', swapElements: 'swap elements', stormGrowthMarker: 'STORM',
    draw: 'DRAW', thorns: 'THORNS', doubleThorns: 'THORNS', thornsDoubleWhileGuardHolds: 'THORNS',
    reflect: 'REFLECT', reflectOnAttack: 'REFLECT', holdGuard: 'GUARD holds',
    retrieve: 'RETRIEVE', unexileRandom: 'unEXILE', loseVitae: 'lose VITAE',
    radiance: 'RADIANCE', nextHealRadiance: 'RADIANCE', allHealsRadiance: 'RADIANCE', allHealsRadianceDouble: 'RADIANCE',
    mercy: 'MERCY', burstMercy: 'MERCY', tickMercy: 'MERCY', returnMercyCards: 'MERCY card back',
    maxVitae: 'max VITAE', clearDebuffs: 'clear debuffs', weakenNextAttack: 'weaken next attack',
});

/** The reads a line made, and the verbs it called, against one query. */
interface Recording {
    readonly verbs: ReadonlySet<string>;
    readonly reads: ReadonlySet<string>;
}

/**
 * Runs a line against a recording context: every method is a no-op that notes
 * its name and returns 0 (1 for a chosen SACRIFICE amount), and `q` is the
 * given query behind a proxy that notes each field read.
 */
function record(run: (c: ProgramCtx) => void, q: ProgramQuery): Recording {
    const verbs = new Set<string>();
    const reads = new Set<string>();
    const query = new Proxy(q, {
        get(target, prop) {
            reads.add(String(prop));
            return Reflect.get(target, prop);
        },
    });
    const ctx = new Proxy({}, {
        get(_t, prop) {
            if (prop === 'q') return query;
            return (..._args: unknown[]) => {
                verbs.add(String(prop));
                return prop === 'sacrificeX' ? 1 : 0;
            };
        },
    }) as ProgramCtx;
    run(ctx);
    return { verbs, reads };
}

/** A query with nothing happened: full VITAE, no statuses, nothing dealt or taken. */
const QUERY_EMPTY: ProgramQuery = Object.freeze({
    vitae: 50, maxVitae: 50, missing: 0, atHalf: false, takenLastTurn: 0, lostThisCombat: 0, lostThisRound: 0,
    cursesInHand: 0, cursesInDiscard: 0, foeInferno: 0, yourInferno: 0, blizzard: 0, storm: 0, frozen: false,
    elementsOnFoe: 0, handSize: 0, thorns: 0, reflect: 0, guard: 0, dealtThisTurn: 0, foeMercy: 0,
    foeHasMercy: false, foeAtMax: true, healedThisTurn: 0, belowHalf: false,
});

/** A query with every read primed (the state the probe builds, as numbers). */
const QUERY_PRIMED: ProgramQuery = Object.freeze({
    vitae: 25, maxVitae: 50, missing: 25, atHalf: true, takenLastTurn: 3, lostThisCombat: 3, lostThisRound: 3,
    cursesInHand: 1, cursesInDiscard: 1, foeInferno: 3, yourInferno: 3, blizzard: 3, storm: 3, frozen: true,
    elementsOnFoe: 3, handSize: 4, thorns: 3, reflect: 3, guard: 3, dealtThisTurn: 3, foeMercy: 3,
    foeHasMercy: true, foeAtMax: false, healedThisTurn: 3, belowHalf: false,
});

interface LineShape {
    readonly effects: readonly string[];
    readonly conditional: boolean;
}

/** A card's FREE or PAID line as effect keywords, and whether it reads the fight. */
function lineShape(card: Card, paid: boolean): LineShape {
    const p = card.program;
    if (p?.global) return { effects: [], conditional: false };
    if (p) {
        const line = paid ? p.paid : p.free;
        if (!line) return { effects: [], conditional: false };
        const verbs = new Set<string>();
        let read = line.requires !== undefined;
        for (const q of [QUERY_EMPTY, QUERY_PRIMED]) {
            const rec = record(line.run, q);
            rec.verbs.forEach(v => verbs.add(v));
            if (rec.reads.size > 0) read = true;
        }
        const keywords = [...verbs].filter(v => !COST_VERBS.has(v)).map(v => VERB_KEYWORD[v] ?? v.toUpperCase());
        return { effects: [...new Set(keywords)].sort(), conditional: read };
    }
    // A plain card: the FREE rider, or the PAID specials and effects.
    const out = new Set<string>();
    if (!paid) {
        if (card.free?.damage) out.add('DEAL');
        if (card.free?.guard) out.add('GUARD');
        if (card.free?.applyEffect) out.add(effectKeyword(card.free.applyEffect.effectId));
    } else {
        for (const m of card.specialMechanics ?? []) out.add(m.kind === 'deal' ? 'DEAL' : 'GUARD');
        for (const e of card.combatEffects ?? []) out.add(effectKeyword(e.effectId));
    }
    return { effects: [...out].sort(), conditional: false };
}

function effectKeyword(effectId: string): string {
    return effectId.replace(/^(debuff|buff)_/, '').toUpperCase();
}

// ── The probe state ─────────────────────────────────────────────────────────

const PROBE_UID = 'probe';

function probeRng(): () => number {
    let a = 0x9e3779b9;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** The fight the line is played in: see the file's header for the two states. */
export function probeState(cardId: string, kind: ProbeKind): CombatEncounterState {
    setSeed(SEED);
    const player = createCharacter({ name: 'Probe', level: 1, baseStats: { ...PROBE_STATS } });
    const foe = { ...deepClone(Sandbag_01), maxHealth: FOE_VITAE, health: FOE_VITAE, effects: [] };
    const opened = initializeCombatEncounter(player, foe, [cardId, ...Array(9).fill(FILLER)], SEED);
    const s = rollEncounterDice(opened, probeRng()).state;
    const primed = kind === 'primed';
    const curse = primed && CURSE !== undefined;
    const others = primed ? [FILLER, FILLER, FILLER, ...(curse ? [CURSE!] : [])] : [];
    const ledger: ProgramLedger = initProgramLedger();
    if (primed) {
        ledger.el = { ...ledger.el, infFoe: 3, infSelf: 3, blizzard: 3, storm: 3, frozen: true };
        ledger.spikes = { ...ledger.spikes, thorns: 3, upThorns: true };
        ledger.mercy = { total: 3, clock: 3 };
        ledger.lostThisCombat = 3;
        ledger.lostThisRound = 3;
        ledger.takenLastRound = 3;
        ledger.dealtThisTurn = 3;
        ledger.heals = { ...ledger.heals!, healed: 3 };
        ledger.exiled = [FILLER];
        ledger.mercyCards = [FILLER];
    }
    const maxVitae = s.player.maxHealth;
    return {
        ...s,
        player: { ...s.player, effects: [], health: primed ? Math.floor(maxVitae / 2) : maxVitae },
        enemy: { ...s.enemy, effects: [], health: primed ? Math.floor(FOE_VITAE * 0.75) : FOE_VITAE },
        hand: [{ uid: PROBE_UID, cardId }, ...others.map((id, i) => ({ uid: `o${i}`, cardId: id }))],
        drawPile: Array(6).fill(FILLER),
        discard: primed ? [FILLER, FILLER, ...(curse ? [CURSE!] : [])] : [],
        guard: primed ? 3 : 0,
        conviction: 0,
        spellsPlayedThisTurn: primed ? 1 : 0,
        program: ledger,
    };
}

// ── What a line did ─────────────────────────────────────────────────────────

/** Every number the probe reads off a fight, flat. */
function snapshot(s: CombatEncounterState): Record<string, number> {
    const l = s.program ?? initProgramLedger();
    const out: Record<string, number> = {
        foeVitae: s.enemy.health,
        vitae: s.player.health,
        maxVitae: s.player.maxHealth,
        guard: s.guard ?? 0,
        conviction: s.conviction,
        hand: s.hand.length,
        drawPile: s.drawPile.length,
        discard: s.discard.length,
        exiled: l.exiled.length,
        globals: l.globals.length,
        sacPaid: l.sacrificePaid,
        thorns: l.spikes.thorns,
        reflect: l.spikes.reflect,
        reflectOnAttack: l.spikes.reflectOnAttack ?? 0,
        thornsDouble: l.spikes.thornsDoubleRound ?? 0,
        guardHold: l.spikes.guardHoldRound ?? 0,
        infFoe: l.el.infShared + l.el.infFoe,
        infSelf: l.el.infSelf,
        blizzard: l.el.blizzard,
        storm: l.el.storm,
        frozen: l.el.frozen ? 1 : 0,
        mercy: l.mercy.total,
        mercyClock: l.mercy.clock,
        leech: l.leechPotency,
        tether: l.tetherUntil > 0 ? 1 : 0,
        nextDeal: l.nextDealBonus,
        pendingHeal: l.pendingHeal,
        waives: l.waives,
        nextDouble: l.nextDouble ? 1 : 0,
        nextTwice: l.nextTwice ? 1 : 0,
        drains: l.drains.length,
        deathWard: l.deathWardRound === null ? 0 : 1,
        attackLess: l.attackLess ?? 0,
        healsPlus: l.heals?.plus ?? 0,
        healsTimes: (l.heals?.times ?? 1) - 1,
        nextRadiance: l.heals?.nextRadiance ?? 0,
        allRadiance: l.heals?.allRadianceDouble || l.heals?.allRadiance ? 1 : 0,
        curses: s.hand.filter(h => h.cardId === CURSE).length,
        yourDebuffs: s.player.effects.length,
    };
    for (const e of s.enemy.effects) {
        out[`foe:${e.effectId}`] = (out[`foe:${e.effectId}`] ?? 0) + e.intensity;
        out[`foe:${e.effectId}:turns`] = Math.max(out[`foe:${e.effectId}:turns`] ?? 0, e.remainingDuration);
    }
    return out;
}

function delta(before: Record<string, number>, after: Record<string, number>): Record<string, number> {
    const out: Record<string, number> = {};
    for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) {
        const d = (after[k] ?? 0) - (before[k] ?? 0);
        if (d !== 0) out[k] = d;
    }
    return out;
}

function minus(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
    const out: Record<string, number> = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const d = (a[k] ?? 0) - (b[k] ?? 0);
        if (d !== 0) out[k] = d;
    }
    return out;
}

/** Keys that only record a play's own bookkeeping, never an effect. */
const BOOKKEEPING = new Set(['hand', 'globals', 'mercyClock']);

/** A change set in the card voice. */
export function describeChanges(c: ProbeChanges): string {
    const parts: string[] = [];
    const n = (k: string) => c[k] ?? 0;
    if (n('foeVitae') < 0) parts.push(`DEAL ${-n('foeVitae')}`);
    if (n('foeVitae') > 0) parts.push(`foe heals ${n('foeVitae')}`);
    const net = n('vitae') + n('sacPaid');
    if (n('sacPaid') > 0) parts.push(`SACRIFICE ${n('sacPaid')}`);
    if (net > 0) parts.push(`HEAL ${net}`);
    if (net < 0) parts.push(`lose ${-net} VITAE`);
    if (n('maxVitae') !== 0) parts.push(`max VITAE ${n('maxVitae') > 0 ? '+' : ''}${n('maxVitae')}`);
    if (n('guard') !== 0) parts.push(`GUARD ${n('guard') > 0 ? '' : '-'}${Math.abs(n('guard'))}`);
    if (n('conviction') !== 0) parts.push(`CONVICTION ${n('conviction')}`);
    for (const k of Object.keys(c).filter(x => x.startsWith('foe:') && !x.endsWith(':turns'))) {
        const id = k.slice(4);
        const turns = c[`${k}:turns`];
        const name = effectKeyword(id);
        const unit = id === 'debuff_vulnerable' ? '%' : '';
        parts.push(`${name} ${c[k]}${unit}${turns ? ` for ${turns} turn${turns === 1 ? '' : 's'}` : ''}`);
    }
    const pairs: [string, string][] = [
        ['thorns', 'THORNS'], ['reflect', 'REFLECT %'], ['reflectOnAttack', 'REFLECT on attack %'],
        ['infFoe', 'INFERNO on the foe'], ['infSelf', 'INFERNO on you'], ['blizzard', 'BLIZZARD'], ['storm', 'STORM'],
        ['mercy', 'MERCY'], ['leech', 'LEECH'], ['nextDeal', 'next DEAL'], ['pendingHeal', 'HEAL next turn'],
        ['waives', 'WAIVE'], ['attackLess', 'foe next attack less'], ['healsPlus', 'each HEAL +'],
        ['healsTimes', 'each HEAL extra x'], ['nextRadiance', 'next HEAL is RADIANCE'], ['curses', 'Curses in hand'],
        ['yourDebuffs', 'your debuffs'], ['exiled', 'EXILE'],
    ];
    for (const [k, label] of pairs) if (n(k) !== 0) parts.push(`${label} ${n(k) > 0 ? '+' : ''}${n(k)}`);
    const flags: [string, string][] = [
        ['frozen', 'FROZEN'], ['tether', 'TETHER on'], ['nextDouble', 'next SACRIFICE doubled'],
        ['nextTwice', 'next SACRIFICE counts twice'], ['drains', 'HEAL on hit'], ['deathWard', 'VITAE cannot go below 1'],
        ['thornsDouble', 'THORNS hit twice while GUARD holds'], ['guardHold', 'GUARD kept'], ['allRadiance', 'every HEAL is RADIANCE'],
    ];
    for (const [k, label] of flags) if (n(k) > 0) parts.push(label);
    const drawn = -n('drawPile');
    if (drawn > 0) parts.push(`DRAW ${drawn}`);
    if (n('discard') < 0) parts.push(`RETRIEVE ${-n('discard')}`);
    return parts.length ? parts.join(', ') : 'nothing';
}

/** True when the changes are only card movement and nothing the line did. */
function isNothing(c: ProbeChanges): boolean {
    return Object.keys(c).every(k => BOOKKEEPING.has(k));
}

/** Plays the card's FREE line once in a fresh state and reports what it did. */
export function playFreeLine(cardId: string, kind: ProbeKind): LineOutcome {
    const s = probeState(cardId, kind);
    const card = getCardById(cardId);
    const blocked = freeLineBlock(s, PROBE_UID);
    if (blocked) return { played: false, refused: blocked, changes: {}, text: `refused: ${blocked}` };
    const before = snapshot(s);
    const played = playCombatCard(s, { uid: PROBE_UID }, false, undefined, probeRng());
    const after = played.state;
    const isGlobal = card?.program?.global !== undefined;
    let changes: Record<string, number>;
    if (!isGlobal) {
        changes = delta(before, snapshot(after));
        // The played card left the hand for the discard.
        changes.hand = (changes.hand ?? 0) + 1;
        changes.discard = (changes.discard ?? 0) - 1;
    } else {
        changes = firedGlobal(s, after, card!.program!.global!.trigger);
    }
    for (const k of Object.keys(changes)) if (changes[k] === 0) delete changes[k];
    return { played: true, changes, text: describeChanges(changes) };
}

/**
 * A Global's line puts it in play; what it does is its trigger. Fires the
 * trigger once and subtracts the same firing without the Global, so the
 * remainder is the Global's own effect. A Curse trigger is not probed.
 */
function firedGlobal(
    before: CombatEncounterState, inPlay: CombatEncounterState, trigger: 'turn' | 'sac' | 'curse',
): Record<string, number> {
    if (trigger === 'curse') return {};
    const control = { ...before, hand: before.hand.filter(h => h.uid !== PROBE_UID) };
    const fire = (st: CombatEncounterState): CombatEncounterState => trigger === 'turn'
        ? programTurnStart(st, PROGRAM_KIT).state
        : programPaySacrifice(st, PROBE_SACRIFICE, 'probe', PROGRAM_KIT).state;
    const withG = delta(snapshot(inPlay), snapshot(fire(inPlay)));
    const without = delta(snapshot(control), snapshot(fire(control)));
    // A FREE Global counts down at a turn start; that bookkeeping is not an effect.
    delete withG.globals;
    delete without.globals;
    return minus(withG, without);
}

// ── The grey yardstick and the flags ────────────────────────────────────────

/** What the three grey starters' FREE lines do at the probe's fighter, best of each. */
export function greyYardstick(): GreyYardstick {
    const strike = playFreeLine('grey-strike', 'empty').changes;
    const ward = playFreeLine('grey-ward', 'empty').changes;
    const word = playFreeLine('grey-word', 'empty').changes;
    return {
        deal: Math.max(0, -(strike.foeVitae ?? 0), -(ward.foeVitae ?? 0), -(word.foeVitae ?? 0)),
        guard: Math.max(0, strike.guard ?? 0, ward.guard ?? 0, word.guard ?? 0),
        vulnerablePct: Math.max(0, strike['foe:debuff_vulnerable'] ?? 0, ward['foe:debuff_vulnerable'] ?? 0, word['foe:debuff_vulnerable'] ?? 0),
        vulnerableTurns: Math.max(0, strike['foe:debuff_vulnerable:turns'] ?? 0, ward['foe:debuff_vulnerable:turns'] ?? 0, word['foe:debuff_vulnerable:turns'] ?? 0),
    };
}

/** The keywords each family prints; a FREE line naming one is doing family work. */
export const FAMILY_KEYWORDS: Readonly<Record<string, readonly string[]>> = Object.freeze({
    'blood-price': ['SACRIFICE', 'LEECH', 'TETHER', 'WAIVE', 'CURSE'],
    defender: ['THORNS', 'REFLECT', 'RETRIEVE', 'DISCARD'],
    elementalist: ['INFERNO', 'BLIZZARD', 'STORM', 'FROZEN'],
    merciful: ['MERCY', 'RADIANCE', 'HEAL'],
});

/** The all-capitals words a printed line names. */
function namedKeywords(text: string): Set<string> {
    return new Set(text.match(/[A-Z]{3,}/g) ?? []);
}

/** Cost keys never count toward what a line gives. */
const COST_KEYS = new Set(['sacPaid']);

/** Whether the changes stay inside what the best grey FREE lines do. */
function withinGrey(c: ProbeChanges, g: GreyYardstick): boolean {
    for (const k of Object.keys(c)) {
        if (BOOKKEEPING.has(k) || COST_KEYS.has(k)) continue;
        if (k === 'foeVitae') { if (-c[k]! > g.deal) return false; continue; }
        if (k === 'guard') { if (c[k]! > g.guard) return false; continue; }
        if (k === 'vitae') { if (c[k]! + (c.sacPaid ?? 0) > 0) return false; continue; }
        if (k === 'foe:debuff_vulnerable') { if (c[k]! > g.vulnerablePct) return false; continue; }
        if (k === 'foe:debuff_vulnerable:turns') { if (c[k]! > g.vulnerableTurns) return false; continue; }
        return false;
    }
    return true;
}

function flagsFor(
    lane: CardLane, freeText: string, empty: LineOutcome, primed: LineOutcome, conditional: boolean, g: GreyYardstick,
): FloorFlag[] {
    const flags: FloorFlag[] = [];
    const nothingEmpty = !empty.played || isNothing(empty.changes);
    const nothingPrimed = !primed.played || isNothing(primed.changes);
    if (nothingEmpty && nothingPrimed) flags.push('nothing-both');
    else if (nothingEmpty) flags.push('nothing-empty');
    if (!nothingEmpty && !conditional && empty.played && withinGrey(empty.changes, g)) {
        const family = FAMILY_KEYWORDS[lane.id] ?? [];
        const named = namedKeywords(freeText);
        if (!family.some(k => named.has(k))) flags.push('at-or-under-grey');
    }
    return flags;
}

// ── The report ──────────────────────────────────────────────────────────────

function faceFree(card: Card): string {
    return card.program ? programFaceText(card).free : freeDetailText(card);
}

function facePaid(card: Card): string {
    return card.program ? programFaceText(card).paid : '';
}

/** The lanes whose cards the report lists: every lane but the grey office. */
export function reportLanes(lanes: readonly CardLane[] = CARD_LANES): CardLane[] {
    return lanes.filter(l => l.id !== 'grey');
}

/**
 * Probes every lane card. `lanes` defaults to the registry minus the grey
 * office (the grey starters are the yardstick, never rows).
 */
export function probeFreeLines(lanes: readonly CardLane[] = reportLanes()): FreeLineReport {
    const yardstick = greyYardstick();
    const rows: FreeLineRow[] = [];
    for (const lane of lanes) {
        for (const id of lane.cardIds) {
            const card = getCardById(id);
            if (!card) continue;
            const empty = playFreeLine(id, 'empty');
            const primed = playFreeLine(id, 'primed');
            const free = lineShape(card, false);
            const paid = lineShape(card, true);
            const freeText = faceFree(card);
            rows.push({
                laneId: lane.id, laneName: lane.name, cardId: id, name: card.name, cardType: card.cardType,
                freeText, paidText: facePaid(card), empty, primed,
                conditional: free.conditional,
                flags: flagsFor(lane, freeText, empty, primed, free.conditional, yardstick),
                freeEffects: free.effects, paidEffects: paid.effects,
                isGlobal: card.program?.global !== undefined,
            });
        }
    }
    const differs = rows.filter(r => !r.isGlobal && effectsDiffer(r));
    return { yardstick, rows, differs };
}

function effectsDiffer(r: Pick<FreeLineRow, 'freeEffects' | 'paidEffects'>): boolean {
    return r.freeEffects.join('|') !== r.paidEffects.join('|');
}

/** The effects only the FREE line has, and only the PAID line has. */
export function effectSplit(r: Pick<FreeLineRow, 'freeEffects' | 'paidEffects'>): { freeOnly: string[]; paidOnly: string[] } {
    return {
        freeOnly: r.freeEffects.filter(e => !r.paidEffects.includes(e)),
        paidOnly: r.paidEffects.filter(e => !r.freeEffects.includes(e)),
    };
}

const cell = (s: string): string => s.replace(/\|/g, '/').replace(/\n/g, ' ');

const FLAG_TEXT: Readonly<Record<FloorFlag, string>> = {
    'nothing-empty': 'NOTHING (empty state)',
    'nothing-both': 'NOTHING (empty and primed)',
    'at-or-under-grey': 'AT OR UNDER GREY',
};

/** The report as markdown: a header, one table per family, then the FREE-differs-from-PAID table. */
export function renderFreeLinesReport(report: FreeLineReport): string {
    const { rows, yardstick: g } = report;
    const lanes = [...new Set(rows.map(r => r.laneId))];
    const count = (flag: FloorFlag) => rows.filter(r => r.flags.includes(flag)).length;
    const twoLine = rows.filter(r => !r.isGlobal).length;
    const out: string[] = [
        '# FREE-line floor report',
        '',
        'Generated by `npm run free-lines -w axiomancer-mechanics`; do not edit by hand. A report, not a gate: no test fails on a flag.',
        '',
        `${rows.length} lane cards (${lanes.map(l => `${l} ${rows.filter(r => r.laneId === l).length}`).join(', ')}); `
        + `${rows.length - twoLine} are Globals (one effect for both lines), so ${twoLine} have two lines to compare. `
        + 'The three grey starters are the yardstick and are not rows.',
        '',
        '## How it was measured',
        '',
        '- The fighter is level 1 with heart, body and mind at 5 and nothing worn; the foe is a 200 VITAE practice dummy. Every number below is what the engine did at those stats.',
        '- **Empty state:** turn 1, full VITAE, no statuses on either side, nothing dealt or taken, empty discard and EXILE, the played card alone in hand.',
        '- **Primed state:** the foe holds 3 INFERNO, 3 BLIZZARD, 3 STORM, FROZEN and 3 MERCY at three quarters of its VITAE; you hold half your VITAE, 3 GUARD, 3 THORNS and 3 INFERNO on you alone, have lost, taken, dealt and healed 3 VITAE this turn, and hold a Curse and three more cards in hand with cards in discard and EXILE.',
        `- **Grey yardstick** (best of Blow, Ward and A Plain Word at the same fighter): DEAL ${g.deal}, GUARD ${g.guard}, VULNERABLE ${g.vulnerablePct}% for ${g.vulnerableTurns} turn${g.vulnerableTurns === 1 ? '' : 's'}.`,
        '- A Global\'s FREE line puts it in play; its row shows what its trigger does once (a turn start, or a SACRIFICE of 3), and a Curse trigger is not probed.',
        '- **NOTHING (empty state):** the line did nothing in the empty state (a refusal counts). **NOTHING (empty and primed):** it did nothing in either state.',
        '- **AT OR UNDER GREY:** an unconditional line (it reads nothing about the fight and has no printed condition) whose effect stays inside the grey yardstick, costs ignored, and whose printed text names no keyword of its family.',
        '',
        `Flags: ${count('nothing-empty') + count('nothing-both')} do nothing in the empty state (${count('nothing-both')} in both states); ${count('at-or-under-grey')} are at or under grey.`,
        '',
    ];
    for (const laneId of lanes) {
        const laneRows = rows.filter(r => r.laneId === laneId);
        out.push(`## ${laneRows[0]!.laneName}`, '', '| card | type | FREE line | empty state | primed state | flag |', '|---|---|---|---|---|---|');
        for (const r of laneRows) {
            out.push(`| ${cell(`${r.name} (${r.cardId})`)} | ${r.cardType} | ${cell(r.freeText)} | ${cell(r.empty.text)} | ${cell(r.primed.text)} | ${r.flags.map(f => FLAG_TEXT[f]).join('; ') || '-'} |`);
        }
        out.push('');
    }
    out.push(
        '## FREE line does a different effect from the PAID line',
        '',
        `${report.differs.length} of ${twoLine} cards. Effects are compared by keyword: the same effect at another number or duration, a SACRIFICE, DISCARD or EXILE cost, and a keyword a line only reads do not count. Globals are left out.`,
        '',
        '| lane | card | FREE | PAID | only on FREE | only on PAID |',
        '|---|---|---|---|---|---|',
    );
    for (const r of report.differs) {
        const split = effectSplit(r);
        out.push(`| ${cell(r.laneName)} | ${cell(`${r.name} (${r.cardId})`)} | ${cell(r.freeText)} | ${cell(r.paidText)} | ${split.freeOnly.join(', ') || '-'} | ${split.paidOnly.join(', ') || '-'} |`);
    }
    out.push('');
    return out.join('\n');
}

/** Convenience for the CLI: probe the live registry and render it. */
export function freeLinesMarkdown(): string {
    return renderFreeLinesReport(probeFreeLines());
}
