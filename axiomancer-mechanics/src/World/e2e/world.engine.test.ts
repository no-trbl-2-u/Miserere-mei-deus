/**
 * Exploration loop test suite.
 *
 * Coverage:
 *   - moveToNode adjacency / completed-lock / locked-node validation.
 *   - Per-objective quest engine (start / progress / complete).
 *   - resolveMapEvent dispatch for every kind the demo map exercises.
 *   - End-to-end flow through the Breakwater from start to its door fight.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import {
    createStartingWorld, moveToNode, completeCurrentNode, IllegalMoveError,
    resolveMapEvent, applyDialogueChoice, getMapDefinition, createMapState,
    emptyQuestLog, startQuest, progressQuest, isQuestComplete, completeQuest,
} from '../index';
import { createNewGameState } from '../../Game/game.reducer';
import { GameState } from '../../Game/types';
import { mockSequentialRng } from '../../test-utils/rng';
import { settleQuestNodesIn } from '../../Game/fixtures/quest-nodes';
import {
    FIXTURE_NPC, FIXTURE_QUEST, FIXTURE_VILLAGE_EVENT,
} from '../../Game/fixtures/fixture-content';
import { resolvePastScene } from '../../test-utils/past-scene';

afterEach(() => vi.restoreAllMocks());

const startingState = (): GameState => createNewGameState({ startMap: 'breakwater' });

// The Act 1 maps carry no NPC, village or log quest (the Breakwater's questline is its own test): the varied kinds
// and the quest/dialogue mechanics run on the neutral fixtures, staged on the
// Breakwater. Sets currentNode directly — resolveMapEvent works off
// currentNode regardless of traversal.
const bwStateAt = (nodeId: string): GameState => {
    const base = startingState();
    const def = getMapDefinition('coastal-continent', 'breakwater');
    return {
        ...base,
        world: { ...base.world, currentMap: { ...createMapState(def), currentNode: nodeId } },
    };
};

// ── moveToNode ──────────────────────────────────────────────────────────────

describe('moveToNode', () => {
    it('moves to a connected, unlocked, uncompleted node', () => {
        const world = createStartingWorld('breakwater');
        const next = moveToNode(world, 'bw-w2');
        expect(next.currentMap.currentNode).toBe('bw-w2');
    });

    it('rejects non-adjacent nodes', () => {
        const world = createStartingWorld('breakwater');
        expect(() => moveToNode(world, 'bw-m2')).toThrow(IllegalMoveError);
    });

    it('rejects locked nodes', () => {
        const world = createStartingWorld('breakwater');
        // bw-w3 starts locked (only bw-w2 touches the windmill).
        expect(world.currentMap.lockedNodes).toContain('bw-w3');
        expect(() => moveToNode(world, 'bw-w3')).toThrow(IllegalMoveError);
    });

    it('walks back onto a completed node along its road, and nowhere off the roads', () => {
        let world = createStartingWorld('breakwater');
        world = moveToNode(world, 'bw-w2');
        world = completeCurrentNode(world);
        // After completing bw-w2, bw-w3 becomes available.
        expect(world.currentMap.availableNodes).toContain('bw-w3');
        world = moveToNode(world, 'bw-w3');
        // The completed bw-w2 is a road back.
        expect(moveToNode(world, 'bw-w2').currentMap.currentNode).toBe('bw-w2');
        // The camp (bw-w4) is joined to bw-w2 by a road, not to bw-w3.
        expect(() => moveToNode(world, 'bw-w4')).toThrow(IllegalMoveError);
    });

    it('returns the same state when target equals current node', () => {
        const world = createStartingWorld('breakwater');
        const same = moveToNode(world, world.currentMap.currentNode);
        expect(same).toBe(world);
    });
});

// ── Quest engine (Q7B) ──────────────────────────────────────────────────────

describe('per-objective quest engine', () => {
    it('starts a quest and tracks objectives', () => {
        const log = startQuest(emptyQuestLog(), FIXTURE_QUEST);
        expect(log.active).toHaveLength(1);
        expect(log.active[0].status).toBe('active');
        expect(isQuestComplete(log.active[0])).toBe(false);
    });

    it('progressQuest advances counters and auto-completes when filled', () => {
        const quest = { ...FIXTURE_QUEST, objectives: [{ ...FIXTURE_QUEST.objectives[0]!, requiredCount: 3 }] };
        const objective = quest.objectives[0]!.id;
        const log = startQuest(emptyQuestLog(), quest);
        const partial = progressQuest(log, quest.name, objective, 2);
        expect(partial.log.completed).not.toContain(quest.name);
        const res = progressQuest(partial.log, quest.name, objective, 1);
        expect(res.log.completed).toContain(quest.name);
        expect(res.completedName).toBe(quest.name);
    });

    it('completeQuest moves the quest to completed list', () => {
        let log = startQuest(emptyQuestLog(), FIXTURE_QUEST);
        log = completeQuest(log, FIXTURE_QUEST.name);
        expect(log.completed).toContain(FIXTURE_QUEST.name);
        expect(log.active).toHaveLength(0);
    });

    it('a reach objective ticks on arrival at its node', () => {
        mockSequentialRng(0.5);
        const state = bwStateAt('bw-w2');
        const result = resolvePastScene({ ...state, quests: startQuest(emptyQuestLog(), FIXTURE_QUEST) });
        expect(result.state.quests.completed).toContain(FIXTURE_QUEST.name);
    });
});

// ── resolveMapEvent dispatcher ────────────────────────────────────────────

describe('resolveMapEvent dispatch', () => {
    it('returns kind=village for a staged shop', () => {
        mockSequentialRng(0.5);
        const result = resolveMapEvent(bwStateAt('bw-w2'), undefined, FIXTURE_VILLAGE_EVENT);
        expect(result.event.kind).toBe('village');
        if (result.event.kind === 'village') {
            expect(result.event.merchants.length).toBeGreaterThan(0);
        }
    });

    it('returns kind=encounter on encounter nodes', () => {
        mockSequentialRng(0.5);
        // bw-w3 is a Float-Eye fight two roads from the windmill.
        let state = startingState();
        state = { ...state, world: moveToNode(state.world, 'bw-w2') };
        state = { ...state, world: completeCurrentNode(state.world) };
        state = { ...state, world: moveToNode(state.world, 'bw-w3') };
        // Past the node's arrival card.
        const result = resolvePastScene(state);
        expect(result.event.kind).toBe('encounter');
        if (result.event.kind === 'encounter') {
            expect(result.event.isBoss).toBe(false);
            expect(result.event.encounter.enemies).toHaveLength(1);
        }
    });

    it('grants currency on loot-cache nodes (treasure folded into loot-cache)', () => {
        mockSequentialRng(0.5);
        // bw-m3 is a Breakwater loot cache.
        const state = bwStateAt('bw-m3');
        const before = state.player.currency;
        const result = resolveMapEvent(state);
        expect(result.event.kind).toBe('loot-cache');
        const granted = result.event.kind === 'loot-cache' ? result.event.currency : 0;
        expect(granted).toBeGreaterThan(0);
        expect(result.state.player.currency).toBe(before + granted);
    });

    it('returns kind=encounter with isBoss=true on the boss node', () => {
        mockSequentialRng(0.5);
        // The sea keep (bw-k2) holds the chapter boss, past the keep gate;
        // the quest nodes are settled to open the gate.
        let state = settleQuestNodesIn(startingState());
        for (const target of ['bw-w2', 'bw-w4', 'bw-w5', 'bw-k1', 'bw-k2'] as const) {
            state = { ...state, world: moveToNode(state.world, target) };
            if (target !== 'bw-k2') state = { ...state, world: completeCurrentNode(state.world) };
        }
        const result = resolvePastScene(state);
        expect(result.event.kind).toBe('encounter');
        if (result.event.kind === 'encounter') {
            expect(result.event.isBoss).toBe(true);
            expect(result.event.encounter.enemies[0].name).toBe('The Saint Beneath');
        }
    });
});

// ── Dialogue (Q9) ──────────────────────────────────────────────────────────

describe('applyDialogueChoice', () => {
    // No Act 1 map carries an NPC (R7e): the fixture NPC's tree, with the
    // fixture quest already offered in the log.
    const tree = FIXTURE_NPC.dialogueTree!;
    const offered = (): GameState => ({
        ...bwStateAt('bw-w1'),
        quests: { ...emptyQuestLog(), available: [FIXTURE_QUEST] },
    });

    it('starts a quest when a choice carries startQuest', () => {
        mockSequentialRng(0.5);
        const take = tree.nodes[tree.rootId].choices!.find(c => c.effect?.startQuest)!;
        const step = applyDialogueChoice(offered(), tree, take);
        expect(step.nextNode?.id).toBe('end');
        expect(step.effects.startedQuest).toBe(FIXTURE_QUEST.name);
        expect(step.gameState.quests.active.find(q => q.name === FIXTURE_QUEST.name)).toBeDefined();
    });

    it('grants currency when a choice carries grantCurrency', () => {
        mockSequentialRng(0.5);
        const state = offered();
        const choice = { text: 'Take it.', effect: { grantCurrency: 35 } };
        const step = applyDialogueChoice(state, tree, choice);
        expect(step.gameState.player.currency).toBe(state.player.currency + 35);
    });
});
