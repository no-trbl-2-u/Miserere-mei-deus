import type { PlayLogSourceFilter } from './contract';
import type { Env } from './env';

export const REPORTS_PATH_PREFIX = '/v1/reports/';

export const REPORT_NAMES = ['card-usage', 'card-gaps', 'signature-usage', 'card-vs-bot', 'run-summary', 'run-ends', 'run-pacing', 'coverage'] as const;
export type ReportName = (typeof REPORT_NAMES)[number];

export function isReportName(value: string): value is ReportName {
    return (REPORT_NAMES as readonly string[]).includes(value);
}

export interface ReportSpec {
    defaultSource: 'human' | 'all';
    filters: readonly ('source' | 'card')[];
}

export const REPORT_SPECS: Record<ReportName, ReportSpec> = {
    'card-usage': { defaultSource: 'human', filters: ['source', 'card'] },
    'card-gaps': { defaultSource: 'human', filters: ['source'] },
    'signature-usage': { defaultSource: 'human', filters: ['source'] },
    'card-vs-bot': { defaultSource: 'human', filters: [] },
    'run-summary': { defaultSource: 'all', filters: ['source'] },
    'run-ends': { defaultSource: 'all', filters: ['source'] },
    'run-pacing': { defaultSource: 'all', filters: ['source'] },
    coverage: { defaultSource: 'all', filters: ['source'] },
};

export interface CardUsageRow {
    cardId: string;
    fightsInDeck: number;
    drawn: number;
    played: number;
    free: number;
    paid: number;
    held: number;
    fizzled: number;
    offered: number;
    picked: number;
    skipped: number;
    removed: number;
    transformed: number;
    transformedInto: number;
    upgraded: number;
}

export interface CardUsageReport {
    report: 'card-usage';
    build: string | null;
    source: PlayLogSourceFilter;
    card: string | null;
    fights: number;
    scrapsWithoutCard: number;
    drawnUnknownFights: number;
    cards: CardUsageRow[];
}

export interface ThreatGapRow {
    enemyId: string;
    threat: string;
    overwhelmed: number;
    fights: number;
}

export interface DiceGapRow {
    enemyId: string;
    color: string;
    rolled: number;
    unspent: number;
}

export interface DefeatGapRow {
    enemyId: string;
    cause: string;
    fights: number;
}

export interface CardGapsReport {
    report: 'card-gaps';
    build: string | null;
    source: PlayLogSourceFilter;
    fights: number;
    threats: ThreatGapRow[];
    unspentDice: DiceGapRow[];
    defeats: DefeatGapRow[];
}

export interface SignatureUsageRow {
    signatureId: string;
    fightsWorn: number;
    fightsCast: number;
    casts: number;
    castsPerFight: number | null;
    refused: number;
}

export interface SignatureUsageReport {
    report: 'signature-usage';
    build: string | null;
    source: PlayLogSourceFilter;
    fights: number;
    fightsWornUnknown: number;
    signatures: SignatureUsageRow[];
}

export interface CardVsBotCounts {
    fightsInDeck: number;
    drawn: number;
    played: number;
    offered: number;
    picked: number;
    skipped: number;
    transformed: number;
    transformedInto: number;
    upgraded: number;
    inDeckPerFight: number | null;
    drawnPerFight: number | null;
    playedPerFight: number | null;
    pickedPerOffer: number | null;
    skippedPerOffer: number | null;
}

export interface CardVsBotColumn {
    column: string;
    source: 'human' | 'sim';
    fights: number;
}

export interface CardVsBotRow {
    cardId: string;
    columns: Record<string, CardVsBotCounts>;
}

export interface CardVsBotReport {
    report: 'card-vs-bot';
    build: string | null;
    buildDefaulted: boolean;
    sources: ['human', 'sim'];
    columns: CardVsBotColumn[];
    cards: CardVsBotRow[];
}

export interface RunSummaryRow {
    source: string;
    policyId: string | null;
    runs: number;
    open: number;
    runOver: number;
    chapterClear: number;
    reset: number;
    avgLevel: number | null;
    maxLevel: number | null;
    avgVitaeEnd: number | null;
    avgNodesResolved: number | null;
    maxNodesResolved: number | null;
    furthestNodeId: string | null;
}

export interface RunSummaryReport {
    report: 'run-summary';
    build: string | null;
    source: PlayLogSourceFilter;
    runs: number;
    summary: RunSummaryRow[];
}

export interface RunEndsRow {
    source: string;
    policyId: string | null;
    endNodeId: string | null;
    runs: number;
    runOver: number;
    chapterClear: number;
    avgLevel: number | null;
    avgVitaeEnd: number | null;
}

export interface RunEndsReport {
    report: 'run-ends';
    build: string | null;
    source: PlayLogSourceFilter;
    runs: number;
    ends: RunEndsRow[];
}

export interface RunPacingRow {
    source: string;
    policyId: string | null;
    nodeId: string;
    runs: number;
    avgResolvedBefore: number | null;
    avgLevel: number | null;
    avgVitae: number | null;
    resolutionsWithoutStats: number;
    rests: number;
    withdrawals: number;
}

export interface RunPacingReport {
    report: 'run-pacing';
    build: string | null;
    source: PlayLogSourceFilter;
    runs: number;
    pacing: RunPacingRow[];
}

export const COVERAGE_KINDS = ['node', 'quest-step', 'enemy', 'hazard', 'item'] as const;
export type CoverageKind = (typeof COVERAGE_KINDS)[number];

