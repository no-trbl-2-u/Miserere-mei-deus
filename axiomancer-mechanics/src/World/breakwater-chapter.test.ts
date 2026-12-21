/**
 * The rebuilt Breakwater against T's node list (phase BW1a: A1, A3's static
 * half, A4's pairing, A12's quest relics).
 *
 * `NODE_LIST` below is the board v4 table of
 * `plan/116-bw1-breakwater-rebuild.md` (the node list): code,
 * kind and roads, copied by hand so the map is checked against T's table and
 * not against itself. A change T makes on the board edits both.
 */

import { describe, expect, it } from 'vitest';

import { breakwaterChapter, BREAKWATER_CHAPTER_GATES } from './Continents/Coastal-Village/breakwater-chapter';
import { BREAKWATER_CHAPTER_KINDS, BREAKWATER_CHAPTER_POOLS, BW_ELITE_DRAWS } from './MapEvents/content';
import {
    BREAKWATER_CHAPTER_QUESTLINE, BREAKWATER_CHAPTER_QUESTLINE_ID, BREAKWATER_CHAPTER_PIECES, BREAKWATER_KEEP_KEY,
} from './breakwater-chapter.questline';
import { getMapDefinition } from './map.registry';
import { getNodeEventPool, getNodeScene } from './MapEvents/resolve-map-event';
import { isEliteNode } from './elite-respawn';
import { questGateProblems } from './quest-gates';
import { getQuestline } from './questline';
import { AUTHORED_QUESTLINES } from './quest.library';
import { getRelicById } from '../Items/relic.library';
import { EQUIPMENT_LANE } from '../Items/equipment.library';
import type { MapEventPayload } from './MapEvents/types';

/** Code | kind | roads to ("C0 (travel)" marks the passage, not a road). */
const NODE_LIST = `
W1|start|W2
W2|fight|W1, W3, W4, M1
W3|fight|W2, H1
W4|rest|W2, W5
W5|elite fight|W4, K1
K1|quest|W5, K2
K2|chapter boss|K1
H1|fight|W3, H2, T1
H2|fight|H1, H3
H3|fight|H2, H4
H4|hazard|H3, H5
H5|rest|H4, H6, H7
H6|travel|H5, C0 (travel)
H7|fight|H5, H8
H8|loot cache|H7
C0|travel|H6 (travel), C1
C1|elite fight|C0, C2
C2|quest|C1
T1|fight|H1, T2
T2|fight|T1, B1, T3
T3|fight|T2, T4, T5
T4|village|T3
T5|hazard|T3, T6
T6|fight|T5, L1
B1|quest|T2, B2
B2|travel|B1
L1|fight|T6, L2, L3, D1
L2|hazard|L1
L3|rest|L1, L4
L4|elite fight|L3, L5
L5|quest|L4
D1|fight|L1, D2, D3
D2|loot cache|D1
D3|fight|D1, D4
D4|hazard|D3, D5
D5|loot cache|D4
M1|fight|W2, M2, P1
M2|hazard|M1, M3, M4
M3|loot cache|M2
M4|hazard|M2, M5
M5|village|M4
P1|hazard|M1, P3
P3|loot cache|P1
`.trim().split('\n').map(line => {
    const [code, kind, roads] = line.split('|') as [string, string, string];
    const id = (c: string) => `bw-${c.trim().toLowerCase()}`;
    const links = roads.split(',').map(r => r.trim());
    return {
        id: id(code),
        kind,
        roads: links.filter(r => !r.endsWith('(travel)')).map(id),
        travel: links.filter(r => r.endsWith('(travel)')).map(r => id(r.replace('(travel)', ''))),
    };
});

const roadKey = (a: string, b: string) => [a, b].sort().join('~');

function payloadOf(nodeId: string): MapEventPayload {
    return getNodeEventPool('coastal-continent', 'breakwater', nodeId)!.entries[0]!.payload;
}

/** The board kind a node's authored pool reads as. */
function boardKindOf(nodeId: string): string {
    if (nodeId === breakwaterChapter.startingNode.id) return 'start';
    const p = payloadOf(nodeId);
    switch (p.kind) {
        case 'encounter':
            if (p.isBoss) return 'chapter boss';
            return isEliteNode('coastal-continent', 'breakwater', nodeId) ? 'elite fight' : 'fight';
        case 'loot-cache': return 'loot cache';
        default: return p.kind;
    }
}

