import { describe, it, expect } from 'vitest';

import { STORY_BEATS } from './story-beats';
import { getMapDefinition } from '../World/index';
import { getNodeScene } from '../World/MapEvents/resolve-map-event';
import { BREAKWATER_CHAPTER_QUESTLINE, BREAKWATER_CHAPTER_QUESTLINE_ID } from '../World/breakwater-chapter.questline';
import { ENEMY_REGISTRY } from '../Enemy/enemy.library';
import { nodeStagesBoss } from '../World/chapter-story';
import { getNodeEventPool } from '../World/MapEvents/resolve-map-event';
import type { MapName } from '../World/map.library';

const breakwater = getMapDefinition('coastal-continent', 'breakwater');
const words = (text: string) => text.split(/\s+/).filter(Boolean).length;
const sentences = (text: string) => text.split(/(?<=[.?])\s+/);

/** The roads, walkable both ways, with the sea cave passage (the quest gates stay open). */
function roads(): Map<string, string[]> {
    const out = new Map(breakwater.nodes.map(n => [n.id, [] as string[]]));
    for (const n of breakwater.nodes) {
        for (const c of n.connectedNodes) {
            out.get(n.id)!.push(c);
            out.get(c)!.push(n.id);
        }
    }
    out.get('bw-h6')!.push('bw-c0');
    out.get('bw-c0')!.push('bw-h6');
    return out;
}

function reaches(graph: Map<string, string[]>, from: string, to: string, without?: string): boolean {
    const seen = new Set<string>([from]);
    const queue = [from];
    while (queue.length > 0) {
        const at = queue.shift()!;
        if (at === to) return true;
        for (const next of graph.get(at) ?? []) {
            if (next === without || seen.has(next)) continue;
            seen.add(next);
            queue.push(next);
        }
    }
    return false;
}

describe('Chapter 1 story beats (205.2)', () => {
    const chapter1 = STORY_BEATS.filter(b => b.act === 1 && b.chapter === 1);

    it('holds six to eight beats, every one in Act 1 Chapter 1, in story order', () => {
        expect(chapter1.length).toBeGreaterThanOrEqual(6);
        expect(chapter1.length).toBeLessThanOrEqual(8);
        expect(chapter1.map(b => b.order)).toEqual(chapter1.map((_, i) => i + 1));
        expect(new Set(chapter1.map(b => b.id)).size).toBe(chapter1.length);
    });

    it.each(chapter1.map(b => [b.id, b] as const))('%s: 40 to 90 words, no sentence over 40, a title', (_id, beat) => {
        expect(words(beat.body)).toBeGreaterThanOrEqual(40);
        expect(words(beat.body)).toBeLessThanOrEqual(90);
        for (const s of sentences(beat.body)) expect(words(s), s).toBeLessThanOrEqual(40);
        expect(beat.title.trim().length).toBeGreaterThan(0);
    });

    it('every trigger names a real scene node, quest step or foe', () => {
        for (const beat of chapter1) {
            const t = beat.trigger;
            if (t.kind === 'scene') {
                expect(t.map, beat.id).toBe('breakwater');
                expect(breakwater.nodes.some(n => n.id === t.node), beat.id).toBe(true);
                expect(getNodeScene('coastal-continent', t.map, t.node), beat.id).toBeDefined();
            } else if (t.kind === 'quest') {
                expect(t.questline, beat.id).toBe(BREAKWATER_CHAPTER_QUESTLINE_ID);
                expect(BREAKWATER_CHAPTER_QUESTLINE.steps.some(s => s.step === t.step), beat.id).toBe(true);
            } else if (t.kind === 'boss') {
                expect(Object.keys(ENEMY_REGISTRY), beat.id).toContain(t.enemy);
            }
        }
    });

    it('every scene trigger sits on the mandatory road: a leg of the chain cannot be walked without it', () => {
        const graph = roads();
        const legs = [['bw-w1', 'bw-c2'], ['bw-c2', 'bw-l5'], ['bw-l5', 'bw-k1'], ['bw-k1', 'bw-k2'], ['bw-k2', 'bw-b1'], ['bw-b1', 'bw-b2']] as const;
        for (const [from, to] of legs) expect(reaches(graph, from, to), `${from} to ${to}`).toBe(true);
        for (const beat of chapter1) {
            if (beat.trigger.kind !== 'scene') continue;
            const node = beat.trigger.node;
            const required = legs.some(([from, to]) => from === node || to === node || !reaches(graph, from, to, node));
            expect(required, `${beat.id} on ${node}`).toBe(true);
        }
    });

    it('the quest-step triggers are the chain\'s own steps, in order', () => {
        const steps = chapter1.flatMap(b => (b.trigger.kind === 'quest' ? [b.trigger.step] : []));
        expect(steps).toEqual([1, 2, 3]);
    });
});