export interface CoverageRow {
    source: string;
    policyId: string | null;
    kind: CoverageKind;
    id: string;
    runs: number;
    count: number;
    cleared: number | null;
}

export interface CoverageReport {
    report: 'coverage';
    build: string | null;
    source: PlayLogSourceFilter;
    runs: number;
    coverage: CoverageRow[];
}

export type Report =
    | CardUsageReport
    | CardGapsReport
    | SignatureUsageReport
    | CardVsBotReport
    | RunSummaryReport
    | RunEndsReport
    | RunPacingReport
    | CoverageReport;

export interface ReportQuery {
    build: string | null;
    card: string | null;
    source: PlayLogSourceFilter;
}

const sourceParam = (source: PlayLogSourceFilter): string | null => (source === 'all' ? null : source);

const FIGHTS_CTE = `
    f AS (SELECT * FROM fights WHERE (?1 IS NULL OR build_commit = ?1) AND (?2 IS NULL OR source = ?2)),
    ev AS (
        SELECT f.id AS fight_id, f.enemy_id, CAST(e.key AS INTEGER) AS ord, e.value AS v,
               json_extract(e.value, '$.kind') AS kind
        FROM f, json_each(f.events_json) AS e
    )`;

const FIGHT_COUNT_SQL = 'SELECT COUNT(*) AS n FROM fights WHERE (?1 IS NULL OR build_commit = ?1) AND (?2 IS NULL OR source = ?2)';

const SCRAPS_WITHOUT_CARD_SQL = `
WITH ${FIGHTS_CTE}
SELECT COUNT(*) AS n FROM ev
WHERE kind = 'conviction-gained' AND json_extract(v, '$.reason') = 'scrap' AND json_extract(v, '$.cardId') IS NULL`;

const HAND_CTES = `
    seg AS (
        SELECT ev.*, COALESCE(SUM(kind = 'phase-resolved') OVER (
            PARTITION BY fight_id ORDER BY ord ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0) AS turn_ends
        FROM ev
    ),
    fight_ends AS (SELECT fight_id, SUM(kind = 'phase-resolved') AS last_end FROM ev GROUP BY fight_id),
    draws AS (
        SELECT seg.fight_id, c.value AS card_id, seg.turn_ends
        FROM seg, json_each(seg.v, '$.cards') AS c WHERE seg.kind = 'hand-drawn'
    ),
    plays AS (
        SELECT fight_id, json_extract(v, '$.cardId') AS card_id, turn_ends,
               json_extract(v, '$.useBottom') AS paid
        FROM seg WHERE kind = 'card-played'
    ),
    scraps AS (
        SELECT fight_id, json_extract(v, '$.cardId') AS card_id, turn_ends
        FROM seg WHERE kind = 'conviction-gained' AND json_extract(v, '$.reason') = 'scrap'
              AND json_extract(v, '$.cardId') IS NOT NULL
    ),
    exits AS (
        SELECT x.*, ROW_NUMBER() OVER (PARTITION BY fight_id, card_id ORDER BY ord) AS rnk,
               (SELECT COUNT(*) FROM seg AS d, json_each(d.v, '$.cards') AS c
                WHERE d.fight_id = x.fight_id AND d.kind = 'hand-drawn' AND d.ord < x.ord AND c.value = x.card_id) AS drawn_before
        FROM (
            SELECT fight_id, json_extract(v, '$.cardId') AS card_id, turn_ends, ord, kind = 'card-played' AS is_play
            FROM seg
            WHERE kind = 'card-played'
               OR (kind = 'conviction-gained' AND json_extract(v, '$.reason') = 'scrap' AND json_extract(v, '$.cardId') IS NOT NULL)
        ) AS x
    ),
    exit_gaps AS (
        SELECT *, MAX(0, MAX(rnk - drawn_before) OVER (PARTITION BY fight_id, card_id)) AS gap FROM exits
    ),
    unmatched AS (
        SELECT fight_id, card_id, turn_ends, is_play FROM exit_gaps WHERE rnk <= gap
    )`;

const DRAWN_UNKNOWN_SQL = `
WITH ${FIGHTS_CTE},${HAND_CTES}
SELECT COUNT(DISTINCT fight_id) AS n FROM unmatched WHERE is_play = 1`;