describe('A1: the graph is T\'s node list', () => {
    it('has exactly the 43 nodes, by board code, starting on the windmill', () => {
        expect(NODE_LIST).toHaveLength(43);
        expect(breakwaterChapter.nodes.map(n => n.id)).toEqual(NODE_LIST.map(n => n.id));
        expect(breakwaterChapter.startingNode.id).toBe('bw-w1');
        expect(breakwaterChapter.name).toBe('breakwater');
    });

    it('has exactly the 41 roads, each authored once', () => {
        const listed = new Set(NODE_LIST.flatMap(n => n.roads.map(r => roadKey(n.id, r))));
        const authored = breakwaterChapter.nodes.flatMap(n => n.connectedNodes.map(r => roadKey(n.id, r)));
        expect(listed.size).toBe(41);
        expect(authored).toHaveLength(41);
        expect(new Set(authored)).toEqual(listed);
    });

    it('lists every road from both ends in the table (the table reads true)', () => {
        for (const n of NODE_LIST) {
            for (const r of n.roads) expect(NODE_LIST.find(m => m.id === r)!.roads, `${n.id}-${r}`).toContain(n.id);
        }
    });

    it('gives every node its listed kind, through its one-entry pool (an elite node, one per foe it draws)', () => {
        // Every node but the windmill: its own event is none, after its scene.
        expect(BREAKWATER_CHAPTER_POOLS).toHaveLength(42);
        expect(getNodeEventPool('coastal-continent', 'breakwater', 'bw-w1')).toBeUndefined();
        for (const n of NODE_LIST) {
            if (n.kind === 'start') continue;
            expect(getNodeEventPool('coastal-continent', 'breakwater', n.id)!.entries, n.id).toHaveLength(BW_ELITE_DRAWS[n.id]?.length ?? 1);
            expect(boardKindOf(n.id), n.id).toBe(n.kind);
        }
        // The above reads BW_ELITE_DRAWS itself, so pin each elite node's
        // count independently, or a one-foe regression would pass above.
        // The sea cave draws three (MV1d), the other two a pair.
        for (const [id, n] of [['bw-c1', 3], ['bw-l4', 2], ['bw-w5', 2]] as const) {
            expect(getNodeEventPool('coastal-continent', 'breakwater', id)!.entries, id).toHaveLength(n);
        }
    });

    it('gives each of the four quest nodes a giver: a named person, a portrait slug and a refusal line', () => {
        for (const id of ['bw-c2', 'bw-l5', 'bw-k1', 'bw-b1']) {
            const payload = getNodeEventPool('coastal-continent', 'breakwater', id)!.entries[0]!.payload;
            expect(payload.kind, id).toBe('quest');
            if (payload.kind !== 'quest') continue;
            expect(payload.giver?.name, id).not.toMatch(/\[content\]/);
            expect(payload.giver?.portrait, id).toBeTruthy();
            expect(payload.lockedLine, id).toBeTruthy();
        }
    });

    it('tallies the kinds as the brief does', () => {
        const tally: Record<string, number> = {};
        for (const n of NODE_LIST) tally[n.kind] = (tally[n.kind] ?? 0) + 1;
        expect(tally).toEqual({
            start: 1, village: 2, quest: 4, 'chapter boss': 1, 'elite fight': 3, hazard: 7,
            fight: 14, rest: 3, 'loot cache': 5, travel: 3,
        });
        const kinds: Record<string, number> = {};
        for (const { kind } of Object.values(BREAKWATER_CHAPTER_KINDS)) kinds[kind] = (kinds[kind] ?? 0) + 1;
        expect(kinds).toEqual({
            start: 1, village: 2, quest: 4, boss: 1, elite: 3, hazard: 7,
            fight: 14, rest: 3, loot: 5, travel: 3,
        });
    });

    it('authors both villages as NK1\'s village: paid rest, card shop and the Anvil', () => {
        for (const id of ['bw-t4', 'bw-m5']) {
            const p = payloadOf(id);
            expect(p.kind).toBe('village');
            if (p.kind !== 'village') continue;
            expect(p.rest).toBe(true);
            expect(p.cardShop).toBe(true);
            expect(p.anvil?.variants).toEqual([]);
        }
    });

    it('is the registered Breakwater', () => {
        expect(getMapDefinition('coastal-continent', 'breakwater')).toBe(breakwaterChapter);
    });
});

