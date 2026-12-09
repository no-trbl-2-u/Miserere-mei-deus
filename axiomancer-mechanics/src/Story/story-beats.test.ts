import { describe, it, expect } from 'vitest';

import { STORY_BEATS } from './story-beats';
import { getMapDefinition } from '../World/index';
import { getNodeScene } from '../World/MapEvents/resolve-map-event';
import { BREAKWATER_CHAPTER_QUESTLINE, BREAKWATER_CHAPTER_QUESTLINE_ID } from '../World/breakwater-chapter.questline';
import { ENEMY_REGISTRY } from '../Enemy/enemy.library';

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
        expect(STORY_BEATS).toHaveLength(chapter1.length);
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
