/**
 * Chapter 1 walked (phase BW1a, the Measure of the BW1 brief: A2, A3, A4,
 * A5, A12, and Decision 13's elite revival).
 *
 * Walks the live Breakwater from the windmill to the far bank through
 * the engine's public verbs, road by road (`walkRoadTo`, never a jump): the
 * windmill's arrival gives the first quest; the wreck holds the harbour; the
 * sea cave is a passage to the cove and back; each elite holds the road past
 * it (a fled attempt leaves it shut); the fishermen's camp turns in and hands
 * on; the lighthouse pays the key on arrival; a rest brings the elites back;
 * the keep gate takes the key (and refuses without it); the boss falls; the
 * bridge turns in the last quest and opens the road to the Charcoal Wood.
 * Every quest pays its XP and one relic. Every gate is asserted shut before
 * and open after.
 */

import { describe, expect, it } from 'vitest';

import {
    IllegalMoveError, legalMovesFrom, moveToNode, placeOnNode, roadReachable, walkRoadTo,
} from '../world.reducer';
import { isBeforeScene, resolveMapEvent } from '../MapEvents/resolve-map-event';
import { takeTravel } from '../MapEvents/travel';
import { BREAKWATER_ARRIVAL_LINES } from '../MapEvents/arrival-lines';
import { BW_DOOR_LEVEL } from '../MapEvents/content';
import { respawnElites } from '../elite-respawn';
import { acceptQuestStep, resolveQuestNodeEvent, stepQuest, turnInQuestStep } from '../questline';
import { carriedCount } from '../quest.engine';
import { eliteRelicPool } from '../../Combat/combat.rewards';
import { relicLibrary } from '../../Items/relic.library';
import { createNewGameState, gameReducer } from '../../Game/game.reducer';
import { runLogEntries } from '../../Game/run-log';
import type { GameState } from '../../Game/types';
import type { ResolvedEvent } from '../MapEvents/types';
import { BRIDGE_GATE_REASON, KEEP_GATE_REASON } from '../Continents/Coastal-Village/breakwater-chapter';
import {
    BREAKWATER_CHAPTER_QUESTLINE_ID as LINE, BREAKWATER_CHAPTER_RELICS, BREAKWATER_CHAPTER_PIECES, BREAKWATER_CHAPTER_STEPS as STEPS,
    BREAKWATER_KEEP_KEY, BREAKWATER_CHAPTER_QUESTLINE,
} from '../breakwater-chapter.questline';
import { resolvePastScene } from '../../test-utils/past-scene';
import { STORY_BEATS } from '../../Story/story-beats';

function seededRng(seed: number): () => number {
    let state = seed % 2147483647 || 1;
    return () => {
        state = (state * 48271) % 2147483647;
        return state / 2147483647;
    };
}

/** The story beats told once a real action has run on `s` (the reducer tells them after every action). */
const told = (s: GameState) => gameReducer(s, { type: 'SAVE_GAME' }).codex.storyBeats ?? [];

const legal = (s: GameState) => legalMovesFrom(s.world.currentMap);
const reachable = (s: GameState) => roadReachable(s.world.currentMap);
const here = (s: GameState) => s.world.currentMap.currentNode;
/** The errands the run log holds, oldest first. */
const errands = (s: GameState) => runLogEntries(s).flatMap(e => (e.kind === 'errand' ? [e.quest] : []));
const spent = (s: GameState, id: string) =>
    s.world.currentMap.completedNodes.includes(id) || s.world.currentMap.consumedNodes.includes(id);
/** Every relic, weapon and armor carried, in the order the chain paid them. */
const relicsCarried = (s: GameState) =>
    s.player.inventory.filter(i => i.category === 'equipment' && i.id !== 'weapon-opening-blade' && i.id !== 'armor-bracing-coat').map(i => i.id);

/**
 * A new game on the Breakwater, its arrival played: the windmill's scene from
 * its slot, then the node's own event (none).
 */
