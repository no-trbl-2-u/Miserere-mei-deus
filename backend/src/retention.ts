import type { PlayLogSourceKind } from './contract';

export const RETENTION_DAYS = 14;

export const RETENTION_SOURCES: readonly PlayLogSourceKind[] = ['sim', 'harness'];

export interface RetentionLimits {
    maxRuns: number;
    maxRows: number;
    maxBatches: number;
}

export const RETENTION_LIMITS: RetentionLimits = { maxRuns: 200, maxRows: 1000, maxBatches: 25 };

const RUN_CHILD_TABLES = ['run_events', 'fights', 'deck_events', 'puzzle_attempts'] as const;
type RunChildTable = (typeof RUN_CHILD_TABLES)[number];

export interface RetentionCounts {
    runs: number;
    run_events: number;
    fights: number;
    deck_events: number;
    puzzle_attempts: number;
    feedback: number;
}

export interface RetentionResult {
    cutoff: string;
    deleted: RetentionCounts;
    batches: number;
    capped: boolean;
}

const SOURCES_SQL = RETENTION_SOURCES.map((s) => `'${s}'`).join(', ');

export function retentionCutoff(now: Date, windowDays: number = RETENTION_DAYS): string {
    return new Date(now.getTime() - windowDays * 24 * 60 * 60 * 1000).toISOString();
}

interface RunCandidate {
    run_id: string;
    started_at: string;
    rows: number;
}

const emptyCounts = (): RetentionCounts => ({ runs: 0, run_events: 0, fights: 0, deck_events: 0, puzzle_attempts: 0, feedback: 0 });

async function oldRuns(db: D1Database, cutoff: string, limit: number): Promise<RunCandidate[]> {
    const childCounts = RUN_CHILD_TABLES.map(
        (table) => `(SELECT COUNT(*) FROM ${table} c WHERE c.run_id = p.run_id AND c.source IN (${SOURCES_SQL}))`,
    ).join(' + ');
    const { results } = await db
        .prepare(
            `SELECT p.run_id AS run_id, p.started_at AS started_at, 1 + ${childCounts} AS rows
             FROM play_runs p
             WHERE p.source IN (${SOURCES_SQL}) AND p.started_at < ?
             ORDER BY p.started_at, p.run_id
             LIMIT ?`,
        )
        .bind(cutoff, limit)
        .all<RunCandidate>();
    return results;
}

async function deleteRunBatch(db: D1Database, cutoff: string, limits: RetentionLimits): Promise<RetentionCounts> {
    const candidates = await oldRuns(db, cutoff, limits.maxRuns);
    if (candidates.length === 0) return emptyCounts();
    let rows = 0;
    let last = candidates[0];
    for (const candidate of candidates) {
        if (rows > 0 && rows + candidate.rows > limits.maxRows) break;
        rows += candidate.rows;
        last = candidate;
    }
    const upTo = `(SELECT run_id FROM play_runs WHERE source IN (${SOURCES_SQL}) AND (started_at, run_id) <= (?, ?))`;
    const statements = [
        ...RUN_CHILD_TABLES.map((table) =>
            db.prepare(`DELETE FROM ${table} WHERE source IN (${SOURCES_SQL}) AND run_id IN ${upTo}`).bind(last.started_at, last.run_id),
        ),
        db
            .prepare(`DELETE FROM play_runs WHERE source IN (${SOURCES_SQL}) AND (started_at, run_id) <= (?, ?)`)
            .bind(last.started_at, last.run_id),
    ];
    const results = await db.batch(statements);
    const changes = (index: number): number => results[index].meta.changes;
    const counts = emptyCounts();
    RUN_CHILD_TABLES.forEach((table, index) => {
        counts[table] = changes(index);
    });
    counts.runs = changes(RUN_CHILD_TABLES.length);
    return counts;
}

async function deleteLooseBatch(db: D1Database, table: RunChildTable, cutoff: string, maxRows: number): Promise<number> {
    const result = await db
        .prepare(
            `DELETE FROM ${table} WHERE id IN (
                 SELECT id FROM ${table}
                 WHERE source IN (${SOURCES_SQL}) AND received_at < ?
                   AND (run_id IS NULL OR run_id NOT IN (SELECT run_id FROM play_runs))
                 ORDER BY received_at, id
                 LIMIT ?
             )`,
        )
        .bind(cutoff, maxRows)
        .run();
    return result.meta.changes;
}

async function deleteFeedbackBatch(db: D1Database, cutoff: string, maxRows: number): Promise<number> {
    const result = await db
        .prepare(
            `DELETE FROM feedback WHERE id IN (
                 SELECT id FROM feedback
                 WHERE source IN (${SOURCES_SQL}) AND created_at < ?
                 ORDER BY created_at, id
                 LIMIT ?
             )`,
        )
        .bind(cutoff, maxRows)
        .run();
    return result.meta.changes;
}

export async function runRetention(
    db: D1Database,
    now: Date,
    limits: RetentionLimits = RETENTION_LIMITS,
    windowDays: number = RETENTION_DAYS,
): Promise<RetentionResult> {
    const cutoff = retentionCutoff(now, windowDays);
    const deleted = emptyCounts();
    let batches = 0;
    let capped = false;

    while (true) {
        if (batches >= limits.maxBatches) {
            capped = true;
            break;
        }
        const counts = await deleteRunBatch(db, cutoff, limits);
        if (counts.runs === 0) break;
        batches += 1;
        for (const key of Object.keys(deleted) as (keyof RetentionCounts)[]) deleted[key] += counts[key];
    }

    for (const table of RUN_CHILD_TABLES) {
        while (!capped) {
            if (batches >= limits.maxBatches) {
                capped = true;
                break;
            }
            const count = await deleteLooseBatch(db, table, cutoff, limits.maxRows);
            if (count === 0) break;
            batches += 1;
            deleted[table] += count;
            if (count < limits.maxRows) break;
        }
    }

    while (!capped) {
        if (batches >= limits.maxBatches) {
            capped = true;
            break;
        }
        const count = await deleteFeedbackBatch(db, cutoff, limits.maxRows);
        if (count === 0) break;
        batches += 1;
        deleted.feedback += count;
        if (count < limits.maxRows) break;
    }
    return { cutoff, deleted, batches, capped };
}

export function retentionLogLine(result: RetentionResult): string {
    const { deleted } = result;
    return (
        `retention: cutoff=${result.cutoff} runs=${deleted.runs} run_events=${deleted.run_events} fights=${deleted.fights} ` +
        `deck_events=${deleted.deck_events} puzzle_attempts=${deleted.puzzle_attempts} feedback=${deleted.feedback} batches=${result.batches} capped=${result.capped}`
    );
}
