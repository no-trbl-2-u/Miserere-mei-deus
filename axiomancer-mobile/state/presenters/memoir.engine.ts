/**
 * MEMOIR presenter.
 *
 * Pure mapper from `GameStore` to the journal surface's view-model.
 * Every section — chronicle, quests, remains — reads live engine
 * state. See the JSDoc on
 * `selectMemoirViewModel` for the per-section read map.
 *
 * The screen consumes this VM via the slim-slice + `useMemo` pattern.
 * Calling `useGameState(selectMemoirViewModel)`
 * directly would churn `useSyncExternalStore` because the VM is a
 * frozen-new object every call.
 */

import type {
    DialogueTree,
    GameStore,
    Quest,
    QuestLog,
    QuestObjective,
    RunLogEntry,
} from '@mechanics';
import {
    foeTallies,
    selectBestiary,
    listQuestlines,
    runLogEntries,
    runLogFalls,
} from '@mechanics';
import { REST_KEEPSAKE_FLAG_PREFIX } from '../rest/store-actions';
import { CACHE_KEEPSAKE_FLAG_PREFIX } from '../cache/store-actions';
import { questTitle } from './engine-id-copy';
import { buildStoryRow, STORY_ROW_EMPTY_LINE, STORY_ROW_HINT, STORY_TITLE, STORY_UNREAD_LABEL, type StoryRowViewModel } from './story.engine';
import { buildFoesRow, FOES_ROW_EMPTY_LINE, FOES_TITLE, type FoesRowViewModel } from './foes.engine';

import { freezeViewModel } from './freeze';

/** One Chronicle row, built from an entry of the run's log. */
export interface ChronicleEntry {
    /** Stable id for keying: the entry's kind plus its place in the log. */
    id: string;
    /** The run-log kind; keys the row's tooltip copy. */
    kind: RunLogEntry['kind'];
    /** Short ALL-CAPS label rendered as the lead of the row. */
    label: string;
    /** Body line in the gothic body register, rendered beneath the label. */
    body: string;
}

/**
 * Bullet glyphs for the objective rows. Pinned at module scope so the
 * view layer carries no display literals per Hard Rule #8. Same pattern
 * as `EVENT_CHROME` / `ENCOUNTER_LABEL` in the event presenter.
 */
export const QUEST_OBJECTIVE_BULLET = Object.freeze({
    done: '✓',
    pending: '○',
}) as { readonly done: '✓'; readonly pending: '○' };

/**
 * One quest row, built from `state.quests`.
 */
export interface MemoirQuestRow {
    id: string;
    name: string;
    description: string;
    status: 'active' | 'completed' | 'failed';
    objectives: ReadonlyArray<{
        id: string;
        text: string;
        done: boolean;
        /** Display glyph for the row prefix — pinned per `QUEST_OBJECTIVE_BULLET`. */
        bullet: '✓' | '○';
    }>;
}

/**
 * REMAINS section — read-back of durable records: the run's falls
 * (`runLogFalls`) and Rest/LootCache keepsake labels
 * (banked as flags). See `extractKeepsakes` / `buildDeathLine` below.
 *
 * Also reads `player.bankedSouls`, the Harvest theme's persistent Soul
 * jar (unspent `souls` write back here at combat end — see
 * `CombatEncounterPanel.applyHazardOutcome`), with a milestone epithet
 * once the bank crosses a recognition tier. See `buildSoulsLine` below.
 */
export interface MemoirRemainsViewModel {
    /** Deaths come back from in this run, in fights and hazards. */
    deathCount: number;
    /** Narrative line — singular/plural/zero handled here so the
     *  screen carries no literal (Hard Rule #8). */
    deathLine: string;
    /** Distinct keepsake labels (Rest `night-keepsake:` + LootCache
     *  `cache-keepsake:`), reverse-chronological — most recently
     *  banked first, matching the chronicle section's ordering. */
    keepsakes: readonly string[];
    /** False while none is held: the screen then draws no keepsakes block. */
    showKeepsakes: boolean;
    /** Raw tally from `player.bankedSouls`. */
    bankedSouls: number;
    /** Narrative line — singular/plural/zero handled here, same
     *  convention as `deathLine`; gains a milestone epithet past a
     *  recognition tier. */
    soulsLine: string;
}

