/**
 * Game reducer — pure top-level dispatch.
 *
 * `gameReducer(state, action)` is the single dispatch spine. Every store
 * action goes through here; the store layer wraps it with side effects
 * (autosave, event emission). The reducer itself is pure — it returns a
 * fresh `GameState` and never touches disk or any module-level mutable.
 *
 * Save / load are intentionally NO-OPS at the reducer level: persistence is a
 * side effect owned by `createGameStore`. The reducer only describes what the
 * state would become; the store decides what to do with it.
 */

import { GameState, CodexState } from './types';
import { GameAction } from './actions.types';
import { Character } from '../Character/types';
import { Encounter, QuestLog } from '../World/types';
import { Enemy } from '../Enemy/types';
import {
    useConsumable as useConsumableItem,
} from '../Items/item.reducer';
import { useConsumableEffect } from '../Items/equipment.engine';
import { isConsumable } from '../Items/types';
import { lookupEffect } from '../Effects/effects.library';
import {
    equipItem as equipItemReducer,
    unequipItem as unequipItemReducer,
    wornMaxHpBonus,
} from '../Character/equipment.reducer';
import { createCharacter, allocateStatPoint } from '../Character';
import {
    CHARACTER_ROSTER, characterDeck, getCharacterDefinition,
    type CharacterDefinition,
} from '../Character/roster';
import type { Equipment } from '../Items/types';
import { cloneRelic, relicLibrary } from '../Items/relic.library';
import { cloneEquipmentPiece, greyPair } from '../Items/equipment.library';
import { learnCard, replaceCard } from '../Cards';
import { createStartingWorld, emptyQuestLog } from '../World';
import type { MapName } from '../World/map.library';
import { moveToNode as moveWorld } from '../World/world.reducer';
import { emptyNextFight } from '../Combat/combat.next-fight';
import { clearVisitFight } from '../World/RestVisit/results-fight';
import { settleVisitFight } from '../World/RestVisit/restvisit.fight';
import { resolveMapEvent, settleArrival, isBeforeScene } from '../World';
import { answerUnsettledArrival, retreatFromArrival } from '../World/MapEvents/resolve-map-event';
import { applyDialogueChoice as applyDialogueRuntime } from '../World/dialogue.runtime';
import { acceptQuestStep, advanceEncounterKills, settleQuestLog, turnInQuestStep } from '../World/questline';
import { calculateMaxHealth } from '../Utils';
import { STAT_POINTS_PER_LEVEL } from './game-mechanics.constants';
import { experienceForLevel } from '../Character/experience';
import { addItemStacking, encounterWage, totalEncounterXp } from './combat-grants';
import { applySpareReward } from '../Combat/combat.spare-reward';
import { spareWage } from '../Combat/combat.mercy-check';
import { getRng } from '../Utils/rng';
import { generateRunId } from './run-loop';
import { enemySlugOf } from './defeat-ledger';
import { bumpFoe, seedFoes } from './foes-ledger';
import { appendRunLog } from './run-log';
import { spendBootsUse, swapBoots, wearBoots } from '../World/boots';
import { payWageForfeit, restByWardenBoots, wageForfeit } from '../World/boots-stops';
import { walkPast } from '../World/boots-road';
import { advanceStoryBeats } from '../Story/story-so-far';
import { resolveDeath, freshRunKeepingCharacter, runOverState, createShellPlayer } from './death';