function newGame(): { scene: ResolvedEvent; state: GameState; event: ResolvedEvent } {
    const first = resolveMapEvent(createNewGameState({ startMap: 'breakwater' }), seededRng(1));
    const own = resolveMapEvent(first.state, seededRng(1));
    return { scene: first.event, ...own };
}

/** Walks the roads to `nodeId` and answers the arrival there. */
function arrive(state: GameState, nodeId: string) {
    return resolvePastScene({ ...state, world: walkRoadTo(state.world, nodeId) }, seededRng(7));
}

/** Opens the fight at `nodeId` (walking there, or retrying it in place) and ends it with `outcome`. */
function fight(state: GameState, nodeId: string, outcome: 'victory' | 'flee'): GameState {
    const world = here(state) === nodeId ? moveToNode(state.world, nodeId) : walkRoadTo(state.world, nodeId);
    const { state: owed, event } = resolvePastScene({ ...state, world }, seededRng(7));
    if (event.kind !== 'encounter') throw new Error(`expected a fight at ${nodeId}, got ${event.kind}`);
    const fighting = gameReducer(owed, { type: 'START_COMBAT', payload: { target: event.encounter } });
    return outcome === 'victory'
        ? gameReducer(fighting, { type: 'END_COMBAT', payload: { outcome: 'victory', grantedLoot: [], grantedXp: 0 } })
        : gameReducer(fighting, { type: 'END_COMBAT', payload: { outcome: 'flee' } });
}

const win = (state: GameState, nodeId: string) => fight(state, nodeId, 'victory');

/** Takes the trip the travel node at `nodeId` offers, after checking it is offered and moves no one. */
function travelFrom(state: GameState, nodeId: string): GameState {
    const offered = arrive(state, nodeId);
    expect(offered.event.kind).toBe('travel');
    expect(here(offered.state)).toBe(nodeId);
    return takeTravel(offered.state);
}

/** Asserts the road to `nodeId` is shut, by the quest gate's own reason. */
function expectGated(s: GameState, nodeId: string, reason: string): void {
    expect(legal(s)).not.toContain(nodeId);
    expect(() => moveToNode(s.world, nodeId)).toThrow(IllegalMoveError);
    expect(() => moveToNode(s.world, nodeId)).toThrow(reason);
}

/** Every step's reward by step: a relic, a weapon, a relic, an armor. */
const RELIC = { ...BREAKWATER_CHAPTER_RELICS, ...BREAKWATER_CHAPTER_PIECES } as const;

