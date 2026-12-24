import { insertAttempt, listAttempts } from './attempts';
import { isAllowed } from './auth';
import { BALLOT_LIMITS, BALLOT_VERDICTS_PATH, isBallotVerdictStatus, validateBallotVerdictPost } from './ballot';
import type { BallotVerdictList } from './ballot';
import { insertBallotVerdict, listBallotVerdicts } from './ballot-verdicts';
import {
    FEEDBACK_LIMITS,
    FEEDBACK_PATH,
    PLAY_LOG_DECK_EVENTS_PATH,
    PLAY_LOG_FIGHTS_PATH,
    PLAY_LOG_LIMITS,
    PLAY_LOG_SOURCE_FILTERS,
    PLAY_RUNS_PATH,
    PUZZLE_ATTEMPTS_PATH,
    RUN_EVENTS_PATH,
    validateDeckEventPost,
    validateFeedbackPost,
    validateFightPost,
    validatePlayRunEndPost,
    validatePlayRunPost,
    validatePuzzleAttemptPost,
    validateRunEventsPost,
} from './contract';
import type {
    DeckEventList,
    FeedbackList,
    FightList,
    PlayLogCreated,
    PlayLogSourceFilter,
    PlayLogSourceKind,
    PlayRunList,
    PuzzleAttemptList,
    RunEventList,
    RunEventsCreated,
} from './contract';
import { allowedOrigin, preflight, withCors } from './cors';
import { insertDeckEvent, listDeckEvents } from './deck-events';
import type { Env } from './env';
import { insertFeedback, listFeedback } from './feedback';
import { insertFight, listFights } from './fights';
import { error, json, readJsonBody } from './http';
import { closePlayRun, listPlayRuns, openPlayRun } from './play-runs';
import { REPORTS_PATH_PREFIX, REPORT_NAMES, REPORT_SPECS, isReportName, runReport } from './reports';
import { retentionLogLine, runRetention } from './retention';
import { insertRunEvents, listRunEvents } from './run-events';

export interface Route {
    maxBytes: number;
    invalid: string;
    cors?: boolean;
    tester?: boolean;
    post(body: unknown, env: Env): Promise<Response>;
    get(url: URL, env: Env): Promise<Response>;
}

function created(body: PlayLogCreated): Response {
    return json(body, 201);
}

const isSourceFilter = (value: string): value is PlayLogSourceFilter =>
    (PLAY_LOG_SOURCE_FILTERS as readonly string[]).includes(value);

function badSource(value: string): Response {
    return error(400, 'invalid query', [`source: expected one of ${PLAY_LOG_SOURCE_FILTERS.join(', ')}, got ${JSON.stringify(value)}`]);
}

function listSource(url: URL): { source: PlayLogSourceKind | null } | { response: Response } {
    const value = url.searchParams.get('source');
    if (value === null || value === 'all') return { source: null };
    return isSourceFilter(value) ? { source: value as PlayLogSourceKind } : { response: badSource(value) };
}

