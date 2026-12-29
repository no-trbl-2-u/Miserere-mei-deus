/**
 * The letter widths the hand card is sized by are the font files' own.
 */
import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';

import { TYPE_ROLES } from '@/theme/axm';
import { CAPS_WIDTHS, SERIF_WIDTHS } from '@/state/presenters/paid-face-widths';

/** A TrueType file's advance per em for a character: `cmap` format 4, then `hmtx`. */
function advances(file: string): (ch: string) => number {
    const b = readFileSync(file);
    const at: Record<string, number> = {};
    for (let i = 0; i < b.readUInt16BE(4); i++) at[b.toString('latin1', 12 + 16 * i, 16 + 16 * i)] = b.readUInt32BE(20 + 16 * i);
    const cmap = at.cmap!;
    const sub = Array.from({ length: b.readUInt16BE(cmap + 2) }, (_, i) => cmap + b.readUInt32BE(cmap + 8 + 8 * i))
        .find((o) => b.readUInt16BE(o) === 4)!;
    const segs = b.readUInt16BE(sub + 6) / 2;
    const starts = sub + 16 + 2 * segs;
    const glyph = (code: number): number => {
        for (let i = 0; i < segs; i++) {
            if (code > b.readUInt16BE(sub + 14 + 2 * i)) continue;
            const start = b.readUInt16BE(starts + 2 * i);
            if (code < start) return 0;
            const delta = b.readUInt16BE(starts + 2 * segs + 2 * i);
            const rangeAt = starts + 4 * segs + 2 * i;
            const range = b.readUInt16BE(rangeAt);
            const id = range === 0 ? code : b.readUInt16BE(rangeAt + range + 2 * (code - start));
            return id === 0 ? 0 : (id + delta) % 65536;
        }
        return 0;
    };
    const last = b.readUInt16BE(at.hhea! + 34) - 1;
    const em = b.readUInt16BE(at.head! + 18);
    return (ch) => {
        const id = glyph(ch.codePointAt(0)!);
        return id === 0 ? NaN : b.readUInt16BE(at.hmtx! + 4 * Math.min(id, last)) / em;
    };
}

describe('the PAID line letter widths', () => {
    it.each([
        ['capitals', TYPE_ROLES.chip.fontFamily, 'uncial-antiqua/400Regular/UncialAntiqua_400Regular', CAPS_WIDTHS],
        ['serif', TYPE_ROLES.cardRules.fontFamily, 'rosarivo/400Regular/Rosarivo_400Regular', SERIF_WIDTHS],
    ])('the %s are %s', (_name, family, file, widths) => {
        expect(file.endsWith(family)).toBe(true);
        const real = advances(require.resolve(`@expo-google-fonts/${file}.ttf`));
        for (const [ch, w] of Object.entries(widths)) expect([ch, real(ch).toFixed(3)]).toEqual([ch, w.toFixed(3)]);
    });
});
