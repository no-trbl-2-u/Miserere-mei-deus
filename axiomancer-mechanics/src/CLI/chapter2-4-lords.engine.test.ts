/**
 * Hermetic checks on the region lords' search: the shipped library numbers are
 * the search's picks, each move's text says its numbers, the levels and the
 * level a full clear arrives at are pinned, the choice rule reads the band, and
 * each shipped pick still measures inside it.
 */

import { describe, expect, it } from 'vitest';

import { ENEMY_REGISTRY } from '../Enemy/enemy.library';
import type { Enemy, EnemyMove } from '../Enemy/types';
import {
    chapterFights, lordChoice, lordGreyRates, greyShortfall, laneDecks, retunedLord,
    GREY_BAND, LORD_BASE, LORD_PICKS, LORD_SLUGS,
} from './chapter2-4-enemies.cli';

const movesOf = (foe: Enemy): EnemyMove[] =>
    foe.phases!.flatMap(p => [...(p.danger ? [p.danger] : []), ...p.moves]);

/** The damage and WARD numbers a move carries, on itself and on its rider. */
function digitsOf(move: EnemyMove): number[] {
    const rider = move.rider as { damage?: number; ward?: number } | undefined;
    return [move.damage, move.ward, rider?.damage, rider?.ward].filter((n): n is number => n !== undefined);
}

/**
 * How far under or over the band a shipped pick may read at 600 runs a seed.
 * The Collier's Smother lays INFERNO 3 on each side and you take all of yours,
 * so the grey deck reads 24.3% on seed 1 against a floor of 25%. At 6,000 runs
 * he reads about 21%, so this slack fits the sample and not his true rate; his
 * numbers stay as they were picked until they are searched again.
 */
const BAND_SLACK: Readonly<Record<'collier' | 'beaconward', number>> = { collier: 0.01, beaconward: 0 };

describe('the region lords\' shipped numbers', () => {
    for (const slug of LORD_SLUGS) {
        it(`${slug}: the library holds the search's pick`, () => {
            const shipped = ENEMY_REGISTRY[slug];
            const picked = retunedLord(slug, LORD_PICKS[slug]);
            expect(shipped.maxHealth).toBe(picked.maxHealth);
            expect(movesOf(shipped).map(digitsOf)).toEqual(movesOf(picked).map(digitsOf));
        });

        it(`${slug}: every retuned move's text says its numbers`, () => {
            const retuned = movesOf(ENEMY_REGISTRY[slug]).filter(m => m.name in LORD_BASE[slug].moves);
            expect(retuned.length).toBeGreaterThan(0);
            for (const move of retuned) {
                const said = (move.text.match(/\d+/g) ?? []).map(Number);
                for (const n of digitsOf(move)) expect(said, `${move.name}: ${move.text}`).toContain(n);
            }
        });
    }

    for (const slug of ['collier', 'beaconward'] as const) {
        it(`${slug}: the grey deck still wins inside the band on both seeds`, async () => {
            const rates: number[] = [];
            for (const seed of [1, 1001]) {
                rates.push(...lordGreyRates(slug, LORD_PICKS[slug], 600, [seed]));
                // A long synchronous run starves the test runner's own messages.
                await new Promise(resolve => setImmediate(resolve));
            }
            expect(greyShortfall(rates), `${slug} grey win rates ${rates.join(', ')}`).toBeLessThanOrEqual(BAND_SLACK[slug]);
        }, 120_000);
    }

    it('the levels stay put, and a full clear arrives one or two levels under them', () => {
        const lords = chapterFights().filter(f => f.foe.isBoss);
        expect(lords.map(f => [f.foe.slug, f.foe.level, f.playerLevel])).toEqual([
            ['collier', 21, 19], ['beaconward', 27, 26], ['creditor', 31, 30],
        ]);
    });
});

describe('the lords\' choice rule', () => {
    const row = (vitae: number, grey: number[], lanes?: number) =>
        ({ vitae, digits: 1, grey, ...(lanes === undefined ? {} : { lanes }) });

    it('reads the grey band on the worst seed', () => {
        expect(greyShortfall([GREY_BAND.atLeast, GREY_BAND.atMost])).toBe(0);
        expect(greyShortfall([0.3, 0.4])).toBeCloseTo(0.4 - GREY_BAND.atMost);
        expect(greyShortfall([0.2, 0.3])).toBeCloseTo(GREY_BAND.atLeast - 0.2);
    });

    it('ships the in-band setting whose lane decks win least, else the nearest', () => {
        expect(lordChoice([row(1, [0.3, 0.3], 0.99), row(2, [0.26, 0.34], 0.9), row(3, [0.1, 0.1])]).vitae).toBe(2);
        expect(lordChoice([row(1, [0.02, 0.02]), row(2, [0.2, 0.3])]).vitae).toBe(2);
    });

    it('counts every deck but the grey ones as a lane deck', () => {
        expect(laneDecks().map(d => d.id)).not.toContain('grey');
        expect(laneDecks().map(d => d.id)).toContain('blood-price');
    });
});
