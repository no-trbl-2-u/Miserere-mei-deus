/**
 * One run, one test.
 *
 * Plays a seeded Breakwater run from a new game to the Charcoal Wood on the
 * engine's public actions alone: no `/dev` jump, no skip hook, no XP handed to
 * a fight. Every fight is played card by card on the combat engine, the chapter
 * boss's (the Saint Beneath at `bw-k2`) included, and settled through the
 * reducer's own `END_COMBAT` and `LEVEL_UP`. Every quest step is accepted and
 * turned in. The run is `playBreakwaterRun` (test-utils), shared with the
 * mobile presenter tests that read its final state.
 *
 * Asserts what a player is owed at each beat: the boss falls and counts, the
 * bridge is shut before the step-4 turn-in and open after, the travel at
 * `bw-b2` lands in the Charcoal Wood, and the numbers the chapter summary will
 * read (level, quest steps, foes beaten) are the run's own.
 */

import { beforeAll, describe, expect, it } from 'vitest';

import { defeatedEnemies, enemySlugOf } from '../../Game/defeat-ledger';
import { gameReducer } from '../../Game/game.reducer';
import { BOSS_NODE, BRIDGE_NODE, FAR_BANK_NODE, playBreakwaterRun, type BreakwaterRun } from '../../test-utils/breakwater-run';
import { BRIDGE_GATE_REASON } from '../Continents/Coastal-Village/breakwater-chapter';
import { BREAKWATER_CHAPTER_QUESTLINE as QUESTLINE, BREAKWATER_CHAPTER_STEPS as STEPS } from '../breakwater-chapter.questline';
import { questStepState } from '../questline';
import { IllegalMoveError, isNodeSpent, legalMovesFrom, moveToNode } from '../world.reducer';
import { STORY_BEATS } from '../../Story/story-beats';
import type { GameState } from '../../Game/types';

const BOSS_STEP = QUESTLINE.steps[3]!;
const legal = (s: GameState) => legalMovesFrom(s.world.currentMap);
const bossKills = (s: GameState) => s.quests.active.find(q => q.name === STEPS.boss)?.objectives[0]?.currentCount;

let run: BreakwaterRun;
beforeAll(() => { run = playBreakwaterRun(); }, 120_000);

describe('the whole chapter, played from a new game', () => {
    it('wins every fight it plays, each paying its XP and wage through the engine', () => {
        expect(run.fights.length).toBeGreaterThan(10);
        for (const f of run.fights) {
            expect(f.outcome).toBe('victory');
            expect(f.playerAfter.experience + f.playerAfter.level).toBeGreaterThan(f.playerBefore.experience + f.playerBefore.level);
            expect(f.shillings).toBeGreaterThan(0);
        }
        // Wins raised the level: a run that played its fights is not at level 1.
        expect(run.final.player.level).toBeGreaterThan(1);
    });

    it('wins the chapter boss at bw-k2 by playing it, and the win counts', () => {
        const { boss, afterBoss } = run;
        expect(boss.node).toBe(BOSS_NODE);
        expect(boss.isBoss).toBe(true);
        expect(boss.foe.name).toBe('The Saint Beneath');
        expect(boss.foe.level).toBe(8);
        expect(boss.headline).toMatch(/victory/i);
        expect(boss.shillings).toBeGreaterThan(0);

        // The win settled its node, counted toward step 4 and was told.
        expect(isNodeSpent(afterBoss.world.currentMap, BOSS_NODE)).toBe(true);
        expect(afterBoss.currentEncounter).toBeUndefined();
        expect(bossKills(afterBoss)).toBe(1);
        expect(questStepState(afterBoss.quests, BOSS_STEP)).toBe('ready');
        expect(defeatedEnemies(afterBoss)).toContain(enemySlugOf(boss.foe));
        expect(afterBoss.codex.storyBeats).toContain('bw-saint');
    });

    it('keeps the bridge shut until step 4 is turned in, then opens it', () => {
        const { beforeTurnIn, afterTurnIn } = run;
        // At the bridge's node, the boss down and the step ready: still shut.
        expect(beforeTurnIn.world.currentMap.currentNode).toBe(BRIDGE_NODE);
        expect(questStepState(beforeTurnIn.quests, BOSS_STEP)).toBe('ready');
        expect(legal(beforeTurnIn)).not.toContain(FAR_BANK_NODE);
        expect(() => moveToNode(beforeTurnIn.world, FAR_BANK_NODE)).toThrow(IllegalMoveError);
        expect(() => moveToNode(beforeTurnIn.world, FAR_BANK_NODE)).toThrow(BRIDGE_GATE_REASON);

        // The turn-in pays and opens the road.
        expect(questStepState(afterTurnIn.quests, BOSS_STEP)).toBe('completed');
        expect(legal(afterTurnIn)).toContain(FAR_BANK_NODE);
        expect(() => moveToNode(afterTurnIn.world, FAR_BANK_NODE)).not.toThrow();
    });

    it('travels from the far bank into the Charcoal Wood', () => {
        const { final } = run;
        expect(final.world.currentMap.name).toBe('charcoal-wood');
        // Every Chapter 1 beat was told on the way, and the Wood's arrival on crossing.
        const told = gameReducer(final, { type: 'SAVE_GAME' }).codex.storyBeats ?? [];
        expect(told).toEqual([...STORY_BEATS.filter(b => b.chapter === 1).map(b => b.id), 'cw-burners']);
    });

    it('leaves the state the chapter summary reads true to the run', () => {
        const { final, fights } = run;
        // Four quest steps, all completed.
        expect(QUESTLINE.steps.map(step => questStepState(final.quests, step))).toEqual(['completed', 'completed', 'completed', 'completed']);
        expect(final.quests.active).toEqual([]);
        // Fights won: each foe once, by slug, as the defeat ledger keeps it.
        const slugs = new Set(fights.map(f => enemySlugOf(f.foe)));
        expect(slugs.has(undefined)).toBe(false);
        expect([...defeatedEnemies(final)].sort()).toEqual([...slugs].sort());
        // The level only ever rose along the run.
        expect(final.player.level).toBeGreaterThanOrEqual(fights[fights.length - 1]!.playerAfter.level);
        expect(fights.map(f => f.playerAfter.level)).toEqual([...fights.map(f => f.playerAfter.level)].sort((x, y) => x - y));
    });
});
