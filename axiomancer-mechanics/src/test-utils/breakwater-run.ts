/**
 * One Breakwater run, played from a new game to the Charcoal Wood on the
 * engine's own actions.
 *
 * The run opens as the app opens a new game (`createNewGameState` as the
 * roster's character, the windmill's arrival answered), walks the roads
 * (`walkRoadTo`, never a jump), answers every node the way the screens do
 * (`resolveMapEvent`), takes each quest step through `ACCEPT_QUEST_STEP` and
 * `TURN_IN_QUEST_STEP`, takes the passages through `takeTravel`, and plays every
 * fight, the chapter boss's included, card by card on the combat engine
 * (`upgradeablePlayPhase`, the run sim's seeded phase player), then settles it
 * through the reducer's `END_COMBAT` and `LEVEL_UP` as the fight screen does,
 * and takes the first card of the reward draft the win offers: the chapter boss
 * is tuned against a deck built on the way, not the ten cards a run opens with.
 * No `/dev` jump, no skip hook, no `grantedXp` handed in: the XP and the wage
 * are the engine's own.
 *
 * Returned, for the engine e2e and the mobile presenter tests to read: the
 * state at each beat that is asserted, and what the boss fight reported.
 * A test helper: nothing in production imports it.
 */

import { CHARACTER_ROSTER } from '../Character/roster';
import type { Character } from '../Character/types';
import { buildCombatSummary, initializeCombatEncounter, resolveThreatPhase, rollEncounterDice } from '../Combat/combat.engine';
import { upgradeablePlayPhase } from '../Combat/combat.encounter.sim';
import type { CombatEncounterState } from '../Combat/combat.encounter.types';
import { chooseMercyCheck } from '../Combat/combat.mercy-check';
import { addRewardCard, rollCombatCardRewards } from '../Combat/combat.rewards';
import { COMBAT_SIM_POLICIES } from '../Combat/combat.sim-policies';
import { liveEncounterHpMultiplier } from '../Combat/live-encounter';
import type { Enemy } from '../Enemy/types';
import { createNewGameState, gameReducer } from '../Game/game.reducer';
import type { GameState } from '../Game/types';
import { takeTravel } from '../World/MapEvents/travel';
import { resolveMapEvent } from '../World/MapEvents/resolve-map-event';
import type { ResolvedEvent } from '../World/MapEvents/types';
import { BREAKWATER_CHAPTER_QUESTLINE_ID as LINE } from '../World/breakwater-chapter.questline';
import { FRESH_VILLAGE_VISIT, restAtVillage } from '../World/Village/village.engine';
import { walkRoadTo } from '../World/world.reducer';
import { resolvePastScene } from './past-scene';
import '../World/index';

/** The chapter boss's node, the bridge's quest node and the bridge's far-bank node. */
export const BOSS_NODE = 'bw-k2';
export const BRIDGE_NODE = 'bw-b1';
export const FAR_BANK_NODE = 'bw-b2';

/** One played fight, as the run met it. */
export interface PlayedFight {
    node: string;
    /** The map event's own boss flag for this fight. */
    isBoss: boolean;
    foe: Enemy;
    outcome: 'victory';
    /** Seeded tries the autoplayer took to win it (1 is a first-hand win). */
    tries: number;
    /** The foe's VITAE as the fight began (the live multiplier applied). */
    foeMaxHealth: number;
    phases: number;
    /** The fight's own summary headline, as the victory screen shows it. */
    headline: string;
    playerBefore: Character;
    playerAfter: Character;
    /** The shillings the win paid, from `playerAfter.currency - playerBefore.currency`. */
    shillings: number;
}

export interface BreakwaterRun {
    /** Every fight played, in the order the run met them. */
    fights: PlayedFight[];
    /** The chapter boss's fight (the last of `fights` at `bw-k2`). */
    boss: PlayedFight;
    /** The state just after the boss's fight settled. */
    afterBoss: GameState;
    /** The state at the bridge's quest node, step 4 ready, before the turn-in. */
    beforeTurnIn: GameState;
    /** The state just after step 4 was turned in. */
    afterTurnIn: GameState;
    /** The state after the travel at the far bank: standing in the Charcoal Wood. */
    final: GameState;
}

function seededRng(seed: number): () => number {
    let state = seed % 2147483647 || 1;
    return () => {
        state = (state * 48271) % 2147483647;
        return state / 2147483647;
    };
}

