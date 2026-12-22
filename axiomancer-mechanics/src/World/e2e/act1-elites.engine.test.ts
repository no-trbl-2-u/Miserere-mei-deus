/**
 * Act 1's fights.
 *
 * Every later Act 1 region's door fight — the map's last fight
 * column — is the Death Beholder as a boss; each keeps one mid-region
 * node pinned to its one elite, the Green Jelly. The Breakwater's Saint
 * Beneath (EN3b, the Death Beholder's recast) is its chapter boss in the sea
 * keep (`bw-k2`), a dead end behind the keep gate, and it stages three
 * elite nodes, each holding the road past it. Every other Breakwater fight binds the foe and level its
 * `BW_ENCOUNTER_FOES` row names (T's Breakwater table); every other fight
 * elsewhere is Float-Eye.
 *
 * Every Act 1 fight is pinned low, and the elite is too: an
 * unpinned elite would scale to its own roster level (7 and up).
 */

import { describe, expect, it } from 'vitest';

import { getMapDefinition, getNodeEventPool, isEliteNode, eliteRelicDropsAt } from '../index';
import { BREAKWATER_CHAPTER_HELD } from '../Continents/Coastal-Village/breakwater-chapter';
import { ENEMY_REGISTRY } from '../../Enemy/enemy.library';
import { payloadDifficulty } from '../encounter-tier';
import {
    BC_ELITE_DRAWS, BC_ENCOUNTER_FOES, BW_ELITE_DRAWS, BW_ENCOUNTER_FOES, CW_ELITE_DRAWS, CW_ENCOUNTER_FOES, LD_ENCOUNTER_FOES, type ActOneFoe,
} from '../MapEvents/content';

/** Each later Act 1 map's pinned fight rows, by map name. */
const ROWS_BY_MAP: Readonly<Record<string, Readonly<Record<string, ActOneFoe>>>> = {
    'charcoal-wood': CW_ENCOUNTER_FOES, 'beacon-crags': BC_ENCOUNTER_FOES, 'lantern-deep': LD_ENCOUNTER_FOES,
};
import type { Enemy } from '../../Enemy/types';

const ACT1_MAPS = [
    ['coastal-continent', 'breakwater'],
    ['coastal-continent', 'charcoal-wood'],
    ['northern-continent', 'beacon-crags'],
    ['northern-continent', 'lantern-deep'],
] as const;

/** Where a map stages its boss and elites when it does not follow the last-column rule. */
const STAGED: Partial<Record<string, { boss: string; elites: readonly string[] }>> = {
    breakwater: { boss: 'bw-k2', elites: ['bw-w5', 'bw-c1', 'bw-l4'] },
};