export interface MemoirViewModel {
    /** Header eyebrow + sub-line. */
    headerEyebrow: string;
    headerSubline: string;
    /** Section eyebrows — pinned on the VM so the screen carries no literals. */
    chronicleEyebrow: string;
    questsEyebrow: string;
    questsActiveEyebrow: string;
    questsCompletedEyebrow: string;
    questsForgottenEyebrow: string;
    /** REMAINS section eyebrows. */
    remainsEyebrow: string;
    remainsKeepsakesEyebrow: string;
    /** Chronicle section, built from the run's log. */
    chronicle: ReadonlyArray<ChronicleEntry>;
    /** Quest sections, built from `state.quests`. */
    quests: {
        active: ReadonlyArray<MemoirQuestRow>;
        completed: ReadonlyArray<MemoirQuestRow>;
        forgotten: ReadonlyArray<MemoirQuestRow>;
    };
    /** REMAINS section — death tally, keepsakes and Soul jar. */
    remains: MemoirRemainsViewModel;
    /** STORY row: the newest beat's title and an unread mark; a tap opens `/story`. */
    story: StoryRowViewModel;
    /** FOES row — the ledger's totals and the last three foes met; a tap opens `/foes`. */
    foes: FoesRowViewModel;
    /** Empty-state copy lines. */
    emptyChronicle: string;
    emptyQuests: string;
}

function chronicleRow(entry: RunLogEntry): Pick<ChronicleEntry, 'label' | 'body'> {
    switch (entry.kind) {
        case 'fight':
            return {
                label: `${entry.spared ? 'SPARED' : 'FELLED'} ${entry.foeName.toUpperCase()}`,
                body: entry.spared ? 'mercy, and it was owed.' : 'a foe falls.',
            };
        case 'fall':
            return {
                label: entry.cause === 'fight' ? 'FELL IN A FIGHT' : 'FELL TO A HAZARD',
                body: 'the path turns dark.',
            };
        case 'errand':
            return {
                label: `FINISHED ${questTitle(entry.quest).toUpperCase()}`,
                body: 'an errand is done.',
            };
    }
}

/** Every entry of the run's log, newest first. */
function buildChronicle(log: readonly RunLogEntry[]): ReadonlyArray<ChronicleEntry> {
    const rows = log.map((entry, index) =>
        Object.freeze({ id: `${entry.kind}-${index}`, kind: entry.kind, ...chronicleRow(entry) }),
    );
    return Object.freeze(rows.reverse()) as readonly ChronicleEntry[];
}

const DEFAULT_REMAINS: MemoirRemainsViewModel = Object.freeze({
    deathCount: 0,
    deathLine: 'you have not yet fallen.',
    keepsakes: Object.freeze([]) as readonly string[],
    showKeepsakes: false,
    bankedSouls: 0,
    soulsLine: 'the jar is empty.',
}) as MemoirRemainsViewModel;

const FALLBACK_VM: MemoirViewModel = Object.freeze({
    headerEyebrow: '✠ THE BOOK OF DEEDS',
    headerSubline: 'gathering pages…',
    chronicleEyebrow: '✠ A CHRONICLE',
    questsEyebrow: '✠ ERRANDS',
    questsActiveEyebrow: '✠ AT HAND',
    questsCompletedEyebrow: '✠ COMPLETED',
    questsForgottenEyebrow: '✠ FORGOTTEN',
    remainsEyebrow: '✠ REMAINS',
    remainsKeepsakesEyebrow: '✠ KEEPSAKES',
    chronicle: Object.freeze([]) as ReadonlyArray<ChronicleEntry>,
    quests: Object.freeze({
        active: Object.freeze([]) as ReadonlyArray<MemoirQuestRow>,
        completed: Object.freeze([]) as ReadonlyArray<MemoirQuestRow>,
        forgotten: Object.freeze([]) as ReadonlyArray<MemoirQuestRow>,
    }) as MemoirViewModel['quests'],
    remains: DEFAULT_REMAINS,
    story: Object.freeze({
        eyebrow: STORY_TITLE,
        title: STORY_ROW_EMPTY_LINE,
        unread: false,
        unreadLabel: STORY_UNREAD_LABEL,
        accessibilityLabel: STORY_ROW_HINT,
    }) as StoryRowViewModel,
    foes: Object.freeze({
        eyebrow: FOES_TITLE,
        totalsLine: 'SEEN 0 \u00b7 BEATEN 0',
        lastMet: Object.freeze([]),
        emptyLine: FOES_ROW_EMPTY_LINE,
        accessibilityLabel: 'Open the Foes ledger',
    }) as FoesRowViewModel,
    emptyChronicle: 'the page is bare.',
    emptyQuests: 'no errands written here.',
}) as MemoirViewModel;

