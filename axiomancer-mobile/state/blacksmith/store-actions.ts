/**
 * Blacksmith encounter ("The Anvil") — store action glue.
 *
 * The pure engine lives in `axiomancer-mechanics` (World/Blacksmith);
 * these wrappers thread its die-gear upgrade session through the mobile
 * `blacksmith` slice. Two-way like the loot-cache / rest minigames: the
 * engine NEVER reads `GameState`. The slice seeds the session from the
 * player's current rail (`player.dieGear`, materialised to a concrete
 * rail) and the player's spendable currency (the PLACEHOLDER budget unit
 * the host maps to ◆/souls). Everything bought waits on the session's bill,
 * line by line, and any of it can be taken back; the one way out
 * (`settleBlacksmithAction`) pays it, writes `outcome.rail` back to
 * `Character.dieGear` and closes the visit (the wallet floors at 0 — the
 * anvil charges, it never indebts).
 *
 * A bill at a village's smith is saved after each work (`unpaidAnvil`), so
 * closing the game keeps it; `restoreUnpaidAnvilAction` puts it back on the smith's
 * bench on the next load.
 *
 * Cap-violating OR unaffordable upgrades are refused LOUDLY by the engine
 * (a refusal card, rail + budget untouched); the slice just relays them.
 *
 * The anvil also upgrades one card a visit (Phase UP1e): the session is
 * seeded with the deck (`buildCombatDeck`), and the settle swaps the one
 * picked copy through `replaceCard`, the rest site's split.
 *
 * At a smith who sells his own iron the session is also seeded with
 * `ironOfferFor`, and the settle swaps and charges through `applyIronTrade`.
 */

import type { GameState } from '@mechanics';
import {
    createBlacksmithSession,
    beginBlacksmith as engineBegin,
    honeBlacksmith as engineHone,
    temperBlacksmith as engineTemper,
    swapBlacksmith as engineSwap,
    continueBlacksmithCard as engineContinueCard,
    undoBlacksmith as engineUndo,
    restoreBlacksmith as engineRestore,
    settleBlacksmith as engineSettle,
    chooseBlacksmithCardUpgrade as engineChooseCardUpgrade,
    cancelBlacksmithCardUpgrade as engineCancelCardUpgrade,
    pickBlacksmithCardUpgrade as enginePickCardUpgrade,
    chooseBlacksmithIron as engineChooseIron,
    pickBlacksmithIronWeapon as enginePickIronWeapon,
    cancelBlacksmithIron as engineCancelIron,
    confirmBlacksmithIron as engineConfirmIron,
    applyIronTrade,
    ironOfferFor,
    buildCombatDeck,
    concreteDefaultRail,
    replaceCard,
    DIE_GEAR_COLORS,
} from '@mechanics';
import type {
    BlacksmithBillLineId,
    BlacksmithSession,
    BlacksmithVariantOffer,
    DieGearColor,
    DieGearRail,
} from '@mechanics';
import { resolveMinigameSeed } from '../minigame-seeds';
import { recordDeckUpgrade, recordNodeResolved } from '../run-log';
import { EMPTY_BLACKSMITH_SLICE, type AppStore } from '../store';

/**
 * Dev/test seed override (`globalThis.__AXM_BLACKSMITH_SEED__`),
 * mirroring the hazard/cache/rest hooks. The upgrade transitions are
 * deterministic, so the seed only threads the (unused) RNG.
 */
declare global {
    // eslint-disable-next-line no-var
    var __AXM_BLACKSMITH_SEED__: number | undefined;
}

function setSession(store: AppStore, session: BlacksmithSession | null): void {
    const prev = store.getState().blacksmith ?? EMPTY_BLACKSMITH_SLICE;
    store.setState({ blacksmith: { ...prev, session } });
}

/** The village underfoot, open now, when it has a smith; null at an anvil with no village round it. */
function smithyHere(store: AppStore): { nodeId: string; variants: readonly BlacksmithVariantOffer[] } | null {
    const state = store.getState();
    const event = state.event?.pending?.event;
    const nodeId = (state as unknown as GameState).world?.currentMap?.currentNode;
    return event?.kind === 'village' && event.anvil && nodeId
        ? { nodeId, variants: event.anvil.variants ?? [] }
        : null;
}

/** Writes the run to its slot; a failed write never strands the player at the anvil. */
function persist(store: AppStore): void {
    try {
        store.getState().save();
    } catch {
        // The visit goes on; the next work writes again.
    }
}

