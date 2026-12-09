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
    /** The route a tap opens (the entry page, 204.5). */
    href: string;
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
        href: `/foes/${e.slug}`,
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