/**
 * Mobile-extended `QuestObjective` shape: engine `description` is the
 * canonical field; test fixtures sometimes inject `text` or `label`
 * for free-form objective copy.
 */
type MemoirObjectiveInput = Partial<QuestObjective> & {
    readonly text?: unknown;
    readonly label?: unknown;
};

/**
 * Synthesize a one-line text for a quest objective. Reads `text`, then
 * `label`, then `description`, whichever is a non-empty string; falls
 * back to a synthetic `<type>: <target>` line so the screen always has
 * SOMETHING to render. No progress fraction is appended.
 */
function synthesizeObjectiveText(objective: MemoirObjectiveInput): string {
    const provided: string | undefined =
        (typeof objective.text === 'string' && objective.text) ||
        (typeof objective.label === 'string' && objective.label) ||
        (typeof objective.description === 'string' && objective.description) ||
        undefined;
    if (provided) return provided;
    const verb: string =
        typeof objective.type === 'string' && objective.type.length > 0
            ? objective.type
            : 'task';
    const target: string =
        typeof objective.target === 'string' && objective.target.length > 0
            ? `: ${objective.target}`
            : '';
    return `${verb}${target}`;
}

/**
 * Engine `Quest` / `QuestObjective` types (`@mechanics`) shape the
 * input; objectives extend via `MemoirObjectiveInput` for the
 * mobile-side `text` / `label` fallback fields that test fixtures
 * inject. An objective is done when `currentCount >= requiredCount`.
 */
function buildActiveRows(activeQuests: readonly Quest[] | undefined): ReadonlyArray<MemoirQuestRow> {
    if (!Array.isArray(activeQuests)) return Object.freeze([]) as readonly MemoirQuestRow[];
    return Object.freeze(
        activeQuests.map((q) => {
            const name: string = typeof q?.name === 'string' ? q.name : '';
            const description: string =
                typeof q?.description === 'string' ? q.description : '';
            const rawObjectives: readonly MemoirObjectiveInput[] = Array.isArray(q?.objectives)
                ? (q.objectives as readonly MemoirObjectiveInput[])
                : [];
            const objectives = Object.freeze(
                rawObjectives.map((o) => {
                    const currentCount =
                        typeof o.currentCount === 'number' ? o.currentCount : 0;
                    const requiredCount =
                        typeof o.requiredCount === 'number' && o.requiredCount > 0
                            ? o.requiredCount
                            : 1;
                    const done = currentCount >= requiredCount;
                    return Object.freeze({
                        id: typeof o.id === 'string' ? o.id : `obj-${name}`,
                        text: synthesizeObjectiveText(o),
                        done,
                        bullet: done ? QUEST_OBJECTIVE_BULLET.done : QUEST_OBJECTIVE_BULLET.pending,
                    });
                }),
            ) as readonly {
                id: string;
                text: string;
                done: boolean;
                bullet: '✓' | '○';
            }[];
            // `name` is the engine's quest SLUG (`starting-quest`);
            // the journal headlines this field, so resolve it to an authored
            // title. `id` keeps the slug — it is the list key, not copy.
            return Object.freeze({
                id: name || 'unnamed',
                name: questTitle(name) || 'unnamed',
                description,
                status: 'active' as const,
                objectives,
            });
        }),
    ) as readonly MemoirQuestRow[];
}

