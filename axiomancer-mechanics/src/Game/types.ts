import { WorldState, QuestLog, Encounter, NodeId } from '../World/types';
import type { UnpaidAnvil } from '../World/Blacksmith/blacksmith.types';
import type { VisitorState } from '../World/RestVisit/restvisit.types';
import { LabyrinthProgress } from '../World/Labyrinth/types';
import { Character } from '../Character/types';
import type { EnemySlug } from '../Enemy/enemy.library';
import type { EliteRewardUpgrade } from '../Combat/combat.rewards';
import type { Equipment } from '../Items/types';

import type { BootsState } from '../World/boots';
import type { LastVillage } from '../World/boots-trades';
/**
 * Top-level game state. The root object that aggregates the player,
 * the world, the staged encounter, the quest log, and world flags.
 *
 * @property version          - Schema version, incremented on breaking changes
 *                              so save files can be migrated.
 * @property currentEncounter - The full encounter the player is
 *                              fighting. Carries multi-enemy info plus the
 *                              origin tag so `END_COMBAT` can pay the wage and
 *                              advance kill objectives. Combat itself is driven
 *                              by the Hazard-Pattern engine outside the store;
 *                              `START_COMBAT` only stages this encounter and
 *                              `END_COMBAT` consumes it to grant rewards.
 *                              Transient: excluded from persisted saves
 *                              (encounters re-roll on load).
 * @property quests           - Player's quest log (per-objective tracking).
 * @property flags            - Generic world flags set by dialogue / events.
 *                              Used by dialogue `requires.flag` gates and by
 *                              quest objectives of type `'flag'`.
 * @property rngState         - The random state the run was built or loaded with.
 *                              A save writes the live state in its place
 *                              (`savedRngState` in `arrival-rng.ts`), and a load
 *                              restores it.
 */
/**
 * Per-foe codex / journal entry unlocked when the player
 * spares the foe at the mercy check. The engine
 * auto-appends `journalEntry.id` to `state.codex.unlockedEntries`
 * (de-duped) and surfaces `{ id, title }` on
 * `CombatEndReport.journalEntryUnlocked`; the consumer
 * (mobile Codex tab, future CLI surface) looks up the entry body via
 * the source `Enemy` (or a future `CodexLibrary` registry).
 *
 * Semantically a Game-loop type (paired with `CodexState`); the
 * field rides on `Enemy.journalEntry?` which re-exports `CodexEntry`
 * from this module for the per-foe content site (see
 * `src/Enemy/types.ts` for the import + re-export shape).
 */
export interface CodexEntry {
    /** Stable id; consumed by Codex-tab UI as the row key. */
    id: string;
    /** Short label rendered on the unlock toast + Codex row header. */
    title: string;
    /** Long-form chronicle prose for the Codex entry body. */
    body: string;
}

/**
 * Codex slice on `GameState`.
 * Append-only collection of unlocked entry IDs. Each entry id maps
 * back to a `CodexEntry` on the source `Enemy` (or a future
 * dialogue / map-event surface that grants codex entries directly).
 * Consumers (mobile Codex tab, future CLI surface) render entry
 * bodies by looking up the id against the content registry.
 *
 * Wrapper shape (not flat `string[]`) so future per-entry metadata
 * (unlock-timestamp, read-status) can land additive-optionally
 * without breaking the existing surface. Same pattern as `QuestLog`.
 */
export interface CodexState {
    unlockedEntries: string[];
    /**
     * Slugs of the foes the player has beaten (spared or finished), written by
     * the END_COMBAT reducer, de-duped. Optional: a save written before it reads
     * as none beaten (`defeatedEnemies` in `defeat-ledger.ts`).
     */
    defeatedEnemies?: EnemySlug[];
    /**
     * The DANGER moves the player has seen fire, as `<enemy slug>:<move name>`
     * keys, written by the END_COMBAT reducer, de-duped. Optional: a save written
     * before it reads as none seen (`seenDangers` in `seen-dangers.ts`).
     */
    seenDangers?: string[];
    /**
     * The foes ledger: per foe slug, how many times the player met it (its
     * fight started), spared it and felled it (a win without mercy), across
     * runs. START_COMBAT writes `met`; END_COMBAT writes `spared` or `felled`.
     * Optional: a save written before it reads as seeded from `defeatedEnemies`
     * and `unlockedEntries` (`foeTallies` in `foes-ledger.ts`; `seedFoesLedger`
     * writes the seed on load).
     */
    foes?: Partial<Record<EnemySlug, FoeTally>>;
    /**
     * Ids of the story beats told, in the order they were told, across runs
     * (`advanceStoryBeats` in `Story/story-so-far.ts`). Optional: a save
     * written before it reads as none told.
     */
    storyBeats?: string[];
    /** Ids of the told beats the player has seen on the Story page; a told beat not in it is unread. */
    storyRead?: string[];
}

