/**
 * Blacksmith encounter ("The Anvil") — content, tuning, and pure engine
 * transitions. Compact enough to live in one file.
 *
 * State machine:
 *
 *   intro ──beginBlacksmith──▶ forging ──hone/temper/swap/undo──▶ forging
 *                                 │
 *                                 ├──chooseBlacksmithCardUpgrade──▶ upgrade-pick ──pickBlacksmithCardUpgrade──▶ forging
 *                                 │                                     └──cancelBlacksmithCardUpgrade──▶ forging
 *                                 │
 *                                 ├──chooseBlacksmithIron──▶ iron-pick ──pickBlacksmithIronWeapon──▶ iron-confirm
 *                                 │                             │                                        │
 *                                 │                             └──cancelBlacksmithIron──▶ forging ◀─────┤
 *                                 │                                                 confirmBlacksmithIron┘
 *                                 │
 *                                 ├──(any verb it refuses)──▶ card ──continueBlacksmithCard──▶ forging
 *                                 │
 *                                 └──settleBlacksmith──▶ done
 *
 * The engine NEVER reads `GameState`. The host passes the authored payload —
 * the starting rail, the spendable budget, offered variant gear — and applies
 * the outcome (upgraded rail + bill paid) when the visit is settled. Cap
 * authority is the shared `validateDieGear` (the SAME check the character-side
 * reducer uses), so a cap-violating upgrade is refused identically here and in
 * the reducer. Refusals are LOUD (a refusal card) and leave the rail + budget
 * untouched.
 *
 * Nothing is final until the settle. Each thing bought is one entry of
 * `session.work`; `billOf` reads the list as lines and `undoBlacksmith` takes
 * back the last entry on one of them.
 *
 * The card upgrade (Phase UP1e) works one card a visit: the engine names the
 * copy and the id it becomes (`nextUpgradeId`), and the host's `replaceCard`
 * swaps it, the same split as the rest site's upgrade.
 *
 * Prices are in SHILLINGS. Access is a directly-authored `blacksmith`
 * MapEvent node (`MapEvents/types.ts`), priced by these per-verb tiers.
 * The mobile host maps `budget` to
 * `Character.currency` by default.
 */

import { seedRng } from './blacksmith.rng';
import type { SeedInput } from '../seed';
import {
    DIE_GEAR_COLORS,
    validateDieGear,
    concreteDefaultRail,
    type DieGearColor,
    type DieGearRail,
} from '../../Character/dieGear.reducer';
import type { UpgradeableDieGear } from '../../Combat/combat.encounter.types';
import { nextUpgradeId, upgradableCardIds } from '../../Cards/card-upgrades';
import { getEquipmentPieceById } from '../../Items/equipment.library';
import type { IronOffer } from '../../Items/iron-trade';
import type {
    BlacksmithBillLine,
    BlacksmithBillLineId,
    BlacksmithCard,
    BlacksmithDieVerb,
    BlacksmithOutcome,
    BlacksmithSession,
    BlacksmithVariantOffer,
    BlacksmithVerb,
    BlacksmithWork,
} from './blacksmith.types';

// ---------------------------------------------------------------------------
// Tuning
// ---------------------------------------------------------------------------

/**
 * Upgrade prices in shillings, set against a full Breakwater walk's guaranteed
 * 296 shillings (`BREAKWATER_SHILLINGS_FLOOR`: 44 from the five loot caches plus
 * 252 in fight, elite and boss wages; hazard purses are upside, not floor).
 * The prices were sized when that figure was thought to be 26 and stay as set;
 * a single anvil visit (hone + temper + swap once each = 16) still leaves room
 * for shop wares,
 * while HONE < TEMPER < SWAP keeps the ordering (a full gear
 * swap costs more than one face upgrade).
 */
export const ANVIL_VERB_PRICING = Object.freeze({
    /** HONE (add a mana face, −1 miss). */
    hone: 3,
    /** TEMPER (upgrade a mana face to a special face). */
    temper: 5,
    /** SWAP (replace a die's gear with an offered variant). */
    swap: 8,
    /** UPGRADE one owned card, once per visit; the TEMPER price (UP1 brief). */
    upgrade: 5,
});

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------

