/**
 * Where an errand is and the way there, on
 * the Breakwater's own questline, gates and sea cave.
 */

import { afterEach, describe, expect, it } from 'vitest';

import '../index';
import { questGoalNode, wayTo, type Way } from './quest-way';
import { breakwaterChapter as def, BREAKWATER_CHAPTER_GATES } from './Continents/Coastal-Village/breakwater-chapter';
import { BREAKWATER_CHAPTER_QUESTLINE as LINE } from './breakwater-chapter.questline';
import { nodeStagesElite } from './chapter-story';
import { _unregisterQuestline, openReadyQuestRoutes, registerQuestline, stepQuest, type Questline } from './questline';
import { createNewGameState } from '../Game/game.reducer';
import type { GameState } from '../Game/types';
import type { NodeId, Quest, QuestObjective } from './types';

/** Step `n`'s quest as the log holds it, its objective unmet or met. */
function held(n: number, met: boolean, line: Questline = LINE): Quest {
    const quest = stepQuest(line, line.steps[n - 1]!);
    return {
        ...quest,
        status: 'active',
        objectives: quest.objectives.map(o => ({ ...o, currentCount: met ? o.requiredCount : 0 })),
    };
}

/** The game on step `n` (the steps before it completed, their gates open), standing on `at`. */
function onStep(n: number, met: boolean, at: NodeId = 'bw-w1', spent: readonly NodeId[] = []): GameState {
    const base = createNewGameState({ startMap: 'breakwater' });
    const quest = held(n, met);
    const state: GameState = {
        ...base,
        quests: { available: [], active: [quest], completed: LINE.steps.slice(0, n - 1).map(s => s.quest.name) },
        world: { ...base.world, currentMap: { ...base.world.currentMap, currentNode: at, completedNodes: [...spent] } },
    };
    return openReadyQuestRoutes(state);
}

const goalOf = (state: GameState) => questGoalNode(state, state.quests.active[0]!);

describe('A1: the place an errand wants', () => {
    it.each([
        [1, false, 'bw-c2'], [1, true, 'bw-c2'],
        [2, false, 'bw-l5'], [2, true, 'bw-l5'],
        [3, false, 'bw-k1'], [3, true, 'bw-k1'],
        [4, false, 'bw-k2'], [4, true, 'bw-b1'],
    ] as const)('step %i, met %s: %s', (step, met, goal) => {
        expect(goalOf(onStep(step, met))).toBe(goal);
    });

    it('is none for a quest outside every questline, and for one of another map', () => {
        const state = onStep(1, false);
        const { questline: _line, step: _step, ...loose } = held(1, false);
        expect(questGoalNode(state, loose)).toBeNull();
        const elsewhere = createNewGameState({ startMap: 'charcoal-wood' });
        expect(questGoalNode(elsewhere, held(1, false))).toBeNull();
    });

    describe('of an authored step', () => {
        const ID = 'quest-way-test-line';
        afterEach(() => _unregisterQuestline(ID));

        function goalFor(objectives: Partial<QuestObjective>[], turnInAt?: NodeId, spent: readonly NodeId[] = []) {
            const line: Questline = {
                id: ID,
                mapName: 'breakwater',
                steps: [{
                    step: 1, nodeId: 'bw-w1', rewards: [], settle: 'turn-in',
                    ...(turnInAt ? { turnInAt } : {}),
                    quest: {
                        name: 'quest-way test', description: '', mapName: 'breakwater', reward: 'quest', status: 'available',
                        objectives: objectives.map((o, i) => ({
                            id: `o${i}`, type: 'kill', description: '', requiredCount: 1, currentCount: 0, ...o,
                        })) as QuestObjective[],
                    },
                }],
            };
            registerQuestline(line);
            const quest = held(1, false, line);
            objectives.forEach((o, i) => { quest.objectives[i]!.currentCount = o.currentCount ?? 0; });
            return questGoalNode(onStep(1, false, 'bw-w1', spent), quest);
        }

        it('reads the first unmet objective, past the met ones', () => {
            const reach = (target: string, currentCount = 0) => ({ type: 'reach' as const, target, currentCount });
            expect(goalFor([reach('bw-t4', 1), reach('bw-m5'), reach('bw-p3')])).toBe('bw-m5');
        });

        it('names no place for a fight with anyone, a place off the map, or a ready quest with no turn-in', () => {
            expect(goalFor([{ foeClass: 'any' }])).toBeNull();
            expect(goalFor([{ type: 'reach', target: 'nowhere' }])).toBeNull();
            expect(goalFor([{ type: 'reach', target: 'bw-t4', currentCount: 1 }])).toBeNull();
            expect(goalFor([{ type: 'reach', target: 'bw-t4', currentCount: 1 }], 'bw-b1')).toBe('bw-b1');
        });

        it('of several nodes that stage the foe, names the first not yet spent', () => {
            const elites = def.nodes.filter(n => nodeStagesElite(def, n.id)).map(n => n.id);
            expect(elites.length).toBeGreaterThan(1);
            expect(goalFor([{ foeClass: 'elite' }])).toBe(elites[0]);
            expect(goalFor([{ foeClass: 'elite' }], undefined, [elites[0]!])).toBe(elites[1]);
            expect(goalFor([{ foeClass: 'elite' }], undefined, elites)).toBe(elites[0]);
        });
    });
});

