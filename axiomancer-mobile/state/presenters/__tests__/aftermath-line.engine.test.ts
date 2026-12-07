/**
 * The aftermath line presenter: the one line a fight's end screen shows.
 * A win by the mercy check (spare, finish, or the felling hit's final-blow
 * variant when there was no check); a defeat the foe's brutal cause line, else
 * the generic cause.
 */

import { describe, expect, it } from '@jest/globals';

import { DEFEAT_CAUSE_LINES } from '@/components/combat/encounter/combat-summary.copy';
import { AFTERMATH_FADE, defeatLineFor, victoryLineFor, type FoeAftermathLines } from '@/state/presenters/aftermath-line.engine';

const FOE: FoeAftermathLines = {
    finalBlowLines: { brutal: 'B', quiet: 'Q', ironic: 'I' },
    mercyLines: { spare: 'SPARE', finish: 'FINISH' },
    causeLines: { brutal: 'CB', broken: 'CK', quiet: 'CQ' },
};

describe('victoryLineFor', () => {
    it('SPARE shows the spare line', () => {
        expect(victoryLineFor(FOE, 'spared', 30)).toBe('SPARE');
    });

    it('FINISH shows the finish line, never the final-blow line', () => {
        expect(victoryLineFor(FOE, 'finished', 30)).toBe('FINISH');
    });

    it('no check shows the final-blow line, the variant the felling hit picks', () => {
        for (const check of [undefined, 'none'] as const) {
            expect(victoryLineFor(FOE, check, 20)).toBe('B');
            expect(victoryLineFor(FOE, check, 99)).toBe('B');
            expect(victoryLineFor(FOE, check, 19)).toBe('Q');
            expect(victoryLineFor(FOE, check, 10)).toBe('Q');
            expect(victoryLineFor(FOE, check, 9)).toBe('I');
            expect(victoryLineFor(FOE, check, undefined)).toBe('I');
        }
    });

    it('a finish with no finish line falls to the final-blow line; a spare with no spare line shows none', () => {
        expect(victoryLineFor({ finalBlowLines: FOE.finalBlowLines }, 'finished', 12)).toBe('Q');
        expect(victoryLineFor({ finalBlowLines: FOE.finalBlowLines }, 'spared', 12)).toBeUndefined();
    });

    it('a foe with no lines shows none', () => {
        expect(victoryLineFor({}, undefined, 30)).toBeUndefined();
        expect(victoryLineFor({}, 'finished', 30)).toBeUndefined();
    });
});

describe('defeatLineFor', () => {
    it('is the foe\'s brutal cause line, whatever the cause', () => {
        expect(defeatLineFor(FOE, 'vitae')).toBe('CB');
        expect(defeatLineFor(FOE, 'turn-limit')).toBe('CB');
        expect(defeatLineFor(FOE, undefined)).toBe('CB');
    });

    it('keeps the generic cause for a foe with none, and none when the cause is unnamed', () => {
        expect(defeatLineFor({}, 'vitae')).toBe(DEFEAT_CAUSE_LINES.vitae);
        expect(defeatLineFor({}, 'turn-limit')).toBe(DEFEAT_CAUSE_LINES['turn-limit']);
        expect(defeatLineFor({}, undefined)).toBe('');
    });
});

describe('the fade', () => {
    it('waits a beat, then runs about a second', () => {
        expect(AFTERMATH_FADE.delayMs).toBeGreaterThan(0);
        expect(AFTERMATH_FADE.durationMs).toBeGreaterThan(AFTERMATH_FADE.delayMs);
    });
});
