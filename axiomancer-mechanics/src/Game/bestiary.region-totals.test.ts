// guard-test: guards the foes ledger landed in #1907 (204.1); review MED follow-up, so it passes on the parent by design
/**
 * FL1a follow-up (A2): the parts of the `selectBestiary` API the 204.4 and 204.5
 * screens read beyond the Breakwater's rows: a locked region, per-region and
 * cross-region totals, and the story flags with the prose beside them.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { selectBestiary, BESTIARY_REGIONS } from './bestiary';
import { createNewGameState } from './game.reducer';
import { ENEMY_REGISTRY } from '../Enemy/enemy.library';

const withFoes = (foes: object) => ({ ...createNewGameState(), codex: { unlockedEntries: [], foes } });
const regions = BESTIARY_REGIONS as unknown as unknown[];

describe('selectBestiary: totals and locked regions', () => {
    let pushed = 0;
    afterEach(() => { while (pushed > 0) { regions.pop(); pushed--; } });

    it('a region with no foe placed is locked, empty and counts nothing; the others are not locked', () => {
        regions.push({ id: 'breakwater', name: 'Empty test region', foes: [] });
        pushed++;
        const b = selectBestiary(createNewGameState());
        const empty = b.regions[b.regions.length - 1]!;
        expect(empty).toMatchObject({ locked: true, entries: [], seen: 0, beaten: 0, total: 0 });
        expect(b.regions.slice(0, -1).every(r => !r.locked)).toBe(true);
        expect(b.total).toBe(13 + 5 + 5 + 6);
    });

    it('region and ledger totals sum over mixed tallies in more than one region', () => {
        const b = selectBestiary(withFoes({
            'quay-crab': { met: 1, spared: 0, felled: 0 },            // met
            coralback: { met: 2, spared: 0, felled: 1 },              // beaten
            'saint-beneath': { met: 1, spared: 1, felled: 0 },        // beaten
            'float-eye': { met: 1, spared: 0, felled: 1 },            // beaten, in three regions
            'green-jelly': { met: 1, spared: 0, felled: 0 },          // met, in three regions
        }));
        const [bw, cw, bc, ld] = b.regions;
        expect(bw).toMatchObject({ seen: 3, beaten: 2, total: 13 });
        expect(cw).toMatchObject({ seen: 2, beaten: 1, total: 5, locked: false });
        expect(bc).toMatchObject({ seen: 2, beaten: 1, total: 5, locked: false });
        expect(ld).toMatchObject({ seen: 2, beaten: 1, total: 6, locked: false });
        expect(b.seen).toBe(b.regions.reduce((n, r) => n + r.seen, 0));
        expect(b.beaten).toBe(b.regions.reduce((n, r) => n + r.beaten, 0));
        expect(b.total).toBe(b.regions.reduce((n, r) => n + r.total, 0));
        expect(b).toMatchObject({ seen: 9, beaten: 5, total: 29 });
    });

    it('story and mercy story ride along with their told flags', () => {
        const b = selectBestiary(withFoes({
            'green-jelly': { met: 2, spared: 1, felled: 1 },
            'death-beholder': { met: 1, spared: 0, felled: 1 },
            'float-eye': { met: 1, spared: 0, felled: 0 },
        }));
        const entries = b.regions[1]!.entries;
        const [eye, jelly, beholder] = ['float-eye', 'green-jelly', 'death-beholder'].map(slug => entries.find(e => e.slug === slug));
        expect(jelly).toMatchObject({ slug: 'green-jelly', storyTold: true, mercyStoryTold: true });
        expect(jelly!.story).toBe(ENEMY_REGISTRY['green-jelly'].journalEntry);
        expect(beholder).toMatchObject({ storyTold: true, mercyStoryTold: false });
        expect(beholder!.story).toBe(ENEMY_REGISTRY['death-beholder'].journalEntry);
        expect(eye).toMatchObject({ state: 'met', storyTold: false, mercyStoryTold: false });
        expect(jelly!.mercyStory).toBe(ENEMY_REGISTRY['green-jelly'].mercyEntry);
    });
});
