/**
 * Guard for the footgun `font-width-estimates-stale`.
 *
 * Several presenters and components size text from a per-glyph width ("em")
 * they measured once, for the face the text used then. When a text role moves
 * to a new face the estimate keeps its old number, its fit test still passes
 * (it only checks itself), and the real face runs wider. This test reads the
 * advance widths out of the real font files and fails when an estimate no
 * longer covers the face its text is set in.
 *
 * Three ways to fail, each naming the site:
 *  - an estimate is under the mean advance of its glyph class on its face and
 *    is not on STALE (remeasure it, then re-run);
 *  - a site on STALE now covers its face (take it off, so the list only
 *    shrinks, like PARKED_FOR_T in `paid-line.fit.engine.test.ts`);
 *  - a `*_EM` constant or `*Em()` function appears in the app with no row in
 *    SITES (register it, naming the face and glyphs it sizes).
 *
 * "Covers" means the estimate is at least the mean advance of the glyph class
 * (capitals, lowercase, digits) per em: the old numbers were measured as a
 * mean plus a little slack, and a max would flag every wide letter.
 */

import { describe, expect, it } from '@jest/globals';
import fs from 'node:fs';
import path from 'node:path';

import { TYPE_ROLES, type TypeRoleId } from '@/theme/axm';
import { CAPS_EM, SERIF_EM, SPACE_EM } from '@/state/presenters/paid-line.engine';
import { GOTHIC_CAP_EM, effectGlyphEm } from '@/components/hazard/HazardCard';
import { DIGIT_EM, PLUS_EM } from '@/components/hazard/hand/HandMarks';
import { STRIP_MONO_EM } from '@/components/hazard/RouteSelect';
import { advanceEm, faceFor, type Face } from '@/test-utils/fontAdvance';

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const CAPS_DIGITS = `${UPPER}0123456789+-`;

interface Site {
    /** `file: name`, the key STALE uses. */
    id: string;
    /** The `TYPE_ROLES` job the text is styled with. */
    role: TypeRoleId;
    /** The glyphs the estimate stands for. */
    glyphs: string;
    /** The estimate, em per px of size. */
    estimate: (ch: string) => number;
}

const SITES: readonly Site[] = [
    { id: 'paid-line.engine: CAPS_EM', role: 'chip', glyphs: UPPER, estimate: () => CAPS_EM },
    { id: 'paid-line.engine: SERIF_EM', role: 'cardRules', glyphs: LOWER, estimate: () => SERIF_EM },
    { id: 'paid-line.engine: SPACE_EM', role: 'cardRules', glyphs: ' ', estimate: () => SPACE_EM },
    { id: 'HazardCard: GOTHIC_CAP_EM', role: 'title', glyphs: UPPER, estimate: () => GOTHIC_CAP_EM },
    { id: 'HazardCard: effectGlyphEm caps', role: 'chip', glyphs: CAPS_DIGITS, estimate: effectGlyphEm },
    { id: 'HazardCard: effectGlyphEm space', role: 'chip', glyphs: ' ', estimate: effectGlyphEm },
    { id: 'RouteSelect: STRIP_MONO_EM', role: 'count', glyphs: `${UPPER}—`, estimate: () => STRIP_MONO_EM },
    { id: 'HandMarks: DIGIT_EM', role: 'count', glyphs: '0123456789−', estimate: () => DIGIT_EM },
    { id: 'HandMarks: PLUS_EM', role: 'count', glyphs: '0123456789+', estimate: () => PLUS_EM },
];

/**
 * Constants that look like an estimate by name but are not a font's advance:
 * an icon's edge, or a glyph the face lacks (it falls back to a system font
 * this test cannot read).
 */
const NOT_A_FACE_WIDTH: readonly string[] = ['GLYPH_EM', 'LABEL_GLYPH_EM', 'STRIP_DIAMOND_EM'];