/** The foe as the app stages it: its VITAE scaled by the live multiplier for the player's level. */
function scaledFoe(foe: Enemy, playerLevel: number): Enemy {
    const mult = liveEncounterHpMultiplier(playerLevel);
    return {
        ...foe,
        maxHealth: Math.max(1, Math.round(foe.maxHealth * mult)),
        health: Math.max(1, Math.round(foe.health * mult)),
    };
}

/** Promotes the player while their XP clears the bar, as the fight screen's settle does. */
function levelUpWhileReady(state: GameState): GameState {
    let s = state;
    for (let guard = 0; guard < 20 && s.player.experience >= s.player.experienceToNextLevel; guard++) {
        s = gameReducer(s, { type: 'LEVEL_UP' });
    }
    // The level panel's points are spent as the player would: on Heart, VITAE's stat.
    for (let guard = 0; guard < 200 && (s.player.availableStatPoints ?? 0) > 0; guard++) {
        s = gameReducer(s, { type: 'ALLOCATE_STAT_POINT', payload: { stat: 'heart' } });
    }
    return s;
}

/** Phases and tries the autoplayer gets at one fight. */
const MAX_PHASES = 40;
const MAX_TRIES = 12;

/** Cards a win's draft offers, as the victory screen shows them. */
const REWARD_OFFERS = 3;

/** Plays one seeded fight to its end, as the run sim does; a mercy check is answered with the kill. */
function playFight(player: Character, foe: Enemy, seed: number): { state: CombatEncounterState; phaseCount: number } {
    const rng = seededRng(seed);
    const kill = (s: CombatEncounterState) => chooseMercyCheck(s, 'finish');
    let live = rollEncounterDice(initializeCombatEncounter(player, foe, undefined, seed), rng).state;
    let phaseCount = 0;
    while (!live.finalOutcome && phaseCount < MAX_PHASES) {
        phaseCount++;
        live = kill(upgradeablePlayPhase(live, COMBAT_SIM_POLICIES.greedy, rng, {}, {}).state);
        if (!live.finalOutcome) live = kill(resolveThreatPhase(live, rng).state);
    }
    return { state: live, phaseCount };
}