describe('Chapters 2 to 4 story beats', () => {
    const maps: Record<number, { map: MapName; next: MapName | null; door: string }> = {
        2: { map: 'charcoal-wood', next: 'beacon-crags', door: 'cw-17' },
        3: { map: 'beacon-crags', next: 'lantern-deep', door: 'bc-15' },
        4: { map: 'lantern-deep', next: null, door: 'ld-16' },
    };
    const later = STORY_BEATS.filter(b => b.chapter > 1);
    const def = (map: MapName) => getMapDefinition(map === 'charcoal-wood' ? 'coastal-continent' : 'northern-continent', map);

    it('every beat is Chapter 1 to 4 of Act 1, and each later chapter is told in order from its arrival', () => {
        expect(STORY_BEATS.every(b => b.act === 1 && b.chapter >= 1 && b.chapter <= 4)).toBe(true);
        expect(new Set(STORY_BEATS.map(b => b.id)).size).toBe(STORY_BEATS.length);
        for (const chapter of [2, 3, 4]) {
            const beats = later.filter(b => b.chapter === chapter);
            expect(beats.map(b => b.order), `chapter ${chapter}`).toEqual(beats.map((_, i) => i + 1));
            expect(beats[0]!.trigger, `chapter ${chapter}`).toEqual({ kind: 'map', map: maps[chapter]!.map });
        }
    });

    it.each(later.map(b => [b.id, b] as const))('%s: 40 to 80 words, no sentence over 40, a title', (_id, beat) => {
        expect(words(beat.body)).toBeGreaterThanOrEqual(40);
        expect(words(beat.body)).toBeLessThanOrEqual(80);
        for (const s of sentences(beat.body)) expect(words(s), s).toBeLessThanOrEqual(40);
        expect(beat.title.trim().length).toBeGreaterThan(0);
    });

    it('every trigger is one every player meets: the arrival, the door fight, the next map, or the deep stair', () => {
        for (const beat of later) {
            const { map, next, door } = maps[beat.chapter]!;
            const t = beat.trigger;
            if (t.kind === 'map') {
                expect([map, next], beat.id).toContain(t.map);
            } else if (t.kind === 'node') {
                expect(t.map, beat.id).toBe(map);
                const d = def(map);
                if (t.node === door) {
                    expect(nodeStagesBoss(d, t.node), beat.id).toBe(true);
                } else {
                    // The deep stair: the door fight is its only way in, and its cutscene resolves.
                    expect(d.nodes.find(n => n.id === door)!.connectedNodes, beat.id).toEqual([t.node]);
                    expect(getNodeEventPool(d.continent, d.name, t.node)?.entries[0]?.payload.kind, beat.id).toBe('cutscene');
                }
            } else {
                throw new Error(`${beat.id}: a later chapter has no scene or questline to trigger on`);
            }
        }
    });

    it('each door fight is the only way to the map\'s exit', () => {
        for (const { map, door } of Object.values(maps)) {
            const d = def(map);
            const doorNode = d.nodes.find(n => n.id === door)!;
            expect(doorNode.connectedNodes, map).toHaveLength(1);
            const into = d.nodes.filter(n => n.connectedNodes.includes(doorNode.connectedNodes[0]!)).map(n => n.id);
            expect(into, map).toEqual([door]);
        }
    });

    it('names each lord only once he is beaten', () => {
        const lords: Record<number, string> = { 2: 'Absalom Tarr', 3: 'Silas Penhallow', 4: 'Obadiah Strand' };
        for (const [chapter, lord] of Object.entries(lords)) {
            const naming = STORY_BEATS.filter(b => b.body.includes(lord));
            expect(naming.map(b => b.trigger), lord).toEqual([{ kind: 'node', map: maps[Number(chapter)]!.map, node: maps[Number(chapter)]!.door }]);
        }
    });

    it('Act 1 ends on the asking: the last beat is the deep stair', () => {
        expect(STORY_BEATS[STORY_BEATS.length - 1]!.trigger).toEqual({ kind: 'node', map: 'lantern-deep', node: 'ld-18' });
    });
});
