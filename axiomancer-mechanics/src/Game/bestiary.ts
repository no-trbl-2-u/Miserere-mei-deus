/**
 * The bestiary: the foes ledger's read side. `selectBestiary(state)` lists every
 * foe a map places, grouped by region, in a fixed number order, with the
 * player's standing with each (unmet, met or beaten; the story told; the
 * mercy story told). The numbers are the table below: a foe's number is its
 * position in its region's list, fixed in data, so a later foe is appended and
 * never renumbers an earlier one. The tallies are `codex.foes`
 * (`foes-ledger.ts`); the prose is `Enemy.journalEntry` and `Enemy.mercyEntry`.
 *
 * Only foes a map places are listed (T, 2026-12-09). The table is checked
 * against the maps' own foe tables by `bestiary.test.ts`, so a foe a map gains
 * or loses fails there until the table follows it.
 */

import { ENEMY_REGISTRY } from '../Enemy/enemy.library';
import type { EnemySlug } from '../Enemy/enemy.library';
import { foeTally } from './foes-ledger';
import { BREAKWATER_CHAPTER_KINDS, BW_ELITE_DRAWS, BW_ENCOUNTER_FOES } from '../World/MapEvents/content';
import type { FoeTally, GameState } from './types';

/** The region ids: the four Act 1 maps, by their map name. */
export type RegionId = 'breakwater' | 'charcoal-wood' | 'beacon-crags' | 'lantern-deep';

/** A foe's rank in the grid: a pip on `elite` and `boss`. */
export type BestiaryRank = 'normal' | 'elite' | 'boss';

/** What the player knows of a foe: never met, met, or beaten (spared or felled at least once). */
export type BestiaryState = 'unmet' | 'met' | 'beaten';

/** One numbered foe of a region. */
export interface BestiaryEntry {
    /** 1-based, fixed in `BESTIARY_REGIONS`; the entry's `No. 001` is this padded to three digits. */
    number: number;
    slug: EnemySlug;
    /** The foe's display name; the caller shows `???` while `state` is `unmet`. */
    name: string;
    rank: BestiaryRank;
    state: BestiaryState;
    /** Met, spared and felled counts across every run. */
    tally: FoeTally;
    /** Shown once `state` is not `unmet`. */
    description: string;
    /**
     * Where the map places the foe: the place names of its nodes in map order
     * (the Breakwater's), or the region's own name while the region's table is
     * a placeholder. Shown once the foe is met.
     */
    places: string[];
    /** `Enemy.portraitAsset`; undefined draws a plain silhouette. Drawn dark while `state` is `unmet`. */
    portraitAsset: string | undefined;
    /** True once beaten either way (`spared + felled > 0`): `story` may be shown. */
    storyTold: boolean;
    /** True once spared (`spared > 0`): `mercyStory` may be shown. */
    mercyStoryTold: boolean;
    /** `Enemy.journalEntry`, returned whether or not told; the caller gates it on `storyTold`. */
    story: { id: string; title: string; body: string } | undefined;
    /** `Enemy.mercyEntry`, returned whether or not told; undefined for a foe with none (it cannot be spared). Gate on `mercyStoryTold`. */
    mercyStory: { id: string; title: string; body: string } | undefined;
}

/** One region: its foes in number order and its counts. */
export interface BestiaryRegion {
    id: RegionId;
    name: string;
    /** True when the region has no foe placed: show it locked. */
    locked: boolean;
    entries: BestiaryEntry[];
    /** Foes met or beaten (`state` not `unmet`). */
    seen: number;
    /** Foes beaten either way. */
    beaten: number;
    /** `entries.length`. */
    total: number;
}

/** The whole ledger: the regions in map order and the totals across them. */
export interface Bestiary {
    regions: BestiaryRegion[];
    /** Entries seen, summed over regions (a foe placed in two regions counts in each). */
    seen: number;
    beaten: number;
    total: number;
}

/**
 * The fixed numbers: each region's foes in the order the map meets them
 * (normals, then elites, then the boss); index + 1 is the foe's number.
 * Append only.
 */
