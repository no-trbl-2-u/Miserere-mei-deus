/**
 * Keyword-registry honesty lints.
 *
 * Mirrors the "no-strike"/pricing lint shape in
 * `axiomancer-mechanics/src/Cards/e2e/curated-library.engine.test.ts`: a
 * source-string / runtime sweep that turns a known failure mode into a
 * permanent regression gate instead of a one-time fix.
 */
import { describe, expect, it } from '@jest/globals';
import { cardLibrary, CARD_SPECIAL_MECHANIC_KINDS } from '@mechanics';

import {
    allRegistryKeywords, keywordForEffect, keywordForMechanic, keywordGloss,
    mechanicKeywordKeys, SYSTEM_GLOSSARY,
} from '@/state/combat/keywords';

describe('keyword registry — KW-1 (no unmapped effect id renders a blank face)', () => {
    it('every effect id any library card applies resolves to a live keyword', () => {
        const unmapped = new Set<string>();
        for (const card of cardLibrary) {
            for (const ce of card.combatEffects ?? []) {
                if (!keywordForEffect(ce.effectId)) unmapped.add(ce.effectId);
            }
        }
        expect([...unmapped].sort()).toEqual([]);
    });
});

describe('keyword registry — KW-3 (no dead references)', () => {
    // No count pin: the keyword vocabulary is growable.

    /**
     * Kinds that deliberately carry NO `MECHANIC_KEYWORD` row.
     *
     * A kind earns a row when the card FACE badges it as a keyword. These
     * speak through the printed paid/free lines instead, so mapping them
     * would badge text the face already says. Grouped by why.
     *
     * This list is half of the KW-2 gate: the union is walked in full, so a
     * NEW mechanic kind fails the test until it is either mapped to a glossed
     * keyword or added here with its reason.
     */
    const KINDS_WITHOUT_MECHANIC_KEYWORD: readonly string[] = [
        // GUARD prints as its own word in the paid summary (GUARD 4), so the
        // badge would double it.
        'guard',
        // DEAL is the one verb that needs no explaining: "Deal 24" is plain
        // English, and the face prints the number in its hero slot rather than
        // badging the word (see `MECHANIC_KEYWORD`'s own note, and
        // `mechanicHeadline`'s `deal` case, which returns a keyword-less
        // headline on purpose).
        'deal',
    ];

    it('every mechanic kind either maps to a glossed keyword or is classified', () => {
        const unresolved: string[] = [];
        const classified = new Set(KINDS_WITHOUT_MECHANIC_KEYWORD);
        for (const kind of CARD_SPECIAL_MECHANIC_KINDS) {
            if (classified.has(kind)) continue;
            const kw = keywordForMechanic(kind);
            if (!kw || !keywordGloss(kw)) unresolved.push(`${kind} → ${kw}`);
        }
        expect(unresolved).toEqual([]);
    });

    it('the classification list holds no kind that left the union', () => {
        const live = new Set<string>(CARD_SPECIAL_MECHANIC_KINDS);
        expect(KINDS_WITHOUT_MECHANIC_KEYWORD.filter((k) => !live.has(k))).toEqual([]);
    });

    it('no mechanic mapping points at a kind the engine does not have', () => {
        // The reverse drift: a keyword row outliving the kind it described.
        const live = new Set<string>(CARD_SPECIAL_MECHANIC_KINDS);
        expect(mechanicKeywordKeys().filter((k) => !live.has(k))).toEqual([]);
    });

    it('the union is walked, not a copy of it', () => {
        // Guards the gate itself: an empty or truncated enumeration would make
        // every assertion above pass vacuously. The union holds only the verbs
        // a live card prints.
        expect([...CARD_SPECIAL_MECHANIC_KINDS].sort()).toEqual(['deal', 'guard']);
    });

    it('the 2026-09-28 purge removed PIERCE, RIPOSTE and FORETELL from the glossary', () => {
        // None of the three has a live carrier; their engine mechanics stay.
        const stillPresent = ['Pierce', 'Riposte', 'Foretell'].filter((k) => keywordGloss(k) !== null);
        expect(stillPresent).toEqual([]);
        expect(keywordForMechanic('foretell')).toBeNull();
        expect(keywordForEffect('buff_accuracy_up')).toBeNull();
    });

    it('retired keywords (BARRIER, CONJURE, PERORATION, TRANSMUTE, REPRISE) are gone', () => {
        const stillPresent = ['Barrier', 'Conjure', 'Peroration', 'Transmute', 'Reprise']
            .filter(retired => keywordGloss(retired) !== null);
        expect(stillPresent).toEqual([]);
    });
});

// The keyword glosses are T's own wording, pinned word for word by
// `state/__tests__/keywords.definitions.test.ts` (spec 346), so only the
// systems glossary keeps the length cap.
describe('systems glossary — terse defs', () => {
    const sentenceCount = (s: string) => s.split(/[.!?](?:\s+|$)/).filter(t => t.trim().length > 0).length;

    it('every systems-glossary def is at most two short sentences', () => {
        const offenders: string[] = [];
        for (const { term, def } of SYSTEM_GLOSSARY) {
            if (sentenceCount(def) > 2 || def.length > 160) {
                offenders.push(`${term}: ${sentenceCount(def)} sentences / ${def.length} chars`);
            }
        }
        expect(offenders).toEqual([]);
    });
});

describe('keyword registry — card-text grammar (phase 40, 2026-08-23)', () => {
    // The card-text grammar bans the em dash and the semicolon from every
    // authored player-facing string: a clause break is a new sentence, a
    // trigger/consequence label is a colon. Mobile half of the mechanics-side
    // lint in `paid-summary-honesty.engine.test.ts`.
    it('no keyword gloss carries an em dash or a semicolon', () => {
        const offenders: string[] = [];
        for (const kw of allRegistryKeywords()) {
            const gloss = keywordGloss(kw) ?? '';
            if (gloss.includes('—')) offenders.push(`${kw} → em dash`);
            if (gloss.includes(';')) offenders.push(`${kw} → semicolon`);
        }
        expect(offenders).toEqual([]);
    });

    it('no systems-glossary def carries an em dash or a semicolon', () => {
        const offenders: string[] = [];
        for (const { term, def } of SYSTEM_GLOSSARY) {
            if (def.includes('—')) offenders.push(`${term} → em dash`);
            if (def.includes(';')) offenders.push(`${term} → semicolon`);
        }
        expect(offenders).toEqual([]);
    });

    it('no keyword gloss or systems-glossary def says "the enemy" (fixed vocabulary: "the foe")', () => {
        const offenders: string[] = [];
        for (const kw of allRegistryKeywords()) {
            if (/\benemy\b/i.test(keywordGloss(kw) ?? '')) offenders.push(`gloss:${kw}`);
        }
        for (const { term, def } of SYSTEM_GLOSSARY) {
            if (/\benemy\b/i.test(def)) offenders.push(`system:${term}`);
        }
        expect(offenders).toEqual([]);
    });
});