describe('A3: what holds a road', () => {
    it('holds the wreck and the three elites, and nothing else', () => {
        expect([...breakwaterChapter.holdRoadsUntilSettled!].sort()).toEqual(['bw-c1', 'bw-h4', 'bw-l4', 'bw-w5']);
    });

    it('authors each held node\'s far road as its own road, so only the far side is held', () => {
        const far: Record<string, string> = { 'bw-h4': 'bw-h5', 'bw-c1': 'bw-c2', 'bw-l4': 'bw-l5', 'bw-w5': 'bw-k1' };
        for (const [held, beyond] of Object.entries(far)) {
            expect(breakwaterChapter.nodes.find(n => n.id === held)!.connectedNodes, held).toEqual([beyond]);
        }
    });

    it('seeds the keep gate and the bridge shut as the chain\'s gates, and no gate can be walked around', () => {
        const seeded = (breakwaterChapter.initialBlockedRoutes ?? []).map(r => ({ from: r.from, to: r.to }));
        expect(seeded).toEqual([BREAKWATER_CHAPTER_GATES.pastKeep, BREAKWATER_CHAPTER_GATES.pastBridge]);
        const gates = BREAKWATER_CHAPTER_QUESTLINE.steps.flatMap(s => s.gatesPast ?? []);
        expect(gates).toEqual([BREAKWATER_CHAPTER_GATES.pastKeep, BREAKWATER_CHAPTER_GATES.pastBridge]);
        expect(questGateProblems(breakwaterChapter, [BREAKWATER_CHAPTER_QUESTLINE])).toEqual([]);
    });

    it('leaves the chapter boss a dead end that holds nothing', () => {
        expect(breakwaterChapter.nodes.find(n => n.id === 'bw-k2')!.connectedNodes).toEqual([]);
        expect(breakwaterChapter.holdRoadsUntilSettled).not.toContain('bw-k2');
    });
});

describe('A4: the sea cave is a same-map travel pair', () => {
    it('pairs the mouth and the face, each naming the other, with no road between them', () => {
        const pair = NODE_LIST.filter(n => n.travel.length > 0).map(n => [n.id, n.travel]);
        expect(pair).toEqual([['bw-h6', ['bw-c0']], ['bw-c0', ['bw-h6']]]);
        for (const [id, [far]] of pair as [string, string[]][]) {
            const p = payloadOf(id);
            expect(p.kind === 'travel' && p.destination).toEqual({ node: far });
            expect(payloadOf(far!).kind).toBe('travel');
        }
        const roads = new Set(breakwaterChapter.nodes.flatMap(n => n.connectedNodes.map(r => roadKey(n.id, r))));
        expect(roads.has(roadKey('bw-h6', 'bw-c0'))).toBe(false);
    });

    it('sends the far bank on to the Charcoal Wood, through the bridge door', () => {
        const p = payloadOf('bw-b2');
        expect(p.kind === 'travel' && p.destination).toEqual({ map: 'charcoal-wood', continent: 'coastal-continent' });
    });
});