const CARD_USAGE_SQL = `
WITH ${FIGHTS_CTE},${HAND_CTES},
    per_fight AS (
        SELECT k.fight_id, k.card_id,
               COALESCE(d.n, 0) AS draws, COALESCE(d.ends, 0) AS draw_ends,
               COALESCE(p.n, 0) AS plays, COALESCE(p.ends, 0) + COALESCE(s.ends, 0) AS play_ends,
               COALESCE(p.n, 0) + COALESCE(s.n, 0) AS exits,
               COALESCE(u.n, 0) AS unmatched, COALESCE(u.ends, 0) AS unmatched_ends,
               COALESCE(p.paid, 0) AS paid, fe.last_end
        FROM (SELECT fight_id, card_id FROM draws UNION SELECT fight_id, card_id FROM plays
              UNION SELECT fight_id, card_id FROM scraps) AS k
        JOIN fight_ends AS fe ON fe.fight_id = k.fight_id
        LEFT JOIN (SELECT fight_id, card_id, COUNT(*) AS n, SUM(turn_ends) AS ends
                   FROM draws GROUP BY fight_id, card_id) AS d
               ON d.fight_id = k.fight_id AND d.card_id = k.card_id
        LEFT JOIN (SELECT fight_id, card_id, COUNT(*) AS n, SUM(turn_ends) AS ends, SUM(paid) AS paid
                   FROM plays GROUP BY fight_id, card_id) AS p
               ON p.fight_id = k.fight_id AND p.card_id = k.card_id
        LEFT JOIN (SELECT fight_id, card_id, COUNT(*) AS n, SUM(turn_ends) AS ends
                   FROM scraps GROUP BY fight_id, card_id) AS s
               ON s.fight_id = k.fight_id AND s.card_id = k.card_id
        LEFT JOIN (SELECT fight_id, card_id, COUNT(*) AS n, SUM(turn_ends) AS ends
                   FROM unmatched GROUP BY fight_id, card_id) AS u
               ON u.fight_id = k.fight_id AND u.card_id = k.card_id
    ),
    hand AS (
        SELECT card_id, SUM(draws) AS drawn, SUM(plays) AS played, SUM(paid) AS paid,
               SUM(MAX(0, play_ends - unmatched_ends - draw_ends + MAX(0, draws - (exits - unmatched)) * last_end)) AS held
        FROM per_fight GROUP BY card_id
    ),
    in_deck AS (
        SELECT d.value AS card_id, COUNT(DISTINCT f.id) AS n FROM f, json_each(f.deck_json) AS d GROUP BY d.value
    ),
    fizzles AS (
        SELECT json_extract(v, '$.cardId') AS card_id, COUNT(*) AS n FROM ev WHERE kind = 'effect-fizzled' GROUP BY 1
    ),
    de AS (
        SELECT * FROM deck_events WHERE (?1 IS NULL OR build_commit = ?1) AND (?2 IS NULL OR source = ?2)
    ),
    offers AS (
        SELECT o.value AS card_id, COUNT(*) AS offered,
               SUM(o.value = de.card_id) AS picked,
               SUM(de.card_id IS NULL OR o.value <> de.card_id) AS skipped
        FROM de, json_each(de.offered_json) AS o
        WHERE de.kind IN ('reward', 'cache-reward') GROUP BY o.value
    ),
    -- A transform counts for the card it replaced (card_id) and for the one it became (the one entry of
    -- offered_json), so a card that only ever appears as a result still gets a row. The union is inside this
    -- CTE, so the cards CTE below keeps its four terms.
    changes AS (
        SELECT card_id, SUM(removed) AS removed, SUM(transformed) AS transformed, SUM(upgraded) AS upgraded,
               SUM(became) AS became
        FROM (
            SELECT card_id, kind = 'remove' AS removed, kind = 'transform' AS transformed, kind = 'upgrade' AS upgraded,
                   0 AS became
            FROM de WHERE kind IN ('remove', 'transform', 'upgrade')
            UNION ALL
            SELECT json_extract(offered_json, '$[0]'), 0, 0, 0, 1 FROM de WHERE kind = 'transform'
        )
        WHERE card_id IS NOT NULL GROUP BY card_id
    ),
    -- D1 caps a compound SELECT at a few terms. A fizzle always follows a
    -- play of its card and a pick is always among the cards offered, so
    -- neither adds a card the four below lack.
    cards AS (
        SELECT card_id FROM in_deck UNION SELECT card_id FROM hand
        UNION SELECT card_id FROM offers UNION SELECT card_id FROM changes
    )
SELECT c.card_id AS cardId,
       COALESCE(i.n, 0) AS fightsInDeck,
       COALESCE(h.drawn, 0) AS drawn,
       COALESCE(h.played, 0) AS played,
       COALESCE(h.played, 0) - COALESCE(h.paid, 0) AS free,
       COALESCE(h.paid, 0) AS paid,
       COALESCE(h.held, 0) AS held,
       COALESCE(z.n, 0) AS fizzled,
       COALESCE(o.offered, 0) AS offered,
       COALESCE(o.picked, 0) AS picked,
       COALESCE(o.skipped, 0) AS skipped,
       COALESCE(r.removed, 0) AS removed,
       COALESCE(r.transformed, 0) AS transformed,
       COALESCE(r.became, 0) AS transformedInto,
       COALESCE(r.upgraded, 0) AS upgraded
FROM cards AS c
LEFT JOIN in_deck AS i ON i.card_id = c.card_id
LEFT JOIN hand AS h ON h.card_id = c.card_id
LEFT JOIN fizzles AS z ON z.card_id = c.card_id
LEFT JOIN offers AS o ON o.card_id = c.card_id
LEFT JOIN changes AS r ON r.card_id = c.card_id
WHERE c.card_id IS NOT NULL AND (?3 IS NULL OR c.card_id = ?3)
ORDER BY fightsInDeck DESC, played DESC, cardId`;

const THREAT_GAPS_SQL = `
WITH ${FIGHTS_CTE}
SELECT enemy_id AS enemyId, threat, COUNT(*) AS overwhelmed, COUNT(DISTINCT fight_id) AS fights
FROM (
    SELECT p.fight_id, p.enemy_id,
           COALESCE((SELECT json_extract(t.v, '$.description') FROM ev AS t
                     WHERE t.fight_id = p.fight_id AND t.kind = 'threat-fired' AND t.ord < p.ord
                       AND json_extract(t.v, '$.phaseIndex') = json_extract(p.v, '$.phaseIndex')
                     ORDER BY t.ord DESC LIMIT 1),
                    'phase ' || (json_extract(p.v, '$.phaseIndex') + 1)) AS threat
    FROM ev AS p
    WHERE p.kind = 'phase-resolved' AND json_extract(p.v, '$.mark') = 'overwhelmed'
)
GROUP BY enemy_id, threat
ORDER BY enemyId, overwhelmed DESC, threat`;

