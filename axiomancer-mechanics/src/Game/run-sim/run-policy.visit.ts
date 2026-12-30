/**
 * How each kind of player answers a night visitor. A policy reads what is
 * asked of it (the ids on offer, the price, the purse), never a visitor id:
 * nothing on the screen says what an answer may do, so no bot knows either.
 */

import type { VisitAnswerId, VisitPick } from '../../World/RestVisit/restvisit.types';
import type { RunPolicy, RunVisitContext, RunVisitPickContext } from './run-policy.types';

/** The answers, in the order the panel shows them. */
export const VISIT_ANSWERS: readonly VisitAnswerId[] = Object.freeze(['rest', 'attack', 'greet']);

/** Always the same answer. */
export function alwaysAnswer(answer: VisitAnswerId): RunPolicy['answerVisit'] {
    return () => answer;
}

/** Any of the three, evenly, from the run's seeded stream. */
export function anyAnswer(ctx: RunVisitContext): VisitAnswerId {
    return VISIT_ANSWERS[Math.min(Math.floor(ctx.rng() * VISIT_ANSWERS.length), VISIT_ANSWERS.length - 1)]!;
}

/** What a player favours when the visit asks. */
export interface VisitTaste {
    /** The card to take, upgrade or remove, or undefined to decline. */
    card?(ctx: RunVisitPickContext): string | undefined;
    /** The die to hone. */
    die?: string;
    /** Whether to pay for what is on sale (asked only when the purse covers it). */
    buys?(ctx: RunVisitPickContext): boolean;
}

/** Answers an ask: a card, a die or a sale. With no taste: the first on offer, and every sale it can pay. */
export function pickByTaste(taste: VisitTaste = {}): RunPolicy['pickInVisit'] {
    return (ctx): VisitPick => {
        if (ctx.price !== undefined) {
            const buy = ctx.price <= ctx.currency && (taste.buys?.(ctx) ?? true);
            return buy ? { buy: true } : { skip: true };
        }
        if (ctx.dice !== undefined && ctx.dice.length > 0) {
            return { die: ctx.dice.find(d => d === taste.die) ?? ctx.dice[0]! };
        }
        const cardId = taste.card ? taste.card(ctx) : ctx.cardIds?.[0];
        return cardId === undefined ? { skip: true } : { cardId };
    };
}
