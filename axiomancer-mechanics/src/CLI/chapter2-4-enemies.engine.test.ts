/**
 * The Chapters 2 to 4 tuning table: every fight has a row, and the Act Boss
 * ships at the held setting, within a known miss of his band. The search is too
 * long for the suite, so its committed record is what the band is read from,
 * and a live run of the held setting holds that record to the engine.
 */

import { describe, expect, it } from 'vitest';

import {
    ACT_BOSS_NODE, BOSS_GRID, BOSS_PICK, CHAPTERS, SEARCH_RUNS, SEARCH_SEED, SEARCH_SEED_OFFSETS, bandShortfall,
    bossSearch, chapterFights, chapterRows, nearestBandSetting, retunedBoss, serializeSearchRecord, worstShortfall,
} from './chapter2-4-enemies.cli';
import record from './chapter2-4-enemies.search.json';
import { measuredDecks } from '../Combat/combat.measured-truth';
import { ENEMY_REGISTRY } from '../Enemy/enemy.library';
import { LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER } from '../Combat/combat.pacing.sim';
import type { EnemyMove } from '../Enemy/types';

describe('chapter2-4-enemies tuning table', () => {
    const fights = chapterFights();

    it('has a row for every node foe and every foe of every elite draw', () => {
        for (const { foes, draws } of CHAPTERS) {
            for (const [node, foe] of Object.entries(foes)) {
                expect(fights.some(f => f.nodeId === node && f.foe.slug === foe.slug), node).toBe(true);
            }
            for (const [node, draw] of Object.entries(draws)) {
                for (const foe of draw) expect(fights.some(f => f.nodeId === node && f.foe.slug === foe.slug), `${node}/${foe.slug}`).toBe(true);
            }
        }
        for (const fight of fights) expect(fight.playerLevel).toBeGreaterThan(1);
    });

    it('reads turns, p10 and a share per phase for every measured deck', () => {
        const boss = fights.filter(f => f.nodeId === ACT_BOSS_NODE);
        const [row] = chapterRows(5, 1, 1, boss);
        expect(row!.cells.map(c => c.deck)).toEqual(measuredDecks().map(d => d.id));
        for (const cell of row!.cells) {
            expect(cell.phaseShares).toHaveLength(4);
            expect(cell.phaseShares[0]).toBe(1);
            expect(cell.lowestVitaeP10).toBeGreaterThanOrEqual(0);
        }
    });

    it('picks the first setting with the smallest shortfall on its worst seed', () => {
        expect(bandShortfall({ plain: 0.25, half: 0.51 })).toBe(0);
        expect(bandShortfall({ plain: 0.25, half: 0.5 })).toBeGreaterThan(0);
        const row = (vitae: number, ...seeds: [number, number][]) => ({
            vitae, digits: 1, seeds: seeds.map(([plain, half]) => ({ plain, half })),
        });
        expect(nearestBandSetting([
            row(1, [0.2, 0.6], [0.4, 0.6]), row(2, [0.26, 0.6], [0.26, 0.6]), row(3, [0.2, 0.49], [0.2, 0.6]),
        ]).vitae).toBe(2);
        expect(nearestBandSetting([row(1, [0.2, 0.6]), row(2, [0.1, 0.6])]).vitae).toBe(1);
    });

    it('ships the Act Boss at the held setting, numbers and move text alike', () => {
        expect(BOSS_GRID).toContainEqual(BOSS_PICK);
        const shipped = ENEMY_REGISTRY.creditor;
        const searched = retunedBoss(BOSS_PICK);
        const digits = (m: EnemyMove) => {
            const rider = (m.rider ?? {}) as { damage?: number; ward?: number };
            return [m.name, m.damage, m.ward, rider.damage, rider.ward];
        };
        const all = (e: typeof shipped) => e.phases!.flatMap(p => [...(p.danger ? [p.danger] : []), ...p.moves]);
        expect(shipped.maxHealth).toBe(searched.maxHealth);
        expect(all(shipped).map(digits)).toEqual(all(searched).map(digits));
        for (const move of all(shipped)) {
            const rider = (move.rider ?? {}) as { damage?: number; ward?: number };
            for (const n of [move.damage, move.ward, rider.damage, rider.ward]) {
                if (n !== undefined) expect(move.text, move.name).toMatch(new RegExp(`\\b${n}\\b`));
            }
        }
    });

    it('records the search of the whole grid, with the held setting within 5 points of the band', () => {
        expect(record.runs).toBe(SEARCH_RUNS);
        expect(record.seeds).toEqual(SEARCH_SEED_OFFSETS.map(k => SEARCH_SEED + k));
        expect(record.multiplier).toBe(LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER);
        expect(record.rows.map(({ vitae, digits }) => ({ vitae, digits }))).toEqual(BOSS_GRID);
        for (const row of record.rows) expect(row.seeds).toHaveLength(record.seeds.length);
        // He is held while the card families' voted lines land, not re-picked at each one.
        const held = record.rows.find(r => r.vitae === BOSS_PICK.vitae && r.digits === BOSS_PICK.digits)!;
        expect(worstShortfall(held)).toBeLessThan(0.05);
        expect(worstShortfall(nearestBandSetting(record.rows))).toBeLessThanOrEqual(worstShortfall(held));
    });

    it('measures the held setting exactly as the recorded search did', async () => {
        const recorded = record.rows.find(r => r.vitae === BOSS_PICK.vitae && r.digits === BOSS_PICK.digits)!;
        const live = [];
        for (const seed of record.seeds) {
            live.push(...bossSearch(record.runs, [seed], record.multiplier, [BOSS_PICK])[0]!.seeds);
            // A long synchronous run starves the test runner's own messages.
            await new Promise(resolve => setImmediate(resolve));
        }
        expect(live, 'stale search record: rerun `npm run chapter2-4-enemies -w axiomancer-mechanics -- '
            + '--write=../docs/reports/chapter2-4-enemies.md` and commit the report and the record')
            .toEqual(recorded.seeds);
    }, 120_000);

    it('serializes the search record so that it reads back the same', () => {
        expect(JSON.parse(serializeSearchRecord(record))).toEqual(record);
    });
});