const DICE_GAPS_SQL = `
WITH ${FIGHTS_CTE},
    tr AS (
        SELECT ev.*, SUM(kind = 'turn-dice-rolled') OVER (PARTITION BY fight_id ORDER BY ord) AS turn_no FROM ev
    ),
    ended AS (SELECT DISTINCT fight_id, turn_no FROM tr WHERE kind = 'phase-resolved'),
    rolled AS (
        SELECT tr.fight_id, tr.enemy_id, tr.turn_no,
               json_extract(d.value, '$.id') AS die_id, json_extract(d.value, '$.color') AS color
        FROM tr, json_each(tr.v, '$.dice') AS d
        JOIN ended ON ended.fight_id = tr.fight_id AND ended.turn_no = tr.turn_no
        WHERE tr.kind = 'turn-dice-rolled'
          AND json_extract(d.value, '$.state') = 'available'
          AND COALESCE(json_extract(d.value, '$.face'), 'mana') <> 'miss'
          AND json_extract(d.value, '$.color') <> 'x'
    ),
    used AS (
        SELECT DISTINCT fight_id, turn_no, json_extract(v, '$.dieId') AS die_id FROM tr
        WHERE kind IN ('die-spent', 'die-banked', 'floating-die-spent')
    )
SELECT r.enemy_id AS enemyId, r.color, COUNT(*) AS rolled,
       SUM(NOT EXISTS (SELECT 1 FROM used AS u
                       WHERE u.fight_id = r.fight_id AND u.turn_no = r.turn_no AND u.die_id = r.die_id)) AS unspent
FROM rolled AS r
GROUP BY r.enemy_id, r.color
ORDER BY enemyId, unspent DESC, color`;

const DEFEAT_GAPS_SQL = `
WITH ${FIGHTS_CTE}
SELECT enemy_id AS enemyId, COALESCE(cause, 'unknown') AS cause, COUNT(*) AS fights
FROM (
    SELECT f.id, f.enemy_id,
           (SELECT CASE WHEN ev.kind = 'threat-fired' THEN json_extract(ev.v, '$.description')
                        ELSE 'DoT: ' || json_extract(ev.v, '$.label') END
            FROM ev
            WHERE ev.fight_id = f.id
              AND (ev.kind = 'threat-fired'
                   OR (ev.kind = 'dot-tick' AND json_extract(ev.v, '$.target') = 'self'))
            ORDER BY ev.ord DESC LIMIT 1) AS cause
    FROM f WHERE f.outcome = 'defeat'
)
GROUP BY enemy_id, cause
ORDER BY enemyId, fights DESC, cause`;

const WORN_UNKNOWN_SQL = `
WITH ${FIGHTS_CTE}
SELECT COUNT(*) AS n FROM f WHERE signatures_json IS NULL`;

const SIGNATURE_USAGE_SQL = `
WITH ${FIGHTS_CTE},
    worn AS (
        SELECT s.value AS sig, COUNT(DISTINCT f.id) AS n FROM f, json_each(f.signatures_json) AS s GROUP BY s.value
    ),
    casts AS (
        SELECT json_extract(v, '$.signatureId') AS sig, COUNT(*) AS casts, COUNT(DISTINCT fight_id) AS fights
        FROM ev WHERE kind = 'signature-cast' GROUP BY 1
    ),
    refusals AS (
        SELECT json_extract(v, '$.signatureId') AS sig, COUNT(*) AS n
        FROM ev WHERE kind = 'ui-signature-refused' GROUP BY 1
    ),
    sigs AS (SELECT sig FROM worn UNION SELECT sig FROM casts UNION SELECT sig FROM refusals)
SELECT s.sig AS signatureId,
       COALESCE(w.n, 0) AS fightsWorn,
       COALESCE(c.fights, 0) AS fightsCast,
       COALESCE(c.casts, 0) AS casts,
       CASE WHEN COALESCE(w.n, 0) = 0 THEN NULL ELSE ROUND(1.0 * COALESCE(c.casts, 0) / w.n, 2) END AS castsPerFight,
       COALESCE(r.n, 0) AS refused
FROM sigs AS s
LEFT JOIN worn AS w ON w.sig = s.sig
LEFT JOIN casts AS c ON c.sig = s.sig
LEFT JOIN refusals AS r ON r.sig = s.sig
WHERE s.sig IS NOT NULL
ORDER BY fightsWorn DESC, casts DESC, signatureId`;

const COLUMN_OF_FIGHT = `CASE WHEN fights.source = 'sim'
        THEN COALESCE((SELECT p.policy_id FROM play_runs AS p WHERE p.run_id = fights.run_id), 'unnamed')
        ELSE 'human' END`;
const COLUMN_OF_DECK_EVENT = `CASE WHEN deck_events.source = 'sim'
        THEN COALESCE((SELECT p.policy_id FROM play_runs AS p WHERE p.run_id = deck_events.run_id), 'unnamed')
        ELSE 'human' END`;

