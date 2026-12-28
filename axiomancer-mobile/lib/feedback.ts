/**
 * The app's side of the feedback box: one POST of what the player typed to
 * the `miserere-api` Worker's `/v1/feedback`, with the build's version and the
 * play log's `source` stamp. Unlike the play-log posters this one tells its
 * caller how it went: the form says thanks on `true` and keeps the draft on
 * `false`. No retry, no queue, nothing kept in the save.
 *
 * The Worker's contract lives in `backend/src/contract.ts`, which the app does
 * not import; the path and the body shape are repeated here and the tests pin
 * the body.
 */

import type { PlayLogSourceKind } from '@mechanics';

import { playLogSourceKind } from '@/lib/playLog';
import { puzzleApiConfig, puzzleAppBuild, type PuzzleFetch } from '@/lib/puzzleAttempts';
import type { FeedbackDraft } from '@/state/presenters/settings.engine';

export const FEEDBACK_PATH = '/v1/feedback';

export interface FeedbackPostBody {
    kind: 'bug' | 'proposal';
    body: string;
    appVersion: string;
    source: PlayLogSourceKind;
}

function warnNotSent(reason: string): void {
    console.warn(`[feedback] not sent: ${reason}`);
}

/** Whether this build can post feedback at all: false with no API baked in (dev, web, TestFlight), where SETTINGS hides the row. */
export function canSendFeedback(): boolean {
    return puzzleApiConfig() !== null;
}

/** Posts one draft. Resolves true on a 2xx; a build with no API, a non-2xx or a thrown fetch resolves false. Never throws. */
export async function sendFeedback(draft: FeedbackDraft, fetcher: PuzzleFetch = fetch): Promise<boolean> {
    const config = puzzleApiConfig();
    if (config === null) {
        warnNotSent('no API configured');
        return false;
    }
    const body: FeedbackPostBody = {
        kind: draft.kind,
        body: draft.text.trim(),
        appVersion: puzzleAppBuild(),
        source: playLogSourceKind(),
    };
    try {
        const res = await fetcher(`${config.url}${FEEDBACK_PATH}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.token}` },
            body: JSON.stringify(body),
        });
        if (res.ok) return true;
        warnNotSent(`HTTP ${res.status}`);
    } catch (err) {
        warnNotSent(err instanceof Error ? err.message : String(err));
    }
    return false;
}
