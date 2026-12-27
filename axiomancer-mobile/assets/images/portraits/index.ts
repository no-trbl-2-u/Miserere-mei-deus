/**
 * Player portrait gallery (temp art).
 *
 * 15 alpha-matted busts/figures. The pilgrim's chosen portrait is stored as a
 * `portrait:<id>` entry in `GameState.flags` (generic string flags, persisted
 * with the save); absent → the hooded Master Thief, the closest match to the
 * old procedural "hooded pilgrim" SVG bust.
 *
 * A new portrait needs one whole figure cut out, 1024 px or more, with no
 * see-through shadows, its pose word below, and
 * `node scripts/bake-portrait-backings.mjs` run after it is added.
 */

import { PORTRAIT_FIGURES, type PortraitFigure } from './figures.generated';

/**
 * How the figure rests in the Character screen's arch: `standing` with its
 * feet at the foot of the arch, `sitting` just above the name, `flying` in the
 * middle.
 */
export type PortraitPose = 'standing' | 'sitting' | 'flying';

export interface PlayerPortraitEntry {
    id: string;
    label: string;
    source: number;
    pose: PortraitPose;
    /** Its measures and its dark backing (`scripts/bake-portrait-backings.mjs`). */
    figure: PortraitFigure;
}

export const PLAYER_PORTRAITS: PlayerPortraitEntry[] = [
    { id: 'master-thief', label: 'The Hooded Pilgrim', source: require('./master-thief.webp'), pose: 'sitting', figure: PORTRAIT_FIGURES['master-thief'] },
    { id: 'bard', label: 'The Bard', source: require('./bard.webp'), pose: 'flying', figure: PORTRAIT_FIGURES['bard'] },
    { id: 'altair-man', label: 'The Knight-Errant', source: require('./altair-man-d.webp'), pose: 'standing', figure: PORTRAIT_FIGURES['altair-man-d'] },
    { id: 'elf-fighter', label: 'The Elf Fighter', source: require('./elf-fighter-d.webp'), pose: 'flying', figure: PORTRAIT_FIGURES['elf-fighter-d'] },
    { id: 'elf-mage-dark', label: 'The Dark Magess', source: require('./elf-mage-dark.webp'), pose: 'standing', figure: PORTRAIT_FIGURES['elf-mage-dark'] },
    { id: 'kunoichi', label: 'The Kunoichi', source: require('./kunoichi-c.webp'), pose: 'standing', figure: PORTRAIT_FIGURES['kunoichi-c'] },
    { id: 'dwarf-lordess', label: 'The Dwarf Lordess', source: require('./dwarf-lordess.webp'), pose: 'standing', figure: PORTRAIT_FIGURES['dwarf-lordess'] },
    { id: 'dwarf-princess', label: 'The Dwarf Princess', source: require('./dwarf-princess.webp'), pose: 'standing', figure: PORTRAIT_FIGURES['dwarf-princess'] },
    { id: 'gignos-cleric', label: 'The Cleric', source: require('./gignos-cleric-a.webp'), pose: 'standing', figure: PORTRAIT_FIGURES['gignos-cleric-a'] },
    { id: 'gignos-male', label: 'The Wanderer', source: require('./gignos-male.webp'), pose: 'standing', figure: PORTRAIT_FIGURES['gignos-male'] },
    { id: 'biwa-houshi', label: 'The Biwa Priest', source: require('./biwa-houshi-1.webp'), pose: 'sitting', figure: PORTRAIT_FIGURES['biwa-houshi-1'] },
    { id: 'paladin-cursed', label: 'The Cursed Paladin', source: require('./paladin-cursed-b.webp'), pose: 'standing', figure: PORTRAIT_FIGURES['paladin-cursed-b'] },
    { id: 'air-elemental-lord', label: 'The Air Elemental Lord', source: require('./air-elemental-lord.webp'), pose: 'flying', figure: PORTRAIT_FIGURES['air-elemental-lord'] },
    { id: 'haniel', label: 'The Haniel', source: require('./haniel-e.webp'), pose: 'flying', figure: PORTRAIT_FIGURES['haniel-e'] },
    { id: 'fairy', label: 'The Fairy', source: require('./fairy.webp'), pose: 'flying', figure: PORTRAIT_FIGURES['fairy'] },
];

export const PORTRAIT_FLAG_PREFIX = 'portrait:';

/** Portrait id currently chosen in the flags list, or null. */
export function portraitIdFromFlags(flags: readonly string[] | undefined): string | null {
    const flag = flags?.find((f) => f.startsWith(PORTRAIT_FLAG_PREFIX));
    return flag ? flag.slice(PORTRAIT_FLAG_PREFIX.length) : null;
}

export function getPlayerPortrait(id: string | null | undefined): PlayerPortraitEntry {
    return PLAYER_PORTRAITS.find((p) => p.id === id) ?? PLAYER_PORTRAITS[0];
}

/** The entry after `id` in gallery order (wraps) — the tap-to-cycle step. */
export function nextPlayerPortrait(id: string | null | undefined): PlayerPortraitEntry {
    const i = PLAYER_PORTRAITS.findIndex((p) => p.id === id);
    return PLAYER_PORTRAITS[(i + 1) % PLAYER_PORTRAITS.length];
}
