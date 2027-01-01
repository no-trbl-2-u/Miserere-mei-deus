/**
 * The theme registry: everything a look of the game needs, as data, once per
 * theme. Broken slate is the one look; the five themes are five stones and
 * lights for it. A component never names a theme, a stone or a colour here: it
 * asks `theme/slate.tsx` (`useTheme`, `useInks`, `useGround`, ...).
 *
 * To add a theme: one entry in `THEMES`, its id in `ThemeId` and `THEME_ORDER`,
 * and one art set in `assets/images/slate/`. `themes.test.ts` fails on a field
 * left out and on an ink that cannot be read on its stone or ground.
 *
 * Every faded ink is the opaque colour the eye gets, so it can be measured:
 * never fade slate words with `opacity`.
 */

import { OLD_MARKERS, STONES, type Stone } from '@/assets/images/slate';
import { mixHex } from './palette';

export type ThemeId = 'slate-on-paper' | 'old-colors' | 'night-sea' | 'colored-light' | 'pale-stone';

/** The order the themes are offered in, the default first. */
export const THEME_ORDER: readonly ThemeId[] = ['slate-on-paper', 'old-colors', 'night-sea', 'colored-light', 'pale-stone'];

export const DEFAULT_THEME: ThemeId = 'slate-on-paper';

/** A new key on purpose: a saved choice of the old colour themes is never read. */
export const THEME_KEY = '@axiomancer/theme:v2';

/**
 * What kind of place a screen is, for its ground and its light: `map` (the map
 * and travel), `fight`, `reward` (rewards, level up and the endings), `people`
 * (dialogue, quests, villages and rests), and `other` for the rest.
 */
export type ScreenKind = 'map' | 'fight' | 'reward' | 'people' | 'other';
export const SCREEN_KINDS: readonly ScreenKind[] = ['map', 'fight', 'reward', 'people', 'other'];

/** The kinds of map node a marker stands for: the presenter's `NodeType` names. */
export const MARKER_KINDS = [
    'quest', 'boss', 'elite', 'encounter', 'hazard', 'rest', 'treasure', 'village', 'story', 'door', 'start', 'waypoint', 'current',
] as const;
export type MarkerKind = (typeof MARKER_KINDS)[number];

/** The inks for words on one surface. */
export interface Inks {
    /** Screen titles, section heads, and place, foe and speaker names. */
    title: string;
    /** Everything else that is read. */
    words: string;
    /** A second line, and the words of a refused action. Opaque, and readable. */
    quiet: string;
    /** A thin rule between rows. Never words. */
    line: string;
}

export interface Marker {
    /** The painted marker, a `require()` of an image. */
    art: number;
    /** The glyph's colour on it. */
    ink: string;
}

export interface Theme {
    id: ThemeId;
    /** The name a player sees. */
    name: string;
    /** Which painted set the pieces come from, and the colours it was painted in. */
    stone: { set: Stone; face: string; edge: string; bevel: string };
    /** The flat colour behind a screen. */
    ground: Readonly<Record<ScreenKind, string>>;
    /** The colour washed over a place's painting or engraving. */
    light: Readonly<Record<ScreenKind, string>>;
    /** The map's own plate: `wash` null keeps its sepia; `dim` is how much of its light is taken away. */
    map: { wash: string | null; dim: number };
    /** Words on a stone piece, and words straight on the ground. They differ in Pale stone. */
    inks: { stone: Inks; ground: Inks };
    /** "Tap this" or "you are here", and nothing else. A fill, never an ink: it cannot be read on pale stone. */
    gold: { fill: string; pressed: string; ink: string };
    /** A yes button that cannot be pressed now: it keeps its place and loses its gold. */
    refused: { fill: string; ink: string };
    markers: {
        plain: Marker;
        /** The goal, the current tab and the picked filter. */
        gold: Marker;
        kinds: Readonly<Record<MarkerKind, Marker>>;
    };
    bars: { foe: string; player: string; xp: string; track: string };
}

const BONE = '#f2e9d8';
const PARCHMENT = '#ece0c8';
const COAL = '#17130a';
const GOLD = '#e7b04c';
const TRACK = '#0b0d10';
const VITAE = '#d8503f';
const XP = '#d9cdb2';
/** A colour blend with a plain grey takes the hue out and leaves the light. */
const GREY = '#8a8a8a';

const everywhere = (hex: string): Record<ScreenKind, string> => ({ map: hex, fight: hex, reward: hex, people: hex, other: hex });

/** The inks for `words` on `surface`; `title` only where titles differ. */
function inksOn(surface: string, words: string, title = words): Inks {
    return { title, words, quiet: mixHex(words, surface, 0.2), line: mixHex(words, surface, 0.78) };
}

const goldOf = (fill: string): Theme['gold'] => ({ fill, pressed: mixHex(fill, COAL, 0.2), ink: COAL });

/** The same stone for every kind of node, as all themes but Old colors have it. */
function oneStone(plain: Marker): Record<MarkerKind, Marker> {
    return Object.fromEntries(MARKER_KINDS.map((kind) => [kind, plain])) as Record<MarkerKind, Marker>;
}