/**
 * Builds the anvil session from the authored payload. `rail` is the player's
 * current die gear (a host without one may pass a default rail via
 * `concreteDefaultRail()`); `budget` is the spendable resource; `variants` are
 * the swap offers; `deckCardIds` is the deck the card upgrade picks from
 * (`buildCombatDeck` output; empty means no card can be upgraded); `iron` is
 * the node's smith's offer (`ironOfferFor`), absent where he sells none. RNG is
 * seeded and threaded but untouched by the deterministic upgrade transitions.
 */
export function createBlacksmithSession(
    seed: SeedInput,
    rail: DieGearRail,
    budget: number,
    variants: readonly BlacksmithVariantOffer[] = [],
    deckCardIds: readonly string[] = [],
    iron: IronOffer | null = null,
): BlacksmithSession {
    return {
        phase: 'intro',
        rail: cloneRail(rail),
        budget: Math.max(0, budget),
        work: [],
        variants: variants.map(v => ({ ...v, gear: { ...v.gear } })),
        deckCardIds: deckCardIds.slice(),
        upgradableCardIds: upgradableCardIds(deckCardIds),
        card: null,
        ...(iron ? { iron: { ...iron, weapons: iron.weapons.map(w => ({ ...w })) } } : {}),
        outcome: null,
        seed,
        rng: seedRng(seed),
    };
}

function cloneRail(rail: DieGearRail): DieGearRail {
    const out = concreteDefaultRail();
    (Object.keys(out) as DieGearColor[]).forEach(c => {
        if (rail[c]) out[c] = { ...rail[c] };
    });
    return out;
}

/** intro → forging. */
export function beginBlacksmith(s: BlacksmithSession): BlacksmithSession {
    if (s.phase !== 'intro') return s;
    return { ...s, phase: 'forging' };
}

// ---------------------------------------------------------------------------
// Forging (the upgrade verbs)
// ---------------------------------------------------------------------------

function refusalCard(
    verb: BlacksmithVerb,
    color: DieGearColor | null,
    reason: string,
): BlacksmithCard {
    return {
        title: 'THE ANVIL REFUSES',
        body: `The smith sets the hammer down. "${reason}."`,
        verb,
        color,
        reason,
    };
}

/** Puts one finished work on the bill and holds its price from the budget. */
function withWork(s: BlacksmithSession, work: BlacksmithWork): BlacksmithSession {
    return { ...s, budget: s.budget - work.cost, work: [...s.work, work], phase: 'forging' };
}

/**
 * Applies a validated upgrade: writes `gear` into the rail and puts the work
 * on the bill. Assumes the caller has already validated caps + affordability.
 */
function applyUpgrade(
    s: BlacksmithSession,
    verb: BlacksmithDieVerb,
    color: DieGearColor,
    gear: UpgradeableDieGear,
    cost: number,
    variantId?: string,
): BlacksmithSession {
    const rail: DieGearRail = { ...s.rail, [color]: gear };
    return withWork({ ...s, rail }, {
        verb, color, cost, before: { ...s.rail[color] }, ...(variantId ? { variantId } : {}),
    });
}

/** Guard shared by every verb: must be forging, and must afford the price. */
function refuseUnaffordable(
    s: BlacksmithSession,
    verb: BlacksmithVerb,
    color: DieGearColor,
    price: number,
): BlacksmithSession | null {
    if (price > s.budget) {
        return {
            ...s,
            phase: 'card',
            card: refusalCard(verb, color, `you can't cover the ${price} it costs`),
        };
    }
    return null;
}

/**
 * HONE a die on the bench: add a mana face (−1 miss). Refused loudly at the
 * 1-miss floor (whiff is never forgeable away) or when unaffordable.
 */
export function honeBlacksmith(s: BlacksmithSession, color: DieGearColor): BlacksmithSession {
    if (s.phase !== 'forging') return s;
    const gear = s.rail[color];
    const price = ANVIL_VERB_PRICING.hone;
    const unaffordable = refuseUnaffordable(s, 'hone', color, price);
    if (unaffordable) return unaffordable;

    const candidate: UpgradeableDieGear = { ...gear, manaFaces: gear.manaFaces + 1 };
    const reason = validateDieGear(candidate, color);
    if (reason) return { ...s, phase: 'card', card: refusalCard('hone', color, reason) };
    return applyUpgrade(s, 'hone', color, candidate, price);
}

