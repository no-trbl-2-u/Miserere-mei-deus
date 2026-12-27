/**
 * Rule seams of the turn: the scrap, the turn-end bank, the ripening of the
 * Reserve and the Surge chain. Each function is called whatever is worn and
 * holds the plain rule; a worn rule piece (`wornIron`) changes what it returns.
 */

import { RESERVE_MAX, ripenReserve } from '../combat.dice';
import { advanceMomentumV2, MOMENTUM_CHAIN_ORDER, MOMENTUM_SURGE_LENGTH, type MomentumV2 } from '../combat.upgradeable-dice';
import type { CombatEncounterState, CombatEvent, CombatManaDie, WheelStance } from '../combat.encounter.types';
import { ironFired, wornIron } from './worn';

/** Conviction a broken Surge chain costs, under the rule that takes any order. */
const BREAK_COST = 1;

export interface IronScrapResult {
    /** The state the scrap then applies to: the engine takes the scrapped card
     *  out of this hand and puts it on top of this discard. */
    state: CombatEncounterState;
    events: CombatEvent[];
    /** True = this scrap pays no Conviction and does not use a paying scrap.
     *  It still counts as a scrap (`scrapsThisTurn`, the card's own rider). */
    free: boolean;
}

/** True while the next scrap trades for the top of the discard instead of paying
 *  (`scrap-recall`: the first scrap of a turn made with a card to bring back). */
export function ironScrapTrades(state: CombatEncounterState): boolean {
    return !!wornIron(state.iron, 'scrap-recall') && !state.iron?.turn.hookUsed && state.discard.length > 0;
}

/**
 * Called by `discardCombatCard` for a legal scrap (never a Curse), before the
 * card `uid` leaves the hand. A card a rule adds to the hand needs a uid of its
 * own (`state.iron.uid` counts them).
 */
export function ironScrap(state: CombatEncounterState, _uid: string): IronScrapResult {
    const hook = wornIron(state.iron, 'scrap-recall');
    const top = state.discard[state.discard.length - 1];
    if (!state.iron || !hook || top === undefined || !ironScrapTrades(state)) {
        return { state, events: [], free: false };
    }
    // The top card leaves the discard before the engine puts the scrapped one there.
    const uid = (state.iron.uid ?? 0) + 1;
    return {
        state: {
            ...state,
            hand: [...state.hand, { uid: `iron-${uid}`, cardId: top }],
            discard: state.discard.slice(0, -1),
            iron: { ...state.iron, uid, turn: { ...state.iron.turn, hookUsed: true } },
        },
        events: [ironFired(hook, 1)],
        free: true,
    };
}

/**
 * Called by `endTurn`, after the levy, with the tray still on the table.
 * Returns the whole new Reserve and a `die-banked` event per die added. The
 * plain rule banks one unspent die while there is room, special face first;
 * under `bank-two` it banks until the Reserve is full.
 */
export function ironBankDice(state: CombatEncounterState): { reserve: CombatManaDie[]; events: CombatEvent[] } {
    const rake = wornIron(state.iron, 'bank-two');
    const held = state.reserve ?? [];
    const room = Math.max(0, RESERVE_MAX - held.length);
    const candidates = state.dice.filter(d => !d.floating && d.state === 'available' && d.face !== 'miss');
    // A stable sort: special faces first, then table order.
    const banked = [...candidates]
        .sort((a, b) => Number(b.face === 'special') - Number(a.face === 'special'))
        .slice(0, rake ? room : Math.min(room, 1));
    const reserve = banked.length > 0 ? [...held, ...banked.map(d => ({ ...d, pips: 0 }))] : held;
    const events: CombatEvent[] = banked.map(d => ({ kind: 'die-banked', dieId: d.id, color: d.color, pips: 0 }));
    if (rake && banked.length > 0) events.push(ironFired(rake, banked.length));
    return { reserve, events };
}

/**
 * Called once a round by `processBetweenPhases`. Returns the whole new Reserve
 * and a `die-ripened` event per die that gained a pip. Under `bank-two` no
 * die gains one.
 */