const VS_BOT_BUILD_SQL = `
SELECT build_commit AS build FROM fights
WHERE build_commit IS NOT NULL AND source IN ('human', 'sim')
GROUP BY build_commit
HAVING SUM(source = 'human') > 0 AND SUM(source = 'sim') > 0
ORDER BY MAX(id) DESC LIMIT 1`;

const VS_BOT_COLUMNS_SQL = `
SELECT ${COLUMN_OF_FIGHT} AS col, MAX(source) AS source, COUNT(*) AS fights FROM fights
WHERE build_commit = ?1 AND source IN ('human', 'sim') GROUP BY col`;

const VS_BOT_CARDS_SQL = `
WITH f AS (
        SELECT id, deck_json, events_json, ${COLUMN_OF_FIGHT} AS col FROM fights
        WHERE build_commit = ?1 AND source IN ('human', 'sim')
    ),
    ev AS (
        SELECT f.id AS fight_id, f.col, e.value AS v, json_extract(e.value, '$.kind') AS kind
        FROM f, json_each(f.events_json) AS e
    ),
    in_deck AS (
        SELECT f.col, d.value AS card_id, COUNT(DISTINCT f.id) AS n FROM f, json_each(f.deck_json) AS d GROUP BY 1, 2
    ),
    -- Draws and plays share one CTE, so keys keeps four terms with the card changes below.
    hand AS (
        SELECT col, card_id, SUM(drawn) AS drawn, SUM(played) AS played FROM (
            SELECT ev.col, c.value AS card_id, 1 AS drawn, 0 AS played
            FROM ev, json_each(ev.v, '$.cards') AS c WHERE ev.kind = 'hand-drawn'
            UNION ALL
            SELECT col, json_extract(v, '$.cardId'), 0, 1 FROM ev WHERE kind = 'card-played'
        ) GROUP BY col, card_id
    ),
    de AS (
        SELECT deck_events.kind, deck_events.card_id, deck_events.offered_json, ${COLUMN_OF_DECK_EVENT} AS col
        FROM deck_events WHERE build_commit = ?1 AND source IN ('human', 'sim')
    ),
    offers AS (
        SELECT de.col, o.value AS card_id, COUNT(*) AS offered,
               SUM(o.value = de.card_id) AS picked,
               SUM(de.card_id IS NULL OR o.value <> de.card_id) AS skipped
        FROM de, json_each(de.offered_json) AS o WHERE de.kind IN ('reward', 'cache-reward') GROUP BY 1, 2
    ),
    -- A transform counts for the card it replaced and for the one it became, as in card-usage.
    changes AS (
        SELECT col, card_id, SUM(transformed) AS transformed, SUM(upgraded) AS upgraded, SUM(became) AS became
        FROM (
            SELECT col, card_id, kind = 'transform' AS transformed, kind = 'upgrade' AS upgraded, 0 AS became
            FROM de WHERE kind IN ('transform', 'upgrade')
            UNION ALL
            SELECT col, json_extract(offered_json, '$[0]'), 0, 0, 1 FROM de WHERE kind = 'transform'
        )
        WHERE card_id IS NOT NULL GROUP BY col, card_id
    ),
    -- Four terms: D1 caps a compound SELECT at a few.
    keys AS (
        SELECT col, card_id FROM in_deck UNION SELECT col, card_id FROM hand
        UNION SELECT col, card_id FROM offers UNION SELECT col, card_id FROM changes
    )
SELECT k.col AS col, k.card_id AS cardId,
       COALESCE(i.n, 0) AS fightsInDeck, COALESCE(h.drawn, 0) AS drawn, COALESCE(h.played, 0) AS played,
       COALESCE(o.offered, 0) AS offered, COALESCE(o.picked, 0) AS picked, COALESCE(o.skipped, 0) AS skipped,
       COALESCE(x.transformed, 0) AS transformed, COALESCE(x.became, 0) AS transformedInto, COALESCE(x.upgraded, 0) AS upgraded
FROM keys AS k
LEFT JOIN in_deck AS i ON i.col = k.col AND i.card_id = k.card_id
LEFT JOIN hand AS h ON h.col = k.col AND h.card_id = k.card_id
LEFT JOIN offers AS o ON o.col = k.col AND o.card_id = k.card_id
LEFT JOIN changes AS x ON x.col = k.col AND x.card_id = k.card_id
WHERE k.card_id IS NOT NULL`;

const RUN_SUMMARY_SQL = `
WITH r AS (
    SELECT *, CASE WHEN source = 'sim' THEN policy_id END AS pol FROM play_runs
    WHERE (?1 IS NULL OR build_commit = ?1) AND (?2 IS NULL OR source = ?2)
)
SELECT g.source AS source, g.pol AS policyId, g.runs, g.open, g.runOver, g.chapterClear, g.reset,
       g.avgLevel, g.maxLevel, g.avgVitaeEnd, g.avgNodesResolved, g.maxNodesResolved,
       (SELECT q.end_node_id FROM r AS q
        WHERE q.source = g.source AND q.pol IS g.pol AND q.nodes_resolved IS NOT NULL
        ORDER BY q.nodes_resolved DESC, q.id DESC LIMIT 1) AS furthestNodeId
FROM (
    SELECT source, pol, COUNT(*) AS runs,
           COALESCE(SUM(ended_at IS NULL), 0) AS open,
           COALESCE(SUM(outcome = 'run-over'), 0) AS runOver,
           COALESCE(SUM(outcome = 'chapter-clear'), 0) AS chapterClear,
           COALESCE(SUM(outcome = 'reset'), 0) AS reset,
           ROUND(AVG(level), 1) AS avgLevel, MAX(level) AS maxLevel,
           ROUND(AVG(vitae_end), 1) AS avgVitaeEnd,
           ROUND(AVG(nodes_resolved), 1) AS avgNodesResolved, MAX(nodes_resolved) AS maxNodesResolved
    FROM r GROUP BY source, pol
) AS g
ORDER BY CASE g.source WHEN 'human' THEN 0 WHEN 'harness' THEN 1 ELSE 2 END, g.pol`;