/**
 * TEMPER a die on the bench: upgrade a mana face to a special face
 * (+1 special, −1 mana). Refused loudly above the special cap, with no mana
 * face to spend, or when unaffordable.
 */
export function temperBlacksmith(s: BlacksmithSession, color: DieGearColor): BlacksmithSession {
    if (s.phase !== 'forging') return s;
    const gear = s.rail[color];
    const price = ANVIL_VERB_PRICING.temper;
    const unaffordable = refuseUnaffordable(s, 'temper', color, price);
    if (unaffordable) return unaffordable;

    if (gear.manaFaces < 1) {
        return { ...s, phase: 'card', card: refusalCard('temper', color, 'no mana face to upgrade') };
    }
    const candidate: UpgradeableDieGear = {
        ...gear,
        specialFaces: gear.specialFaces + 1,
        manaFaces: gear.manaFaces - 1,
    };
    const reason = validateDieGear(candidate, color);
    if (reason) return { ...s, phase: 'card', card: refusalCard('temper', color, reason) };
    return applyUpgrade(s, 'temper', color, candidate, price);
}

/**
 * SWAP in an offered variant gear piece for its die. The
 * variant's `dieColor` decides the target; refused loudly on an unknown offer,
 * an illegal table, or when unaffordable.
 */
export function swapBlacksmith(s: BlacksmithSession, variantId: string): BlacksmithSession {
    if (s.phase !== 'forging') return s;
    const offer = s.variants.find(v => v.id === variantId);
    if (!offer) return s; // unknown offer — invalid call, silent no-op.

    const color = offer.gear.dieColor as DieGearColor;
    const gear = { ...offer.gear };
    const price = offer.price ?? ANVIL_VERB_PRICING.swap;
    const unaffordable = refuseUnaffordable(s, 'swap', color, price);
    if (unaffordable) return unaffordable;

    const reason = validateDieGear(gear, color);
    if (reason) return { ...s, phase: 'card', card: refusalCard('swap', color, reason) };
    return applyUpgrade(s, 'swap', color, gear, price, offer.id);
}

// ---------------------------------------------------------------------------
// The card upgrade (Phase UP1e)
// ---------------------------------------------------------------------------

/**
 * Why the card upgrade can't be taken right now, or null when it can. The
 * one authority for the refusal card and a host's greyed offer: once a
 * visit, something to upgrade, and the price covered.
 */
export function blacksmithCardUpgradeRefusal(s: BlacksmithSession): string | null {
    if (s.work.some(w => w.verb === 'upgrade')) return 'one card a visit, and that one is done';
    if (s.upgradableCardIds.length === 0) return 'nothing you carry can take another upgrade';
    const price = ANVIL_VERB_PRICING.upgrade;
    if (price > s.budget) return `you can't cover the ${price} it costs`;
    return null;
}

/**
 * forging → upgrade-pick, or → card with a loud refusal when the visit's
 * upgrade is spent, no card can take one, or the price can't be covered.
 * Nothing is charged until a card is picked.
 */
export function chooseBlacksmithCardUpgrade(s: BlacksmithSession): BlacksmithSession {
    if (s.phase !== 'forging') return s;
    const reason = blacksmithCardUpgradeRefusal(s);
    if (reason) return { ...s, phase: 'card', card: refusalCard('upgrade', null, reason) };
    return { ...s, phase: 'upgrade-pick' };
}

/** upgrade-pick → forging. Backs out of the picker; nothing is charged. */
export function cancelBlacksmithCardUpgrade(s: BlacksmithSession): BlacksmithSession {
    if (s.phase !== 'upgrade-pick') return s;
    return { ...s, phase: 'forging' };
}

/**
 * upgrade-pick → forging. Only a card actually offered (`upgradableCardIds`) is
 * a valid pick; anything else is a silent no-op, the rest site's contract.
 * Puts the copy and the id it becomes on the bill; the real `replaceCard`
 * call is the host's, at the settle.
 */