/** One foe's counts in {@link CodexState.foes}. */
export interface FoeTally {
    met: number;
    spared: number;
    felled: number;
}

/**
 * One entry of {@link GameState.runLog}.
 *
 * - `fight`: a won fight (a spare is a win), written by END_COMBAT. `foe` is
 *   the lead foe's `Enemy.id`, `foeName` its display name, `node` where it was fought.
 * - `fall`: a death the player came back from (`resolveDeath`). `node` is
 *   where they died, not where they came back to. A death that ends the run
 *   writes nothing.
 * - `errand`: a questline's quest, written as it is paid (`settleQuestLog`): one
 *   per step, whether turned in, met on arrival or won in a fight.
 *   `quest` is that step's quest name, the key `QuestLog.completed` holds.
 */
export type RunLogEntry =
    | { kind: 'fight'; foe: string; foeName: string; node: NodeId; spared: boolean }
    | { kind: 'fall'; cause: 'fight' | 'hazard'; node: NodeId }
    | { kind: 'errand'; quest: string };

/** The card pick a won fight still owes: what the pick showed, so a load shows the same. */
export interface OwedCardReward {
    /** Card ids on offer; empty when the reward was the relic alone. */
    offers: readonly string[];
    /** After an elite, the upgrade offered beside the cards. */
    upgrade: EliteRewardUpgrade | null;
    /** An elite's reward: the Gambler's Boots cannot throw it back. */
    elite?: true;
    /** The pick's lane set line, when a set fills a slot. */
    laneLine?: string | null;
    /** The relic an elite dropped, already in the inventory, whose screen is not answered yet. */
    relicDrop?: { item: Equipment; eliteName: string } | null;
}

export interface GameState {
    version: number;
    /**
     * UUID-shaped identifier for this run. Generated by
     * `generateRunId(() => getRng().random())` at `createNewGameState()`
     * time AND bumped on every `resetRun()` call (the consumer-facing
     * surface for "begin again at the hearth" flows). Persists in save
     * data so future runs-history features can key off per-run identity.
     */
    runId: string;
    player: Character;
    world: WorldState;
    currentEncounter?: Encounter;
    quests: QuestLog;
    flags: string[];
    rngState: number;
    /**
     * The random state from just before the place the player still owes opened
     * (`arrival-rng.ts`): what a save writes as `rngState` until that place is
     * settled. Transient like `currentEncounter`: never written under this name.
     */
    arrivalRng?: { nodeId: NodeId; rngState: number };
    /**
     * Codex slice. Required state slice; defaults to
     * `{ unlockedEntries: [] }` on new games.
     */
    codex: CodexState;
    /**
     * W-01 — cross-act labyrinth (The Aporia) progress: pocket of
     * fragments, opened gates, revealed secrets, the debt ledger, and
     * waystones. Optional lazy slice:
     * absent until the player first enters the continent, so older
     * saves need no migration.
     */
    labyrinth?: LabyrinthProgress;
    /**
     * Run-scoped: set after a first death (`resolveDeath`), so the next death
     * ends the run. Absent means not dying; a rest's heal clears it
     * (`clearDying`) and every run reset drops it. Persisted only when set.
     */
    dying?: true;
    /**
     * Set on the pre-run shell a run end leaves behind (`runOverState`): the
     * run ended and the slot waits for a new character, as against a save made
     * before characters. Optional and additive; a new run
     * (`createNewGameState`) never carries it.
     */
    runOver?: true;
    /**
     * What happened in this run, oldest first and uncapped (`run-log.ts`).
     * Every run start and run end empties it. Optional: a save written before
     * it has none, and the first logged event creates it.
     */
    runLog?: RunLogEntry[];
    /**
     * The card pick a won fight still owes. Written with the win and dropped by
     * the answer. Absent when none is owed, as in every save written before it.
     */
    owedCardReward?: OwedCardReward;
    /**
     * A smith's bill not yet paid, with the village node it stands at. Written
     * after each work, dropped when the bill is paid or empty. Absent when
     * nothing is owed, as in every save written before it.
     */
    unpaidAnvil?: UnpaidAnvil;
    /**
     * The run's night visitors: who has come, the nights slept, and a visit not
     * yet closed (`World/RestVisit`). Absent until the first night that could
     * be visited, as in every save written before it.
     */
    visitors?: VisitorState;
    /**
     * Run-scoped: the worn pair, the pairs left on nodes and the once-a-map uses
     * spent (`World/boots.ts`). Absent, as in every save written before it, is
     * the penitent's own boots and nothing left anywhere.
     */
    boots?: BootsState;
    /**
     * Run-scoped: the last village entered, with its counters (the Carrier's
     * Boots). Absent until a village is entered this run.
     */
    lastVillage?: LastVillage;
}