describe('the chapter, windmill to far bank', () => {
    it('walks every gate, quest and passage in order, paying XP and one reward per quest', () => {
        // ── The windmill: the arrival gives quest 1 ─────────────────────
        const start = newGame();
        let s = start.state;
        expect(isBeforeScene(start.scene)).toBe(true);
        expect(start.scene).toMatchObject({ kind: 'cutscene', scene: 'windmill-headland', slot: 'before' });
        expect(start.event.kind).toBe('none');
        expect(s.world.currentMap.consumedNodes).toContain('bw-w1');
        expect(here(s)).toBe('bw-w1');
        expect(s.quests.active.map(q => q.name)).toEqual([STEPS.fishermen]);
        expect(legal(s)).toEqual(['bw-w2']);
        const xp0 = s.player.experience;
        expect(told(s)).toEqual(['bw-lamp']);
        expect(relicsCarried(s)).toEqual([]);

        // ── To the wreck: it holds the harbour until crossed (A3) ───────
        for (const id of ['bw-w2', 'bw-w3', 'bw-h1', 'bw-h2', 'bw-h3']) s = win(s, id);
        s = { ...s, world: moveToNode(s.world, 'bw-h4') };
        expect(legal(s)).toEqual(['bw-h3']);
        expect(() => moveToNode(s.world, 'bw-h5')).toThrow(/held until its node is settled/);
        s = resolvePastScene(s, seededRng(3)).state;
        expect(legal(s)).toContain('bw-h5');
        expect(told(s)).toEqual(['bw-lamp', 'bw-sold-light', 'bw-wreck']);

        // ── The sea cave: a passage down to the cove (A4) ───────────────
        s = arrive(s, 'bw-h5').state;
        expect(reachable(s)).not.toContain('bw-c0');
        s = travelFrom(s, 'bw-h6');
        expect(here(s)).toBe('bw-c0');
        expect(spent(s, 'bw-c0')).toBe(true);
        expect(legal(s)).toEqual(['bw-c1']);

        // ── The cove elite: a fled attempt leaves it shut (A3) ──────────
        s = fight(s, 'bw-c1', 'flee');
        expect(here(s)).toBe('bw-c0'); // back on the node they came from
        expect(spent(s, 'bw-c1')).toBe(false);
        expect(legal(s)).not.toContain('bw-c2');
        s = win(s, 'bw-c1');
        expect(legal(s)).toContain('bw-c2');

        // ── The fishermen's camp: quest 1 met on arrival, turned in ─────
        const camp = arrive(s, 'bw-c2');
        expect(camp.event.kind === 'quest' && camp.event.stage).toBe('turn-in');
        s = gameReducer(camp.state, { type: 'TURN_IN_QUEST_STEP', payload: { questline: LINE, step: 1 } });
        expect(s.quests.completed).toEqual([STEPS.fishermen]);
        expect(errands(s)).toEqual([STEPS.fishermen]);
        expect(s.codex.storyBeats).toEqual(['bw-lamp', 'bw-sold-light', 'bw-wreck', 'bw-master']);
        expect(relicsCarried(s)).toEqual([RELIC[1]]);
        s = gameReducer(s, { type: 'ACCEPT_QUEST_STEP', payload: { questline: LINE, step: 2 } });
        expect(s.quests.active.map(q => q.name)).toEqual([STEPS.lighthouse]);

        // ── Back up through the cave, both ways (A4) ────────────────────
        s = travelFrom(s, 'bw-c0');
        expect(here(s)).toBe('bw-h6');

        // ── Up through the town to the lighthouse elite ─────────────────
        for (const id of ['bw-t1', 'bw-t2', 'bw-t3']) s = win(s, id);
        s = arrive(s, 'bw-t5').state;
        for (const id of ['bw-t6', 'bw-l1']) s = win(s, id);
        s = arrive(s, 'bw-l3').state;
        s = { ...s, world: moveToNode(s.world, 'bw-l4') };
        expect(legal(s)).not.toContain('bw-l5');
        s = win(s, 'bw-l4');
        expect(legal(s)).toContain('bw-l5');

        // ── The lighthouse: quest 2 paid on arrival, with the key ───────
        expect(carriedCount(s.player.inventory, BREAKWATER_KEEP_KEY.id)).toBe(0);
        const light = arrive(s, 'bw-l5');
        s = light.state;
        expect(s.quests.completed).toEqual([STEPS.fishermen, STEPS.lighthouse]);
        expect(errands(s)).toEqual([STEPS.fishermen, STEPS.lighthouse]);
        expect(carriedCount(s.player.inventory, BREAKWATER_KEEP_KEY.id)).toBe(1);
        expect(relicsCarried(s)).toEqual([RELIC[1], RELIC[2]]);
        expect(light.event.kind === 'quest' && light.event.stage).toBe('offer');
        s = gameReducer(s, { type: 'ACCEPT_QUEST_STEP', payload: { questline: LINE, step: 3 } });
        expect(s.quests.active.map(q => q.name)).toEqual([STEPS.keep]);
        expect(s.codex.storyBeats).toEqual(['bw-lamp', 'bw-sold-light', 'bw-wreck', 'bw-master', 'bw-log']);

        // ── A rest brings the elites back on their near side ────────────
        s = arrive(s, 'bw-w4').state;
        expect(here(s)).toBe('bw-w4');
        const revived = respawnElites(s.world);
        expect(revived.respawned).toEqual([
            { map: 'breakwater', node: 'bw-c1' },
            { map: 'breakwater', node: 'bw-l4' },
        ]);
        s = { ...s, world: revived.world };
        expect(spent(s, 'bw-l4')).toBe(false);
        expect(reachable(s)).toContain('bw-l4');
        expect(reachable(s)).not.toContain('bw-l5');
        expect(legal(s)).toEqual(expect.arrayContaining(['bw-w2', 'bw-w5']));

        // ── The keep causeway, then the keep gate (A3) ──────────────────
        s = { ...s, world: moveToNode(s.world, 'bw-w5') };
        expect(legal(s)).not.toContain('bw-k1');
        s = win(s, 'bw-w5');
        const gate = arrive(s, 'bw-k1');
        s = gate.state;
        expect(gate.event.kind === 'quest' && gate.event.stage).toBe('turn-in');
        expectGated(s, 'bw-k2', KEEP_GATE_REASON);

        // Without the key the turn-in pays nothing and opens nothing.
        const keyless: GameState = {
            ...s, player: { ...s.player, inventory: s.player.inventory.filter(i => i.id !== BREAKWATER_KEEP_KEY.id) },
        };
        const refused = turnInQuestStep(keyless, LINE, 3);
        expect(refused.state).toBe(keyless);
        expect(refused.paid).toEqual([]);
        expectGated(refused.state, 'bw-k2', KEEP_GATE_REASON);

        // With it, the key is used up and the keep gate opens.
        s = gameReducer(s, { type: 'TURN_IN_QUEST_STEP', payload: { questline: LINE, step: 3 } });
        expect(carriedCount(s.player.inventory, BREAKWATER_KEEP_KEY.id)).toBe(0);
        expect(s.quests.completed).toContain(STEPS.keep);
        expect(s.codex.storyBeats).toEqual(['bw-lamp', 'bw-sold-light', 'bw-wreck', 'bw-master', 'bw-log', 'bw-gate']);
        expect(relicsCarried(s)).toEqual([RELIC[1], RELIC[2], RELIC[3]]);
        // The gate asks for the key alone: a player far under the Saint's level walks in.
        expect(s.player.level).toBeLessThan(BW_DOOR_LEVEL);
        expect(legal(s)).toContain('bw-k2');
        s = gameReducer(s, { type: 'ACCEPT_QUEST_STEP', payload: { questline: LINE, step: 4 } });

        // ── The chapter boss ────────────────────────────────────────────
        s = win(s, 'bw-k2');
        expect(s.codex.storyBeats).toEqual(['bw-lamp', 'bw-sold-light', 'bw-wreck', 'bw-master', 'bw-log', 'bw-gate', 'bw-saint']);
        expect(s.quests.active.find(q => q.name === STEPS.boss)?.objectives[0]?.currentCount).toBe(1);
        expect(s.quests.completed).not.toContain(STEPS.boss);

        // ── The bridge: turned in, the road on opens (A3) ───────────────
        const bridge = arrive(s, 'bw-b1');
        s = bridge.state;
        expect(bridge.event.kind === 'quest' && bridge.event.stage).toBe('turn-in');
        expectGated(s, 'bw-b2', BRIDGE_GATE_REASON);
        s = gameReducer(s, { type: 'TURN_IN_QUEST_STEP', payload: { questline: LINE, step: 4 } });
        expect(legal(s)).toContain('bw-b2');
        expect(spent(s, 'bw-b1')).toBe(true);

        // Every quest paid once: its XP and its one reward, alternating relic,
        // weapon, relic, armor.
        expect(s.quests.active).toEqual([]);
        expect(s.quests.completed).toEqual([STEPS.fishermen, STEPS.lighthouse, STEPS.keep, STEPS.boss]);
        // One Chronicle entry per errand, in order: turned in, on arrival, turned in, turned in.
        expect(errands(s)).toEqual([STEPS.fishermen, STEPS.lighthouse, STEPS.keep, STEPS.boss]);
        expect(relicsCarried(s)).toEqual([RELIC[1], RELIC[2], RELIC[3], RELIC[4]]);
        expect(relicLibrary.find(r => r.id === RELIC[1])?.relicSource).toBe('quest');
        expect(s.player.experience).toBe(xp0 + 4 * 20);

        // ── The far bank: on to the Charcoal Wood ───────────────────────
        s = travelFrom(s, 'bw-b2');
        expect(s.world.currentMap.name).toBe('charcoal-wood');

        // ── The story so far: every Chapter 1 beat told, in story order, then the Wood's arrival ──
        expect(told(s)).toEqual([...STORY_BEATS.filter(b => b.chapter === 1).map(b => b.id), 'cw-burners']);
    });
});

