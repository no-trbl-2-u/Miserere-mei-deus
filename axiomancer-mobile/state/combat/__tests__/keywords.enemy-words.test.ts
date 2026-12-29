/**
 * The enemy words (phase EN1d): every word a foe's move can carry has a
 * gloss and a glyph silhouette, read from the engine's
 * own list so a new word fails here until it is glossed and drawn.
 */
import { describe, expect, it } from '@jest/globals';

import { ENEMY_KEYWORDS } from '../../../../axiomancer-mechanics/src/Enemy/enemy-keywords';
import * as library from '../../../../axiomancer-mechanics/src/Enemy/enemy.library';
import { keywordGloss, keywordsInText } from '@/state/combat/keywords';
import { glyphShapeFor } from '@/components/combat/glyphShapes';

const title = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1);

describe('the enemy words', () => {
    it('reads the engine list of eleven', () => {
        expect([...ENEMY_KEYWORDS]).toEqual([
            'guard', 'heal', 'scour', 'brittle', 'vulnerable', 'leech', 'tangle', 'seized', 'barnacle', 'shock', 'unbroken',
        ]);
    });

    it('a move line printing SHOCK or UNBROKEN opens their glosses', () => {
        expect(keywordsInText('Drift Apart: GUARD 8. UNBROKEN: SHOCK 1.')).toEqual(['Guard', 'Unbroken', 'Shock']);
    });

    for (const id of ENEMY_KEYWORDS) {
        it(`${id.toUpperCase()} has a gloss and a glyph`, () => {
            const gloss = keywordGloss(title(id));
            expect(gloss).not.toBeNull();
            expect(glyphShapeFor(id)).not.toBeNull();
        });
    }

    it('a foe move line printing a word opens its gloss', () => {
        expect(keywordsInText('Keening: 4 damage and BRITTLE 3.')).toEqual(['Brittle']);
        expect(keywordsInText('Knot Up: GUARD 5 and HEAL 4.')).toEqual(['Guard', 'Heal']);
        expect(keywordsInText('Mend the Net: HEAL 6 and it SCOURs one status off itself.')).toEqual(['Heal', 'Scour']);
        expect(keywordsInText('Net Throw: TANGLE 2 and BARNACLE.')).toEqual(['Tangle', 'Barnacle']);
    });

    it('the word the player reads is SEIZED, never UNDERTOW', () => {
        const lines: string[] = [];
        for (const foe of Object.values(library) as { phases?: { moves: { text: string }[]; danger?: { text: string } }[] }[]) {
            for (const phase of foe?.phases ?? []) {
                for (const m of [...phase.moves, ...(phase.danger ? [phase.danger] : [])]) lines.push(m.text);
            }
        }
        expect(lines.filter((l) => l.includes('SEIZED')).length).toBeGreaterThanOrEqual(3);
        expect(lines.filter((l) => /UNDERTOW/.test(l))).toEqual([]);
        expect(keywordsInText('Hoist: SEIZED, your body die is lifted.')).toEqual(['Seized']);
        expect(keywordGloss('Undertow')).toBeNull();
    });
});
