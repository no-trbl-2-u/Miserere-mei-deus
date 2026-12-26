/**
 * The record of each turn (`CombatEncounterState.turnRecords`): what the foe
 * did, what took VITAE and what gave it back. A turn opens when its tray is
 * rolled and its record is written when the next turn opens, or when the fight
 * ends. The record is read off the turn's own slice of the log, with what the
 * log cannot say kept on `turnOpen` as the turn runs: the foe's move, the
 * Curses it counted, the card behind each plain VITAE loss and the hits the
 * wall stopped whole. Nothing here draws from the rng or adds a log event.
 */

import { getCardById } from '../Cards/cards.library';
import { BARNACLE_ID } from '../Cards/library/enemy-curses.cards';
import type { EnemyMoveRider } from '../Enemy/types';
import { deriveIntentType } from './combat.threat';
import type {
    CombatEncounterState, CombatThreatPhase, CombatTurnLoss, CombatTurnOpen, CombatTurnRecord,
} from './combat.encounter.types';

/** The `dot-tick` id a card's plain VITAE loss logs under. */
export const SELF_LOSS_TICK = 'self-loss';

const cardName = (cardId: string): string => getCardById(cardId)?.name ?? cardId;
const isCurse = (cardId: string): boolean => getCardById(cardId)?.cardType === 'curse';

/** Opens turn `turn` on the state as it stands now. */
export function openTurnRecord(state: CombatEncounterState, turn: number): CombatEncounterState {
    const open: CombatTurnOpen = {
        turn, vitaeStart: state.player.health, logStart: state.log.length,
        move: null, cursesCounted: [], ownLossCards: [], fullBlocks: [],
    };
    return { ...state, turnOpen: open };
}

/** Writes the open turn's record, if a turn is open, and closes it. */
export function closeTurnRecord(state: CombatEncounterState): CombatEncounterState {
    const open = state.turnOpen;
    if (!open) return state;
    const { turnOpen: _closed, ...rest } = state;
    return { ...rest, turnRecords: [...(state.turnRecords ?? []), buildTurnRecord(state, open)] };
}

/** The foe acted this turn with `phase`'s move: the record names it and the Curses it counted. */
export function noteFoeMove(
    state: CombatEncounterState, phase: CombatThreatPhase, countedFrom: CombatEncounterState,
): CombatEncounterState {
    const open = state.turnOpen;
    if (!open) return state;
    const move = {
        name: phase.enemyMove?.name ?? phase.threatAction.description,
        kind: phase.enemyMove?.kind ?? phase.intentType ?? deriveIntentType(phase.threatAction.effects),
    };
    const rider = phase.threatAction.rider;
    const cursesCounted = cursesCountedBy(countedFrom, rider);
    // Only `curse-count-hit` deals nothing but its count; the Lien riders add theirs to a hit of their own.
    const addOn = cursesCounted.length > 0 && rider?.kind !== 'curse-count-hit';
    return {
        ...state,
        turnOpen: { ...open, move, cursesCounted, ...(addOn ? { cursesAddOn: true as const } : {}) },
    };
}

/** A card took VITAE with a plain loss: the next `self-loss` tick is its. */
export function noteOwnLoss(state: CombatEncounterState, cardId: string): CombatEncounterState {
    const open = state.turnOpen;
    if (!open) return state;
    return { ...state, turnOpen: { ...open, ownLossCards: [...open.ownLossCards, cardId] } };
}

/** The held UNBROKEN clause has paid: the foe hits logged so far are its. */
export function noteHeldClausePaid(state: CombatEncounterState): CombatEncounterState {
    const open = state.turnOpen;
    if (!open) return state;
    return { ...state, turnOpen: { ...open, heldEnd: state.log.length } };
}

/** Foe hits the wall stopped whole, each sitting before log position `at`. */
export function noteFullBlocks(
    state: CombatEncounterState, blocks: readonly { at: number; blocked: number }[],
): CombatEncounterState {
    const open = state.turnOpen;
    if (!open || blocks.length === 0) return state;
    return { ...state, turnOpen: { ...open, fullBlocks: [...open.fullBlocks, ...blocks] } };
}

/**
 * The Curses a counting move reads, by card id: every Curse you carry for a
 * move that counts them all, the Barnacles in your hand for one that counts
 * Liens. Empty for a move that counts none.
 */