/**
 * Increment when GameState's shape changes. Save loaders branch on this so
 * old saves can be migrated rather than corrupted.
 *
 * Every hop from v11 on lives in `game.migrate.ts`. What each version added:
 * - v6: the required `runId: string` field.
 * - v7: the required `codex: CodexState` slice (`migrateV6toV7` defaults it to
 *   `{ unlockedEntries: [] }`).
 * - v9: the `regionConsequences` slice; v10: the `factionReputations` slice.
 * - v11: `player.knownSkills` is renamed `knownCards`.
 * - v12: `player.equipment` moves from the 7-slot record to the 5-slot
 *   `EquipmentLoadout`; worn gear re-slots deterministically and
 *   accessory/body overflow returns to inventory.
 * - v13: the 8 signet relics are seeded onto the player (default 5 worn,
 *   displaced gear + other 3 relics to inventory); maxHealth is recomputed.
 * - v14: every non-relic `Equipment` is purged from the loadout + inventory;
 *   a stripped loadout slot is backfilled with the default relic.
 * - v15: the die-gear rail (`player.dieGear`) is backfilled with the concrete
 *   default 4-color loadout so upgrades write to a real per-save object and
 *   never mutate the frozen `DEFAULT_DIE_GEAR`.
 * - v16: the per-run counter `player.cardRemovals` (the escalating removal
 *   price reads it) is materialised to 0; the field stays sparse-optional on
 *   fresh characters, and `cardRemovalsOf` reads both shapes as 0.
 * - v17: the dead `night-watch-tutorial-done` flag and any rest-minigame
 *   session in `flags` / the raw payload's `rest` key (a mobile-only slice)
 *   are dropped, so a stale session never reaches the rest-choice
 *   presenter. `night-keepsake:*` flags are kept: `/memoir`'s REMAINS
 *   section reads them.
 * - v18: any quest-board session in the raw payload's `quest` key (a
 *   mobile-only slice) is dropped.
 * - v19: a stale mobile-only gathering session is dropped.
 * - v20: any loot-cache session in the raw payload's `cache` key is dropped
 *   (`World/LootCacheChoice`'s three-offer choice replaces it), and the
 *   required `mapGoodwill: Record<string, number>` slice defaults to `{}`.
 * - v21: inter-map travel. `createStartingWorld` populates the `world`
 *   continent catalogue and `WorldState` gains the optional `mapStates`
 *   record of departed maps; the hop seeds the catalogue, preserving
 *   `currentContinent` / `currentMap` and any completed / available state.
 * - v22: 3 signet relics for the `head`/`hands`/`feet` accessory kinds are
 *   appended (benched) to an inventory that lacks them; everything else
 *   passes through.
 * - v23: every `combat-loadout-card:` flag is stripped. `buildCombatDeck`
 *   deals a curated loadout INSTEAD of `knownCards` whenever one exists, so a
 *   seeded loadout shadowed the starter bundle: the deck sat at
 *   `MIN_COMBAT_DECK_SIZE` and every rest-node CUT was refused, and a card
 *   outside the bundle could be dealt and then rejected by `executeCard`'s
 *   `knownCards` ownership guard mid-combat. `knownCards` +
 *   `combatRewardCards` is the deck. The loadout codec has since been
 *   deleted (nothing wrote the flags); a stray flag is inert, so no hop is needed.
 * - v24: the Suppliant's Ring was handed over at the run's first node, not in
 *   `createCharacter`. The hop stamps `first-node-relic-granted` on every
 *   existing save, which already owned the ring, so no save was offered it
 *   twice. The hand-over has since been removed (a run starts with no relic
 *   and is given none); the flag is inert, and saves keep what they carry.
 * - v25: derived stats, luck, the non-combat saves, every non-maxHp stat
 *   line on equipment and the write-only `factionReputations` slice are
 *   stripped.
 * - v26: the philosophical-alignment grid, its observer cache and the GRACE
 *   meter (`moralMeter`) are stripped, and a card's `philosophicalAspect` is
 *   renamed `color`.
 * - v27: the roster is three foes; a staged encounter's removed foe is
 *   re-pointed to Float-Eye and survivors' keywords are stripped.
 * - v28: the world is Act 1; a save standing off Act 1 moves onto the
 *   Lantern Deep.
 * - v29: fishing-village and the village goodwill system are dropped:
 *   `mapGoodwill`, the goodwill flags, fishing-village's map entries and its
 *   two quests.
 * - v30: items are the healing potions; other consumable stacks and their
 *   effects are dropped.
 * - v31: the Paradox Token and Hexed flags are dropped.
 * - v32: the hazard deck is the core ten; acquired deck cards that no longer
 *   exist are dropped.
 * - v33: the write-only `regionConsequences` slice is dropped.
 * - v34: a save on a deleted map moves onto the Lantern Deep, and the
 *   deleted maps, quests and story flags are dropped.
 * - v35: the relic library is the Suppliant's Ring alone; every other relic
 *   is dropped.
 * - v36: levels cost a rising `L × 250` XP; a save's progress is
 *   re-expressed on that curve.
 * - v39: the third slot kind is `relic` (one weapon, one armor, three
 *   relics); the old slot name, its flavour kind and the loadout row named
 *   after it are re-slotted onto the relic model.
 * - v40: the gathering, interaction and narration map-event kinds are cut;
 *   an arrival owed on one of the seven former gathering nodes (now empty
 *   waypoints) is cleared.
 * - v41: the live Breakwater is T's 44-node Chapter 1 map. Every older save
 *   names nodes it no longer has, so none migrates: an older save loads only
 *   to be deleted (`migrate`).
 */