export function pickBlacksmithCardUpgrade(s: BlacksmithSession, cardId: string): BlacksmithSession {
    if (s.phase !== 'upgrade-pick') return s;
    if (!s.upgradableCardIds.includes(cardId)) return s;
    const toCardId = nextUpgradeId(cardId);
    if (toCardId === undefined) return s;
    const reason = blacksmithCardUpgradeRefusal(s);
    if (reason) return { ...s, phase: 'card', card: refusalCard('upgrade', null, reason) };

    return withWork(s, {
        verb: 'upgrade',
        cost: ANVIL_VERB_PRICING.upgrade,
        cardUpgrade: { fromCardId: cardId, toCardId },
    });
}

// ---------------------------------------------------------------------------
// The smith's iron
// ---------------------------------------------------------------------------

/**
 * Why the smith's iron can't be traded for right now, or null when it can; a
 * smith with none refuses too.
 */
export function blacksmithIronRefusal(s: BlacksmithSession): string | null {
    if (!s.iron) return 'no iron is sold here';
    if (s.work.some(w => w.verb === 'iron')) return 'one iron a visit';
    if (s.iron.carried) return 'you already carry this piece';
    if (s.iron.weapons.length === 0) return 'no weapon to hand over';
    if (s.iron.price > s.budget) return `you can't cover the ${s.iron.price} it costs`;
    return null;
}

function refuseIron(s: BlacksmithSession, reason: string): BlacksmithSession {
    const { ironGiven: _dropped, ...rest } = s;
    return { ...rest, phase: 'card', card: refusalCard('iron', null, reason) };
}

/**
 * forging → iron-pick, or → card with a loud refusal. A silent no-op where the
 * smith sells no iron.
 */
export function chooseBlacksmithIron(s: BlacksmithSession): BlacksmithSession {
    if (s.phase !== 'forging' || !s.iron) return s;
    const reason = blacksmithIronRefusal(s);
    return reason ? refuseIron(s, reason) : { ...s, phase: 'iron-pick' };
}

/** iron-pick → iron-confirm. Only a weapon the offer lists is a valid pick. */
export function pickBlacksmithIronWeapon(
    s: BlacksmithSession,
    weaponId: string,
    worn: boolean,
): BlacksmithSession {
    if (s.phase !== 'iron-pick') return s;
    if (!s.iron?.weapons.some(w => w.weaponId === weaponId && w.worn === worn)) return s;
    return { ...s, phase: 'iron-confirm', ironGiven: { weaponId, worn } };
}

/** iron-pick or iron-confirm → forging. Nothing is charged or handed over. */
export function cancelBlacksmithIron(s: BlacksmithSession): BlacksmithSession {
    if (s.phase !== 'iron-pick' && s.phase !== 'iron-confirm') return s;
    const { ironGiven: _dropped, ...rest } = s;
    return { ...rest, phase: 'forging' };
}

/**
 * iron-confirm → forging. Puts the trade on the bill and holds its price; the
 * swap and the charge are the host's `applyIronTrade`, at the settle.
 */
export function confirmBlacksmithIron(s: BlacksmithSession): BlacksmithSession {
    if (s.phase !== 'iron-confirm' || !s.iron || !s.ironGiven) return s;
    const reason = blacksmithIronRefusal(s);
    if (reason) return refuseIron(s, reason);
    const { pieceId, price } = s.iron;
    if (!getEquipmentPieceById(pieceId)) return s;
    const { ironGiven, ...rest } = s;
    return withWork(rest, { verb: 'iron', cost: price, ironTrade: { pieceId, price, given: ironGiven } });
}

// ---------------------------------------------------------------------------
// The bill
// ---------------------------------------------------------------------------

/** The bill line a work stands on. */
function lineIdOf(work: BlacksmithWork): BlacksmithBillLineId {
    if (work.verb === 'upgrade') return 'card';
    if (work.verb === 'iron') return 'iron';
    return work.color;
}

/** The bill's line order: the dice in rail order, then the card, then the iron. */
const BILL_ORDER: readonly BlacksmithBillLineId[] = Object.freeze([...DIE_GEAR_COLORS, 'card', 'iron']);