/**
 * Sites whose estimate was measured for a face the text has since left (the
 * Bebas / Pirata / JetBrains days) and has not been remeasured. Each is a real
 * misfit today: the face runs wider than the estimate, so the fit check passes
 * while the text overflows or wraps. Remeasure the number, run with a screenshot,
 * and delete the row; the test fails once a listed site covers its face.
 */
const STALE: ReadonlySet<string> = new Set([
    'paid-line.engine: CAPS_EM',
    'paid-line.engine: SERIF_EM',
    'paid-line.engine: SPACE_EM',
    'HazardCard: GOTHIC_CAP_EM',
    'HazardCard: effectGlyphEm caps',
]);

/** The mean advance of the glyphs the face has, em per px. */
function meanAdvance(face: Face, glyphs: string): number {
    const widths = [...glyphs].map(ch => advanceEm(face, ch)).filter((w): w is number => w !== null);
    if (widths.length === 0) throw new Error(`the face has none of ${JSON.stringify(glyphs)}`);
    return widths.reduce((a, b) => a + b, 0) / widths.length;
}

const EPS = 1e-6;

/** What a site's estimate averages over its glyphs. */
function estimateMean(site: Site): number {
    const vals = [...site.glyphs].map(site.estimate);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
}

// ---- the tests --------------------------------------------------------------

describe('font width estimates cover the faces they size (footgun font-width-estimates-stale)', () => {
    it('reads the faces: Uncial Antiqua capitals run wider than half an em', () => {
        // Anchors the reader: a broken parse would pass every site below.
        expect(meanAdvance(faceFor('UncialAntiqua_400Regular'), UPPER)).toBeGreaterThan(0.5);
        expect(advanceEm(faceFor('UncialAntiqua_400Regular'), ' ')).toBeCloseTo(0.25, 2);
    });

    it.each(SITES.map(s => [s.id, s] as const))('%s covers its face unless listed STALE', (id, site) => {
        const face = TYPE_ROLES[site.role].fontFamily;
        const measured = meanAdvance(faceFor(face), site.glyphs);
        const covers = estimateMean(site) + EPS >= measured;
        const note = `${id}: estimate ${estimateMean(site).toFixed(3)} em vs ${face} ${measured.toFixed(3)} em`;
        if (STALE.has(id)) {
            // A listed site is allowed to be short; it is not allowed to be fixed and still listed.
            expect({ id, stillShort: !covers, note }).toEqual({ id, stillShort: true, note });
        } else {
            expect({ id, covers, note }).toEqual({ id, covers: true, note });
        }
    });

    it('every STALE row names a site', () => {
        const ids = new Set(SITES.map(s => s.id));
        expect([...STALE].filter(id => !ids.has(id))).toEqual([]);
    });

    it('every width constant in the app has a row in SITES', () => {
        const root = path.resolve(__dirname, '../../..');
        const found = new Set<string>();
        const walk = (dir: string) => {
            for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
                if (e.name === 'node_modules' || e.name === '__tests__') continue;
                const p = path.join(dir, e.name);
                if (e.isDirectory()) walk(p);
                else if (/\.(ts|tsx)$/.test(e.name) && !/\.test\./.test(e.name)) {
                    const src = fs.readFileSync(p, 'utf8');
                    for (const m of src.matchAll(/\b(?:const|function)\s+([A-Za-z_]*(?:_EM|Em))\b/g)) found.add(`${e.name.replace(/\.tsx?$/, '')}: ${m[1]}`);
                }
            }
        };
        for (const dir of ['state', 'components', 'app', 'theme', 'lib']) {
            const p = path.join(root, dir);
            if (fs.existsSync(p)) walk(p);
        }
        const registered = SITES.map(s => s.id);
        const unregistered = [...found].filter(f => {
            const name = f.split(': ')[1];
            return !NOT_A_FACE_WIDTH.includes(name) && !registered.some(id => id.split(': ')[0] === f.split(': ')[0] && id.includes(name));
        });
        expect(unregistered).toEqual([]);
    });
});