export const GAME_STATE_VERSION = 41;

/** Options for {@link createNewGameState}. */
export interface NewGameOptions {
    /** Start on another campaign map instead of `STARTING_MAP`. */
    startMap?: MapName;
    /**
     * The roster character the run opens as. Absent builds the pre-run shell: an
     * apprentice with no relic or cards and the dev preset lanes as an explicit
     * lane list (tests, and the app store before a run). Every player-facing path passes one.
     */
    characterId?: string;
    /** The roster `characterId` is looked up in; defaults to `CHARACTER_ROSTER` (tests pass fixtures). */
    roster?: readonly CharacterDefinition[];
    /** The relic library the starting relic is drawn from; defaults to `relicLibrary`. */
    relics?: readonly Equipment[];
    /** The codex a run end carried over; absent opens an empty one. */
    codex?: CodexState;
}

/**
 * The level-1 player a run opens with. With a character: its stats (and the
 * max VITAE they give), its starting relic worn through the equip path, the
 * grey pair (the Opening Blade and the Bracing Coat) worn, and the pair and the
 * relic all carried in the inventory too as every worn piece is, so taking one
 * off keeps it in the satchel, its ten-card deck, and its id and
 * starting lanes recorded. Without one: the apprentice baseline, nothing
 * worn, no cards (the client deals the grey office on the first fight).
 * A save made before the pair existed is never granted it: only this path
 * wears it.
 *
 * @throws When `characterId` names no roster character, or its relic is not
 *         in the relic library.
 */
function createNewRunPlayer(opts: NewGameOptions): Character {
    if (opts.characterId === undefined) {
        // The shell holds the dev preset lanes as an explicit lane list, so even
        // it has a reward pool: no player is ever built with an empty one.
        return createShellPlayer();
    }
    const def = getCharacterDefinition(opts.characterId, opts.roster ?? CHARACTER_ROSTER);
    if (!def) throw new Error(`createNewGameState: no character with id "${opts.characterId}".`);
    const relic = (opts.relics ?? relicLibrary).find(r => r.id === def.startingRelicId);
    if (!relic) {
        throw new Error(`createNewGameState: character "${def.id}" names relic "${def.startingRelicId}", which is not in the relic library.`);
    }
    const worn = greyPair();
    const player = createCharacter({
        name: def.name,
        level: 1,
        baseStats: { ...def.baseStats },
        inventory: [cloneEquipmentPiece(worn.weapon), cloneEquipmentPiece(worn.armor), cloneRelic(relic)],
        equipment: [cloneRelic(relic), worn.weapon, worn.armor],
        knownCards: characterDeck(def),
    });
    return { ...player, characterId: def.id, startingLaneIds: [...def.startingLaneIds] };
}

/**
 * Builds a brand-new GameState with default player and world.
 *
 * `opts.startMap` places the new game on another campaign map instead of the
 * default start (`STARTING_MAP`, the Breakwater). Used by the dev
 * "start on any map" tools and by tests pinned to one map's content.
 *
 * `opts.characterId` opens the run as a roster character
 * (`Character/roster.ts`); an unknown id throws.
 */
