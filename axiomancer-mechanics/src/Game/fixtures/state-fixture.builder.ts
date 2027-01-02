/**
 * Fixture → `GameState` compiler.
 *
 * Pure pipeline over the engine's own constructors, so a fixture never
 * encodes the state shape and never needs a migration:
 *
 *   seedRng          → `setSeed` (global engine RNG; run id + rngState follow)
 *   createNewGameState  → as the `character`'s new run when one is named
 *   applyPreset      → `buildCharacterFromPreset`
 *   applyPlayer      → `createCharacter` rebuild for level / stats, then clamps
 *   applyGear        → gear into the satchel, worn pieces on
 *   applyWorld       → `changeContinent` / `unlockMap` / `changeMap` / `completeMap` / `placeOnNode`
 *   applyFlags       → deduped append
 *   applyQuestsCompleted → deduped append to the quest log's completed list
 *   applyQuestsActive → each named questline step started in the quest log
 *   stampRng         → `rngState` re-read after every roll above
 *
 * The one side effect is the RNG seed (the engine RNG is a process-wide
 * singleton — same as `createNewGameState` itself). Callers that need
 * isolation call `setSeed` again afterwards.
 *
 * Input is assumed valid — run `validateStateFixture` first on anything
 * that did not come from the registry.
 */

import { createCharacter } from '../../Character';
import { equipItem } from '../../Character/equipment.reducer';
import { cloneEquipmentPiece, getEquipmentPieceById } from '../../Items/equipment.library';
import { cloneRelic, getRelicById } from '../../Items/relic.library';
import { buildCharacterFromPreset, getPresetById, DEV_PRESET_LANE_IDS } from '../../Character/presets';
import type { Character } from '../../Character/types';
import type { Equipment } from '../../Items/types';
import { getRng, setSeed } from '../../Utils/rng';
import { getMapDefinition, createMapState } from '../../World/map.registry';
import { giveQuestStep, registerQuestline } from '../../World/questline';
import { FIXTURE_QUESTLINE } from './fixture-content';
import {
    changeContinent, changeMap, completeMap, placeOnNode, unlockMap,
} from '../../World/world.reducer';
import { findQuestlineStep, settleQuestNodes } from './quest-nodes';
import type { WorldState } from '../../World/types';
import { createNewGameState } from '../game.reducer';
import type { GameState } from '../types';
import type { StateFixture, StateFixturePlayer, StateFixtureWorld } from './state-fixture.types';

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
const dedupe = <T>(xs: readonly T[]): T[] => [...new Set(xs)];

/** A fresh copy of the weapon, armor or relic with this id. */
const gearPiece = (id: string): Equipment => {
    const relic = getRelicById(id);
    if (relic) return cloneRelic(relic);
    const piece = getEquipmentPieceById(id);
    if (!piece) throw new Error(`buildStateFromFixture: unknown gear '${id}'.`);
    return cloneEquipmentPiece(piece);
};

/** Puts `worn` on, and `gear` and `worn` into the satchel, one of each piece. */
const applyGear = (overrides: StateFixturePlayer | undefined) => (state: GameState): GameState => {
    const worn = overrides?.worn ?? [];
    const ids = dedupe([...(overrides?.gear ?? []), ...worn]);
    if (ids.length === 0) return state;
    const held = new Set(state.player.inventory.map(item => item.id));
    const inventory = [...state.player.inventory, ...ids.filter(id => !held.has(id)).map(gearPiece)];
    const player = worn.reduce<Character>((c, id) => equipItem(c, gearPiece(id)), { ...state.player, inventory });
    // As `player.health` promises: the override clamps against the worn max.
    const health = overrides?.health === undefined ? player.health : clamp(Math.floor(overrides.health), 1, player.maxHealth);
    return { ...state, player: { ...player, health } };
};

/** Player from the preset, or the new-game player when none is named. */
const applyPreset = (fixture: StateFixture) => (state: GameState): GameState => {
    if (fixture.preset === undefined) return state;
    const preset = getPresetById(fixture.preset);
    if (!preset) throw new Error(`buildStateFromFixture: unknown preset '${fixture.preset}'.`);
    return { ...state, player: buildCharacterFromPreset(preset) };
};

/**
 * Layer `player` overrides. Level or stat changes rebuild the character so
 * derived numbers (max health, XP threshold, relic kit) stay consistent;
 * the rebuilt character keeps the preset's inventory, currency, and cards.
 */
const applyPlayer = (overrides: StateFixturePlayer | undefined) => (state: GameState): GameState => {
    if (!overrides) return state;
    const current = state.player;
    const needsRebuild = overrides.level !== undefined || overrides.baseStats !== undefined;
    const rebuilt: Character = needsRebuild
        ? createCharacter({
            name: overrides.name ?? current.name,
            level: overrides.level ?? current.level,
            baseStats: { ...current.baseStats, ...overrides.baseStats },
            currency: current.currency,
            inventory: current.inventory,
            knownCards: current.knownCards,
            equipment: [
                ...(current.equipment.weapon ? [current.equipment.weapon] : []),
                ...(current.equipment.armor ? [current.equipment.armor] : []),
                ...current.equipment.relics.flatMap(r => (r ? [r] : [])),
            ],
        })
        : { ...current, name: overrides.name ?? current.name };
    const knownCards = overrides.deck
        ? [...overrides.deck]
        : dedupe([...rebuilt.knownCards, ...(overrides.knownCards ?? [])]);
    // The deck named is the whole deck: the cards a run won are already in it.
    const won = overrides.deck ? { combatRewardCards: [] } : {};
    const currency = overrides.currency ?? rebuilt.currency;
    const health = overrides.health === undefined
        ? rebuilt.health
        : clamp(Math.floor(overrides.health), 1, rebuilt.maxHealth);
    const wornRelics = (overrides.relics ?? []).reduce<Character>((c, id) => {
        const relic = getRelicById(id);
        if (!relic) throw new Error(`buildStateFromFixture: unknown relic '${id}'.`);
        return equipItem(c, cloneRelic(relic));
    }, rebuilt);
    // Equipping can lift max VITAE; the health override clamps against the worn max.
    const clampedHealth = overrides.health === undefined
        ? health
        : clamp(Math.floor(overrides.health), 1, wornRelics.maxHealth);
    return { ...state, player: { ...wornRelics, ...won, knownCards, currency, health: clampedHealth } };
};