const same = (r: { from: string; to: string }, a: string, b: string) =>
    (r.from === a && r.to === b) || (r.from === b && r.to === a);
const isRoad = (a: string, b: string) =>
    def.nodes.some(n => (n.id === a && n.connectedNodes.includes(b)) || (n.id === b && n.connectedNodes.includes(a)));
const isCave = (a: string, b: string) => same({ from: 'bw-h6', to: 'bw-c0' }, a, b);

/** Steps between every two places, over the roads `shut` leaves and the sea cave: a second reading of the rule. */
function distances(shut: readonly { from: string; to: string }[]): Map<string, number> {
    const ids = def.nodes.map(n => n.id);
    const d = new Map<string, number>();
    const key = (a: string, b: string) => `${a}>${b}`;
    const get = (a: string, b: string) => d.get(key(a, b)) ?? Infinity;
    for (const a of ids) {
        for (const b of ids) {
            if (a === b) d.set(key(a, b), 0);
            else if ((isRoad(a, b) && !shut.some(r => same(r, a, b))) || isCave(a, b)) d.set(key(a, b), 1);
        }
    }
    for (const k of ids) for (const a of ids) for (const b of ids) {
        const through = get(a, k) + get(k, b);
        if (through < get(a, b)) d.set(key(a, b), through);
    }
    return d;
}

const endOf = (way: Way, from: NodeId) => way.steps[way.steps.length - 1]?.to ?? from;

describe('A2: the way there', () => {
    const steps = [1, 2, 3, 4].flatMap(n => [[n, false], [n, true]] as [number, boolean][]);

    it.each(steps)('step %i, met %s: from every place, the fewest steps to the goal or to the last place before a shut road', (n, met) => {
        const shut = onStep(n, met).world.currentMap.blockedRoutes;
        const open = distances(shut);
        const all = distances([]);
        for (const { id: from } of def.nodes) {
            const state = onStep(n, met, from);
            const goal = goalOf(state)!;
            const way = wayTo(state.world.currentMap, goal);
            const end = endOf(way, from);
            // One unbroken walk, on open roads and the sea cave only.
            let at = from;
            for (const s of way.steps) {
                expect(s.from, `${from}: joined up`).toBe(at);
                expect(s.passage ? isCave(s.from, s.to) : isRoad(s.from, s.to), `${s.from}-${s.to}`).toBe(true);
                expect(shut.some(r => same(r, s.from, s.to)), `${s.from}-${s.to} is open`).toBe(false);
                at = s.to;
            }
            expect(way.steps.length, `${from}: fewest`).toBe(open.get(`${from}>${end}`));
            const joined = open.has(`${from}>${goal}`);
            expect(way.reaches, `${from}: reaches`).toBe(joined);
            if (joined) {
                expect(end).toBe(goal);
            } else {
                // The next step of the shortest way is the shut road itself.
                const beyond = shut.find(r => (r.from === end || r.to === end)
                    && 1 + all.get(`${r.from === end ? r.to : r.from}>${goal}`)! === all.get(`${end}>${goal}`));
                expect(beyond, `${from}: stops at a shut road`).toBeDefined();
            }
        }
    });

    it('from the windmill the camp is eleven steps, one of them the sea cave, past nodes that hold their roads', () => {
        const way = wayTo(onStep(1, false).world.currentMap, 'bw-c2');
        expect(way.reaches).toBe(true);
        expect(way.steps.map(s => s.to)).toEqual([
            'bw-w2', 'bw-w3', 'bw-h1', 'bw-h2', 'bw-h3', 'bw-h4', 'bw-h5', 'bw-h6', 'bw-c0', 'bw-c1', 'bw-c2',
        ]);
        expect(way.steps.filter(s => s.passage)).toEqual([{ from: 'bw-h6', to: 'bw-c0', passage: true }]);
    });

    it('stops at the keep gate while it is shut, and goes on once it opens', () => {
        const { from, to } = BREAKWATER_CHAPTER_GATES.pastKeep;
        const early = wayTo(onStep(1, false).world.currentMap, to);
        expect(early.reaches).toBe(false);
        expect(endOf(early, 'bw-w1')).toBe(from);
        const late = wayTo(onStep(4, false).world.currentMap, to);
        expect(late.reaches).toBe(true);
        expect(endOf(late, 'bw-w1')).toBe(to);
    });

    it('is an empty way that reaches when the player stands there, and one that does not when no such place is', () => {
        const map = onStep(1, false, 'bw-c2').world.currentMap;
        expect(wayTo(map, 'bw-c2')).toEqual({ steps: [], reaches: true });
        expect(wayTo(map, 'nowhere')).toEqual({ steps: [], reaches: false });
    });
});
