/**
 * The night itself: the answer, its heal, and its results one at a time.
 *
 *   rollRestVisit ──▶ open ──answerRestVisit──▶ answered ──pickInRestVisit*──▶ closeRestVisit
 *
 * Only CONTINUE RESTING can heal, by the share its night rolls
 * (`restvisit.night`). With no heal a village takes no price and `dying` stays.
 * A hazard's scar mends either way: the night passes.
 */

import { mendHazardScar } from '../Hazard/hazard-scar';
import { RESTVISIT_TUNING } from './restvisit.content';
import { rollNight, type NightRoller } from './restvisit.night';
import { VISIT_RESULT_HANDLERS, type VisitResultHandler, type VisitResultHandlers } from './restvisit.results';
import { visitRng } from './restvisit.roll';
import type {
    AnsweredVisit,
    OpenVisit,
    VisitAnswer,
    VisitAnswerId,
    VisitHost,
    VisitNight,
    VisitOutcome,
    VisitPick,
    VisitResultKind,
    Visitor,
} from './restvisit.types';

/** The open visit with its visitor and night, or null when none is open or its visitor is gone. */
export function openRestVisit(
    host: Pick<VisitHost, 'visitors'>,
    roster: readonly Visitor[],
): { visit: OpenVisit; visitor: Visitor; night: VisitNight } | null {
    const visit = host.visitors?.open;
    if (visit === undefined) return null;
    const visitor = roster.find(v => v.id === visit.visitorId);
    const night = visitor?.nights[visit.night];
    return visitor !== undefined && night !== undefined ? { visit, visitor, night } : null;
}

function outcomesOf(answer: VisitAnswer): readonly VisitOutcome[] {
    return 'results' in answer ? [answer] : answer;
}

function withVisit<S extends VisitHost>(host: S, visit: OpenVisit): S {
    return { ...host, visitors: { ...host.visitors!, open: visit } };
}

/** Applies the waiting results until one asks the player or none is left. */
export function runVisitResults<S extends VisitHost>(
    host: S,
    visitor: Visitor,
    handlers: VisitResultHandlers = VISIT_RESULT_HANDLERS,
    pick?: VisitPick,
): S {
    let state = host;
    let answered: AnsweredVisit = { ...state.visitors!.open!.answered!, ask: undefined };
    let chosen = pick;
    while (answered.waiting.length > 0) {
        const [result, ...rest] = answered.waiting;
        const handler = handlers[result!.kind] as VisitResultHandler<VisitResultKind> | undefined;
        if (handler === undefined) throw new Error(`rest visit: no handler for "${result!.kind}" results.`);
        const visit = state.visitors!.open!;
        const rng = visitRng(`${visit.seed}:${answered.answer}:${answered.chips.length}:${answered.waiting.length}`);
        const step = handler(state, result!, { visitor, visit, rng, ...(chosen ? { pick: chosen } : {}) });
        chosen = undefined;
        if (step.status === 'ask') {
            answered = { ...answered, ask: step.ask };
            break;
        }
        if (step.status === 'cannot') {
            const second = result!.second;
            answered = {
                ...answered,
                waiting: second ? [second, ...rest] : rest,
                ...(second?.line ? { line: second.line } : {}),
            };
            continue;
        }
        // The handler's state carries the visit as it was; `answered` is written back after the loop.
        state = step.state;
        answered = {
            ...answered,
            chips: [...answered.chips, ...step.chips],
            waiting: step.then ? [step.then, ...rest] : rest,
        };
    }
    return withVisit(state, { ...state.visitors!.open!, answered });
}

/**
 * Answers the open visit: rolls the outcome, settles the night's heal and
 * price, then applies the results up to the first that asks the player.
 * A no-op when no visit is open or it is already answered.
 */
export function answerRestVisit<S extends VisitHost>(
    host: S,
    roster: readonly Visitor[],
    answer: VisitAnswerId,
    handlers: VisitResultHandlers = VISIT_RESULT_HANDLERS,
    roller: NightRoller = rollNight,
): S {
    const open = openRestVisit(host, roster);
    if (open === null || open.visit.answered !== undefined) return host;
    const { visit, visitor, night } = open;

    const outcomes = outcomesOf(night.answers[answer]);
    const rng = visitRng(`${visit.seed}:${answer}:outcome`);
    const outcome = outcomes[Math.floor(rng() * outcomes.length)]!;

    const scar = mendHazardScar(host.player.maxHealth, host.flags);
    const slept = answer === 'rest' ? roller(visit, visitor, visitRng(`${visit.seed}:night`)) : undefined;
    const share = slept?.healShare ?? 0;
    const healed = Math.max(0, Math.min(Math.round(visit.healAmount * share), scar.maxHealth - host.player.health));
    const heals = share > 0;
    const player = {
        ...host.player,
        maxHealth: scar.maxHealth,
        health: host.player.health + healed,
        currency: heals ? host.player.currency - visit.price : host.player.currency,
    };
    const own = slept === undefined || (slept.own
        && (visitor.kind !== 'camp' || visitRng(`${visit.seed}:own`)() < RESTVISIT_TUNING.campRestShare));
    const next: S = withVisit({ ...host, player, flags: scar.flags }, {
        ...visit,
        answered: {
            answer,
            outcomeId: outcome.id,
            healed,
            chips: healed > 0 ? [{ kind: 'heal', gained: true, amount: healed }] : [],
            waiting: [...(slept?.results ?? []), ...(own ? outcome.results : [])],
        },
    });
    if (heals && next.dying) next.dying = undefined;
    return runVisitResults(next, visitor, handlers);
}

/** Gives the player's decision to the result that asked for it. A no-op when nothing asks. */
export function pickInRestVisit<S extends VisitHost>(
    host: S,
    roster: readonly Visitor[],
    pick: VisitPick,
    handlers: VisitResultHandlers = VISIT_RESULT_HANDLERS,
): S {
    const open = openRestVisit(host, roster);
    if (open === null || open.visit.answered?.ask === undefined) return host;
    return runVisitResults(host, open.visitor, handlers, pick);
}

/**
 * Ends the visit once it is answered and owes nothing, or when its visitor is
 * no longer in the game. Otherwise a no-op, so no visit can be skipped.
 */
export function closeRestVisit<S extends VisitHost>(host: S, roster: readonly Visitor[]): S {
    const visit = host.visitors?.open;
    if (visit === undefined) return host;
    const owes = visit.answered === undefined || visit.answered.waiting.length > 0;
    if (owes && openRestVisit(host, roster) !== null) return host;
    const { open: _closed, ...visitors } = host.visitors!;
    return { ...host, visitors };
}