/** Continent → map (unlocked + fresh `MapState`) → completed maps → node. */
const applyWorld = (target: StateFixtureWorld | undefined) => (state: GameState): GameState => {
    if (!target) return state;
    const def = getMapDefinition(target.continent, target.map);
    const onContinent = changeContinent(state.world, target.continent);
    const withCompleted = (target.completedMaps ?? []).reduce<WorldState>(
        (w, m) => completeMap(unlockMap(w, m), m),
        onContinent,
    );
    const onMap = changeMap(unlockMap(withCompleted, target.map), createMapState(def));
    const onNode = target.node === undefined ? onMap : placeOnNode(onMap, target.node);
    // A fixture stages the node's own event: its before-slot (scene or arrival card) is already seen.
    const sceneSeen = target.node !== undefined;
    const placed = sceneSeen
        ? { ...onNode, currentMap: { ...onNode.currentMap, seenScenes: [...(onNode.currentMap.seenScenes ?? []), target.node!] } }
        : onNode;
    const settled = target.questNodesSettled
        ? { ...placed, currentMap: settleQuestNodes(placed.currentMap) }
        : placed;
    return { ...state, world: settled };
};

const applyDying = (dying: true | undefined) => (state: GameState): GameState =>
    dying ? { ...state, dying: true } : state;

/** The pick a won fight still owes, over the fixture's cards. */
const applyOwedCards = (offers: readonly string[] | undefined) => (state: GameState): GameState =>
    offers ? { ...state, owedCardReward: { offers: [...offers], upgrade: null } } : state;

const applyFlags = (flags: readonly string[] | undefined) => (state: GameState): GameState =>
    flags ? { ...state, flags: dedupe([...state.flags, ...flags]) } : state;

const applyStoryBeats = (ids: readonly string[] | undefined) => (state: GameState): GameState =>
    ids ? { ...state, codex: { ...state.codex, storyBeats: dedupe([...(state.codex.storyBeats ?? []), ...ids]) } } : state;

const applyBoots = (boots: StateFixture['boots']) => (state: GameState): GameState =>
    boots ? { ...state, boots: { ...boots, left: { ...boots.left }, used: [...boots.used] } } : state;

const applyQuestsCompleted = (names: readonly string[] | undefined) => (state: GameState): GameState =>
    names ? { ...state, quests: { ...state.quests, completed: dedupe([...state.quests.completed, ...names]) } } : state;

/** Starts each named step as a cutscene gives one: counts at 0, the step before it completed. */
const applyQuestsActive = (names: readonly string[] | undefined) => (state: GameState): GameState =>
    (names ?? []).reduce((acc, name) => {
        const found = findQuestlineStep(name);
        return found ? giveQuestStep(acc, found.questline, found.step) : acc;
    }, state);

/** A fixture player always has a reward pool: no lane of its own gets the dev preset lanes. */
const withRewardLanes = (state: GameState): GameState =>
    state.player.startingLaneIds && state.player.startingLaneIds.length > 0
        ? state
        : { ...state, player: { ...state.player, startingLaneIds: [...DEV_PRESET_LANE_IDS] } };

/** Every builder above may roll; persist the RNG cursor last. */
const stampRng = (state: GameState): GameState => ({ ...state, rngState: getRng().getState() });

/** Left-to-right function composition over the state. */
const pipe = (...fns: ReadonlyArray<(s: GameState) => GameState>) => (s: GameState): GameState =>
    fns.reduce((acc, fn) => fn(acc), s);

/**
 * Compile a fixture into a full, current-version `GameState`.
 *
 * Deterministic when `fixture.seed` is set: two calls yield equal states
 * (run id included).
 */
export function buildStateFromFixture(fixture: StateFixture): GameState {
    if (fixture.seed !== undefined) setSeed(fixture.seed);
    // The fixture questline is not part of the live world: a fixture that stages
    // its quest node brings the questline with it.
    if (fixture.stagedEvent?.kind === 'quest' && fixture.stagedEvent.questline === FIXTURE_QUESTLINE.id) {
        registerQuestline(FIXTURE_QUESTLINE);
    }
    return pipe(
        applyPreset(fixture),
        applyPlayer(fixture.player),
        applyGear(fixture.player),
        applyWorld(fixture.world),
        applyDying(fixture.dying),
        applyOwedCards(fixture.owedCards),
        applyFlags(fixture.flags),
        applyBoots(fixture.boots),
        applyStoryBeats(fixture.storyBeats),
        applyQuestsCompleted(fixture.questsCompleted),
        applyQuestsActive(fixture.questsActive),
        withRewardLanes,
        stampRng,
    )(createNewGameState(fixture.character === undefined ? {} : { characterId: fixture.character }));
}
