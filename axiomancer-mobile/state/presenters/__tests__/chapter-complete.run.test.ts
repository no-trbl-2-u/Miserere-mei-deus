/**
 * The chapter summary read from a real run.
 *
 * The state is the final state of the engine's seeded Breakwater run
 * (`playBreakwaterRun`: new game, every fight played, the boss won, the bridge
 * opened, the travel at the far bank), not a hand-built fixture: the level, the
 * quest steps and the fights won the summary shows are the run's own.
 */

import { beforeAll, describe, expect, it } from '@jest/globals';

import { BREAKWATER_CHAPTER_QUESTLINE, enemySlugOf } from '@mechanics';
import { playBreakwaterRun, type BreakwaterRun } from '@mechanics/test-utils/breakwater-run';

import { selectChapterCompleteSummary } from '@/state/presenters/chapter-complete.engine';

let run: BreakwaterRun;
beforeAll(() => { run = playBreakwaterRun(); }, 120_000);

const rows = () => Object.fromEntries(selectChapterCompleteSummary(run.final).map((r) => [r.id, r]));

describe('the chapter summary from a played run', () => {
    it('reports the run\'s real level, not level 1', () => {
        expect(run.final.player.level).toBeGreaterThan(1);
        expect(rows().level!.count).toBe(run.final.player.level);
        expect(rows().level!.value).toBe(String(run.final.player.level));
    });

    it('reports all four quest steps done', () => {
        const steps = BREAKWATER_CHAPTER_QUESTLINE.steps.length;
        expect(steps).toBe(4);
        expect(rows().quests).toMatchObject({ count: 4, of: 4, value: '4 / 4' });
    });

    it('reports the fights won: every fight of the run, a kind of foe met twice counted twice', () => {
        const kinds = new Set(run.fights.map((f) => enemySlugOf(f.foe)));
        expect(run.fights.length).toBeGreaterThan(5);
        expect(run.fights.length).toBeGreaterThanOrEqual(kinds.size);
        expect(rows().fights!.count).toBe(run.fights.length);
    });

    it('reports the VITAE, shillings and deck the run ended with', () => {
        const { player } = run.final;
        expect(rows().vitae).toMatchObject({ count: player.health, of: player.maxHealth });
        expect(rows().shillings!.count).toBe(player.currency);
        expect(rows().nodes!.count).toBeGreaterThan(10);
    });
});