export function playBreakwaterRun(): BreakwaterRun {
    const fights: PlayedFight[] = [];
    let fightSeed = 1000;

    const arrive = (state: GameState, nodeId: string) =>
        resolvePastScene({ ...state, world: walkRoadTo(state.world, nodeId) }, seededRng(7));

    /** Plays the fight the arrival at `nodeId` owes, to its end, and settles a win. */
    const fightAt = (state: GameState, nodeId: string): GameState => {
        const { state: owed, event } = arrive(state, nodeId);
        return playOwedFight(owed, event, nodeId);
    };

    const playOwedFight = (owed: GameState, event: ResolvedEvent, nodeId: string): GameState => {
        if (event.kind !== 'encounter') throw new Error(`expected a fight at ${nodeId}, got ${event.kind}`);
        const foe = scaledFoe(event.encounter.enemies[0]!, owed.player.level);
        const staged = gameReducer(owed, { type: 'START_COMBAT', payload: { target: { ...event.encounter, enemies: [foe, ...event.encounter.enemies.slice(1)] } } });
        // The autoplayer is a bot, and a bot can lose a hand a player would
        // have won: a lost try changes nothing in the game (no action is
        // dispatched for it) and the next seed plays the same fight again.
        let played = playFight(owed.player, foe, fightSeed++);
        let tries = 1;
        while (played.state.finalOutcome !== 'victory' && tries < MAX_TRIES) {
            played = playFight(owed.player, foe, fightSeed++);
            tries++;
        }
        const finished: CombatEncounterState = played.state;
        if (finished.finalOutcome !== 'victory') {
            throw new Error(`the run could not win its fight at ${nodeId} (${foe.name}) in ${MAX_TRIES} tries`);
        }
        // The fight screen writes the fight's VITAE back to the store's player,
        // then settles through `END_COMBAT` (the XP and the wage are the
        // engine's own) and promotes the player.
        const hurt: GameState = {
            ...staged,
            player: { ...staged.player, health: Math.max(0, Math.min(finished.player.health, staged.player.maxHealth)) },
        };
        const won = levelUpWhileReady(gameReducer(hurt, { type: 'END_COMBAT', payload: { outcome: 'victory' } }));
        const [picked] = rollCombatCardRewards(won.player, seededRng(fights.length + 1), REWARD_OFFERS);
        const settled = picked === undefined ? won : { ...won, player: addRewardCard(won.player, picked) };
        fights.push({
            node: nodeId, isBoss: event.isBoss, foe, outcome: 'victory', tries, foeMaxHealth: foe.maxHealth, phases: played.phaseCount,
            headline: buildCombatSummary(finished).headline,
            playerBefore: owed.player, playerAfter: settled.player,
            shillings: settled.player.currency - owed.player.currency,
        });
        return settled;
    };

    const quest = (state: GameState, nodeId: string): GameState => {
        const { state: after, event } = arrive(state, nodeId);
        if (event.kind !== 'quest') throw new Error(`expected a quest node at ${nodeId}, got ${event.kind}`);
        return after;
    };
    const accept = (s: GameState, n: number) => gameReducer(s, { type: 'ACCEPT_QUEST_STEP', payload: { questline: LINE, step: n } });
    const turnIn = (s: GameState, n: number) => gameReducer(s, { type: 'TURN_IN_QUEST_STEP', payload: { questline: LINE, step: n } });
    const travelFrom = (state: GameState, nodeId: string): GameState => {
        const { state: offered, event } = arrive(state, nodeId);
        if (event.kind !== 'travel') throw new Error(`expected a passage at ${nodeId}, got ${event.kind}`);
        return takeTravel(offered);
    };

    /** Walks to a village and pays for its bed. */
    const sleepAt = (state: GameState, nodeId: string): GameState => {
        const { state: there, event } = arrive(state, nodeId);
        if (event.kind !== 'village') throw new Error(`expected a village at ${nodeId}, got ${event.kind}`);
        const slept = restAtVillage(there, FRESH_VILLAGE_VISIT);
        if (!slept.ok) throw new Error(`no bed at ${nodeId}: ${slept.refusal}`);
        return slept.state;
    };

    // The windmill: a new game on the Breakwater, its arrival played.
    const first = resolveMapEvent(createNewGameState({ startMap: 'breakwater', characterId: CHARACTER_ROSTER[0]!.id }), seededRng(1));
    let s = resolveMapEvent(first.state, seededRng(1)).state;

    // Step 1 (given by the windmill): the wreck, the sea cave, the camp.
    for (const id of ['bw-w2', 'bw-w3', 'bw-h1', 'bw-h2', 'bw-h3']) s = fightAt(s, id);
    s = arrive(s, 'bw-h4').state;
    s = arrive(s, 'bw-h5').state;
    s = travelFrom(s, 'bw-h6');
    s = fightAt(s, 'bw-c1');
    s = accept(turnIn(quest(s, 'bw-c2'), 1), 2);

    // Step 2: back through the cave, up the town to the lighthouse (paid on arrival, with the key).
    s = travelFrom(s, 'bw-c0');
    for (const id of ['bw-t1', 'bw-t2', 'bw-t3']) s = fightAt(s, id);
    s = arrive(s, 'bw-t5').state;
    for (const id of ['bw-t6', 'bw-l1']) s = fightAt(s, id);
    s = arrive(s, 'bw-l3').state;
    s = fightAt(s, 'bw-l4');
    s = accept(quest(s, 'bw-l5'), 3);

    // Step 3: the key to the keep gate, past the causeway elite; then step 4 taken there.
    s = arrive(s, 'bw-w4').state;
    s = fightAt(s, 'bw-w5');
    // The causeway's elite leaves the run hurt, so it pays for two nights in the harbour town before the boss, as a player would.
    s = sleepAt(s, 'bw-t4');
    s = sleepAt(arrive(s, 'bw-t3').state, 'bw-t4');
    s = accept(turnIn(quest(s, 'bw-k1'), 3), 4);

    // The chapter boss.
    s = fightAt(s, BOSS_NODE);
    const boss = fights[fights.length - 1]!;
    const afterBoss = s;

    // The bridge: turned in, the road on opens.
    const beforeTurnIn = quest(s, BRIDGE_NODE);
    const afterTurnIn = turnIn(beforeTurnIn, 4);

    // The far bank: on to the Charcoal Wood.
    const final = travelFrom(afterTurnIn, FAR_BANK_NODE);

    return { fights, boss, afterBoss, beforeTurnIn, afterTurnIn, final };
}