describe('A5: a quest node reached too early refuses, and opens nothing', () => {
    /** Walks a fresh game to the lighthouse path's far side by the town, never through the cove. */
    function toTheLighthouse(): GameState {
        let s = newGame().state;
        for (const id of ['bw-w2', 'bw-w3', 'bw-h1', 'bw-t1', 'bw-t2', 'bw-t3']) s = win(s, id);
        s = arrive(s, 'bw-t5').state;
        for (const id of ['bw-t6', 'bw-l1']) s = win(s, id);
        s = arrive(s, 'bw-l3').state;
        return win(s, 'bw-l4');
    }

    it('turns the player away at the lighthouse with its own line, pays nothing, and stays unspent', () => {
        const before = toTheLighthouse();
        const early = arrive(before, 'bw-l5');
        expect(early.event.kind).toBe('quest');
        if (early.event.kind !== 'quest') return;
        expect(early.event.stage).toBe('locked');
        expect(early.event.lockedLine).toMatch(/^Enoch Marrable is at his log/);
        expect(early.state.quests).toEqual(before.quests);
        expect(early.state.player.inventory).toEqual(before.player.inventory);
        expect(carriedCount(early.state.player.inventory, BREAKWATER_KEEP_KEY.id)).toBe(0);
        expect(spent(early.state, 'bw-l5')).toBe(false);
        expect(acceptQuestStep(early.state, LINE, 3)).toBe(early.state);
    });

    // guard-test: pins the R-02 line already on main (ledger Refusals); it had no engine-walk test.
    it('pins R-02 whole when walked to', () => {
        const early = arrive(toTheLighthouse(), 'bw-l5');
        expect(early.event.kind === 'quest' && early.event.stage).toBe('locked');
        expect(early.event.kind === 'quest' && early.event.lockedLine).toBe(
            "Enoch Marrable is at his log and does not lift his head. He has no word for one who brings him no question.",
        );
    });

    it('turns the player away at the bridge, whose gate stays shut', () => {
        let s = newGame().state;
        for (const id of ['bw-w2', 'bw-w3', 'bw-h1', 'bw-t1', 'bw-t2']) s = win(s, id);
        const early = arrive(s, 'bw-b1');
        expect(early.event.kind === 'quest' && early.event.stage).toBe('locked');
        expect(early.event.kind === 'quest' && early.event.lockedLine).toMatch(/^Tolliver Pease pats the chain/);
        expectGated(early.state, 'bw-b2', BRIDGE_GATE_REASON);
    });

    it('carries no refusal line once the node has business', () => {
        // The camp, reached with quest 1 held, reads as a turn-in with no line.
        let s = newGame().state;
        for (const id of ['bw-w2', 'bw-w3', 'bw-h1', 'bw-h2', 'bw-h3']) s = win(s, id);
        s = arrive(s, 'bw-h4').state;
        s = arrive(s, 'bw-h5').state;
        s = travelFrom(s, 'bw-h6');
        s = win(s, 'bw-c1');
        const camp = arrive(s, 'bw-c2');
        expect(camp.event.kind === 'quest' && camp.event.stage).toBe('turn-in');
        expect(camp.event.kind === 'quest' && 'lockedLine' in camp.event).toBe(false);
    });
});

