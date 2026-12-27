/**
 * Blacksmith encounter ("The Anvil") — engine types.
 *
 * The die-gear upgrade surface. The four dice are
 * permanent immutable 6-siders; ALL progression lives on the GEAR that drives
 * each die's face table + special payload. The blacksmith is where that gear
 * is HONED (add a mana face, −1 miss) and TEMPERED (upgrade a mana face to a
 * special face), and where variant gear pieces can be SWAPPED in (a payload
 * change IS a gear swap — no service keyword for it).
 *
 * Two-way like the hazard / rest / loot-cache minigames: the engine NEVER
 * reads `GameState`. The host passes an authored payload in — the starting
 * rail, the spendable budget, any offered variant gear — and applies the
 * outcome (the upgraded rail written to `Character.dieGear`, the bill paid)
 * when the visit is settled. Every transition is `(session, …) → session`;
 * invalid calls return the input unchanged; cap-violating or unaffordable
 * upgrades are refused LOUDLY (a refusal card), leaving the rail + budget
 * untouched.
 *
 * Everything bought is one entry in `work`, in the order it was done. The bill
 * and the outcome are both read off that list, and taking an entry back
 * restores what it changed, so the visit always equals one that did only what
 * is left on the list.
 *
 * The anvil also works one card a visit (Phase UP1e): the host passes the
 * deck's card ids, the engine names the copy to swap and the id it becomes,
 * and the host's `replaceCard` swaps it at the settle.
 */

import type { SeedInput } from '../seed';
import type { UpgradeableDieGear } from '../../Combat/combat.encounter.types';
import type { DieGearColor, DieGearRail } from '../../Character/dieGear.reducer';
import type { BlacksmithRngState } from './blacksmith.rng';
import type { IronOffer, IronTrade } from '../../Items/iron-trade';

export type { DieGearColor, DieGearRail };

/** The service verbs the anvil offers (§6 keywords, the gear swap, the card upgrade, the smith's iron). */
export type BlacksmithVerb = 'hone' | 'temper' | 'swap' | 'upgrade' | 'iron';

/** The one card a visit's upgrade changed: the copy swapped out and the id it becomes. */
export interface BlacksmithCardUpgrade {
    fromCardId: string;
    toCardId: string;
}

/**
 * One offered variant gear piece the player may swap in for its die. Authored
 * on the map-event payload (a witness reward, e.g. a richer-payload piece).
 * `id` is a stable handle the host maps back; `price` overrides the default
 * swap price when set.
 */
export interface BlacksmithVariantOffer {
    id: string;
    name: string;
    gear: UpgradeableDieGear;
    /** Per-offer price override, in shillings; falls back to the default swap price. */
    price?: number;
}

/** A refusal: the anvil said no to a work, and why. */
export interface BlacksmithCard {
    title: string;
    body: string;
    verb: BlacksmithVerb;
    /** The die asked for; null for a card upgrade or the iron, which work no die. */
    color: DieGearColor | null;
    /** Loud reason. */
    reason: string;
}

/** The verbs that work a die. */
export type BlacksmithDieVerb = Exclude<BlacksmithVerb, 'upgrade' | 'iron'>;

/** One thing done this visit and not yet paid for. */
export type BlacksmithWork =
    | {
        verb: BlacksmithDieVerb;
        color: DieGearColor;
        cost: number;
        /** The die's gear just before this work: what taking it back restores. */
        before: UpgradeableDieGear;
        /** The offer a SWAP took, so the work can be done again (`restoreBlacksmith`). */
        variantId?: string;
    }
    | { verb: 'upgrade'; cost: number; cardUpgrade: BlacksmithCardUpgrade }
    | { verb: 'iron'; cost: number; ironTrade: IronTrade };

/**
 * A bill left unpaid when the game was closed: the village node whose smith it
 * is, and the work on it. Saved beside the run; absent when nothing is owed.
 */
export interface UnpaidAnvil {
    nodeId: string;
    work: readonly BlacksmithWork[];
}

/** Which line of the bill: one for each die, one for the card, one for the iron. */
export type BlacksmithBillLineId = DieGearColor | 'card' | 'iron';

/** One line of the bill: what was done on it and what it comes to. */
export type BlacksmithBillLine =
    | {
        id: DieGearColor;
        cost: number;
        honed: number;
        tempered: number;
        swapped: number;
        /** The work its cross takes back. */
        last: { verb: BlacksmithDieVerb; cost: number };
    }
    | { id: 'card'; cost: number; cardUpgrade: BlacksmithCardUpgrade }
    | { id: 'iron'; cost: number; ironTrade: IronTrade };

/**
 * The paid ledger. The host writes `rail` to `Character.dieGear` and
 * deducts `spent` from the player's budget.
 */
export interface BlacksmithOutcome {
    rail: DieGearRail;
    /** Shillings spent on the die and card services; the iron's price rides on `ironTrade`. */
    spent: number;
    honed: number;
    tempered: number;
    swapped: number;
    /**
     * The card upgrade the host passes to `replaceCard`, or null when the
     * visit upgraded no card.
     */
    cardUpgrade: BlacksmithCardUpgrade | null;
    /**
     * The weapon trade the host passes to `applyIronTrade`, which charges its
     * price with the swap. Absent when the visit bought no iron.
     */
    ironTrade?: IronTrade;
}

export type BlacksmithPhase =
    | 'intro'        // the anvil, described
    | 'forging'      // choosing an upgrade (hone / temper / swap / card) or leaving
    | 'upgrade-pick' // choosing the one card to upgrade
    | 'iron-pick'    // choosing the weapon to hand the smith
    | 'iron-confirm' // both pieces named, nothing moved yet
    | 'card'         // a refusal is open
    | 'done';        // paid and closed

export interface BlacksmithSession {
    phase: BlacksmithPhase;
    /** The working rail — starts from the authored payload (or default). */
    rail: DieGearRail;
    /** Spendable resource left after the bill, in shillings (the mobile host
     *  maps this to `Character.currency` by default). */
    budget: number;
    /** What was done this visit, in order. */
    work: readonly BlacksmithWork[];
    /** Variant gear pieces on offer this visit (swap targets). */
    variants: readonly BlacksmithVariantOffer[];
    /** The deck's card ids going in (`buildCombatDeck` output). */
    deckCardIds: readonly string[];
    /** The distinct deck ids that can take one more upgrade — the picker's choices. */
    upgradableCardIds: readonly string[];
    card: BlacksmithCard | null;
    /** The smith's iron on offer; absent where this smith sells none. */
    iron?: IronOffer;
    /** The weapon picked for the trade, while it awaits the confirm. */
    ironGiven?: IronTrade['given'];
    /** The paid ledger, once the visit is settled. */
    outcome: BlacksmithOutcome | null;
    seed: SeedInput;
    rng: BlacksmithRngState;
}
