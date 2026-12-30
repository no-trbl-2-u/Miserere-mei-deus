/**
 * Night visitors — Public API. Someone comes while the player sleeps: who and
 * when (`restvisit.roll`), the answer and its results (`restvisit.engine`),
 * and what each result does (`restvisit.results`).
 */

export type {
    AnsweredVisit,
    OpenVisit,
    VisitAnswer,
    VisitAnswerId,
    VisitAsk,
    VisitChip,
    VisitFight,
    VisitHost,
    VisitNextFightEffect,
    VisitNight,
    VisitOutcome,
    VisitPick,
    VisitPlace,
    VisitResult,
    VisitResultKind,
    Visitor,
    VisitorState,
} from './restvisit.types';
export { RESTVISIT_TUNING, visitorsFor } from './restvisit.content';
export { FRESH_VISITOR_STATE, rollRestVisit, visitRng, type RestNight } from './restvisit.roll';
export {
    VISIT_RESULT_HANDLERS,
    type VisitResultContext,
    type VisitResultHandler,
    type VisitResultHandlers,
    type VisitResultStep,
} from './restvisit.results';
export { NIGHT_FIGHT_PLACES, clearVisitFight, openVisitFight } from './results-fight';
export { settleVisitFight } from './restvisit.fight';
export { rollNight, type NightRoll, type NightRoller } from './restvisit.night';
export { openRestVisit, answerRestVisit, pickInRestVisit, closeRestVisit } from './restvisit.engine';
