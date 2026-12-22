/**
 * Hermetic E2E tests: the Foes ledger presenter and the journal's FOES row.
 * Counts are asserted per region and in total (the region counts were only
 * weakly tested in the mechanics bestiary tests).
 */

import { describe, expect, it } from '@jest/globals';
import { createGameStore, selectBestiary } from '@mechanics';
import type { Bestiary, GameState } from '@mechanics';

import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import {
    foeEntryHref,
    buildFoesLedger,
    buildFoesRow,
    foeNumberLabel,
    FOES_LOCKED_LINE,
    FOES_UNMET_NAME,
    selectFoesLedger,
    swipeRegionIndex,
} from '@/state/presenters/foes.engine';
import { selectMemoirViewModel } from '@/state/presenters/memoir.engine';

function stateWith(foes: NonNullable<GameState['codex']['foes']>): GameState {
    const base = createGameStore(createMemoryAdapter()).getState() as unknown as GameState;
    return { ...base, codex: { ...base.codex, foes } };
}

// Breakwater order: quay-crab 1, coralback 2, net-mender 3, brine-widow 4 ...
const MIXED = stateWith({
    'quay-crab': { met: 1, spared: 0, felled: 0 },
    coralback: { met: 2, spared: 0, felled: 1 },
    'net-mender': { met: 3, spared: 1, felled: 1 },
});

