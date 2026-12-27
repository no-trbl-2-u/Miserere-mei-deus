/**
 * Guard for the footgun `boon-copy-names-conviction`: a BOON face powers its
 * card, and what it also pays is whatever the worn weapon's special sets, so no
 * string the forge or the keyword glossary shows may pair a BOON with a fixed
 * Conviction payload. The weapon's own payload is worded by `specialFaceText`.
 */

// guard-test: pins the forge copy as it already reads; it passes on the base because the footgun is not yet present, so it guards against a regression.

import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { blacksmithFaceA11y, blacksmithHolesA11y, blacksmithTradeA11y } from '../blacksmith.copy';
import { specialFaceText } from '../equipment-effect-line';

const STATE = join(__dirname, '..', '..');
const FORGE_SOURCES = [
    join(STATE, 'presenters', 'blacksmith.engine.ts'),
    join(STATE, 'presenters', 'blacksmith.copy.ts'),
    join(STATE, 'combat', 'keywords.ts'),
    join(STATE, '..', 'app', 'blacksmith', 'index.tsx'),
];

const LITERAL = /(["'`])((?:\\.|(?!\1).)*)\1/g;

function namesBoonAndConviction(text: string): boolean {
    return /boon/i.test(text) && /conviction/i.test(text);
}

describe('boon-copy-names-conviction guard', () => {
    it.each(FORGE_SOURCES)('no string literal in %s pairs a BOON with Conviction', (file) => {
        const offenders: string[] = [];
        for (const line of readFileSync(file, 'utf8').split('\n')) {
            if (/^\s*(\/\/|\*|\/\*)/.test(line)) continue;
            for (const m of line.matchAll(LITERAL)) {
                if (namesBoonAndConviction(m[2])) offenders.push(m[2]);
            }
        }
        expect(offenders).toEqual([]);
    });

    it('the read-aloud forge copy never names a Conviction payload for a BOON', () => {
        const lines = [
            blacksmithTradeA11y('temper', 3, false),
            blacksmithTradeA11y('hone', 3, true),
            blacksmithHolesA11y(1, 2),
            blacksmithFaceA11y({ die: 'red', place: 1, kind: 'BOON', work: 'temper', price: 3, nailed: false, reason: '' }),
            blacksmithFaceA11y({ die: 'red', place: 2, kind: 'BOON', work: null, price: 0, nailed: true, reason: '' }),
        ];
        for (const line of lines) expect(namesBoonAndConviction(line)).toBe(false);
    });

    it('a special face with no weapon payload says it only powers its card', () => {
        expect(specialFaceText(null)).toBe('No weapon special worn: this face only powers its card.');
    });
});