/** Sets the session a work or an undo gave, and saves the bill when it changed. */
function setWorked(store: AppStore, session: BlacksmithSession): void {
    const before = store.getState().blacksmith?.session?.work;
    setSession(store, session);
    if (session.work === before) return;
    const smithy = smithyHere(store);
    if (!smithy) return;
    store.setState({
        unpaidAnvil: session.work.length > 0 ? { nodeId: smithy.nodeId, work: session.work } : undefined,
    } as never);
    persist(store);
}

/** Materialise the player's current die-gear into a full concrete rail. */
function playerRail(state: GameState): DieGearRail {
    const rail = concreteDefaultRail();
    const worn = state.player?.dieGear;
    if (worn) {
        for (const color of DIE_GEAR_COLORS) {
            const gear = worn[color];
            if (gear) rail[color] = { ...gear };
        }
    }
    return rail;
}

export interface BeginBlacksmithOptions {
    /** Variant gear pieces on offer this visit (swap targets). */
    variants?: readonly BlacksmithVariantOffer[];
    /**
     * Spendable budget for the visit. Defaults to the player's currency
     * (the wallet the settle deducts from — keeps affordability honest).
     */
    budget?: number;
    seed?: number;
}

/**
 * Start a blacksmith visit from the player's current rail + wallet, already in
 * the `forging` phase (no intro step).
 * Returns false if one is already open (one anvil at a time).
 */
export function beginBlacksmithAction(store: AppStore, options: BeginBlacksmithOptions = {}): boolean {
    const gameState = store.getState() as unknown as GameState;
    if (store.getState().blacksmith?.session) return false;

    const seed = resolveMinigameSeed(
        'blacksmith',
        options.seed,
        globalThis.__AXM_BLACKSMITH_SEED__,
    );
    const rail = playerRail(gameState);
    const budget = options.budget ?? gameState.player?.currency ?? 0;
    const variants = options.variants ?? [];
    const deck = gameState.player ? buildCombatDeck(gameState.player) : [];
    const nodeId = gameState.world?.currentMap?.currentNode;
    const iron = gameState.player && nodeId ? ironOfferFor(gameState.player, nodeId) : null;

    store.setState({
        blacksmith: {
            // The forge opens straight onto the work screen (168.5): the
            // engine's `intro` phase is stepped past here, so no screen ever
            // shows it. The engine itself still starts in `intro`.
            session: engineBegin(createBlacksmithSession(seed, rail, budget, variants, deck, iron)),
        },
    });
    return true;
}

/**
 * intro → forging. A visit now opens already forging (`beginBlacksmithAction`),
 * so this is a no-op on a live visit; kept for the dev skip and the sim.
 */
export function startBlacksmithForgingAction(store: AppStore): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setSession(store, engineBegin(s));
}

/** HONE a die (add a mana face): onto the bill, or a loud refusal. */
export function honeBlacksmithAction(store: AppStore, color: DieGearColor): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setWorked(store, engineHone(s, color));
}

/** TEMPER a die (mana face → special face): onto the bill, or a loud refusal. */
export function temperBlacksmithAction(store: AppStore, color: DieGearColor): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setWorked(store, engineTemper(s, color));
}

/** SWAP an offered variant gear piece in for its die: onto the bill, or a loud refusal. */
export function swapBlacksmithAction(store: AppStore, variantId: string): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setWorked(store, engineSwap(s, variantId));
}

/** Open the card upgrade's picker: forging → upgrade-pick (or a loud refusal card). */
export function chooseBlacksmithCardUpgradeAction(store: AppStore): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setSession(store, engineChooseCardUpgrade(s));
}

/** Back out of the card picker: upgrade-pick → forging, nothing charged. */
export function cancelBlacksmithCardUpgradeAction(store: AppStore): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setSession(store, engineCancelCardUpgrade(s));
}

/** Upgrade the picked card: upgrade-pick → forging, onto the bill. Must be one of `upgradableCardIds`. */
export function pickBlacksmithCardUpgradeAction(store: AppStore, cardId: string): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setWorked(store, enginePickCardUpgrade(s, cardId));
}

/** Ask for the smith's iron: forging → iron-pick (or a loud refusal card). */
export function chooseBlacksmithIronAction(store: AppStore): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setSession(store, engineChooseIron(s));
}

/** Pick the weapon to hand over: iron-pick → iron-confirm. */
export function pickBlacksmithIronWeaponAction(store: AppStore, weaponId: string, worn: boolean): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setSession(store, enginePickIronWeapon(s, weaponId, worn));
}

/** Back out of the trade: iron-pick or iron-confirm → forging, nothing moved. */
export function cancelBlacksmithIronAction(store: AppStore): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setSession(store, engineCancelIron(s));
}

/** Agree the trade: iron-confirm → forging, onto the bill. The swap itself waits for the settle. */
export function confirmBlacksmithIronAction(store: AppStore): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setWorked(store, engineConfirmIron(s));
}