describe('A2: the chain', () => {
    it('is registered, gives step 1 from the windmill\'s arrival and puts steps 2-4 on the quest nodes', () => {
        expect(AUTHORED_QUESTLINES).toEqual([BREAKWATER_CHAPTER_QUESTLINE]);
        expect(getQuestline(BREAKWATER_CHAPTER_QUESTLINE_ID)).toBe(BREAKWATER_CHAPTER_QUESTLINE);
        const w1 = getNodeScene('coastal-continent', 'breakwater', 'bw-w1')!.before;
        expect(w1.effect).toEqual({
            giveQuestStep: { questline: BREAKWATER_CHAPTER_QUESTLINE_ID, step: 1 },
        });
        const quests = NODE_LIST.filter(n => n.kind === 'quest').map(n => {
            const p = payloadOf(n.id);
            return p.kind === 'quest' ? [n.id, p.questline, p.node] : [n.id];
        });
        expect(quests).toEqual([
            ['bw-k1', BREAKWATER_CHAPTER_QUESTLINE_ID, 4],
            ['bw-c2', BREAKWATER_CHAPTER_QUESTLINE_ID, 2],
            ['bw-b1', BREAKWATER_CHAPTER_QUESTLINE_ID, 5],
            ['bw-l5', BREAKWATER_CHAPTER_QUESTLINE_ID, 3],
        ]);
        expect(BREAKWATER_CHAPTER_QUESTLINE.steps.map(s => [s.step, s.nodeId, s.settle])).toEqual([
            [1, 'bw-w1', 'turn-in'], [2, 'bw-c2', 'on-arrival'], [3, 'bw-l5', 'turn-in'], [4, 'bw-k1', 'turn-in'],
        ]);
        expect(BREAKWATER_CHAPTER_QUESTLINE.steps[3]!.turnInAt).toBe('bw-b1');
    });

    it('gives every quest node its own refusal line', () => {
        const lines = ['bw-c2', 'bw-l5', 'bw-k1', 'bw-b1'].map(id => {
            const p = payloadOf(id);
            return p.kind === 'quest' ? p.lockedLine : undefined;
        });
        for (const line of lines) expect(line).not.toMatch(/\[content\]/);
        expect(new Set(lines).size).toBe(4);
    });

    it('pays XP and exactly one relic, weapon or armor per step; step 2 also pays the key, and step 3 carries it', () => {
        for (const step of BREAKWATER_CHAPTER_QUESTLINE.steps) {
            const gear = step.rewards.filter(r => typeof r === 'object' && 'kind' in r && r.kind === 'item'
                && r.item.category === 'equipment');
            expect(gear, `step ${step.step}`).toHaveLength(1);
            expect(step.rewards[0], `step ${step.step}`).toMatchObject({ kind: 'experience' });
        }
        expect(BREAKWATER_CHAPTER_QUESTLINE.steps[1]!.rewards).toContain(BREAKWATER_KEEP_KEY);
        expect(BREAKWATER_CHAPTER_QUESTLINE.steps[2]!.quest.objectives).toEqual([
            expect.objectContaining({ type: 'carry', target: BREAKWATER_KEEP_KEY.id }),
        ]);
    });
});

describe('A13: the rewards alternate', () => {
    /** The one weapon, armor or relic a step pays. */
    const gearOf = (step: number) => {
        const rewards = BREAKWATER_CHAPTER_QUESTLINE.steps[step - 1]!.rewards;
        const hits = rewards.flatMap(r => (typeof r === 'object' && 'kind' in r && r.kind === 'item'
            && r.item.category === 'equipment' ? [r.item] : []));
        expect(hits).toHaveLength(1);
        return hits[0]!;
    };

    it('pays a relic, a weapon, a relic, an armor, in chain order', () => {
        expect([1, 2, 3, 4].map(step => {
            const g = gearOf(step);
            return g.category === 'equipment' ? g.slot : null;
        })).toEqual(['relic', 'weapon', 'relic', 'armor']);
    });

    it('pays an equipment step a piece of the lane of the relic the step before paid', () => {
        const laneOfRelic = (step: number) => getRelicById(gearOf(step).id)!.laneId;
        expect(EQUIPMENT_LANE[gearOf(2).id]).toBe(laneOfRelic(1));
        expect(EQUIPMENT_LANE[gearOf(4).id]).toBe(laneOfRelic(3));
        expect(gearOf(2).id).toBe(BREAKWATER_CHAPTER_PIECES[2]);
        expect(gearOf(4).id).toBe(BREAKWATER_CHAPTER_PIECES[4]);
    });

    it('never pays the grey pair', () => {
        for (const step of [2, 4]) expect(EQUIPMENT_LANE[gearOf(step).id]).toBeDefined();
    });
});