/** One line's works read as one entry; null when nothing was done on it. */
function billLine(works: readonly BlacksmithWork[]): BlacksmithBillLine | null {
    const last = works[works.length - 1];
    if (!last) return null;
    const cost = works.reduce((sum, w) => sum + w.cost, 0);
    if (last.verb === 'upgrade') return { id: 'card', cost, cardUpgrade: last.cardUpgrade };
    if (last.verb === 'iron') return { id: 'iron', cost, ironTrade: last.ironTrade };
    const count = (verb: BlacksmithDieVerb) => works.filter(w => w.verb === verb).length;
    return {
        id: last.color,
        cost,
        honed: count('hone'),
        tempered: count('temper'),
        swapped: count('swap'),
        last: { verb: last.verb, cost: last.cost },
    };
}

/**
 * The unpaid bill: one line for each die worked, one for the card, one for the
 * iron, so six at most. Empty when nothing was bought.
 */
export function billOf(s: BlacksmithSession): BlacksmithBillLine[] {
    return BILL_ORDER.flatMap(id => billLine(s.work.filter(w => lineIdOf(w) === id)) ?? []);
}

/** What the bill comes to, in shillings. */
export function billTotal(s: BlacksmithSession): number {
    return s.work.reduce((sum, w) => sum + w.cost, 0);
}

/**
 * Takes back the last work on one line of the bill, and its shillings. A die's
 * line goes back one work at a time; the card's and the iron's hold one work,
 * so they go whole. A line with nothing on it is a silent no-op.
 */
export function undoBlacksmith(s: BlacksmithSession, line: BlacksmithBillLineId): BlacksmithSession {
    if (s.phase !== 'forging') return s;
    const at = s.work.map(lineIdOf).lastIndexOf(line);
    const undone = s.work[at];
    if (!undone) return s;
    return {
        ...s,
        budget: s.budget + undone.cost,
        work: s.work.filter((_, i) => i !== at),
        ...('before' in undone ? { rail: { ...s.rail, [undone.color]: { ...undone.before } } } : {}),
    };
}

/** Does one saved work again through its own verb; the session itself when it no longer goes. */
function redo(s: BlacksmithSession, work: BlacksmithWork): BlacksmithSession {
    const done = ((): BlacksmithSession => {
        switch (work.verb) {
            case 'hone': return honeBlacksmith(s, work.color);
            case 'temper': return temperBlacksmith(s, work.color);
            case 'swap': return swapBlacksmith(s, work.variantId ?? '');
            case 'upgrade':
                return pickBlacksmithCardUpgrade(chooseBlacksmithCardUpgrade(s), work.cardUpgrade.fromCardId);
            case 'iron': {
                const { weaponId, worn } = work.ironTrade.given;
                return confirmBlacksmithIron(pickBlacksmithIronWeapon(chooseBlacksmithIron(s), weaponId, worn));
            }
        }
    })();
    return done.phase === 'forging' ? done : s;
}

/**
 * Puts a saved bill's work back on a fresh visit, in the order it was done. Each
 * work goes through the verb that first did it, so the bill can never hold more
 * than the purse, the dice and the deck allow now; one that no longer goes is
 * left off.
 */
export function restoreBlacksmith(s: BlacksmithSession, work: readonly BlacksmithWork[]): BlacksmithSession {
    return work.reduce(redo, s);
}

// ---------------------------------------------------------------------------
// The refusal and the way out
// ---------------------------------------------------------------------------

/** card → forging. Acknowledges a refusal. */
export function continueBlacksmithCard(s: BlacksmithSession): BlacksmithSession {
    if (s.phase !== 'card' || s.card === null) return s;
    return { ...s, phase: 'forging', card: null };
}

/**
 * forging → done. Pays the bill and closes the visit in one step: the host
 * writes `outcome` to the player. An empty bill settles for nothing.
 */
export function settleBlacksmith(s: BlacksmithSession): BlacksmithSession {
    if (s.phase !== 'forging') return s;
    const count = (verb: BlacksmithDieVerb) => s.work.filter(w => w.verb === verb).length;
    const upgrade = s.work.find(w => w.verb === 'upgrade');
    const iron = s.work.find(w => w.verb === 'iron');
    const outcome: BlacksmithOutcome = {
        rail: cloneRail(s.rail),
        spent: billTotal(s) - (iron?.cost ?? 0),
        honed: count('hone'),
        tempered: count('temper'),
        swapped: count('swap'),
        cardUpgrade: upgrade?.cardUpgrade ?? null,
        ...(iron ? { ironTrade: iron.ironTrade } : {}),
    };
    return { ...s, phase: 'done', outcome };
}
