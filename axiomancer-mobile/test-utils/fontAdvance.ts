/**
 * How wide a string draws in the app's own faces, read from the font files the
 * app ships: a minimal TrueType reader (cmap format 4 and hmtx). Jest lays no
 * text out, so a test that must know whether words fit measures them here.
 */

import fs from 'node:fs';
import path from 'node:path';

/** Faces by the `fontFamily` string the theme uses: the package and file that ship it. */
const FACE_FILES: Readonly<Record<string, string>> = {
    UncialAntiqua_400Regular: '@expo-google-fonts/uncial-antiqua/400Regular/UncialAntiqua_400Regular.ttf',
    Rosarivo_400Regular: '@expo-google-fonts/rosarivo/400Regular/Rosarivo_400Regular.ttf',
    Grenze_400Regular: '@expo-google-fonts/grenze/400Regular/Grenze_400Regular.ttf',
    Fondamento_400Regular: '@expo-google-fonts/fondamento/400Regular/Fondamento_400Regular.ttf',
};

export interface Face { buf: Buffer; unitsPerEm: number; hmtx: number; metrics: number; cmap: number }

function resolveFile(rel: string): string {
    let dir = __dirname;
    for (let i = 0; i < 8; i++) {
        const p = path.join(dir, 'node_modules', rel);
        if (fs.existsSync(p)) return p;
        dir = path.dirname(dir);
    }
    throw new Error(`font file not found: ${rel}`);
}

function loadFace(rel: string): Face {
    const buf = fs.readFileSync(resolveFile(rel));
    const tables: Record<string, number> = {};
    const count = buf.readUInt16BE(4);
    for (let i = 0; i < count; i++) {
        const at = 12 + i * 16;
        tables[buf.toString('ascii', at, at + 4)] = buf.readUInt32BE(at + 8);
    }
    const cmapAt = tables.cmap;
    let cmap = -1;
    for (let i = 0; i < buf.readUInt16BE(cmapAt + 2); i++) {
        const platform = buf.readUInt16BE(cmapAt + 4 + i * 8);
        const encoding = buf.readUInt16BE(cmapAt + 6 + i * 8);
        const at = cmapAt + buf.readUInt32BE(cmapAt + 8 + i * 8);
        if ((platform === 3 && encoding === 1 || platform === 0) && buf.readUInt16BE(at) === 4) cmap = at;
    }
    if (cmap < 0) throw new Error(`no format 4 cmap in ${rel}`);
    return {
        buf, cmap, hmtx: tables.hmtx,
        unitsPerEm: buf.readUInt16BE(tables.head + 18),
        metrics: buf.readUInt16BE(tables.hhea + 34),
    };
}

/** The advance of `ch` in em, or null when the face has no glyph for it. */
export function advanceEm(face: Face, ch: string): number | null {
    const { buf, cmap } = face;
    const cp = ch.codePointAt(0)!;
    const segs = buf.readUInt16BE(cmap + 6) / 2;
    const ends = cmap + 14;
    const starts = ends + segs * 2 + 2;
    const deltas = starts + segs * 2;
    const ranges = deltas + segs * 2;
    let glyph = 0;
    for (let i = 0; i < segs; i++) {
        if (cp > buf.readUInt16BE(ends + i * 2)) continue;
        const start = buf.readUInt16BE(starts + i * 2);
        if (cp < start) break;
        const delta = buf.readInt16BE(deltas + i * 2);
        const range = buf.readUInt16BE(ranges + i * 2);
        glyph = range === 0
            ? (cp + delta) & 0xffff
            : ((buf.readUInt16BE(ranges + i * 2 + range + (cp - start) * 2) + delta) & 0xffff);
        break;
    }
    if (glyph === 0) return null;
    return buf.readUInt16BE(face.hmtx + Math.min(glyph, face.metrics - 1) * 4) / face.unitsPerEm;
}

const faces = new Map<string, Face>();
/** The face behind a theme `fontFamily`. */
export function faceFor(name: string): Face {
    if (!faces.has(name)) {
        const rel = FACE_FILES[name];
        if (!rel) throw new Error(`teach FACE_FILES where ${name} lives`);
        faces.set(name, loadFace(rel));
    }
    return faces.get(name)!;
}

/** What a glyph the face lacks is taken to measure: a system symbol or emoji, em per px. */
const FALLBACK_EM = 1.4;

/** The width of `text` on one line at `size`, in points, with no kerning. */
export function textWidth(fontFamily: string, text: string, size: number): number {
    const face = faceFor(fontFamily);
    return [...text].reduce((w, ch) => w + (advanceEm(face, ch) ?? FALLBACK_EM), 0) * size;
}