/** The parts all themes paint alike, from the stone, its ground and its words. */
function slate(spec: {
    set: Stone; face: string; edge: string; bevel: string;
    ground: Record<ScreenKind, string>;
    onStone: string; titleOnStone?: string; onGround: string;
    gold: string;
}): Pick<Theme, 'stone' | 'ground' | 'inks' | 'gold' | 'refused' | 'markers'> {
    const { set, face, edge, bevel, ground, onStone, titleOnStone, onGround, gold } = spec;
    const plain: Marker = { art: STONES[set]['k5-marker'], ink: onStone };
    const refused = mixHex(ground.other, onGround, 0.12);
    return {
        stone: { set, face, edge, bevel },
        ground,
        inks: { stone: inksOn(face, onStone, titleOnStone), ground: inksOn(ground.other, onGround) },
        gold: goldOf(gold),
        refused: { fill: refused, ink: mixHex(onGround, refused, 0.3) },
        markers: { plain, gold: { art: STONES[set]['k5-marker-gold'], ink: COAL }, kinds: oneStone(plain) },
    };
}

const PAPER_STONE = { set: 'paper', face: '#3d4652', edge: '#7c8794', bevel: '#171b21', onStone: BONE, onGround: BONE, gold: GOLD } as const;
const BARS: Theme['bars'] = { foe: VITAE, player: VITAE, xp: XP, track: TRACK };

const old = slate({
    set: 'old', face: '#4a3a2a', edge: '#b08d56', bevel: '#1c140d',
    ground: everywhere('#120d08'), onStone: PARCHMENT, onGround: PARCHMENT, gold: '#dcb04a',
});

export const THEMES: Readonly<Record<ThemeId, Theme>> = {
    'slate-on-paper': {
        id: 'slate-on-paper',
        name: 'Slate on paper',
        ...slate({ ...PAPER_STONE, ground: everywhere('#1f1810') }),
        light: everywhere('#6e5f48'),
        map: { wash: null, dim: 0 },
        bars: BARS,
    },
    'old-colors': {
        id: 'old-colors',
        name: 'Old colors',
        ...old,
        light: everywhere('#75583a'),
        map: { wash: null, dim: 0 },
        // Each kind of node keeps the colour it wears on the map today.
        markers: {
            ...old.markers,
            kinds: {
                quest: old.markers.gold,
                boss: { art: OLD_MARKERS.blood, ink: COAL },
                elite: { art: OLD_MARKERS.elite, ink: PARCHMENT },
                encounter: { art: OLD_MARKERS.bone, ink: COAL },
                hazard: { art: OLD_MARKERS.rust, ink: PARCHMENT },
                rest: { art: OLD_MARKERS.heal, ink: COAL },
                treasure: { art: OLD_MARKERS.loot, ink: PARCHMENT },
                village: { art: OLD_MARKERS.parchment, ink: COAL },
                story: { art: OLD_MARKERS.story, ink: COAL },
                door: { art: OLD_MARKERS.travel, ink: COAL },
                start: { art: OLD_MARKERS.start, ink: PARCHMENT },
                waypoint: { art: OLD_MARKERS.waypoint, ink: PARCHMENT },
                current: { art: OLD_MARKERS.waypoint, ink: PARCHMENT },
            },
        },
        bars: { ...BARS, foe: '#e05a45', player: '#8fa855' },
    },
    'night-sea': {
        id: 'night-sea',
        name: 'Night sea',
        ...slate({
            set: 'sea', face: '#2a4662', edge: '#6f94b4', bevel: '#0e1a29',
            ground: everywhere('#0b1524'), onStone: BONE, onGround: BONE, gold: GOLD,
        }),
        light: everywhere('#45688a'),
        map: { wash: '#45688a', dim: 0.5 },
        bars: BARS,
    },
    'colored-light': {
        id: 'colored-light',
        name: 'Colored light',
        ...slate({
            ...PAPER_STONE,
            ground: { map: '#0d2422', fight: '#0a2028', reward: '#1c1430', people: '#2b0f0d', other: '#0d2422' },
        }),
        light: { map: '#4a7f74', fight: '#3f7480', reward: '#6d4bb0', people: '#a33a2a', other: '#4a7f74' },
        map: { wash: '#4a7f74', dim: 0.5 },
        bars: BARS,
    },
    'pale-stone': {
        id: 'pale-stone',
        name: 'Pale stone',
        ...slate({
            set: 'pale', face: '#cdc1a6', edge: '#f3ead2', bevel: '#75694f',
            ground: everywhere('#14171b'), onStone: '#1d1811', titleOnStone: '#7a2415', onGround: BONE, gold: GOLD,
        }),
        light: everywhere(GREY),
        map: { wash: GREY, dim: 0.5 },
        bars: BARS,
    },
};

export function isThemeId(value: unknown): value is ThemeId {
    return typeof value === 'string' && Object.prototype.hasOwnProperty.call(THEMES, value);
}
