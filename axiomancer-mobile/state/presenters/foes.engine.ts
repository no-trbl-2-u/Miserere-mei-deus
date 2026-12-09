/**
 * The Foes ledger's presenter: `selectBestiary` (mechanics) shaped for the grid.
 *
 * Built to `docs/research/foes-ledger-ux.md`: four region tabs (a locked one
 * dimmed and tappable), a numbered tile per placed foe, a silhouette and `???`
 * for a foe never met, a felled mark and a spared mark, a rank pip on elites
 * and bosses, a star on a finished region's tab. The reveal gate lives here,
 * never in the component: `selectBestiary` returns every name and story
 * whatever the player has met, so a tile's name is `???` until `state` leaves
 * `unmet`.
 *
 * The screen holds no literal: every line below is a field of the view-model.
 */

import { selectBestiary } from '@mechanics';
import type { Bestiary, BestiaryEntry, BestiaryRank, BestiaryRegion, BestiaryState, GameState, RegionId } from '@mechanics';
import { freezeViewModel } from './freeze';

/** The slice of the game state the ledger reads. */
export type FoesLedgerInput = Pick<GameState, 'codex'> & { readonly world?: { readonly currentMap?: { readonly name?: string } } };

export const FOES_TITLE = 'FOES';
export const FOES_BACK_LABEL = 'BACK';
export const FOES_UNMET_NAME = '???';
export const FOES_LOCKED_LINE = 'Not yet walked.';
export const FOES_ROW_EMPTY_LINE = 'No foe met yet.';
export const FOES_ROW_HINT = 'Open the Foes ledger';

/** The region tabs' short names: four fit 362 px at about 88 px each. */
const TAB_LABELS: Readonly<Record<RegionId, string>> = {
    breakwater: 'BREAKWATER',
    'charcoal-wood': 'CHARCOAL',
    'beacon-crags': 'CRAGS',
    'lantern-deep': 'DEEP',
};

const RANK_LABELS: Readonly<Record<BestiaryRank, string | null>> = { normal: null, elite: 'ELITE', boss: 'BOSS' };

/** `No. 007`: the number padded to three digits. */
export function foeNumberLabel(n: number): string {
    return `No. ${String(n).padStart(3, '0')}`;
}

/** `SEEN 9 / 13 · BEATEN 6`. */
export function foesCountLine(seen: number, total: number, beaten: number): string {
    return `SEEN ${seen} / ${total} · BEATEN ${beaten}`;
}

/** The route a tile opens: the entry page, on the region the tile sits in (three placeholder foes sit in several). */
export function foeEntryHref(slug: string, region: RegionId): string {
    return `${'/foes/[slug]'.replace('[slug]', slug)}?region=${region}`;
}

export interface FoeTileViewModel {
    slug: string;
    number: number;
    /** `No. 003`. */
    numberLabel: string;
    /** The foe's name, or `???` while it is unmet. */
    name: string;
    state: BestiaryState;
    rank: BestiaryRank;
    /** `ELITE`, `BOSS`, or null for a normal foe. */
    rankLabel: string | null;
    /** The portrait key, or undefined when the foe has none (a plain shape is drawn). */
    portraitAsset: string | undefined;
    /** True while unmet: the portrait is drawn as ink on parchment, never in colour. */
    silhouette: boolean;
    /** Felled at least once: the closed-hand mark, in `vellumVictory`. */
    felled: boolean;
    /** Spared at least once: the open-hand mark, in `vellumMercy`. */
    spared: boolean;
    accessibilityLabel: string;
}

export interface FoesRegionViewModel {
    id: RegionId;
    /** Tab text: `BREAKWATER`, `CHARCOAL`, `CRAGS`, `DEEP`. */
    tabLabel: string;
    /** The region's full name. */
    name: string;
    locked: boolean;
    /** True when every foe is beaten, and spared where it can be spared: a star on the tab. */
    finished: boolean;
    /** `BREAKWATER · SEEN 9 / 13 · BEATEN 6`; the locked region's line is its name alone. */
    countLine: string;
    /** Shown in place of the grid when `locked`; empty otherwise. */
    lockedLine: string;
    tiles: ReadonlyArray<FoeTileViewModel>;
    accessibilityLabel: string;
}