export function createNewGameState(opts: NewGameOptions = {}): GameState {
    // No curated-loadout seed (see v23 in the version log above):
    // the combat deck is `knownCards` + `combatRewardCards`, and the client
    // seeds `knownCards` from the chosen starter bundle (`ensureStarterCards`).
    // A loadout flag here would shadow that bundle for the whole run.
    const flags: string[] = [];
    return {
        version: GAME_STATE_VERSION,
        runId: generateRunId(() => getRng().random()),
        // A fresh player starts at the apprentice baseline ({5,5,5} → 75 HP),
        // not the {1,1,1}/15 HP placeholder — a 15 HP start is one-shot
        // territory for the early encounters. Starter cards are seeded by the
        // client on first combat (`ensureStarterCards`).
        //
        // A fresh run seeds NO items,
        // no equipment, no currency and no XP: the inventory and the worn
        // loadout are both empty, and a run starts with no relic. Nothing
        // hands one over later; a relic arrives only from a reward or the
        // dev menu. A run opened as a character is the exception: it wears
        // the character's starting relic and is dealt its deck here.
        player: createNewRunPlayer(opts),
        world: createStartingWorld(opts.startMap),
        quests: emptyQuestLog(),
        flags,
        rngState: getRng().getState(),
        codex: opts.codex ?? { unlockedEntries: [] },
        runLog: [],
    };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Type-guard for the `Enemy | Encounter` startCombat overload. */
function isEncounter(target: Enemy | Encounter): target is Encounter {
    return Array.isArray((target as Encounter).enemies);
}

/**
 * Level-up step. While the player has accumulated enough XP for the next
 * level, increment `level`, recompute `maxHealth` (base-stat pool plus the worn
 * armor relics' bonus), raise the threshold, and bank stat points (spent later
 * via `ALLOCATE_STAT_POINT`). A level-up does not heal: `health` keeps its
 * value, clamped to the new `maxHealth`. Healing comes from rest and items.
 */
function applyLevelUps(player: Character): Character {
    let next = player;
    while (next.experience >= next.experienceToNextLevel) {
        const level = next.level + 1;
        // Keep the worn armor relics' bonus.
        const maxHealth = calculateMaxHealth(next.baseStats) + wornMaxHpBonus(next.equipment);
        next = {
            ...next,
            level,
            maxHealth,
            health: Math.min(next.health, maxHealth),
            experienceToNextLevel: experienceForLevel(level + 1),
            // Grant STAT_POINTS_PER_LEVEL on every promotion.
            // Multi-level cascades accumulate without merging.
            availableStatPoints: (next.availableStatPoints ?? 0) + STAT_POINTS_PER_LEVEL,
        };
    }
    return next;
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

/**
 * Pure dispatch spine. Routes every `GameAction` to the corresponding sub-
 * reducer and returns the resulting `GameState`. Never throws on unknown
 * action types — instead returns state unchanged (caller is responsible for
 * type safety).
 *
 * Autosave policy lives in `store.ts`:
 * only the curated `DURABLE_ACTIONS` set triggers an `adapter.save` call.
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
    return advanceStoryBeats(reduceGame(state, action));
}

/** The dispatch switch; `gameReducer` wraps it so the story beats the new state earns are told. */
function reduceGame(state: GameState, action: GameAction): GameState {
    switch (action.type) {
        case 'START_COMBAT': {
            const encounter: Encounter = isEncounter(action.payload.target)
                ? action.payload.target
                : { enemies: [action.payload.target] };
            if (encounter.enemies.length === 0) {
                throw new Error('START_COMBAT: encounter has no enemies.');
            }

            const scaledEnemy = { ...encounter.enemies[0]! };

            // The store does not drive combat — it only stages the
            // encounter. The Hazard-Pattern engine runs the fight outside the
            // store; `END_COMBAT` consumes `currentEncounter` to grant rewards.
            const scaledEncounter: Encounter = {
                ...encounter,
                enemies: [scaledEnemy, ...encounter.enemies.slice(1)],
            };
            // The foes ledger: the lead foe is met as its fight is staged.
            const metSlug = enemySlugOf(scaledEnemy);
            return {
                ...state,
                currentEncounter: scaledEncounter,
                ...(metSlug ? { codex: bumpFoe(state.codex, metSlug, { met: 1 }) } : {}),
            };
        }

        case 'END_COMBAT': {
            const encounter = state.currentEncounter;
            if (!encounter) return state;

            // The Hazard-Pattern combat driver reports the outcome. Default to
            // `'flee'` (no grants) when the caller omits it.
            const outcome: 'victory' | 'defeat' | 'flee' =
                action.payload?.outcome ?? 'flee';

            // The fallen foe is the encounter's lead enemy.
            const foe: Enemy = encounter.enemies[0]!;
            // A foe spared at the mercy check is a won fight: quests, the defeat
            // ledger and the node settle as any victory, and only the pay differs.
            const spared = outcome === 'victory' && action.payload?.spared === true;

            // Promote the driver's final player snapshot (post-fight HP /
            // effects) when provided; restore the root inventory on defeat /
            // flee so combat-side inventory mutations don't leak. When the
            // caller omits `finalPlayer`, the root player is left untouched.
            const finalPlayer = action.payload?.finalPlayer;
            let nextPlayer: Character = finalPlayer
                ? (outcome === 'victory'
                    ? finalPlayer
                    : { ...finalPlayer, inventory: state.player.inventory })
                : state.player;

            // What waited for this fight (`Character.nextFight`) is used once it
            // is fought out. A withdraw or a reload leaves it waiting.
            if (outcome !== 'flee') nextPlayer = emptyNextFight(nextPlayer);

            let nextQuests: QuestLog = state.quests;

            if (outcome === 'victory') {
                // A win pays XP and the wage; a foe pays no loot.
                const grantedLoot = action.payload?.grantedLoot ?? [];
                const grantedXp = action.payload?.grantedXp
                    ?? (spared ? 0 : totalEncounterXp(encounter));
                const grantedShillings = wageForfeit(state)
                    ? 0
                    : action.payload?.grantedShillings
                        ?? (spared ? spareWage(foe.level) : encounterWage(encounter));

                let nextInventory = nextPlayer.inventory;
                for (const drop of grantedLoot) {
                    nextInventory = addItemStacking(nextInventory, drop);
                }
                nextPlayer = {
                    ...nextPlayer,
                    experience: nextPlayer.experience + grantedXp,
                    currency: nextPlayer.currency + grantedShillings,
                    inventory: nextInventory,
                };
                // Advance any active `kill` objectives whose target matches
                // on the current map, and pay the quests they complete (the
                // one reward door). Map-scoped because a kill objective's
                // target is the enemy's display name, shared by every Act 1
                // region's door fight.
                // The kills go through the settle seam (`settleQuestLog`),
                // which also opens the roads of a questline step they made
                // ready, in this same END_COMBAT.
                nextQuests = advanceEncounterKills(nextQuests, encounter, state.world.currentMap.name);
            }

            // A spared foe appends its `flagSet` to state.flags (de-duped). Reuses the existing
            // requires.flag machinery so downstream dialogue / quest
            // content can gate on the flag without engine work.
            let nextFlags = state.flags;
            if (spared) {
                const flag = foe.spareStory?.flagSet;
                if (flag && !nextFlags.includes(flag)) {
                    nextFlags = [...nextFlags, flag];
                }
            }

            // A spared foe auto-fires its codex unlock. The entry's id is
            // appended to state.codex.unlockedEntries (de-duped); the store layer
            // surfaces { id, title } on CombatEndReport.journalEntryUnlocked.
            // An absent foes ledger is seeded from the older records first, before this
            // fight adds to them, so the fight is not counted twice.
            let nextCodex = state.codex.foes ? state.codex : { ...state.codex, foes: seedFoes(state.codex) };
            if (spared) {
                const entry = foe.journalEntry;
                if (entry && !nextCodex.unlockedEntries.includes(entry.id)) {
                    nextCodex = {
                        ...nextCodex,
                        unlockedEntries: [...nextCodex.unlockedEntries, entry.id],
                    };
                }
            }

            // The defeat ledger: a win records the lead foe's slug (de-duped),
            // spared or finished. A foe the registry does not hold has no slug to record.
            if (outcome === 'victory') {
                const slug = enemySlugOf(foe);
                if (slug && !(nextCodex.defeatedEnemies ?? []).includes(slug)) {
                    nextCodex = {
                        ...nextCodex,
                        defeatedEnemies: [...(nextCodex.defeatedEnemies ?? []), slug],
                    };
                }
                // The foes ledger: spared or felled, once per won fight.
                if (slug) nextCodex = bumpFoe(nextCodex, slug, spared ? { spared: 1 } : { felled: 1 });
            }

            // The DANGER moves that fired in the fight, any outcome (de-duped).
            const fired = action.payload?.seenDangers ?? [];
            const known = nextCodex.seenDangers ?? [];
            const fresh = fired.filter((k, i) => !known.includes(k) && fired.indexOf(k) === i);
            if (fresh.length > 0) {
                nextCodex = { ...nextCodex, seenDangers: [...known, ...fresh] };
            }

            const fought: GameState = {
                ...(outcome === 'victory' ? payWageForfeit(state) : state),
                player: nextPlayer,
                flags: nextFlags,
                codex: nextCodex,
                currentEncounter: undefined,
            };
            // A win goes on the run log, under the node it was fought on, ahead
            // of any errand its quests pay.
            const logged = outcome === 'victory'
                ? appendRunLog(fought, {
                    kind: 'fight',
                    foe: foe.id,
                    foeName: foe.name,
                    node: state.world.currentMap.currentNode,
                    spared,
                })
                : fought;
            const over = settleQuestLog(logged, nextQuests).state;

            // A visitor's fight: the night was claimed before it, so nothing on
            // the map moves. A win pays the visitor's prize, a withdraw drops the
            // fight, and a defeat leaves it for the death rule to read.
            if (state.visitors?.fight && enemySlugOf(foe) === state.visitors.fight.foe) {
                if (outcome === 'victory') return settleVisitFight(over);
                return outcome === 'flee' ? clearVisitFight(over) : over;
            }

            // A won fight settles the node it was
            // fought on: `resolveMapEvent` left the arrival owed so a save
            // taken mid-fight re-offers it. A flee or a defeat only answers
            // the arrival: the node stays unspent, opens nothing it holds,
            // and can be tried again.
            // A flee also sends the player back to the node they came from
            // (`retreatFromArrival`); a defeat is the death rule's to move.
            if (outcome === 'victory') return settleArrival(over);
            return outcome === 'flee' ? retreatFromArrival(over) : answerUnsettledArrival(over);
        }

        case 'ACCEPT_QUEST_STEP': {
            return acceptQuestStep(state, action.payload.questline, action.payload.step);
        }

        case 'TURN_IN_QUEST_STEP': {
            return turnInQuestStep(state, action.payload.questline, action.payload.step).state;
        }

        case 'MOVE_TO_NODE': {
            // A world-only transition: `game.loop.engine.test.ts` pins
            // `next.player === state.player`.
            return {
                ...state,
                world: moveWorld(state.world, action.payload.nodeId),
            };
        }

        case 'PROCESS_NODE': {
            // A node's before-scene plays and leaves the node
            // owed: resolve again so the action reaches the node's own event.
            const first = resolveMapEvent(state);
            return isBeforeScene(first.event) ? resolveMapEvent(first.state).state : first.state;
        }

        case 'APPLY_DIALOGUE': {
            return applyDialogueRuntime(state, action.payload.tree, action.payload.choice).gameState;
        }

        case 'USE_ITEM': {
            const { player } = state;
            const item = player.inventory.find(i => i.id === action.payload.itemId);
            if (!item || !isConsumable(item)) return state;
            const { player: healed } = useConsumableEffect(player, item, 0, lookupEffect);
            const nextInventory = useConsumableItem(healed.inventory, action.payload.itemId);
            return { ...state, player: { ...healed, inventory: nextInventory } };
        }

        case 'EQUIP_ITEM': {
            return { ...state, player: equipItemReducer(state.player, action.payload.item, action.payload.opts) };
        }

        case 'UNEQUIP_ITEM': {
            return { ...state, player: unequipItemReducer(state.player, action.payload.slot, action.payload.index) };
        }

        case 'GRANT_XP': {
            const amount = Math.max(0, Math.floor(action.payload.amount));
            if (amount === 0) return state;
            return { ...state, player: { ...state.player, experience: state.player.experience + amount } };
        }

        case 'LEVEL_UP': {
            return { ...state, player: applyLevelUps(state.player) };
        }

        case 'ALLOCATE_STAT_POINT': {
            return { ...state, player: allocateStatPoint(state.player, action.payload.stat) };
        }

        case 'LEARN_CARD': {
            return {
                ...state,
                player: learnCard(
                    state.player,
                    action.payload.cardId,
                ),
            };
        }

        case 'REPLACE_CARD': {
            const { cardId, withCardId } = action.payload;
            const player = replaceCard(state.player, cardId, withCardId);
            return player === state.player ? state : { ...state, player };
        }

        case 'APPLY_SPARE_REWARD': {
            const player = applySpareReward(state.player, action.payload.reward);
            return player === state.player ? state : { ...state, player };
        }

        case 'SAVE_GAME': {
            return {
                ...state,
                rngState: getRng().getState(),
            };
        }

        case 'LOAD_GAME':
            // Side effects owned by the store layer; reducer is pure.
            return state;

        case 'RESET_RUN': {
            const { keepCharacter } = action.payload;
            const freshRunId = generateRunId(() => getRng().random());

            if (!keepCharacter) {
                // Full new-game reset; carry rngState forward (don't
                // reset the seed mid-session, that breaks deterministic
                // replay) and assign a fresh runId.
                // A run end: no character, codex and rng kept, the run-over
                // marker set; the next run picks a character.
                return { ...runOverState(state, freshRunId), version: GAME_STATE_VERSION };
            }

            // keepCharacter: true — preserve persistent character ledger
            // (player + rngState; codex too — codex unlocks are
            // character knowledge, carry across runs); reset run-scoped
            // state. HP refills to maxHealth; effects clears defensively
            // (already empty between combats).
            return {
                ...freshRunKeepingCharacter(state, freshRunId),
                version: GAME_STATE_VERSION,
            };
        }

        case 'PLAYER_DIED': {
            const death = resolveDeath(state, action.payload.cause);
            return death.outcome === 'run-over'
                ? { ...death.state, version: GAME_STATE_VERSION }
                : death.state;
        }

        case 'MARK_STORY_READ': {
            const told = state.codex.storyBeats ?? [];
            const read = state.codex.storyRead ?? [];
            if (told.every(id => read.includes(id))) return state;
            return { ...state, codex: { ...state.codex, storyRead: [...new Set([...read, ...told])] } };
        }

        case 'SWAP_BOOTS':
            return swapBoots(state);

        case 'WEAR_BOOTS':
            return wearBoots(state, action.payload.pair);

        case 'SPEND_BOOTS_USE':
            return spendBootsUse(state, action.payload.pair);

        case 'WARDEN_BOOTS_REST':
            return restByWardenBoots(state);

        case 'WALK_PAST':
            return walkPast(state);

        case 'UNLOCK_CODEX_ENTRY': {
            const { entryId } = action.payload;
            if (state.codex.unlockedEntries.includes(entryId)) return state;
            return {
                ...state,
                codex: {
                    ...state.codex,
                    unlockedEntries: [...state.codex.unlockedEntries, entryId],
                },
            };
        }
    }
}
