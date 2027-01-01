/**
 * The theme registry holds five whole themes: no field left out, every ink
 * readable on what it stands on, the map's kinds all covered.
 */

import { describe, expect, it } from '@jest/globals';

import { KIND_TOKEN_COLOR } from '@/components/exploration/KindToken';
import { contrastOf } from '../palette';
import { DEFAULT_THEME, MARKER_KINDS, SCREEN_KINDS, THEMES, THEME_KEY, THEME_ORDER, isThemeId, type Theme } from '../themes';

const INKS = ['title', 'words', 'quiet', 'line'];
const MARKER = ['art', 'ink'];

/** Every field a theme must fill, as paths, written out so a field dropped from the type fails here too. */
const FIELDS: readonly string[] = [
    'id', 'name',
    ...['set', 'face', 'edge', 'bevel'].map((k) => `stone.${k}`),
    ...SCREEN_KINDS.flatMap((s) => [`ground.${s}`, `light.${s}`]),
    'map.wash', 'map.dim',
    ...['stone', 'ground'].flatMap((on) => INKS.map((k) => `inks.${on}.${k}`)),
    'gold.fill', 'gold.pressed', 'gold.ink', 'refused.fill', 'refused.ink',
    ...['plain', 'gold', ...MARKER_KINDS.map((k) => `kinds.${k}`)].flatMap((m) => MARKER.map((k) => `markers.${m}.${k}`)),
    ...['foe', 'player', 'xp', 'track'].map((k) => `bars.${k}`),
];

function paths(node: object, under = ''): string[] {
    return Object.entries(node).flatMap(([key, value]) =>
        value !== null && typeof value === 'object' ? paths(value, `${under}${key}.`) : [`${under}${key}`]);
}
const at = (theme: object, path: string): unknown => path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], theme);
/** A painted image is a `require()`: a number in the app, a stub object under jest. */
const missing = (theme: object): string[] => FIELDS.filter((path) => at(theme, path) === undefined || at(theme, path) === '');

const all = THEME_ORDER.map((id) => [id, THEMES[id]] as const);

describe('the theme registry', () => {
    it('holds the five themes, Slate on paper the default, under its own storage key', () => {
        expect(THEME_ORDER).toEqual(['slate-on-paper', 'old-colors', 'night-sea', 'colored-light', 'pale-stone']);
        expect(Object.keys(THEMES).sort()).toEqual([...THEME_ORDER].sort());
        expect(DEFAULT_THEME).toBe('slate-on-paper');
        expect(THEME_KEY).toBe('@axiomancer/theme:v2');
        expect(isThemeId('ashen-gold')).toBe(false);
        expect(isThemeId('toString')).toBe(false);
    });

    it.each(all)('%s fills every field, and has none this list does not know', (id, theme) => {
        expect(theme.id).toBe(id);
        expect(missing(theme)).toEqual([]);
        const unknown = paths(theme).filter((p) => !FIELDS.some((f) => p === f || p.startsWith(`${f}.`)));
        expect(unknown).toEqual([]);
    });

    it('names the field a theme leaves out', () => {
        const { xp: _xp, ...bars } = THEMES['night-sea'].bars;
        expect(missing({ ...THEMES['night-sea'], bars })).toEqual(['bars.xp']);
        expect(missing({ ...THEMES['night-sea'], light: {} })).toEqual(SCREEN_KINDS.map((s) => `light.${s}`));
    });

    it('marks every kind of node the map draws', () => {
        expect([...MARKER_KINDS].sort()).toEqual(Object.keys(KIND_TOKEN_COLOR).sort());
    });
});

describe('what can be read', () => {
    /** Words at 4.5:1 and bars at 3:1, each with the surface it stands on. */
    const words = (t: Theme): [string, string, string][] => [
        ...(['title', 'words', 'quiet'] as const).map((k): [string, string, string] => [`${k} on stone`, t.inks.stone[k], t.stone.face]),
        ...SCREEN_KINDS.flatMap((s) => (['title', 'words', 'quiet'] as const).map((k): [string, string, string] => [`${k} on the ${s} ground`, t.inks.ground[k], t.ground[s]])),
        ['the yes button', t.gold.ink, t.gold.fill],
        ['the yes button held', t.gold.ink, t.gold.pressed],
        ['the refused button', t.refused.ink, t.refused.fill],
    ];

    it.each(all)('%s: words, faded ones too, at 4.5:1; bars at 3:1 on their track', (_id, theme) => {
        expect(words(theme).filter(([, ink, on]) => contrastOf(ink, on) < 4.5).map(([name]) => name)).toEqual([]);
        for (const kind of ['foe', 'player', 'xp'] as const) expect(contrastOf(theme.bars[kind], theme.bars.track)).toBeGreaterThanOrEqual(3);
    });

    it('Pale stone has dark words on its stone and light words on its ground', () => {
        const { inks, ground, stone } = THEMES['pale-stone'];
        expect(contrastOf(inks.stone.words, ground.other)).toBeLessThan(2);
        expect(contrastOf(inks.ground.words, stone.face)).toBeLessThan(2);
        expect(inks.stone.title).toBe('#7a2415');
    });
});
