/**
 * The Chapters 2 to 4 tuning table: every fight has a row, and the Act Boss's
 * shipped numbers are the setting its search picks.
 */

import { describe, expect, it } from 'vitest';

import {
    ACT_BOSS_NODE, BOSS_GRID, BOSS_PICK, CHAPTERS, SEARCH_RUNS, bandShortfall, bossSearch, chapterFights,
    chapterRows, nearestBandSetting, retunedBoss,
} from './chapter2-4-enemies.cli';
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

    it('ships the Act Boss at the searched setting, numbers and move text alike', () => {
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

    it('the shipped setting is the nearest of its neighbours on the search\'s own seeds', async () => {
        const at = BOSS_GRID.filter(s =>
            (Math.abs(s.vitae - BOSS_PICK.vitae) < 0.06 && s.digits === BOSS_PICK.digits)
            || (s.vitae === BOSS_PICK.vitae && Math.abs(s.digits - BOSS_PICK.digits) < 0.3));
        expect(at).toHaveLength(5);
        const rows = [];
        for (const setting of at) {
            rows.push(...bossSearch(SEARCH_RUNS, [1, 1001], LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER, [setting]));
            // A long synchronous run starves the test runner's own messages.
            await new Promise(resolve => setImmediate(resolve));
        }
        expect(nearestBandSetting(rows)).toMatchObject(BOSS_PICK);
    }, 240_000);
});
