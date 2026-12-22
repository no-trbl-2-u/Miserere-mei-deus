/**
 * The Chapters 2 to 4 tuning table: every fight has a row, and the Act Boss's
 * pinned level is the one its rule picks.
 */

import { describe, expect, it } from 'vitest';

import {
    ACT_BOSS_NODE, CHAPTERS, bandShortfall, chapterFights, chapterRows, nearestBandLevel, bossSweep,
} from './chapter2-4-enemies.cli';
import { measuredDecks } from '../Combat/combat.measured-truth';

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

    it('picks the lowest level that gives the band, else the lowest of the nearest', () => {
        expect(bandShortfall({ level: 1, plain: 0.25, half: 0.51 })).toBe(0);
        expect(bandShortfall({ level: 1, plain: 0.25, half: 0.5 })).toBeGreaterThan(0);
        expect(nearestBandLevel([
            { level: 1, plain: 0.9, half: 1 }, { level: 2, plain: 0.2, half: 0.6 }, { level: 3, plain: 0.1, half: 0.55 },
        ]).level).toBe(2);
        expect(nearestBandLevel([
            { level: 1, plain: 0.29, half: 0.54 }, { level: 2, plain: 0.29, half: 0.54 }, { level: 3, plain: 0.2, half: 0.4 },
        ]).level).toBe(1);
    });

    it('the sweep falls as the Act Boss rises', () => {
        const [low, high] = bossSweep(20, 1, 1, [22, 90]);
        expect(low!.plain).toBeGreaterThan(high!.plain);
    });
});
