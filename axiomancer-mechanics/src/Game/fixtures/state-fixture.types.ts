/**
 * State fixtures — declarative, versionless descriptions of a game state.
 *
 * A fixture names WHAT a test wants (a preset, a map, a node, some flags),
 * never the raw `GameState` shape. `buildStateFromFixture` compiles it
 * through the engine's own builders (`createNewGameState`,
 * `buildCharacterFromPreset`, the world reducer), so a fixture keeps
 * working across `GAME_STATE_VERSION` bumps without a migration.
 *
 * One fixture drives every surface:
 *   CLI    `npm run game -- --fixture <id|path.json>`
 *   Jest   `createAppStore({ adapter: createMemoryAdapter(buildStateFromFixture(f)) })`
 *   Web    `?fixture=<id>` or `globalThis.__AXM_FIXTURE__` before boot
 *
 * Every field is optional except `id`; an empty fixture is a new game.
 */

import type { BaseStats } from '../../Character/types';
import type { ContinentName, MapName } from '../../World/map.library';
import type { MapEventPayload } from '../../World/MapEvents/types';
import type { DialogueTree } from '../../NPCs/types';
import type { BootsState } from '../../World/boots';

/** Player overrides layered over the preset (or the new-game player). */
export interface StateFixturePlayer {
    /** Display name. */
    name?: string;
    /** Level ≥ 1. Rebuilds the character so max health / thresholds follow. */
    level?: number;
    /** Partial stats; unspecified axes keep the preset's value. */
    baseStats?: Partial<BaseStats>;
    /** Current health, clamped to `[1, maxHealth]` after the rebuild. */
    health?: number;
    /** Currency counter (shillings). */
    currency?: number;
    /** Extra card ids learned on top of the preset's known set (deduped). */
    knownCards?: string[];
    /**
     * The whole deck a run holds, copies kept: it replaces the preset's cards
     * and any cards won, so a fixture can carry a deck built in play.
     */
    deck?: string[];
    /**
     * Live relic ids (`relicLibrary`) worn after the rebuild, filling the relic
     * positions in order (at most three). A preset starts with none ("a run
     * starts with none"), so this is how a fixture shows a worn relic.
     */
    relics?: string[];
    /** Weapon, armor and relic ids put in the satchel, unworn unless `worn` or `relics` wears them. */
    gear?: string[];
    /**
     * Weapon, armor and relic ids worn after the rebuild, each also carried as
     * every worn piece is. A relic takes the first free position.
     */
    worn?: string[];
}

/** Where the player stands. `map` must belong to `continent`. */
export interface StateFixtureWorld {
    continent: ContinentName;
    map: MapName;
    /** Node id on `map`; defaults to the map's starting node. */
    node?: string;
    /** Maps stamped complete on `continent` before the player is placed. */
    completedMaps?: MapName[];
    /**
     * When true, the map's quest nodes are settled after the placement
     * (`settleQuestNodes`, test-only): the markers spent and their locks
     * open, so a fixture past a questline's pockets reads every road open.
     * The quest log is untouched.
     */
    questNodesSettled?: boolean;
}

/** The fixture document. Author these in `state-fixture.registry.ts` or as JSON. */
export interface StateFixture {
    /** Kebab-case id; the CLI flag, URL param, and registry key. */
    id: string;
    /** One line for humans; shown by `--fixture list`. */
    description?: string;
    /**
     * Engine RNG seed applied BEFORE the state is built, so run id, rng
     * state, and every later roll are reproducible. Omit for a random run.
     */
    seed?: string | number;
    /** `CharacterPreset` id: apprentice | wanderer | sage | kid-l1 | kid-l15 | kid-l30 | kid-l50. */
    preset?: string;
    /**
     * Roster character id: the state opens as that character's new run (its
     * worn pieces, satchel and deck), before `preset` and `player` apply.
     */
    character?: string;
    player?: StateFixturePlayer;
    world?: StateFixtureWorld;
    /** Flags appended to the new-game flag set (deduped). */
    flags?: string[];
    /**
     * Quest names written into the quest log's `completed` list: steps already
     * turned in (a fixture that stands at a questline's later node). Nothing is
     * paid: only the log is set.
     */
    questsCompleted?: string[];
    /**
     * Quest names of questline steps started in the quest log, counts at 0,
     * after `questsCompleted`. A step starts only when the step before it is
     * completed, as in play.
     */
    questsActive?: string[];
    /**
     * Story beat ids already told (`CodexState.storyBeats`), so the Story page
     * opens with pages to read.
     */
    storyBeats?: string[];
    /**
     * Ask the consumer to fire the current node's authored event on boot,
     * so state-gated screens (`/event`, `/village`, `/dialogue`, `/cutscene`)
     * are reachable without a walk. The engine only records the intent;
     * the CLI honours it via `--resolve-start`, mobile via `<FixtureBoot>`.
     */
    arrive?: boolean;
    /**
     * Boot with `GameState.dying` set (the state a first death leaves), so the
     * combat board shows its dying portrait. Pair with `player.health: 1`.
     */
    dying?: true;
    /**
     * Card ids of a won fight's pick still owed (`GameState.owedCardReward`), as
     * a run closed on it holds, so the host opens the pick on boot.
     */
    owedCards?: string[];
    /**
     * An event staged on the fixture's node: `arrive` resolves this payload
     * in place of the node's own pool (`resolveMapEvent`'s `staged`). How a
     * fixture reaches a shop or a cutscene now that Act 1 stages none
     * (R7e); the payload is never registered in the live world.
     */
    stagedEvent?: MapEventPayload;
    /**
     * A dialogue tree `arrive` seats instead of resolving the node: no
     * map-event kind opens a dialogue any more, so this is how a fixture
     * reaches `/dialogue`. Mobile only; the CLI ignores it.
     */
    stagedDialogue?: DialogueTree;
    /**
     * The run's boots (`GameState.boots`): the pair worn, pairs left standing on
     * nodes and once-a-map uses spent, so a deep link shows a screen in a pair.
     */
    boots?: BootsState;
}
