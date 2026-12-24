import {
    PLAY_LOG_SOURCES,
    checkOneOf,
    checkText,
    isRecord,
} from '../../axiomancer-mechanics/src/Combat/combat.play-log-contract';
import type { PlayLogSourceKind } from '../../axiomancer-mechanics/src/Combat/combat.play-log-contract';

export {
    PUZZLE_ATTEMPTS_PATH,
    validatePuzzleAttemptPost,
} from '../../axiomancer-mechanics/src/World/Hazard/puzzle/hazard-puzzle.attempt-contract';
export type {
    PuzzleAttemptCreated,
    PuzzleAttemptError,
    PuzzleAttemptList,
    PuzzleAttemptMove,
    PuzzleAttemptPost,
    PuzzleAttemptRow,
} from '../../axiomancer-mechanics/src/World/Hazard/puzzle/hazard-puzzle.attempt-contract';
export {
    PLAY_LOG_DECK_EVENTS_PATH,
    PLAY_LOG_FIGHTS_PATH,
    PLAY_LOG_LIMITS,
    PLAY_LOG_SOURCES,
    PLAY_LOG_SOURCE_FILTERS,
    validateDeckEventPost,
    validateFightPost,
} from '../../axiomancer-mechanics/src/Combat/combat.play-log-contract';
export type {
    DeckEventList,
    DeckEventPost,
    DeckEventRow,
    FightList,
    FightPost,
    FightRow,
    PlayLogCreated,
    PlayLogError,
    PlayLogEvent,
    PlayLogOrigin,
    PlayLogSourceFilter,
    PlayLogSourceKind,
} from '../../axiomancer-mechanics/src/Combat/combat.play-log-contract';
export {
    PLAY_RUNS_PATH,
    PLAY_RUN_OUTCOMES,
    RUN_EVENTS_PATH,
    RUN_EVENT_KINDS,
    validatePlayRunEndPost,
    validatePlayRunPost,
    validateRunEventsPost,
} from '../../axiomancer-mechanics/src/Combat/combat.play-run-contract';
export type {
    PlayRunClosed,
    PlayRunEndPost,
    PlayRunList,
    PlayRunOpened,
    PlayRunOutcome,
    PlayRunPost,
    PlayRunRow,
    RunEvent,
    RunEventKind,
    RunEventList,
    RunEventRow,
    RunEventsCreated,
    RunEventsPost,
} from '../../axiomancer-mechanics/src/Combat/combat.play-run-contract';

export const FEEDBACK_PATH = '/v1/feedback';

export const FEEDBACK_KINDS = ['bug', 'proposal'] as const;

export const FEEDBACK_LIMITS = {
    bodyChars: 1000,
    requestBytes: 4 * 1024,
} as const;

export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

export interface FeedbackPost {
    kind: FeedbackKind;
    body: string;
    appVersion: string;
    source?: PlayLogSourceKind;
}

export interface Feedback {
    id: number;
    createdAt: string;
    source: PlayLogSourceKind;
    appVersion: string;
    kind: FeedbackKind;
    body: string;
}

export interface FeedbackList {
    feedback: Feedback[];
}

export type FeedbackValidation =
    | { ok: true; feedback: FeedbackPost; reasons: [] }
    | { ok: false; reasons: string[] };

export function validateFeedbackPost(post: unknown): FeedbackValidation {
    if (!isRecord(post)) return { ok: false, reasons: ['body: expected a JSON object'] };
    const reasons: string[] = [];

    checkOneOf(post.kind, FEEDBACK_KINDS, 'kind', reasons);
    checkText(post.appVersion, 'appVersion', reasons, false);
    if (post.source !== undefined) checkOneOf(post.source, PLAY_LOG_SOURCES, 'source', reasons);
    if (typeof post.body !== 'string') {
        reasons.push('body: expected a string');
    } else {
        const length = post.body.trim().length;
        if (length === 0) reasons.push('body: must not be empty');
        else if (length > FEEDBACK_LIMITS.bodyChars) reasons.push(`body: longer than ${FEEDBACK_LIMITS.bodyChars} characters`);
    }

    if (reasons.length > 0) return { ok: false, reasons };

    const feedback: FeedbackPost = {
        kind: post.kind as FeedbackKind,
        body: post.body as string,
        appVersion: post.appVersion as string,
    };
    if (post.source !== undefined) feedback.source = post.source as PlayLogSourceKind;
    return { ok: true, feedback, reasons: [] };
}
