/**
 * Rule seams of the turn: the scrap, the turn-end bank, the ripening of the
 * Reserve and the Surge chain. Each function is called whatever is worn and
 * holds the plain rule; a worn rule piece (`wornIron`) changes what it returns.
 */

import { RESERVE_MAX, ripenReserve } from '../combat.dice';
import { advanceMomentumV2, type MomentumV2 } from '../combat.upgradeable-dice';
import type { CombatEncounterState, CombatEvent, CombatManaDie, WheelStance } from '../combat.encounter.types';

export interface IronScrapResult {
    /** The state the scrap then applies to: the engine takes the scrapped card
     *  out of this hand and puts it on top of this discard. */
    state: CombatEncounterState;
    events: CombatEvent[];
    /** True = this scrap pays no Conviction and does not use a paying scrap.
     *  It still counts as a scrap (`scrapsThisTurn`, the card's own rider). */
    free: boolean;
}

/**
 * Called by `discardCombatCard` for a legal scrap (never a Curse), before the
 * card `uid` leaves the hand. A card a rule adds to the hand needs a uid of its
 * own (`state.iron.uid` counts them).
 */
export function ironScrap(state: CombatEncounterState, _uid: string): IronScrapResult {
    return { state, events: [], free: false };
}

/**
 * Called by `endTurn`, after the levy, with the tray still on the table.
 * Returns the whole new Reserve and a `die-banked` event per die added. The
 * plain rule banks one unspent die while there is room, special face first.
 */
export function ironBankDice(state: CombatEncounterState): { reserve: CombatManaDie[]; events: CombatEvent[] } {
    const events: CombatEvent[] = [];
    let reserve = state.reserve ?? [];
    if (reserve.length < RESERVE_MAX) {
        const candidates = state.dice.filter(d => !d.floating && d.state === 'available' && d.face !== 'miss');
        const best = candidates.find(d => d.face === 'special') ?? candidates[0];
        if (best) {
            reserve = [...reserve, { ...best, pips: 0 }];
            events.push({ kind: 'die-banked', dieId: best.id, color: best.color, pips: 0 });
        }
    }
    return { reserve, events };
}

/**
 * Called once a round by `processBetweenPhases`. Returns the whole new Reserve
 * and a `die-ripened` event per die that gained a pip.
 */
export function ironRipenReserve(state: CombatEncounterState): { reserve: CombatManaDie[]; events: CombatEvent[] } {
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
 * Called for each landed PAID play of a chain colour (grey never reaches it).
 * The engine pushes `momentum-broken`, `momentum-surged` or `momentum-advanced`
 * from `broke` and `surged`.
 */
export function ironAdvanceSurge(state: CombatEncounterState, played: WheelStance): IronSurgeResult {
    return { state, events: [], ...advanceMomentumV2(state.momentumV2 ?? null, played) };
}