describe('the gate lines and R-04 are pinned exactly (ledger plan/ballots/narrator-chapter1.md)', () => {
    it('pins G-01 and G-02 as literals', () => {
        expect(KEEP_GATE_REASON).toBe("The keep gate is barred and the serjeant has his orders.");
        expect(BRIDGE_GATE_REASON).toBe("The chain is drawn across the bridge while the lord of the keep lives.");
    });

    it('plays the sea keep scene from its slot, and panel 2 is the approved redraw (S-17, "Portrait wins")', () => {
        const staged: GameState = { ...newGame().state, world: placeOnNode(newGame().state.world, 'bw-k2') };
        const first = resolveMapEvent(staged, seededRng(1)).event;
        expect(first.kind).toBe('cutscene');
        if (first.kind !== 'cutscene') return;
        // The scene's three panels, then the arrival card as the last.
        expect(first.lines).toHaveLength(4);
        expect(first.lines[3]).toBe(BREAKWATER_ARRIVAL_LINES['bw-k2']);
        expect(first.lines[1]).toBe(
            "The lord of the place lies beyond the lamp. Thirty years in that light have taken the edges from him, and he is grown long and pale and scaled, with an old man's face still set in the front of him, its eyes shut. About him on the floor lie the tithes of all those years, laid out in rows, and not one of them has been let to rot.",
        );
    });

    it('pins R-04 whole when walked to', () => {
        let s = newGame().state;
        for (const id of ['bw-w2', 'bw-w3', 'bw-h1', 'bw-t1', 'bw-t2']) s = win(s, id);
        const early = arrive(s, 'bw-b1');
        expect(early.event.kind === 'quest' && early.event.lockedLine).toBe(
            "Tolliver Pease pats the chain as he would a dog. Not while he sits in that house, he says, and offers you the stool.",
        );
    });
});