export const ROUTES: Record<string, Route> = {
    [PUZZLE_ATTEMPTS_PATH]: {
        maxBytes: 256 * 1024,
        invalid: 'invalid attempt',
        tester: true,
        async post(body, env) {
            const checked = validatePuzzleAttemptPost(body);
            if (!checked.ok) return error(400, this.invalid, checked.reasons);
            return created(await insertAttempt(env.DB, checked.attempt, new Date().toISOString()));
        },
        async get(url, env) {
            const layout = url.searchParams.get('layout');
            const filter = listSource(url);
            if ('response' in filter) return filter.response;
            const list: PuzzleAttemptList = { attempts: await listAttempts(env.DB, layout ?? undefined, filter.source) };
            return json(list);
        },
    },
    [PLAY_LOG_FIGHTS_PATH]: {
        maxBytes: PLAY_LOG_LIMITS.fightBytes,
        invalid: 'invalid fight',
        tester: true,
        async post(body, env) {
            const checked = validateFightPost(body);
            if (!checked.ok) return error(400, this.invalid, checked.reasons);
            return created(await insertFight(env.DB, checked.fight, new Date().toISOString()));
        },
        async get(url, env) {
            const enemy = url.searchParams.get('enemy');
            const filter = listSource(url);
            if ('response' in filter) return filter.response;
            const list: FightList = { fights: await listFights(env.DB, enemy ?? undefined, filter.source) };
            return json(list);
        },
    },
    [PLAY_LOG_DECK_EVENTS_PATH]: {
        maxBytes: PLAY_LOG_LIMITS.deckEventBytes,
        invalid: 'invalid deck event',
        tester: true,
        async post(body, env) {
            const checked = validateDeckEventPost(body);
            if (!checked.ok) return error(400, this.invalid, checked.reasons);
            return created(await insertDeckEvent(env.DB, checked.deckEvent, new Date().toISOString()));
        },
        async get(url, env) {
            const card = url.searchParams.get('card');
            const filter = listSource(url);
            if ('response' in filter) return filter.response;
            const list: DeckEventList = { deckEvents: await listDeckEvents(env.DB, card ?? undefined, filter.source) };
            return json(list);
        },
    },
    [PLAY_RUNS_PATH]: {
        maxBytes: PLAY_LOG_LIMITS.playRunBytes,
        invalid: 'invalid play run',
        tester: true,
        async post(body, env) {
            const checked = validatePlayRunPost(body);
            if (!checked.ok) return error(400, this.invalid, checked.reasons);
            const { created, run } = await openPlayRun(env.DB, checked.playRun, new Date().toISOString());
            return json(run, created ? 201 : 200);
        },
        async get(url, env) {
            const filter = listSource(url);
            if ('response' in filter) return filter.response;
            const list: PlayRunList = { playRuns: await listPlayRuns(env.DB, filter.source) };
            return json(list);
        },
    },
    [RUN_EVENTS_PATH]: {
        maxBytes: PLAY_LOG_LIMITS.runEventBytes,
        invalid: 'invalid run events',
        tester: true,
        async post(body, env) {
            const checked = validateRunEventsPost(body);
            if (!checked.ok) return error(400, this.invalid, checked.reasons);
            const receivedAt = new Date().toISOString();
            const count = await insertRunEvents(env.DB, checked.batch, receivedAt);
            const out: RunEventsCreated = { count, receivedAt };
            return json(out, 201);
        },
        async get(url, env) {
            const filter = listSource(url);
            if ('response' in filter) return filter.response;
            const list: RunEventList = { runEvents: await listRunEvents(env.DB, url.searchParams.get('run') || undefined, filter.source) };
            return json(list);
        },
    },
    [FEEDBACK_PATH]: {
        maxBytes: FEEDBACK_LIMITS.requestBytes,
        invalid: 'invalid feedback',
        tester: true,
        async post(body, env) {
            const checked = validateFeedbackPost(body);
            if (!checked.ok) return error(400, this.invalid, checked.reasons);
            return created(await insertFeedback(env.DB, checked.feedback, new Date().toISOString()));
        },
        async get(url, env) {
            const filter = listSource(url);
            if ('response' in filter) return filter.response;
            const list: FeedbackList = { feedback: await listFeedback(env.DB, filter.source) };
            return json(list);
        },
    },
    [BALLOT_VERDICTS_PATH]: {
        maxBytes: BALLOT_LIMITS.bodyBytes,
        invalid: 'invalid ballot verdict',
        cors: true,
        async post(body, env) {
            const checked = validateBallotVerdictPost(body);
            if (!checked.ok) return error(400, this.invalid, checked.reasons);
            return created(await insertBallotVerdict(env.DB, checked.verdict, new Date().toISOString()));
        },
        async get(url, env) {
            const ballot = url.searchParams.get('ballot');
            const status = url.searchParams.get('status');
            if (status !== null && !isBallotVerdictStatus(status)) {
                return error(400, 'invalid query', [`status: expected draft or final, got ${JSON.stringify(status)}`]);
            }
            const ballotVerdicts = await listBallotVerdicts(env.DB, {
                ballotId: ballot ?? undefined,
                status: status ?? undefined,
            });
            const list: BallotVerdictList = { ballotVerdicts };
            return json(list);
        },
    },
};