const RUN_ENDS_SQL = `
SELECT source, CASE WHEN source = 'sim' THEN policy_id END AS policyId, end_node_id AS endNodeId,
       COUNT(*) AS runs,
       COALESCE(SUM(outcome = 'run-over'), 0) AS runOver,
       COALESCE(SUM(outcome = 'chapter-clear'), 0) AS chapterClear,
       ROUND(AVG(level), 1) AS avgLevel, ROUND(AVG(vitae_end), 1) AS avgVitaeEnd
FROM play_runs
WHERE ended_at IS NOT NULL AND (?1 IS NULL OR build_commit = ?1) AND (?2 IS NULL OR source = ?2)
GROUP BY source, policyId, end_node_id
ORDER BY CASE source WHEN 'human' THEN 0 WHEN 'harness' THEN 1 ELSE 2 END, policyId, runs DESC, endNodeId`;

const RUN_COUNT_SQL = `
SELECT COUNT(*) AS n FROM play_runs WHERE (?1 IS NULL OR build_commit = ?1) AND (?2 IS NULL OR source = ?2)`;

const RUN_PACING_SQL = `
WITH r AS (
        SELECT run_id, source, CASE WHEN source = 'sim' THEN policy_id END AS pol FROM play_runs
        WHERE (?1 IS NULL OR build_commit = ?1) AND (?2 IS NULL OR source = ?2)
    ),
    ev AS (
        SELECT r.source, r.pol, e.run_id, e.seq, e.kind, e.payload_json AS p
        FROM run_events AS e JOIN r ON r.run_id = e.run_id WHERE e.kind IN ('node-entered', 'node-resolved')
    ),
    first_in AS (
        SELECT source, pol, run_id, json_extract(p, '$.nodeId') AS node_id, MIN(seq) AS seq
        FROM ev WHERE kind = 'node-entered' GROUP BY source, pol, run_id, node_id
    ),
    entered AS (
        SELECT fi.source, fi.pol, fi.node_id, COUNT(*) AS runs,
               AVG((SELECT COUNT(*) FROM ev AS x WHERE x.run_id = fi.run_id AND x.kind = 'node-resolved' AND x.seq < fi.seq)) AS before
        FROM first_in AS fi GROUP BY fi.source, fi.pol, fi.node_id
    ),
    resolved AS (
        SELECT source, pol, json_extract(p, '$.nodeId') AS node_id,
               AVG(json_extract(p, '$.level')) AS lvl, AVG(json_extract(p, '$.vitae')) AS vit,
               COALESCE(SUM(json_extract(p, '$.level') IS NULL OR json_extract(p, '$.vitae') IS NULL), 0) AS no_stats,
               COALESCE(SUM(json_extract(p, '$.choice') = 'rest'), 0) AS rests,
               COALESCE(SUM(json_extract(p, '$.choice') = 'flee'), 0) AS withdrawals
        FROM ev WHERE kind = 'node-resolved' GROUP BY source, pol, node_id
    )
SELECT e.source AS source, e.pol AS policyId, e.node_id AS nodeId, e.runs AS runs,
       ROUND(e.before, 1) AS avgResolvedBefore, ROUND(x.lvl, 1) AS avgLevel, ROUND(x.vit, 1) AS avgVitae,
       COALESCE(x.no_stats, 0) AS resolutionsWithoutStats, COALESCE(x.rests, 0) AS rests, COALESCE(x.withdrawals, 0) AS withdrawals
FROM entered AS e
LEFT JOIN resolved AS x ON x.source = e.source AND x.pol IS e.pol AND x.node_id = e.node_id
ORDER BY CASE e.source WHEN 'human' THEN 0 WHEN 'harness' THEN 1 ELSE 2 END, e.pol, e.runs DESC, e.node_id`;