/** Acknowledge the open refusal: card → forging. */
export function continueBlacksmithCardAction(store: AppStore): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setSession(store, engineContinueCard(s));
}

/** Take back the last work on one line of the bill, and its shillings. */
export function undoBlacksmithAction(store: AppStore, line: BlacksmithBillLineId): void {
    const s = store.getState().blacksmith?.session;
    if (!s) return;
    setWorked(store, engineUndo(s, line));
}

export interface SettleBlacksmithResult {
    applied: boolean;
    spent: number;
    honed: number;
    tempered: number;
    swapped: number;
    /** The upgraded id now in the deck (`<id>+`), or null when no card was upgraded. */
    upgradedToCardId: string | null;
    /** The iron's piece id when a weapon was traded for it, else null. */
    ironPieceId: string | null;
}

const NOOP_SETTLE: SettleBlacksmithResult = Object.freeze({
    applied: false,
    spent: 0,
    honed: 0,
    tempered: 0,
    swapped: 0,
    upgradedToCardId: null,
    ironPieceId: null,
});

/**
 * The one way out: pays the bill and closes the visit in one step.
 * `outcome.rail` is written to `Character.dieGear`, `outcome.spent` is
 * deducted from the wallet (floors at 0), a card upgrade swaps exactly one
 * owned copy for its upgraded id, and an iron trade swaps the weapons and
 * charges its own price (`applyIronTrade`). An empty bill leaves the player as
 * they came. Clears the slice and persists. Nothing happens while a card or a
 * weapon is being picked, or a refusal is open.
 */
export function settleBlacksmithAction(store: AppStore): SettleBlacksmithResult {
    const s = store.getState().blacksmith?.session;
    if (!s) return NOOP_SETTLE;
    const outcome = engineSettle(s).outcome;
    if (!outcome) return NOOP_SETTLE;

    const state = store.getState() as unknown as GameState;
    let player = state.player;

    let ironPieceId: string | null = null;
    if (outcome.ironTrade) {
        const traded = applyIronTrade(player, outcome.ironTrade);
        if (traded.ok) {
            player = traded.player;
            ironPieceId = outcome.ironTrade.pieceId;
        }
    }

    let upgradedToCardId: string | null = null;
    if (outcome.cardUpgrade) {
        const upgraded = replaceCard(player, outcome.cardUpgrade.fromCardId, outcome.cardUpgrade.toCardId);
        if (upgraded !== player) {
            player = upgraded;
            upgradedToCardId = outcome.cardUpgrade.toCardId;
        }
    }

    const worked = s.work.length > 0;
    store.setState({
        ...(worked ? {
            player: {
                ...player,
                currency: Math.max(0, player.currency - outcome.spent),
                dieGear: outcome.rail,
            },
        } : {}),
        blacksmith: EMPTY_BLACKSMITH_SLICE,
        unpaidAnvil: undefined,
    } as never);
    persist(store);

    // The run log: what the visit came to, and the card upgrade as a deck change.
    const forged = outcome.honed + outcome.tempered + outcome.swapped > 0 || ironPieceId !== null;
    recordNodeResolved(store, upgradedToCardId !== null ? 'upgrade' : forged ? 'forge' : 'leave');
    if (upgradedToCardId !== null && outcome.cardUpgrade) {
        recordDeckUpgrade(store, outcome.cardUpgrade.fromCardId, upgradedToCardId, 'blacksmith');
    }

    return {
        applied: true,
        spent: outcome.spent,
        honed: outcome.honed,
        tempered: outcome.tempered,
        swapped: outcome.swapped,
        upgradedToCardId,
        ironPieceId,
    };
}

/**
 * Puts a saved bill back on the bench: called with the village at its node open
 * again. The bill is dropped when that village has no smith.
 */
export function restoreUnpaidAnvilAction(store: AppStore): boolean {
    const unpaid = (store.getState() as unknown as GameState).unpaidAnvil;
    const smithy = smithyHere(store);
    if (!unpaid || smithy?.nodeId !== unpaid.nodeId || !beginBlacksmithAction(store, { variants: smithy.variants })) {
        store.setState({ unpaidAnvil: undefined } as never);
        return false;
    }
    setWorked(store, engineRestore(store.getState().blacksmith.session!, unpaid.work));
    return true;
}

/** Clears the anvil and its bill without applying anything (dev / navigation escape). */
export function abandonBlacksmithAction(store: AppStore): void {
    const prev = store.getState().blacksmith ?? EMPTY_BLACKSMITH_SLICE;
    store.setState({ blacksmith: { ...prev, session: null }, unpaidAnvil: undefined } as never);
}