describe('A14: the bridge speaks by stage', () => {
    /** A game at the bridge's near side with step 4 held, its boss kill counted or not. */
    function bridgeWith(killed: boolean) {
        let s = newGame().state;
        for (const id of ['bw-w2', 'bw-w3', 'bw-h1', 'bw-t1', 'bw-t2']) s = win(s, id);
        const line = BREAKWATER_CHAPTER_QUESTLINE;
        const step = line.steps[3]!;
        const held = stepQuest(line, step);
        const quest = killed
            ? { ...held, objectives: held.objectives.map(o => ({ ...o, currentCount: o.requiredCount })) }
            : held;
        const forged: GameState = { ...s, quests: { ...s.quests, active: [quest] } };
        const arrived = arrive(forged, 'bw-b1');
        if (arrived.event.kind !== 'quest') throw new Error('expected a quest node at bw-b1');
        return arrived.event;
    }

    it('waits on Tolliver Pease\'s line while the master lives, and turns in on his line once he is beaten', () => {
        const waiting = bridgeWith(false);
        expect(waiting.stage).toBe('waiting');
        expect(waiting.description).toBe("Tolliver Pease says, Is he done. No, I would feel it in the chain. The far bank pays the keep across this bridge and a penny in the shilling stops with me, so I will not hurry you, and you will not hurry me.");
        expect(waiting.turnInLine).toBe(
            "Tolliver Pease says, Well. He is done, then. I heard it in the chain, it has gone slack as a widow's purse. Cross. No charge. There is no one left to charge it to.",
        );

        const turnIn = bridgeWith(true);
        expect(turnIn.stage).toBe('turn-in');
        expect(turnIn.turnInLine).toBe(waiting.turnInLine);
        expect(turnIn.description).not.toBe(turnIn.turnInLine);
    });

    it('carries no turn-in line for a node that has none, and passes one through when it has one', () => {
        const log = createNewGameState({ startMap: 'breakwater' }).quests;
        const bare = resolveQuestNodeEvent(log, { kind: 'quest', questline: LINE, node: 2, description: 'A line.', lockedLine: 'Not yet.' });
        expect('turnInLine' in bare).toBe(false);
        const lined = resolveQuestNodeEvent(log, { kind: 'quest', questline: LINE, node: 2, description: 'A line.', lockedLine: 'Not yet.', turnInLine: 'Done.' });
        expect(lined.turnInLine).toBe('Done.');
    });
});

describe('A12: the elite drop is unchanged', () => {
    it('still draws only the elite-drop relics when a fight lists none', () => {
        const player = createNewGameState({ startMap: 'breakwater' }).player;
        expect(eliteRelicPool(player).map(r => r.id)).toEqual(
            relicLibrary.filter(r => r.relicSource === 'elite').map(r => r.id),
        );
    });
});