export function cursesCountedBy(
    state: Pick<CombatEncounterState, 'hand' | 'drawPile' | 'discard'>, rider: EnemyMoveRider | undefined,
): string[] {
    if (!rider) return [];
    const inHand = (id: string): string[] => state.hand.filter(h => h.cardId === id).map(h => h.cardId);
    switch (rider.kind) {
        case 'curse-count-hit':
            return [
                ...state.hand.map(h => h.cardId), ...state.drawPile, ...state.discard,
            ].filter(isCurse);
        case 'assess':
        case 'garnish':
            return (rider.perLien ?? 0) > 0 ? inHand(BARNACLE_ID) : [];
        default:
            return [];
    }
}

function buildTurnRecord(state: CombatEncounterState, open: CombatTurnOpen): CombatTurnRecord {
    const losses: CombatTurnLoss[] = [];
    // The VITAE as the log walks the turn: a loss takes no more than is left, so an
    // overkill hit records what it took, with the rest of its swing as `overkill`. Once you are at
    // 0 nothing more is lost: the blow that took the last VITAE stays the last loss.
    let vitae = open.vitaeStart;
    const lose = (source: CombatTurnLoss['source'], name: string, amount: number, blocked: number): void => {
        if (vitae <= 0) return;
        const took = Math.max(0, Math.min(amount, vitae));
        vitae -= took;
        const overkill = Math.max(0, amount - took);
        losses.push({ source, name, amount: took, blocked, ...(overkill > 0 ? { overkill } : {}) });
    };
    const foeName = (): string => open.move?.name ?? state.enemy.name;
    const blocks = [...open.fullBlocks].sort((a, b) => a.at - b.at);
    let nextBlock = 0;
    const blocksBefore = (at: number): void => {
        while (nextBlock < blocks.length && blocks[nextBlock].at <= at) {
            lose('foe', foeName(), 0, blocks[nextBlock].blocked);
            nextBlock += 1;
        }
    };
    let ownCard = 0;
    let healed = 0;
    let barnaclesGained = 0;
    // A held UNBROKEN clause pays out at the start of your turn, before the foe moves.
    const heldEnd = open.heldEnd ?? open.logStart;
    for (let i = open.logStart; i < state.log.length; i++) {
        blocksBefore(i);
        const e = state.log[i];
        switch (e.kind) {
            case 'damage-dealt':
                if (e.target === 'self') {
                    lose('foe', i < heldEnd ? 'UNBROKEN' : foeName(), e.amount, e.blocked ?? 0);
                }
                break;
            case 'vitae-sacrificed':
                if (e.amount > 0) lose('own', cardName(e.cardId), e.amount, 0);
                break;
            case 'iron-fired':
                // The worn levy on a held hand is the only rule that takes VITAE.
                if (e.rule === 'big-hand' && e.amount > 0) {
                    lose('own', e.itemName, e.amount, 0);
                }
                break;
            case 'dot-tick':
                if (e.target !== 'self' || e.amount <= 0) break;
                if (e.effectId === SELF_LOSS_TICK) {
                    const card = open.ownLossCards[ownCard];
                    ownCard += 1;
                    lose('own', card ? cardName(card) : e.label, e.amount, 0);
                } else {
                    lose('status', e.label, e.amount, 0);
                }
                break;
            case 'player-healed':
                healed += e.amount;
                vitae += e.amount;
                break;
            case 'equipment-fired':
                if (e.payoff === 'heal') {
                    healed += e.amount;
                    vitae += e.amount;
                }
                break;
            case 'enemy-rider':
                // Hot WARD: each DEAL it soaked cost you VITAE.
                if (e.rider === 'hot-ward' && e.amount > 0) lose('foe', foeName(), e.amount, 0);
                break;
            case 'enemy-word':
                if (e.word === 'barnacle' && e.op === 'gained') barnaclesGained += e.amount;
                break;
            default:
                break;
        }
    }
    blocksBefore(Number.POSITIVE_INFINITY);
    return {
        turn: open.turn,
        move: open.move,
        vitaeStart: open.vitaeStart,
        vitaeEnd: state.player.health,
        healed,
        losses,
        cursesCounted: open.cursesCounted,
        ...(open.cursesAddOn ? { cursesAddOn: true as const } : {}),
        barnaclesGained,
    };
}