describe('selectFoesLedger', () => {
    it('lists the four regions in order with the Breakwater first and its thirteen numbered', () => {
        const vm = selectFoesLedger(MIXED);
        expect(vm.regions.map((r) => r.id)).toEqual(['breakwater', 'charcoal-wood', 'beacon-crags', 'lantern-deep']);
        expect(vm.regions.map((r) => r.tabLabel)).toEqual(['BREAKWATER', 'CHARCOAL', 'CRAGS', 'DEEP']);
        const bw = vm.regions[0];
        expect(bw.tiles).toHaveLength(13);
        expect(bw.tiles.map((t) => t.number)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
        expect(bw.tiles[6].numberLabel).toBe('No. 007');
    });

    it('counts seen, beaten and total per region and across them', () => {
        const vm = selectFoesLedger(MIXED);
        const bw = vm.regions[0];
        expect(bw.countLine).toBe('BREAKWATER · SEEN 3 / 13 · BEATEN 2');
        vm.regions.slice(1).forEach((r, i) => {
            expect(r.countLine).toContain(`SEEN 0 / ${[5, 5, 8][i]} · BEATEN 0`);
        });
        const b = selectBestiary(MIXED);
        expect(b.regions.map((r) => [r.seen, r.beaten, r.total])).toEqual([[3, 2, 13], [0, 0, 5], [0, 0, 5], [0, 0, 8]]);
        expect([b.seen, b.beaten, b.total]).toEqual([3, 2, 31]);
        expect(vm.totalsLine).toBe('SEEN 3 · BEATEN 2');
    });

    it('gates the name in the view-model: ??? and a silhouette while unmet, the name once met', () => {
        const tiles = selectFoesLedger(MIXED).regions[0].tiles;
        expect(tiles[0]).toMatchObject({ name: 'Quay-Crab', state: 'met', silhouette: false, felled: false, spared: false });
        expect(tiles[1]).toMatchObject({ state: 'beaten', felled: true, spared: false, silhouette: false });
        expect(tiles[2]).toMatchObject({ state: 'beaten', felled: true, spared: true });
        expect(tiles[3]).toMatchObject({ name: FOES_UNMET_NAME, state: 'unmet', silhouette: true, felled: false, spared: false });
        expect(tiles[3].accessibilityLabel).toBe('No. 004, unknown foe, not yet met');
        expect(foeEntryHref(tiles[3].slug, 'breakwater')).toBe('/foes/brine-widow?region=breakwater');
    });

    it('marks elites and bosses with a rank pip and normals with none', () => {
        const tiles = selectFoesLedger(MIXED).regions[0].tiles;
        expect(tiles[0].rankLabel).toBeNull();
        expect(tiles[5].rankLabel).toBe('ELITE');
        expect(tiles[12].rankLabel).toBe('BOSS');
    });

    it('opens on the region the player is in, else the first', () => {
        expect(selectFoesLedger(MIXED).openRegionId).toBe('breakwater');
        expect(selectFoesLedger({ ...MIXED, world: { currentMap: { name: 'beacon-crags' } } } as never).openRegionId).toBe('beacon-crags');
        expect(selectFoesLedger({ ...MIXED, world: { currentMap: { name: 'nowhere' } } } as never).openRegionId).toBe('breakwater');
    });

    it('stars a region only when every foe is beaten, and spared where it can be', () => {
        const base = selectBestiary(MIXED);
        const done: Bestiary = {
            ...base,
            regions: base.regions.map((r, i) => i !== 1 ? r : {
                ...r,
                entries: r.entries.map((e) => ({
                    ...e, state: 'beaten' as const, storyTold: true, mercyStoryTold: true,
                    tally: { met: 1, spared: 1, felled: 1 },
                })),
            }),
        };
        const vm = buildFoesLedger(done);
        expect(vm.regions[1].finished).toBe(true);
        expect(vm.regions[0].finished).toBe(false);
        const partial = buildFoesLedger({
            ...done,
            regions: done.regions.map((r, i) => i !== 1 ? r : { ...r, entries: r.entries.map((e, j) => j === 0 ? { ...e, mercyStoryTold: false, mercyStory: { id: 'm', title: 'm', body: 'm' } } : e) }),
        });
        expect(partial.regions[1].finished).toBe(false);
    });

    it('shows a region with no foe placed as locked, not opening on it', () => {
        const base = selectBestiary(MIXED);
        const fixture: Bestiary = {
            ...base,
            regions: base.regions.map((r, i) => i === 0 ? { ...r, locked: true, entries: [], seen: 0, beaten: 0, total: 0 } : r),
        };
        const vm = buildFoesLedger(fixture, 'breakwater');
        expect(vm.regions[0]).toMatchObject({ locked: true, lockedLine: FOES_LOCKED_LINE, tiles: [] });
        expect(vm.regions[0].accessibilityLabel).toBe('Breakwater, locked');
        expect(vm.openRegionId).toBe('charcoal-wood');
    });
});

describe('swipeRegionIndex', () => {
    const none = [false, false, false, false];
    it('moves one tab per decisive horizontal swipe and stays at the ends', () => {
        expect(swipeRegionIndex(-90, 5, 0, none)).toBe(1);
        expect(swipeRegionIndex(90, 5, 2, none)).toBe(1);
        expect(swipeRegionIndex(90, 0, 0, none)).toBe(0);
        expect(swipeRegionIndex(-90, 0, 3, none)).toBe(3);
    });
    it('ignores short and mostly vertical drags, and steps over a locked tab', () => {
        expect(swipeRegionIndex(-30, 0, 0, none)).toBe(0);
        expect(swipeRegionIndex(-90, 80, 0, none)).toBe(0);
        expect(swipeRegionIndex(-90, 0, 0, [false, true, false, false])).toBe(2);
        expect(swipeRegionIndex(-90, 0, 2, [false, false, false, true])).toBe(2);
    });
});

describe('the journal FOES row', () => {
    it('reads totals and the last three foes met, newest first', () => {
        const state = stateWith({
            'quay-crab': { met: 1, spared: 0, felled: 0 },
            coralback: { met: 1, spared: 0, felled: 1 },
            'net-mender': { met: 1, spared: 1, felled: 0 },
            'brine-widow': { met: 1, spared: 0, felled: 0 },
        });
        const row = selectMemoirViewModel(state as never).foes;
        expect(row.eyebrow).toBe('FOES');
        expect(row.totalsLine).toBe('SEEN 4 · BEATEN 2');
        expect(row.lastMet.map((f) => f.slug)).toEqual(['brine-widow', 'net-mender', 'coralback']);
        expect(row.lastMet[0].name).toBe('Brine-Widow');
    });

    it('is empty before any foe is met, and skips a foe in the record never met', () => {
        const fresh = selectMemoirViewModel(createGameStore(createMemoryAdapter()).getState()).foes;
        expect(fresh.lastMet).toEqual([]);
        expect(fresh.totalsLine).toBe('SEEN 0 · BEATEN 0');
        const row = buildFoesRow(selectBestiary(stateWith({ 'quay-crab': { met: 0, spared: 0, felled: 0 } })), ['quay-crab']);
        expect(row.lastMet).toEqual([]);
    });
});

describe('foeNumberLabel', () => {
    it('pads to three digits', () => {
        expect(foeNumberLabel(1)).toBe('No. 001');
        expect(foeNumberLabel(13)).toBe('No. 013');
    });
});