const COVERAGE_EVENTS_SQL = `
WITH r AS (
        SELECT run_id, source, CASE WHEN source = 'sim' THEN policy_id END AS pol FROM play_runs
        WHERE (?1 IS NULL OR build_commit = ?1) AND (?2 IS NULL OR source = ?2)
    ),
    ev AS (
        SELECT r.source, r.pol, e.run_id, e.kind, e.payload_json AS p
        FROM run_events AS e JOIN r ON r.run_id = e.run_id
        WHERE e.kind IN ('node-entered', 'node-resolved', 'quest-step', 'hazard-ended', 'item-gained')
    ),
    keyed AS (
        SELECT source, pol, run_id,
               CASE kind WHEN 'quest-step' THEN 'quest-step' WHEN 'hazard-ended' THEN 'hazard'
                         WHEN 'item-gained' THEN 'item' ELSE 'node' END AS cov_kind,
               CASE kind
                   WHEN 'quest-step' THEN CASE WHEN json_extract(p, '$.stepId') IS NULL THEN json_extract(p, '$.questId')
                                               ELSE json_extract(p, '$.questId') || '/' || json_extract(p, '$.stepId') END
                   WHEN 'hazard-ended' THEN json_extract(p, '$.hazardId')
                   WHEN 'item-gained' THEN json_extract(p, '$.itemId')
                   ELSE json_extract(p, '$.nodeId') END AS cov_id,
               kind <> 'node-resolved' AS counted,
               CASE kind WHEN 'node-resolved' THEN COALESCE(json_extract(p, '$.choice') <> 'flee', 1)
                         WHEN 'quest-step' THEN json_extract(p, '$.action') IN ('turn-in', 'complete')
                         WHEN 'hazard-ended' THEN json_extract(p, '$.cleared') = 1
                         ELSE 0 END AS went
        FROM ev
    )
SELECT source, pol AS policyId, cov_kind AS kind, cov_id AS id,
       COUNT(DISTINCT CASE WHEN counted THEN run_id END) AS runs,
       COALESCE(SUM(counted), 0) AS count,
       CASE WHEN cov_kind = 'item' THEN NULL ELSE COALESCE(SUM(went), 0) END AS cleared
FROM keyed WHERE cov_id IS NOT NULL
GROUP BY source, pol, cov_kind, cov_id
HAVING COUNT(DISTINCT CASE WHEN counted THEN run_id END) > 0`;

const COVERAGE_ENEMIES_SQL = `
SELECT f.source AS source,
       CASE WHEN f.source = 'sim' THEN (SELECT p.policy_id FROM play_runs AS p WHERE p.run_id = f.run_id) END AS policyId,
       'enemy' AS kind, f.enemy_id AS id,
       COUNT(DISTINCT f.run_id) AS runs, COUNT(*) AS count, COALESCE(SUM(f.outcome = 'victory'), 0) AS cleared
FROM fights AS f
WHERE (?1 IS NULL OR f.build_commit = ?1) AND (?2 IS NULL OR f.source = ?2)
GROUP BY f.source, policyId, f.enemy_id`;

const SOURCE_RANK: Record<string, number> = { human: 0, harness: 1 };
const COVERAGE_RANK: Record<string, number> = Object.fromEntries(COVERAGE_KINDS.map((k, i) => [k, i]));
const byText = (a: string | null, b: string | null): number => (a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1);

async function fightCount(db: D1Database, query: ReportQuery): Promise<number> {
    const row = await db.prepare(FIGHT_COUNT_SQL).bind(query.build, sourceParam(query.source)).first<{ n: number }>();
    return row?.n ?? 0;
}

export async function cardUsage(db: D1Database, query: ReportQuery): Promise<CardUsageReport> {
    const source = sourceParam(query.source);
    const { results } = await db.prepare(CARD_USAGE_SQL).bind(query.build, source, query.card).all<CardUsageRow>();
    const scraps = await db.prepare(SCRAPS_WITHOUT_CARD_SQL).bind(query.build, source).first<{ n: number }>();
    const unknown = await db.prepare(DRAWN_UNKNOWN_SQL).bind(query.build, source).first<{ n: number }>();
    return {
        report: 'card-usage', build: query.build, source: query.source, card: query.card, fights: await fightCount(db, query),
        scrapsWithoutCard: scraps?.n ?? 0, drawnUnknownFights: unknown?.n ?? 0, cards: results,
    };
}

export async function cardGaps(db: D1Database, query: ReportQuery): Promise<CardGapsReport> {
    const [threats, dice, defeats] = await db.batch([
        db.prepare(THREAT_GAPS_SQL).bind(query.build, sourceParam(query.source)),
        db.prepare(DICE_GAPS_SQL).bind(query.build, sourceParam(query.source)),
        db.prepare(DEFEAT_GAPS_SQL).bind(query.build, sourceParam(query.source)),
    ]);
    return {
        report: 'card-gaps',
        build: query.build,
        source: query.source,
        fights: await fightCount(db, query),
        threats: threats.results as unknown as ThreatGapRow[],
        unspentDice: dice.results as unknown as DiceGapRow[],
        defeats: defeats.results as unknown as DefeatGapRow[],
    };
}

export async function signatureUsage(db: D1Database, query: ReportQuery): Promise<SignatureUsageReport> {
    const { results } = await db.prepare(SIGNATURE_USAGE_SQL).bind(query.build, sourceParam(query.source)).all<SignatureUsageRow>();
    const unknown = await db.prepare(WORN_UNKNOWN_SQL).bind(query.build, sourceParam(query.source)).first<{ n: number }>();
    return {
        report: 'signature-usage', build: query.build, source: query.source, fights: await fightCount(db, query),
        fightsWornUnknown: unknown?.n ?? 0, signatures: results,
    };
}

const rate = (n: number, of: number): number | null => (of === 0 ? null : Math.round((100 * n) / of) / 100);

const NO_COUNTS = { fightsInDeck: 0, drawn: 0, played: 0, offered: 0, picked: 0, skipped: 0, transformed: 0, transformedInto: 0, upgraded: 0 };

function countsOf(raw: typeof NO_COUNTS, fights: number): CardVsBotCounts {
    return {
        ...raw,
        inDeckPerFight: rate(raw.fightsInDeck, fights),
        drawnPerFight: rate(raw.drawn, fights),
        playedPerFight: rate(raw.played, fights),
        pickedPerOffer: rate(raw.picked, raw.offered),
        skippedPerOffer: rate(raw.skipped, raw.offered),
    };
}

interface VsBotCardRow extends Record<string, string | number> {
    col: string;
    cardId: string;
}