/**
 * Completed rows. The log keeps only the quest name, so the description and
 * steps are read back from the authored questline, every step ticked. A name
 * no questline carries keeps its title alone.
 */
function buildCompletedRows(
    completedNames: unknown,
): ReadonlyArray<MemoirQuestRow> {
    if (!Array.isArray(completedNames)) return Object.freeze([]) as readonly MemoirQuestRow[];
    const authored = listQuestlines().flatMap((line) => line.steps);
    return Object.freeze(
        completedNames.map((name) => {
            const safeName = typeof name === 'string' ? name : 'unnamed';
            const quest = authored.find((s) => s.quest.name === safeName)?.quest;
            // Same slug-to-title resolution as the active rows.
            return Object.freeze({
                id: safeName,
                name: questTitle(safeName) || 'unnamed',
                description: quest?.description ?? '',
                status: 'completed' as const,
                objectives: Object.freeze(
                    (quest?.objectives ?? []).map((o) =>
                        Object.freeze({
                            id: o.id,
                            text: synthesizeObjectiveText(o),
                            done: true,
                            bullet: QUEST_OBJECTIVE_BULLET.done,
                        }),
                    ),
                ),
            });
        }),
    ) as readonly MemoirQuestRow[];
}

/**
 * Narrative death-tally line. Singular/plural handled here
 * so the screen carries no numeric-copy literal (Hard Rule #8).
 */
function buildDeathLine(count: number): string {
    if (count === 0) return DEFAULT_REMAINS.deathLine;
    if (count === 1) return 'you have fallen once.';
    return `you have fallen ${count} times.`;
}

/**
 * Milestone thresholds for the carried Soul bank: a cosmetic/narrative
 * recognition tier, not a spend or a shop good. Crossing a tier appends
 * a fixed epithet to `soulsLine`, derived from the `bankedSouls` tally
 * and never stored. Ordered highest-first so `find` picks the highest
 * tier reached.
 */
const SOULS_MILESTONE_TIERS: ReadonlyArray<{ min: number; epithet: string }> = Object.freeze([
    { min: 50, epithet: 'the harvest is legend.' },
    { min: 25, epithet: 'the reaping is remembered.' },
    { min: 10, epithet: 'the harvest deepens.' },
]);

/**
 * Narrative Soul-jar line. Singular/plural/zero handled here so the
 * screen carries no numeric-copy literal (Hard Rule #8), same convention
 * as `buildDeathLine`; the epithet of the highest tier the bank has
 * reached in `SOULS_MILESTONE_TIERS` is appended as a second clause.
 */
function buildSoulsLine(count: number): string {
    if (count === 0) return DEFAULT_REMAINS.soulsLine;
    const base = count === 1 ? 'the jar holds a single soul.' : `the jar holds ${count} souls.`;
    const tier = SOULS_MILESTONE_TIERS.find((t) => count >= t.min);
    return tier === undefined ? base : `${base} ${tier.epithet}`;
}

/**
 * Merge Rest (`night-keepsake:`) and LootCache (`cache-keepsake:`)
 * flags into one reverse-chronological, de-duplicated label list
 * `state.flags` is append-order (oldest first); reversing
 * before de-dup keeps the most-recent occurrence of a repeated label,
 * matching the chronicle section's "most recent first" convention.
 * Nothing writes either prefix any more (`state/rest/store-actions.ts` /
 * `state/cache/store-actions.ts`); only old saves carry them, so the list
 * cannot grow. This de-dupes defensively all the same, consistent with
 * this presenter's defensive-parsing style.
 */