export const BESTIARY_REGIONS: ReadonlyArray<{
    id: RegionId;
    name: string;
    foes: ReadonlyArray<{ slug: EnemySlug; rank: BestiaryRank }>;
}> = [
    {
        id: 'breakwater', name: 'Breakwater',
        foes: [
            { slug: 'quay-crab', rank: 'normal' },
            { slug: 'coralback', rank: 'normal' },
            { slug: 'net-mender', rank: 'normal' },
            { slug: 'brine-widow', rank: 'normal' },
            { slug: 'bilge-stalker', rank: 'normal' },
            { slug: 'cave-choir', rank: 'elite' },
            { slug: 'tithe-collector', rank: 'elite' },
            { slug: 'saltwick-swarm', rank: 'elite' },
            { slug: 'lamplighter', rank: 'elite' },
            { slug: 'wrecker', rank: 'elite' },
            { slug: 'wreckmaster', rank: 'elite' },
            { slug: 'tide-gate', rank: 'elite' },
            { slug: 'saint-beneath', rank: 'boss' },
        ],
    },
    {
        id: 'charcoal-wood', name: 'Charcoal Wood',
        foes: [
            { slug: 'float-eye', rank: 'normal' },
            { slug: 'gallows-crow', rank: 'normal' },
            { slug: 'smokehouse-gutter', rank: 'normal' },
            { slug: 'night-seller', rank: 'normal' },
            { slug: 'green-jelly', rank: 'elite' },
            { slug: 'root-wife', rank: 'elite' },
            { slug: 'collier', rank: 'boss' },
        ],
    },
    {
        id: 'beacon-crags', name: 'Beacon Crags',
        foes: [
            { slug: 'float-eye', rank: 'normal' },
            { slug: 'toll-keeper', rank: 'normal' },
            { slug: 'crane-hook', rank: 'normal' },
            { slug: 'rimed-climber', rank: 'normal' },
            { slug: 'green-jelly', rank: 'elite' },
            { slug: 'lightless-brother', rank: 'elite' },
            { slug: 'death-beholder', rank: 'boss' },
        ],
    },
    {
        id: 'lantern-deep', name: 'Lantern Deep',
        foes: [
            { slug: 'float-eye', rank: 'normal' },
            { slug: 'lamprey-knot', rank: 'normal' },
            { slug: 'wreck-picker', rank: 'normal' },
            { slug: 'curfew-ringer', rank: 'normal' },
            { slug: 'tallyman', rank: 'normal' },
            { slug: 'green-jelly', rank: 'elite' },
            { slug: 'lampwright', rank: 'elite' },
            { slug: 'death-beholder', rank: 'boss' },
        ],
    },
];

/** The Breakwater's place names that field `slug`, in the node list's order. */
function breakwaterPlaces(slug: EnemySlug): string[] {
    const placed = (nodeId: string): boolean =>
        BW_ENCOUNTER_FOES[nodeId]?.slug === slug
        || (BW_ELITE_DRAWS[nodeId] ?? []).some(f => f.slug === slug)
        || (nodeId === 'bw-k2' && slug === 'saint-beneath');
    return Object.entries(BREAKWATER_CHAPTER_KINDS).filter(([id]) => placed(id)).map(([, v]) => v.place);
}

function placesOf(regionId: RegionId, regionName: string, slug: EnemySlug): string[] {
    if (regionId !== 'breakwater') return [regionName];
    const places = breakwaterPlaces(slug);
    return places.length > 0 ? places : [regionName];
}

function entryOf(
    state: Pick<GameState, 'codex'>, region: { id: RegionId; name: string }, number: number, slug: EnemySlug, rank: BestiaryRank,
): BestiaryEntry {
    const enemy = ENEMY_REGISTRY[slug];
    const tally = foeTally(state, slug);
    const beaten = tally.spared + tally.felled > 0;
    return {
        number,
        slug,
        name: enemy.name,
        rank,
        state: beaten ? 'beaten' : tally.met > 0 ? 'met' : 'unmet',
        tally,
        description: enemy.description,
        places: placesOf(region.id, region.name, slug),
        portraitAsset: enemy.portraitAsset,
        storyTold: beaten,
        mercyStoryTold: tally.spared > 0,
        story: enemy.journalEntry,
        mercyStory: enemy.mercyEntry,
    };
}

/** The foes ledger as the player stands: every placed foe by region, in number order. */
export function selectBestiary(state: Pick<GameState, 'codex'>): Bestiary {
    const regions = BESTIARY_REGIONS.map((r): BestiaryRegion => {
        const entries = r.foes.map((f, i) => entryOf(state, r, i + 1, f.slug, f.rank));
        return {
            id: r.id,
            name: r.name,
            locked: entries.length === 0,
            entries,
            seen: entries.filter(e => e.state !== 'unmet').length,
            beaten: entries.filter(e => e.state === 'beaten').length,
            total: entries.length,
        };
    });
    const sum = (f: (r: BestiaryRegion) => number) => regions.reduce((n, r) => n + f(r), 0);
    return { regions, seen: sum(r => r.seen), beaten: sum(r => r.beaten), total: sum(r => r.total) };
}
