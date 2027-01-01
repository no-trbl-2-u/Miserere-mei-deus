/**
 * The win over a visitor's fight: the visitor's own prize runs through the
 * same result handlers as an answer. A prize that asks the player (a card to
 * upgrade) opens the visit again with that ask, saved until it is picked, and
 * boots open it again to name the pair won and the pair taken off.
 */

import { visitorsFor } from './restvisit.content';
import { closeRestVisit, runVisitResults } from './restvisit.engine';
import { clearVisitFight, NIGHT_FIGHT_PLACES } from './results-fight';
import type { VisitResultHandlers } from './restvisit.results';
import type { VisitHost, Visitor } from './restvisit.types';

/** Drops the owed fight and pays its prize up to the first ask. */
export function settleVisitFight<S extends VisitHost>(
    state: S,
    handlers?: VisitResultHandlers,
    roster?: readonly Visitor[],
): S {
    const fight = state.visitors?.fight;
    if (fight === undefined) return state;
    const cleared = clearVisitFight(state);
    if (fight.prize === undefined) return cleared;

    const { visit } = fight;
    const all = roster ?? visitorsFor(NIGHT_FIGHT_PLACES[visit.nodeId]!.map);
    // A visitor no longer in the game still pays what was won.
    const visitor: Visitor = all.find(v => v.id === visit.visitorId)
        ?? { id: visit.visitorId, name: visit.visitorId, kind: 'common', nights: [] };
    const won: S = {
        ...cleared,
        visitors: {
            ...cleared.visitors!,
            open: {
                ...visit,
                answered: {
                    answer: fight.answer, outcomeId: fight.outcomeId, healed: 0, chips: [], waiting: [fight.prize],
                    // The fight is over: the line that led into it is not said again.
                    line: '',
                },
            },
        },
    };
    const paid = runVisitResults(won, visitor, handlers);
    // Boots change what is worn, so the visit stays open to say which came off.
    const saysSo = paid.visitors?.open?.answered?.chips.some(chip => chip.kind === 'boots');
    return saysSo ? paid : closeRestVisit(paid, [visitor]);
}