describe.each(ACT1_MAPS)('Act 1 fights on %s / %s (D30, D61)', (continent, mapName) => {
    const map = getMapDefinition(continent, mapName);
    const staged = STAGED[mapName];
    const roster = new Map(Object.entries(ENEMY_REGISTRY as Record<string, Enemy>));
    const fights = map.nodes.flatMap(node => {
        const payload = getNodeEventPool(continent, mapName, node.id)?.entries[0]?.payload;
        if (payload?.kind !== 'encounter') return [];
        return [{ node, payload, foe: roster.get(payload.enemySlug!), difficulty: payloadDifficulty(payload) }];
    });

    it('has exactly one boss — the Saint Beneath on the Breakwater (EN3b), the Collier in the Wood, the Beaconward on the Crags, the Creditor in the Deep, on the last fight column or where the map stages it (D61)', () => {
        const bosses = fights.filter(f => f.payload.isBoss);
        const door = mapName === 'breakwater' ? 'saint-beneath'
            : mapName === 'charcoal-wood' ? 'collier'
            : mapName === 'beacon-crags' ? 'beaconward' : 'creditor';
        expect(bosses.map(f => f.payload.enemySlug)).toEqual([door]);
        if (staged) {
            expect(bosses[0]!.node.id).toBe(staged.boss);
            expect(bosses[0]!.node.connectedNodes).toEqual([]);
            return;
        }
        const lastColumn = Math.max(...fights.map(f => f.node.location[0]));
        expect(bosses[0]!.node.location[0]).toBe(lastColumn);
    });

    it('stages its elites — the Green Jelly once before the door, or its own draw on each held elite node', () => {
        const elites = fights.filter(f => f.difficulty === 'elite');
        if (staged) {
            expect(elites.map(f => f.node.id).sort()).toEqual([...staged.elites].sort());
            // A node with a `BW_ELITE_DRAWS` row draws one of its foes (EN1j, EN1h); the rest hold the Green Jelly.
            for (const e of elites) {
                const draw = mapName === 'breakwater' ? BW_ELITE_DRAWS[e.node.id] : undefined;
                expect(draw?.map(d => d.slug) ?? ['green-jelly'], e.node.id).toContain(e.payload.enemySlug);
            }
            for (const id of staged.elites) expect(BREAKWATER_CHAPTER_HELD as readonly string[]).toContain(id);
            return;
        }
        expect(elites.map(f => f.payload.enemySlug)).toEqual(['green-jelly']);
        // The Crags' ruined chapel draws the Green Jelly or the Lightless Brother.
        const cragsDraw = mapName === 'beacon-crags' ? BC_ELITE_DRAWS[elites[0]!.node.id] : undefined;
        // The Wood's root graveyard draws the Green Jelly or the Root-Wife.
        const woodDraw = mapName === 'charcoal-wood' ? CW_ELITE_DRAWS[elites[0]!.node.id] : undefined;
        const draw = cragsDraw ?? woodDraw;
        if (draw) {
            const drawn = getNodeEventPool(continent, mapName, elites[0]!.node.id)!.entries.map(e => e.payload.kind === 'encounter' ? e.payload.enemySlug : undefined);
            expect(drawn).toEqual(draw.map(d => d.slug));
        }
        const lastColumn = Math.max(...fights.map(f => f.node.location[0]));
        expect(elites[0]!.node.location[0]).toBeLessThan(lastColumn);
    });

    it('every other fight is its table row (a later map\'s unlisted fight is Float-Eye)', () => {
        const rest = fights.filter(f => !f.payload.isBoss && f.difficulty !== 'elite');
        expect(rest.length).toBeGreaterThan(0);
        for (const f of rest) {
            const row = (mapName === 'breakwater' ? BW_ENCOUNTER_FOES : ROWS_BY_MAP[mapName])?.[f.node.id];
            if (mapName === 'breakwater') expect(row, f.node.id).toBeDefined();
            expect(f.payload.enemySlug, f.node.id).toBe(row?.slug ?? 'float-eye');
            if (row) expect(f.payload.level, f.node.id).toBe(row.level);
        }
        if (mapName === 'breakwater') {
            expect(rest.length).toBe(Object.values(BW_ENCOUNTER_FOES).filter(f => f.difficulty !== 'elite').length);
        }
    });

    it('the elite node is the one node the rest respawn reads as elite (phase ER1)', () => {
        const flagged = map.nodes.filter(n => isEliteNode(continent, mapName, n.id)).map(n => n.id);
        const elites = fights.filter(f => f.difficulty === 'elite').map(f => f.node.id);
        expect(flagged).toEqual(elites);
        // No drop list authored yet: the whole elite-only pool applies.
        expect(eliteRelicDropsAt(continent, mapName, elites[0]!)).toBeUndefined();
    });

    it('pins the elite to an Act 1 level', () => {
        for (const elite of fights.filter(f => f.difficulty === 'elite')) {
            expect(elite.payload.level).toBeGreaterThanOrEqual(2);
            // Chapter 1's elites bind below level 10 (the EN1 brief); Chapters 2
            // to 4 pin theirs at 11, 13 and 14, below each region's lord.
            const lord = fights.find(f => f.payload.isBoss)!.payload.level!;
            expect(elite.payload.level).toBeLessThan(mapName === 'breakwater' ? 10 : lord);
        }
    });
});