export interface FoesLedgerViewModel {
    title: string;
    backLabel: string;
    /** The region the ledger opens on: the player's, else the first. */
    openRegionId: RegionId;
    regions: ReadonlyArray<FoesRegionViewModel>;
    /** `SEEN 9 · BEATEN 6` across the regions, for the heading. */
    totalsLine: string;
}

function tileOf(e: BestiaryEntry): FoeTileViewModel {
    const unmet = e.state === 'unmet';
    const felled = e.tally.felled > 0;
    const spared = e.tally.spared > 0;
    const name = unmet ? FOES_UNMET_NAME : e.name;
    const numberLabel = foeNumberLabel(e.number);
    const told = [felled ? 'felled' : '', spared ? 'spared' : ''].filter(Boolean).join(' and ');
    const status = unmet ? 'not yet met' : told || 'met';
    const rankLabel = RANK_LABELS[e.rank];
    return {
        slug: e.slug,
        number: e.number,
        numberLabel,
        name,
        state: e.state,
        rank: e.rank,
        rankLabel,
        portraitAsset: e.portraitAsset,
        silhouette: unmet,
        felled,
        spared,
        accessibilityLabel: `${numberLabel}, ${unmet ? 'unknown foe' : name}${rankLabel ? `, ${rankLabel.toLowerCase()}` : ''}, ${status}`,
    };
}

/** An entry is finished when beaten, and spared too where a mercy story says it can be. */
function entryFinished(e: BestiaryEntry): boolean {
    return e.storyTold && (e.mercyStory === undefined || e.mercyStoryTold);
}

function regionOf(r: BestiaryRegion): FoesRegionViewModel {
    const tiles = r.entries.map(tileOf);
    const finished = !r.locked && r.entries.length > 0 && r.entries.every(entryFinished);
    const count = foesCountLine(r.seen, r.total, r.beaten);
    return {
        id: r.id,
        tabLabel: TAB_LABELS[r.id],
        name: r.name,
        locked: r.locked,
        finished,
        countLine: r.locked ? r.name.toUpperCase() : `${r.name.toUpperCase()} · ${count}`,
        lockedLine: r.locked ? FOES_LOCKED_LINE : '',
        tiles,
        accessibilityLabel: r.locked
            ? `${r.name}, locked`
            : `${r.name}, seen ${r.seen} of ${r.total}, beaten ${r.beaten}${finished ? ', finished' : ''}`,
    };
}

/** The ledger's view-model over a bestiary; the region the player stands in opens first. */
export function buildFoesLedger(bestiary: Bestiary, currentRegion?: string): FoesLedgerViewModel {
    const regions = bestiary.regions.map(regionOf);
    const open = regions.find((r) => r.id === currentRegion && !r.locked) ?? regions.find((r) => !r.locked) ?? regions[0];
    return freezeViewModel({
        title: FOES_TITLE,
        backLabel: FOES_BACK_LABEL,
        openRegionId: open.id,
        regions,
        totalsLine: `SEEN ${bestiary.seen} · BEATEN ${bestiary.beaten}`,
    }) as FoesLedgerViewModel;
}

/** The ledger as the player stands. */
export function selectFoesLedger(state: FoesLedgerInput): FoesLedgerViewModel {
    return buildFoesLedger(selectBestiary(state), state.world?.currentMap?.name);
}

/** Horizontal travel (points) a swipe needs to change the region, and how much more horizontal than vertical it must be. */
export const SWIPE_MIN_DX = 60;
export const SWIPE_DOMINANCE = 2;

/**
 * The tab a swipe lands on: a left swipe (negative dx) moves right, a right
 * swipe moves left, never past either end. A mostly vertical drag (a scroll)
 * or a short one stays put. Locked tabs are stepped over, since a swipe has no
 * page there to land on.
 */
export function swipeRegionIndex(dx: number, dy: number, index: number, locked: ReadonlyArray<boolean>): number {
    if (Math.abs(dx) < SWIPE_MIN_DX || Math.abs(dx) < Math.abs(dy) * SWIPE_DOMINANCE) return index;
    const step = dx < 0 ? 1 : -1;
    let next = index + step;
    while (next >= 0 && next < locked.length && locked[next]) next += step;
    return next >= 0 && next < locked.length ? next : index;
}