function extractKeepsakes(flags: unknown): ReadonlyArray<string> {
    if (!Array.isArray(flags)) return Object.freeze([]) as readonly string[];
    const labels: string[] = [];
    for (const flag of flags as readonly unknown[]) {
        if (typeof flag !== 'string') continue;
        if (flag.startsWith(REST_KEEPSAKE_FLAG_PREFIX)) {
            labels.push(flag.slice(REST_KEEPSAKE_FLAG_PREFIX.length));
        } else if (flag.startsWith(CACHE_KEEPSAKE_FLAG_PREFIX)) {
            labels.push(flag.slice(CACHE_KEEPSAKE_FLAG_PREFIX.length));
        }
    }
    const seen = new Set<string>();
    const deduped: string[] = [];
    for (const label of labels.reverse()) {
        if (seen.has(label)) continue;
        seen.add(label);
        deduped.push(label);
    }
    return Object.freeze(deduped) as readonly string[];
}

/**
 * Composes the REMAINS section VM from the run's fall count, raw
 * `state.flags` and `player.bankedSouls`.
 */
function buildRemains(
    deathCount: number,
    flags: unknown,
    rawBankedSouls: unknown,
): MemoirRemainsViewModel {
    const bankedSouls = typeof rawBankedSouls === 'number' && Number.isFinite(rawBankedSouls)
        ? Math.max(0, rawBankedSouls)
        : 0;
    const keepsakes = extractKeepsakes(flags);
    return Object.freeze({
        deathCount,
        deathLine: buildDeathLine(deathCount),
        keepsakes,
        showKeepsakes: keepsakes.length > 0,
        bankedSouls,
        soulsLine: buildSoulsLine(bankedSouls),
    }) as MemoirRemainsViewModel;
}

/**
 * Pure mapper from game state → `MemoirViewModel`. Builds the full
 * journal surface — header, chronicle, quests, remains —
 * off the engine state in one pass.
 *
 * Each section reads from a distinct slice:
 *
 * - **Header sub-line** — substitutes the player's display name into
 *   `"<name>, pilgrim."` when `state.player.name` is populated; falls
 *   back to the FALLBACK header otherwise.
 * - **Quests** — reads `state.quests` (engine `QuestLog`). Active
 *   rows mirror the engine's `Quest` objects with their objectives;
 *   completed rows mirror the engine's `completed: QuestName[]`, with
 *   the description and ticked steps read from the authored questline.
 *   `forgotten` stays empty — the engine has no
 *   failed-quest concept today; the field is reserved for future
 *   expansion without forcing a schema change.
 * - **Chronicle** — reads `state.runLog`, every entry of the run, newest
 *   first: won fights (with the foe's name), falls and finished errands.
 * - **Remains** — reads `state.flags` (engine
 *   `GameState.flags`) for the keepsakes and `state.runLog` for the fall
 *   count (`runLogFalls`); keepsakes merge Rest's `night-keepsake:` and
 *   LootCache's `cache-keepsake:` flags into one reverse-chronological,
 *   de-duplicated list via `extractKeepsakes`. `bankedSouls` reads
 *   `state.player.bankedSouls` (Harvest's persistent Soul jar, written
 *   back by `CombatEncounterPanel.applyHazardOutcome` at combat end).
 *
 * The view-model shape is pinned by `state/e2e/memoir.engine.test.ts`;
 * extensions to any section must keep the contract stable.
 */
export function selectMemoirViewModel(state: GameStore): MemoirViewModel {
    const player = state.player;
    const subline =
        player && typeof player.name === 'string' && player.name.length > 0
            ? `${player.name}, pilgrim.`
            : FALLBACK_VM.headerSubline;
    const log: QuestLog | undefined = state.quests;
    const active = buildActiveRows(log?.active);
    const completed = buildCompletedRows(log?.completed);
    const chronicle = buildChronicle(runLogEntries(state));
    const remains = buildRemains(runLogFalls(state), state.flags, player?.bankedSouls);
    const foes = state.codex
        ? buildFoesRow(selectBestiary(state), Object.keys(foeTallies(state)))
        : FALLBACK_VM.foes;
    const story = state.codex ? buildStoryRow(state) : FALLBACK_VM.story;
    return freezeViewModel({
        ...FALLBACK_VM,
        headerSubline: subline,
        chronicle,
        quests: {
            active,
            completed,
            forgotten: Object.freeze([]) as readonly MemoirQuestRow[],
        },
        remains,
        story,
        foes,
    });
}
