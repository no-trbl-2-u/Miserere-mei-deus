import { describe, it, expect } from 'vitest';
import { selectBestiary, BESTIARY_REGIONS } from './bestiary';
import { createNewGameState } from './game.reducer';
import { ENEMY_REGISTRY } from '../Enemy/enemy.library';
import {
    BW_ENCOUNTER_FOES, BW_ELITE_DRAWS, CW_ELITE_DRAWS, CW_ENCOUNTER_FOES, BC_ELITE_DRAWS, BC_ENCOUNTER_FOES, LD_ENCOUNTER_FOES, LD_ELITE_DRAWS,
} from '../World/MapEvents/content';

const withCodex = (codex: object) => ({ ...createNewGameState(), codex: { unlockedEntries: [], ...codex } });

describe('selectBestiary', () => {
    it('the Breakwater lists its thirteen, numbered 1 to 13 in the fixed order, all unmet on a new game', () => {
        const b = selectBestiary(createNewGameState());
        const bw = b.regions[0]!;
        expect(bw.id).toBe('breakwater');
        expect(bw.entries.map(e => [e.number, e.slug, e.rank])).toEqual([
            [1, 'quay-crab', 'normal'], [2, 'coralback', 'normal'], [3, 'net-mender', 'normal'],
            [4, 'brine-widow', 'normal'], [5, 'bilge-stalker', 'normal'],
            [6, 'cave-choir', 'elite'], [7, 'tithe-collector', 'elite'], [8, 'saltwick-swarm', 'elite'],
            [9, 'lamplighter', 'elite'], [10, 'wrecker', 'elite'], [11, 'wreckmaster', 'elite'], [12, 'tide-gate', 'elite'],
            [13, 'saint-beneath', 'boss'],
        ]);
        expect(bw.entries.every(e => e.state === 'unmet' && !e.storyTold && !e.mercyStoryTold)).toBe(true);
        expect(bw).toMatchObject({ seen: 0, beaten: 0, total: 13, locked: false });
    });

    it('states follow the tallies: met, felled-only, spared', () => {
        const b = selectBestiary(withCodex({
            foes: {
                'quay-crab': { met: 2, spared: 0, felled: 0 },
                coralback: { met: 1, spared: 0, felled: 1 },
                'net-mender': { met: 3, spared: 1, felled: 1 },
            },
        }));
        const [crab, back, mender] = b.regions[0]!.entries;
        expect(crab).toMatchObject({ state: 'met', storyTold: false, mercyStoryTold: false });
        expect(back).toMatchObject({ state: 'beaten', storyTold: true, mercyStoryTold: false });
        expect(mender).toMatchObject({ state: 'beaten', storyTold: true, mercyStoryTold: true });
        expect(b.regions[0]).toMatchObject({ seen: 3, beaten: 2 });
    });

    it('an old save (no foes field) reads seeded from its older records', () => {
        const b = selectBestiary(withCodex({ defeatedEnemies: ['saint-beneath'] }));
        expect(b.regions[0]!.entries[12]).toMatchObject({ slug: 'saint-beneath', state: 'beaten', storyTold: true });
    });

    it('carries the name, description and portrait', () => {
        const e = selectBestiary(createNewGameState()).regions[0]!.entries[0]!;
        expect(e.name).toBe(ENEMY_REGISTRY['quay-crab'].name);
        expect(e.description).toBe(ENEMY_REGISTRY['quay-crab'].description);
        expect(e.portraitAsset).toBe(ENEMY_REGISTRY['quay-crab'].portraitAsset);
    });

    it('the table matches the foes the maps place, by region', () => {
        const slugs = (r: Record<string, { slug: string }>) => new Set(Object.values(r).map(f => f.slug));
        const bwPlaced = new Set([
            ...slugs(BW_ENCOUNTER_FOES),
            ...Object.values(BW_ELITE_DRAWS).flat().map(f => f.slug),
            'saint-beneath',
        ]);
        const table = (id: string) => new Set<string>(BESTIARY_REGIONS.find(r => r.id === id)!.foes.map(f => f.slug));
        expect(table('breakwater')).toEqual(bwPlaced);
        expect(table('charcoal-wood')).toEqual(new Set([
            ...slugs(CW_ENCOUNTER_FOES), ...Object.values(CW_ELITE_DRAWS).flat().map(f => f.slug),
        ]));
        expect(table('beacon-crags')).toEqual(new Set([
            ...slugs(BC_ENCOUNTER_FOES), ...Object.values(BC_ELITE_DRAWS).flat().map(f => f.slug),
        ]));
        expect(table('lantern-deep')).toEqual(new Set([
            ...slugs(LD_ENCOUNTER_FOES),
            ...Object.values(LD_ELITE_DRAWS).flat().map(f => f.slug),
        ]));
    });

    it('every table slug is in the registry, and the order is normals, elites, boss', () => {
        const rank = { normal: 0, elite: 1, boss: 2 };
        for (const r of BESTIARY_REGIONS) {
            const ranks = r.foes.map(f => rank[f.rank]);
            expect(ranks).toEqual([...ranks].sort());
            for (const f of r.foes) expect(ENEMY_REGISTRY[f.slug]).toBeDefined();
        }
    });

    it('each Breakwater foe names the places its nodes sit at, in map order', () => {
        const bw = selectBestiary(createNewGameState()).regions[0]!;
        const places = (slug: string) => bw.entries.find(e => e.slug === slug)!.places;
        expect(places('quay-crab')).toEqual(['Gallows crossroads', 'Crane quay', 'South fork']);
        expect(places('cave-choir')).toEqual(['Sea cave']);
        expect(places('wreckmaster')).toEqual(['Keep causeway']);
        expect(places('saint-beneath')).toEqual(['Sea keep']);
        for (const e of bw.entries) expect(e.places.length).toBeGreaterThan(0);
    });

    it('sums the regions, a foe placed in several counted in each, and carries both stories', () => {
        const b = selectBestiary(withCodex({ foes: { 'float-eye': { met: 1, spared: 0, felled: 1 }, 'quay-crab': { met: 1, spared: 0, felled: 0 } } }));
        const holds = BESTIARY_REGIONS.filter(r => r.foes.some(f => f.slug === 'float-eye')).length;
        expect(holds).toBeGreaterThan(1);
        expect(b).toMatchObject({ seen: holds + 1, beaten: holds, total: BESTIARY_REGIONS.reduce((n, r) => n + r.foes.length, 0) });
        expect(b.regions.map(r => r.locked)).toEqual(BESTIARY_REGIONS.map(r => r.foes.length === 0));
        const crab = b.regions[0]!.entries[0]!;
        expect([crab.story, crab.mercyStory]).toEqual([ENEMY_REGISTRY['quay-crab'].journalEntry, ENEMY_REGISTRY['quay-crab'].mercyEntry]);
        expect(crab.story).toBeTruthy();
    });

    it('a placeholder region names itself as the place', () => {
        const cw = selectBestiary(createNewGameState()).regions[1]!;
        expect(cw.entries[0]!.places).toEqual(['Charcoal Wood']);
    });
});