/**
 * The step a swipe on the entry page asks for: +1 (next) for a left swipe,
 * -1 (previous) for a right swipe, 0 for a short or mostly vertical drag.
 */
export function swipeEntryStep(dx: number, dy: number): -1 | 0 | 1 {
    if (Math.abs(dx) < SWIPE_MIN_DX || Math.abs(dx) < Math.abs(dy) * SWIPE_DOMINANCE) return 0;
    return dx < 0 ? 1 : -1;
}

/** One portrait on the journal row's strip. */
export interface FoesRowFoeViewModel {
    slug: string;
    name: string;
    portraitAsset: string | undefined;
}

export interface FoesRowViewModel {
    eyebrow: string;
    /** `SEEN 9 · BEATEN 6`. */
    totalsLine: string;
    /** The last three foes met, newest first; empty before the first meeting. */
    lastMet: ReadonlyArray<FoesRowFoeViewModel>;
    emptyLine: string;
    accessibilityLabel: string;
}

/**
 * The journal tab's FOES row. `order` is the codex's tally keys in the order
 * they were first recorded (the record keeps insertion order), so the last
 * three met are the last three keys of a foe met at least once.
 */
export function buildFoesRow(bestiary: Bestiary, order: ReadonlyArray<string>): FoesRowViewModel {
    const byslug = new Map<string, BestiaryEntry>();
    for (const r of bestiary.regions) for (const e of r.entries) if (!byslug.has(e.slug)) byslug.set(e.slug, e);
    const met = order.filter((slug) => (byslug.get(slug)?.state ?? 'unmet') !== 'unmet');
    const lastMet = met.slice(-3).reverse().map((slug) => {
        const e = byslug.get(slug) as BestiaryEntry;
        return { slug, name: e.name, portraitAsset: e.portraitAsset };
    });
    const totalsLine = `SEEN ${bestiary.seen} · BEATEN ${bestiary.beaten}`;
    return {
        eyebrow: FOES_TITLE,
        totalsLine,
        lastMet,
        emptyLine: FOES_ROW_EMPTY_LINE,
        accessibilityLabel: `${FOES_ROW_HINT}. ${totalsLine}`,
    };
}

export const FOES_UNMET_PLACE_LINE = 'Not yet met.';
export const FOES_NOT_TOLD = 'Not yet told.';
export const FOES_DESCRIPTION_CONDITION = 'Meet it to see it.';
export const FOES_STORY_CONDITION = 'Beat it to hear its story.';
export const FOES_MERCY_CONDITION = 'Spare it to hear the rest.';

/** One paragraph of an entry page: told, or `Not yet told.` and what tells it. */
export interface FoeEntryBlockViewModel {
    /** `DESCRIPTION`, `STORY`, `MERCY`. */
    label: string;
    /** True when the paragraph is shown. */
    told: boolean;
    /** The paragraph, only when earned and written; null otherwise. */
    text: string | null;
    /** `Not yet told.` while there is no paragraph to show; null once shown. */
    notTold: string | null;
    /** What tells it (`Beat it to hear its story.`) while it is not earned; null once earned. */
    condition: string | null;
}

export interface FoeEntryStep {
    slug: string;
    href: string;
    accessibilityLabel: string;
}

export interface FoeEntryViewModel {
    slug: string;
    regionId: RegionId;
    /** `The Breakwater`: the string the arena plate resolver keys on. */
    arenaRegion: string;
    regionName: string;
    number: number;
    /** `No. 002`. */
    numberLabel: string;
    /** `2 / 13`: the entry's place in its region. */
    positionLabel: string;
    /** `No. 002 · 2 / 13`: the heading. */
    heading: string;
    /** The foe's name, or `???` while it is unmet. */
    name: string;
    state: BestiaryState;
    rank: BestiaryRank;
    rankLabel: string | null;
    portraitAsset: string | undefined;
    silhouette: boolean;
    /** `Found at Gallows crossroads, Crane quay and South fork.`, or `Not yet met.` while unmet. */
    placeLine: string;
    description: FoeEntryBlockViewModel;
    story: FoeEntryBlockViewModel;
    /** Null for a foe with no mercy story (it cannot be spared): the page has no mercy block at all. */
    mercy: FoeEntryBlockViewModel | null;
    /** `MET 4 · SPARED 1 · FELLED 2`. */
    tallyLine: string;
    /** The previous entry in the region's number order; null at the first. */
    prev: FoeEntryStep | null;
    next: FoeEntryStep | null;
    backLabel: string;
    accessibilityLabel: string;
}

