/**
 * Blacksmith encounter ("The Anvil") — Public API.
 *
 * The die-gear upgrade surface: HONE (add a mana face),
 * TEMPER (mana → special), gear SWAP, and one card UPGRADE a visit
 * (Phase UP1e), each priced in shillings
 * (`ANVIL_VERB_PRICING`). The engine is two-way like the
 * other minigames — it never reads `GameState`; the host passes the rail +
 * budget + variant offers and applies the upgraded rail to `Character.dieGear`
 * when the visit is settled. Everything bought waits on one bill (`billOf`)
 * until then, and any of it can be taken back (`undoBlacksmith`).
 *
 * The seeded RNG (`blacksmith.rng.ts`) is internal: the engine threads its
 * state but never draws from it, so nothing re-exports it.
 */

// ── Engine types ───────────────────────────────────────────────────────────
export type {
    BlacksmithVariantOffer,
    BlacksmithSession,
    BlacksmithCardUpgrade,
    BlacksmithBillLine,
    BlacksmithBillLineId,
    BlacksmithWork,
    UnpaidAnvil,
} from './blacksmith.types';

// ── Tuning ─────────────────────────────────────────────────────────────────
export { ANVIL_VERB_PRICING } from './blacksmith.engine';

// ── Witness variant gear (minimal, see module note) ─────────────────────────
export { BLACKSMITH_WITNESS_VARIANTS } from './blacksmith.content';

// ── Pure engine transitions ────────────────────────────────────────────────
export {
    createBlacksmithSession,
    beginBlacksmith,
    honeBlacksmith,
    temperBlacksmith,
    swapBlacksmith,
    chooseBlacksmithCardUpgrade,
    cancelBlacksmithCardUpgrade,
    pickBlacksmithCardUpgrade,
    blacksmithCardUpgradeRefusal,
    blacksmithIronRefusal,
    chooseBlacksmithIron,
    pickBlacksmithIronWeapon,
    cancelBlacksmithIron,
    confirmBlacksmithIron,
    continueBlacksmithCard,
    billOf,
    billTotal,
    undoBlacksmith,
    restoreBlacksmith,
    settleBlacksmith,
} from './blacksmith.engine';
