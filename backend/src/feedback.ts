import type { Feedback, FeedbackPost, PlayLogSourceKind } from './contract';

interface FeedbackRecord {
    id: number;
    created_at: string;
    source: PlayLogSourceKind;
    app_version: string;
    kind: Feedback['kind'];
    body: string;
}

function toRow(record: FeedbackRecord): Feedback {
    return {
        id: record.id,
        createdAt: record.created_at,
        source: record.source,
        appVersion: record.app_version,
        kind: record.kind,
        body: record.body,
    };
}

export async function insertFeedback(
    db: D1Database,
    feedback: FeedbackPost,
    receivedAt: string,
): Promise<{ id: number; receivedAt: string }> {
    const result = await db
        .prepare('INSERT INTO feedback (created_at, source, app_version, kind, body) VALUES (?, ?, ?, ?, ?) RETURNING id')
        .bind(receivedAt, feedback.source ?? 'human', feedback.appVersion, feedback.kind, feedback.body)
        .first<{ id: number }>();
    if (!result) throw new Error('insert returned no id');
    return { id: result.id, receivedAt };
}

export async function listFeedback(db: D1Database, source: PlayLogSourceKind | null = null): Promise<Feedback[]> {
    const { results } = await db
        .prepare('SELECT * FROM feedback WHERE (?1 IS NULL OR source = ?1) ORDER BY id DESC')
        .bind(source)
        .all<FeedbackRecord>();
    return results.map(toRow);
}