describe('Chapter 1 quest lines are pinned exactly (ledger plan/ballots/narrator-chapter1.md)', () => {
    const questPayload = (id: string) => {
        const p = payloadOf(id);
        if (p.kind !== 'quest') throw new Error(`${id} is not a quest node`);
        return p;
    };

    it('names the four givers', () => {
        expect(questPayload('bw-c2').giver?.name).toBe('Abel Corse');
        expect(questPayload('bw-l5').giver?.name).toBe('Enoch Marrable');
        expect(questPayload('bw-k1').giver?.name).toBe('Serjeant Dunmore');
        expect(questPayload('bw-b1').giver?.name).toBe('Tolliver Pease');
    });

    it('pins the four refusal lines R-01 to R-04', () => {
        expect(questPayload('bw-c2').lockedLine).toBe("The men by the fire look past you. You were not sent, and they have nothing for one who was not sent.");
        expect(questPayload('bw-l5').lockedLine).toBe("Enoch Marrable is at his log and does not lift his head. He has no word for one who brings him no question.");
        expect(questPayload('bw-k1').lockedLine).toBe("The serjeant does not move from the gate. None to pass without the key, he says, and you have no key.");
        expect(questPayload('bw-b1').lockedLine).toBe("Tolliver Pease pats the chain as he would a dog. Not while he sits in that house, he says, and offers you the stool.");
    });

    it('pins the questline name W-01 and the four quest names and log lines C-01 to C-04', () => {
        expect(BREAKWATER_CHAPTER_QUESTLINE.name).toBe('The Breakwater');
        const quests = BREAKWATER_CHAPTER_QUESTLINE.steps.map(s => [s.quest.name, s.quest.description]);
        expect(quests).toEqual([
            ['The Boat on the Rocks', "A town boat went onto the outer reef in the night. Her men are not aboard and the town will not look. Find them."],
            ['The Light He Saw', "Abel Corse steered for a light on the head. No lamp has burned in that tower for thirty years. Ask its warden who lit it."],
            ['The Paid Key', "No one lit the tower. A sea door stands open under the keep on certain nights, and the light is there. The key Marrable was paid fits the keep gate."],
            ['The Saint Beneath', "The lamp of the harbour burns under the keep, and the lord who bought it sits beside it. Go down."],
        ]);
    });

    it('pins the key W-02: its name and description', () => {
        expect(BREAKWATER_KEEP_KEY.name).toBe('The Paid Key');
        expect(BREAKWATER_KEEP_KEY.description).toBe("An iron key, never turned. Enoch Marrable was paid it for the lamp of the harbour.");
    });
});

describe('Chapter 1 quest nodes speak by stage (A14, ledger plan/ballots/narrator-chapter1.md)', () => {
    const questPayload = (id: string) => {
        const p = payloadOf(id);
        if (p.kind !== 'quest') throw new Error(`${id} is not a quest node`);
        return p;
    };

    it("pins the Ends lines of C-01, C-02 and C-03 and C-04's as turn-in lines", () => {
        expect(questPayload('bw-c2').turnInLine).toBe("Abel Corse says, Seven living. Tell her that her brother is one of the seven. The master lives too. Tell her the master will not come home.");
        expect(questPayload('bw-l5').turnInLine).toBe("Enoch Marrable says, Entered as lit. It was not lit. Your man saw the sea door under the keep, standing open, and the light of it laid along the head. They paid me a key when they took the lamp. I have not used it.");
        expect(questPayload('bw-k1').turnInLine).toBe("Serjeant Dunmore says, None to pass without the key. That is the key. Then those are the orders. If he knows you in there, tell him. No. Tell him nothing. Pass.");
        expect(questPayload('bw-b1').turnInLine).toBe("Tolliver Pease says, Well. He is done, then. I heard it in the chain, it has gone slack as a widow's purse. Cross. No charge. There is no one left to charge it to.");
    });

    it('pins the given lines of C-02 and C-03 at bw-c2 and bw-l5, and the other descriptions', () => {
        expect(questPayload('bw-c2').description).toBe("Abel Corse says, Ask the man in the tower who lit it. The master would know that much.");
        expect(questPayload('bw-l5').description).toBe("Enoch Marrable says, Take it. I will enter it as lost overboard.");
        expect(questPayload('bw-b1').description).toBe("Tolliver Pease says, Is he done. No, I would feel it in the chain. The far bank pays the keep across this bridge and a penny in the shilling stops with me, so I will not hurry you, and you will not hurry me.");
        expect(questPayload('bw-k1').description).toBe("Serjeant Dunmore says, The stair goes down. Keep to the wall. Do not look into the light. Do not. He draws the bar and does not watch you go.");
    });
});