export async function cardVsBot(db: D1Database, query: ReportQuery): Promise<CardVsBotReport> {
    const defaulted = query.build === null;
    const build = defaulted ? ((await db.prepare(VS_BOT_BUILD_SQL).first<{ build: string }>())?.build ?? null) : query.build;
    const empty: CardVsBotReport = { report: 'card-vs-bot', build, buildDefaulted: defaulted, sources: ['human', 'sim'], columns: [], cards: [] };
    if (build === null) return empty;

    const [cols, cards] = await db.batch([db.prepare(VS_BOT_COLUMNS_SQL).bind(build), db.prepare(VS_BOT_CARDS_SQL).bind(build)]);
    const columns = (cols.results as unknown as { col: string; source: 'human' | 'sim'; fights: number }[])
        .map(c => ({ column: c.col, source: c.source, fights: c.fights }))
        .sort((a, b) => (a.source === b.source ? a.column.localeCompare(b.column) : a.source === 'human' ? -1 : 1));
    const fights = new Map(columns.map(c => [c.column, c.fights]));

    const byCard = new Map<string, Map<string, typeof NO_COUNTS>>();
    for (const row of cards.results as unknown as VsBotCardRow[]) {
        const raw = { fightsInDeck: +row.fightsInDeck, drawn: +row.drawn, played: +row.played, offered: +row.offered, picked: +row.picked, skipped: +row.skipped,
            transformed: +row.transformed, transformedInto: +row.transformedInto, upgraded: +row.upgraded };
        const perCol = byCard.get(row.cardId) ?? new Map<string, typeof NO_COUNTS>();
        perCol.set(row.col, raw);
        byCard.set(row.cardId, perCol);
    }
    const rows: CardVsBotRow[] = [...byCard].map(([cardId, perCol]) => ({
        cardId,
        columns: Object.fromEntries(columns.map(c => [c.column, countsOf(perCol.get(c.column) ?? NO_COUNTS, fights.get(c.column) ?? 0)])),
    }));
    const lead = columns[0]?.column ?? 'human';
    const total = (r: CardVsBotRow) => Object.values(r.columns).reduce((sum, c) => sum + c.played, 0);
    rows.sort((a, b) => (b.columns[lead]?.fightsInDeck ?? 0) - (a.columns[lead]?.fightsInDeck ?? 0) || total(b) - total(a) || a.cardId.localeCompare(b.cardId));
    return { ...empty, columns, cards: rows };
}

export async function runSummary(db: D1Database, query: ReportQuery): Promise<RunSummaryReport> {
    const { results } = await db.prepare(RUN_SUMMARY_SQL).bind(query.build, sourceParam(query.source)).all<RunSummaryRow>();
    return {
        report: 'run-summary', build: query.build, source: query.source, runs: results.reduce((sum, r) => sum + r.runs, 0), summary: results,
    };
}

export async function runEnds(db: D1Database, query: ReportQuery): Promise<RunEndsReport> {
    const { results } = await db.prepare(RUN_ENDS_SQL).bind(query.build, sourceParam(query.source)).all<RunEndsRow>();
    return {
        report: 'run-ends', build: query.build, source: query.source, runs: results.reduce((sum, r) => sum + r.runs, 0), ends: results,
    };
}

export async function runPacing(db: D1Database, query: ReportQuery): Promise<RunPacingReport> {
    const args = [query.build, sourceParam(query.source)] as const;
    const [pacing, runs] = await db.batch([db.prepare(RUN_PACING_SQL).bind(...args), db.prepare(RUN_COUNT_SQL).bind(...args)]);
    return {
        report: 'run-pacing', build: query.build, source: query.source, runs: (runs.results[0] as { n: number } | undefined)?.n ?? 0,
        pacing: pacing.results as unknown as RunPacingRow[],
    };
}

export async function coverage(db: D1Database, query: ReportQuery): Promise<CoverageReport> {
    const args = [query.build, sourceParam(query.source)] as const;
    const [events, enemies, runs] = await db.batch([
        db.prepare(COVERAGE_EVENTS_SQL).bind(...args), db.prepare(COVERAGE_ENEMIES_SQL).bind(...args), db.prepare(RUN_COUNT_SQL).bind(...args),
    ]);
    const rows = [...(events.results as unknown as CoverageRow[]), ...(enemies.results as unknown as CoverageRow[])];
    rows.sort((a, b) =>
        (SOURCE_RANK[a.source] ?? 2) - (SOURCE_RANK[b.source] ?? 2) || byText(a.policyId, b.policyId)
        || COVERAGE_RANK[a.kind] - COVERAGE_RANK[b.kind] || b.count - a.count || byText(a.id, b.id));
    return {
        report: 'coverage', build: query.build, source: query.source, runs: (runs.results[0] as { n: number } | undefined)?.n ?? 0, coverage: rows,
    };
}

export function runReport(name: ReportName, env: Env, query: ReportQuery): Promise<Report> {
    if (name === 'card-usage') return cardUsage(env.DB, query);
    if (name === 'signature-usage') return signatureUsage(env.DB, query);
    if (name === 'card-vs-bot') return cardVsBot(env.DB, query);
    if (name === 'run-summary') return runSummary(env.DB, query);
    if (name === 'run-ends') return runEnds(env.DB, query);
    if (name === 'run-pacing') return runPacing(env.DB, query);
    if (name === 'coverage') return coverage(env.DB, query);
    return cardGaps(env.DB, query);
}