function unauthorized(): Response {
    return error(401, 'unauthorized', undefined, { 'WWW-Authenticate': 'Bearer' });
}

async function handle(route: Route, request: Request, url: URL, env: Env): Promise<Response> {
    if (!isAllowed(request, env, route)) return unauthorized();
    if (request.method === 'POST') {
        const read = await readJsonBody(request, route.maxBytes, route.invalid);
        return read.ok ? route.post(read.body, env) : read.response;
    }
    if (request.method === 'GET') return route.get(url, env);
    return error(405, 'method not allowed', undefined, { Allow: 'GET, POST' });
}

const PLAY_RUN_END_PATH = /^\/v1\/play-runs\/([^/]+)\/end$/;

export const PLAY_RUN_END_ROUTE: { tester?: boolean } = { tester: true };

export const REPORTS_ROUTE: { tester?: boolean } = {};

function playRunEndId(pathname: string): string | null {
    const match = PLAY_RUN_END_PATH.exec(pathname);
    if (!match) return null;
    try {
        return decodeURIComponent(match[1]);
    } catch {
        return null;
    }
}

async function handlePlayRunEnd(runId: string, request: Request, env: Env): Promise<Response> {
    if (!isAllowed(request, env, PLAY_RUN_END_ROUTE)) return unauthorized();
    if (request.method !== 'POST') return error(405, 'method not allowed', undefined, { Allow: 'POST' });
    const invalid = 'invalid play run end';
    const read = await readJsonBody(request, PLAY_LOG_LIMITS.playRunBytes, invalid);
    if (!read.ok) return read.response;
    const checked = validatePlayRunEndPost(read.body);
    if (!checked.ok) return error(400, invalid, checked.reasons);
    const closed = await closePlayRun(env.DB, runId, checked.end, new Date().toISOString());
    if (closed.result === 'closed') return json(closed.run);
    if (closed.result === 'already-closed') return error(409, 'run already closed', [`runId: ${JSON.stringify(runId)} has ended`]);
    return error(404, 'not found', [`runId: no run opened as ${JSON.stringify(runId)}`]);
}

async function handleReport(request: Request, url: URL, env: Env): Promise<Response> {
    if (!isAllowed(request, env, REPORTS_ROUTE)) return unauthorized();
    const name = url.pathname.slice(REPORTS_PATH_PREFIX.length);
    if (!isReportName(name)) return error(404, 'not found', [`report: expected ${REPORT_NAMES.join(', ')}, got ${JSON.stringify(name)}`]);
    if (request.method !== 'GET') return error(405, 'method not allowed', undefined, { Allow: 'GET' });
    const build = url.searchParams.get('build') || null;
    const spec = REPORT_SPECS[name];
    const card = (spec.filters.includes('card') && url.searchParams.get('card')) || null;
    const asked = url.searchParams.get('source') || spec.defaultSource;
    if (!isSourceFilter(asked)) return badSource(asked);
    return json(await runReport(name, env, { build, card, source: asked }));
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);
        if (url.pathname.startsWith(REPORTS_PATH_PREFIX)) return handleReport(request, url, env);
        const endedRun = playRunEndId(url.pathname);
        if (endedRun !== null) return handlePlayRunEnd(endedRun, request, env);
        const route = Object.hasOwn(ROUTES, url.pathname) ? ROUTES[url.pathname] : undefined;
        if (!route) return error(404, 'not found');
        if (!route.cors) return handle(route, request, url, env);
        const origin = allowedOrigin(request, env.BALLOT_ORIGINS);
        if (request.method === 'OPTIONS') return preflight(origin);
        return withCors(await handle(route, request, url, env), origin);
    },
    async scheduled(controller: ScheduledController, env: Env): Promise<void> {
        console.log(retentionLogLine(await runRetention(env.DB, new Date(controller.scheduledTime))));
    },
} satisfies ExportedHandler<Env>;
