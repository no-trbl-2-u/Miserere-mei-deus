/**
 * What each kind of result does. One handler per kind; a kind with none yet
 * throws, so no visitor can ship before its results are built.
 */

import { bootsResult } from './results-boots';
import { CARD_RESULT_HANDLERS } from './results-cards';
import { visitFightResult, visitLoseVitaeResult } from './results-fight';
import type { VisitAsk, VisitChip, VisitHost, VisitPick, VisitResult, VisitResultKind, Visitor, OpenVisit } from './restvisit.types';
import { curseDieResult, honeDieResult, nextFightResult } from './results-dice';

export interface VisitResultContext {
    visitor: Visitor;
    visit: OpenVisit;
    /** Seeded by the visit and the step: the same after a reload. */
    rng: () => number;
    /** Set when the player has answered this result's ask. */
    pick?: VisitPick;
}

/**
 * - `done`: applied. `then` runs next, before the rest (a second pick).
 * - `cannot`: it cannot happen; the result's `second` runs instead.
 * - `ask`: it waits for the player and applies nothing; what earlier results did is kept.
 */
export type VisitResultStep<S extends VisitHost> =
    | { status: 'done'; state: S; chips: readonly VisitChip[]; then?: VisitResult }
    | { status: 'cannot' }
    | { status: 'ask'; ask: VisitAsk };

export type VisitResultHandler<K extends VisitResultKind> = <S extends VisitHost>(
    state: S,
    result: Extract<VisitResult, { kind: K }>,
    context: VisitResultContext,
) => VisitResultStep<S>;

export type VisitResultHandlers = { [K in VisitResultKind]?: VisitResultHandler<K> };

export const VISIT_RESULT_HANDLERS: VisitResultHandlers = {
    ...CARD_RESULT_HANDLERS,
    'curse-die': curseDieResult,
    'hone-die': honeDieResult,
    'next-fight': nextFightResult,
    fight: visitFightResult,
    'lose-vitae': visitLoseVitaeResult,
    boots: bootsResult,
};