export function ironRipenReserve(state: CombatEncounterState): { reserve: CombatManaDie[]; events: CombatEvent[] } {
    if (wornIron(state.iron, 'bank-two')) return { reserve: state.reserve ?? [], events: [] };
    const ripened = ripenReserve(state.reserve ?? []);
    const events: CombatEvent[] = ripened.ripenedIds.map(id => ({
        kind: 'die-ripened', dieId: id, pips: ripened.reserve.find(d => d.id === id)?.pips ?? 0,
    }));
    return { reserve: ripened.reserve, events };
}

export interface IronSurgeResult {
    /** The state after the rule's own costs (Conviction, `iron.chain`). */
    state: CombatEncounterState;
    /** The chain the engine writes to `momentumV2`: null after a break or a surge. */
    momentum: MomentumV2;
    /** True = the engine adds the surge die (or its overflow) and `momentum-surged`. */
    surged: boolean;
    broke: boolean;
    /** Pushed after the engine's `momentum-*` event. */
    events: CombatEvent[];
}

/**
 * The colours in the chain, oldest first. `momentumV2` is the truth on whether
 * a chain is live; `iron.chain` supplies the colours under its last one.
 */
function chainColours(state: CombatEncounterState): WheelStance[] {
    const live = state.momentumV2;
    if (!live) return [];
    const kept = state.iron?.chain;
    return kept && kept.length === live.length && kept[kept.length - 1] === live.color ? kept : [live.color];
}

/**
 * The chain as the board shows it under `any-order-surge`: the colours in the
 * live chain, oldest first, and the colours that would advance it. Null when
 * no worn piece takes any order (the wheel then has its one next colour).
 */
export function ironSurgeReading(state: CombatEncounterState): { chain: WheelStance[]; next: WheelStance[] } | null {
    if (!wornIron(state.iron, 'any-order-surge')) return null;
    const chain = chainColours(state);
    return { chain, next: MOMENTUM_CHAIN_ORDER.filter(c => !chain.includes(c)) };
}

/**
 * Called for each landed PAID play of a chain colour (grey never reaches it).
 * The engine pushes `momentum-broken`, `momentum-surged` or `momentum-advanced`
 * from `broke` and `surged`. Under `any-order-surge` a colour not yet in the
 * chain advances it and a colour already in it breaks it, at a Conviction cost.
 */
export function ironAdvanceSurge(state: CombatEncounterState, played: WheelStance): IronSurgeResult {
    const irons = wornIron(state.iron, 'any-order-surge');
    if (!state.iron || !irons) {
        return { state, events: [], ...advanceMomentumV2(state.momentumV2 ?? null, played) };
    }
    const chain = chainColours(state);
    if (chain.includes(played)) {
        const lost = Math.min(state.conviction, BREAK_COST);
        return {
            state: { ...state, conviction: state.conviction - lost, iron: { ...state.iron, chain: [] } },
            momentum: null,
            surged: false,
            broke: true,
            events: lost > 0 ? [ironFired(irons, lost)] : [],
        };
    }
    const next = [...chain, played];
    const surged = next.length >= MOMENTUM_SURGE_LENGTH;
    const refusedByWheel = advanceMomentumV2(state.momentumV2 ?? null, played).broke;
    return {
        state: { ...state, iron: { ...state.iron, chain: surged ? [] : next } },
        momentum: surged ? null : { color: played, length: next.length },
        surged,
        broke: false,
        events: refusedByWheel ? [ironFired(irons, 0)] : [],
    };
}

/**
 * The Conviction a rule took between two states of one fight. A broken chain's
 * cost is a loss, not spending: whatever counts spent Conviction from the drop
 * between two states takes this off first.
 */
export function ironConvictionForfeited(before: CombatEncounterState, after: CombatEncounterState): number {
    if (!after.iron) return 0;
    return after.log.slice(before.log.length).reduce(
        (sum, e) => sum + (e.kind === 'iron-fired' && e.rule === 'any-order-surge' ? e.amount : 0), 0,
    );
}