function joinPlaces(places: ReadonlyArray<string>): string {
    if (places.length <= 1) return places[0] ?? '';
    return `${places.slice(0, -1).join(', ')} and ${places[places.length - 1]}`;
}

function blockOf(label: string, earned: boolean, text: string | undefined, condition: string): FoeEntryBlockViewModel {
    const shown = earned && text !== undefined && text !== '';
    return {
        label,
        told: shown,
        text: shown ? text : null,
        notTold: shown ? null : FOES_NOT_TOLD,
        condition: earned ? null : condition,
    };
}

/** The tally line across every run. */
export function foeTallyLine(t: { met: number; spared: number; felled: number }): string {
    return `MET ${t.met} · SPARED ${t.spared} · FELLED ${t.felled}`;
}

function stepOf(e: BestiaryEntry | undefined, region: RegionId, word: string): FoeEntryStep | null {
    if (!e) return null;
    const name = e.state === 'unmet' ? 'unknown foe' : e.name;
    return { slug: e.slug, href: foeEntryHref(e.slug, region), accessibilityLabel: `${word}: ${foeNumberLabel(e.number)}, ${name}` };
}

/**
 * The entry page's view-model for one foe: every gate lives here. The name is
 * `???` and the place `Not yet met.` while unmet; the description shows once
 * met, the story once beaten, the mercy story once spared; a foe with no
 * mercy story has no mercy block. `regionId` picks the region when a slug is
 * placed in several; without it, or when the foe is not in that region, the
 * first region that lists it. Null for a slug no region lists.
 */
export function buildFoeEntry(bestiary: Bestiary, slug: string, regionId?: string): FoeEntryViewModel | null {
    const listed = (r: BestiaryRegion) => r.entries.some((e) => e.slug === slug);
    const region = bestiary.regions.find((r) => r.id === regionId && listed(r)) ?? bestiary.regions.find(listed);
    if (!region) return null;
    const at = region.entries.findIndex((e) => e.slug === slug);
    const e = region.entries[at] as BestiaryEntry;
    const unmet = e.state === 'unmet';
    const numberLabel = foeNumberLabel(e.number);
    const positionLabel = `${at + 1} / ${region.entries.length}`;
    const rankLabel = RANK_LABELS[e.rank];
    const name = unmet ? FOES_UNMET_NAME : e.name;
    return freezeViewModel({
        slug: e.slug,
        regionId: region.id,
        arenaRegion: `The ${region.name}`,
        regionName: region.name,
        number: e.number,
        numberLabel,
        positionLabel,
        heading: `${numberLabel} · ${positionLabel}`,
        name,
        state: e.state,
        rank: e.rank,
        rankLabel,
        portraitAsset: e.portraitAsset,
        silhouette: unmet,
        placeLine: unmet ? FOES_UNMET_PLACE_LINE : `Found at ${joinPlaces(e.places)}.`,
        description: blockOf('DESCRIPTION', !unmet, e.description, FOES_DESCRIPTION_CONDITION),
        story: blockOf('STORY', e.storyTold, e.story?.body, FOES_STORY_CONDITION),
        mercy: e.mercyStory === undefined ? null : blockOf('MERCY', e.mercyStoryTold, e.mercyStory.body, FOES_MERCY_CONDITION),
        tallyLine: foeTallyLine(e.tally),
        prev: stepOf(region.entries[at - 1], region.id, 'Previous'),
        next: stepOf(region.entries[at + 1], region.id, 'Next'),
        backLabel: FOES_BACK_LABEL,
        accessibilityLabel: `${numberLabel}, ${name}${rankLabel ? `, ${rankLabel.toLowerCase()}` : ''}, ${positionLabel}`,
    }) as FoeEntryViewModel;
}

/** The entry page as the player stands. */
export function selectFoeEntry(state: FoesLedgerInput, slug: string, regionId?: string): FoeEntryViewModel | null {
    return buildFoeEntry(selectBestiary(state), slug, regionId);
}
