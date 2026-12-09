/**
 * Hermetic E2E — the foes ledger's text: every Chapter 1 foe carries its story
 * (`journalEntry`), told once it is beaten, and, when it can be spared, its
 * mercy story (`mercyEntry`), told once it is spared. Each paragraph is one
 * ledger paragraph: 60 to 120 words, no sentence over 40 (the Narrator's
 * ceiling), titled with the foe's name. The Saint Beneath keeps T's J-01 word
 * for word (pinned in `saint-beneath.engine.test.ts`) and, as a
 * boss the mercy check never asks for, has no mercy story.
 *
 * The roster is the Breakwater's region in the foes ledger (`BESTIARY_REGIONS`),
 * so a foe the chapter gains fails here until its paragraphs are written.
 */

import { describe, expect, it } from 'vitest';

import { canAskMercy } from '../../Combat/combat.mercy-check';
import { BESTIARY_REGIONS } from '../../Game/bestiary';
import { ENEMY_REGISTRY } from '../enemy.library';

const MIN_WORDS = 60;
const MAX_WORDS = 120;
const MAX_SENTENCE_WORDS = 40;

const words = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;
const sentences = (s: string): string[] => s.split(/(?<=[.!?])\s+/).map(t => t.trim()).filter(Boolean);

const breakwater = BESTIARY_REGIONS.find(r => r.id === 'breakwater')!;
const chapterOne = breakwater.foes.map(f => f.slug);

/** The Narrator checks every foe paragraph shares. */
function expectNarratorParagraph(label: string, body: string, opts: { capWords: boolean }): void {
    if (opts.capWords) {
        expect(words(body), `${label}: words`).toBeGreaterThanOrEqual(MIN_WORDS);
        expect(words(body), `${label}: words`).toBeLessThanOrEqual(MAX_WORDS);
    }
    for (const s of sentences(body)) {
        expect(words(s), `${label}: "${s.slice(0, 40)}…"`).toBeLessThanOrEqual(MAX_SENTENCE_WORDS);
    }
    expect(body, `${label}: no quotation, exclamation, semicolon or dash`).not.toMatch(/["“”!;—–]|\s-\s/);
}

describe('the Chapter 1 foes\' stories and mercy stories (spec 204, A4)', () => {
    it('the roster is the thirteen the Breakwater places', () => {
        expect(chapterOne).toHaveLength(13);
    });

    it.each(chapterOne)('%s has its story, titled with its name', (slug) => {
        const foe = ENEMY_REGISTRY[slug];
        const story = foe.journalEntry;
        expect(story, `${slug} journalEntry`).toBeDefined();
        expect(story!.title).toBe(foe.name);
        if (slug === 'saint-beneath') {
            // J-01 keeps its id: the codex and the tests already name it.
            expect(story!.id).toBe('codex-saint-beneath');
            // Word for word is pinned in `saint-beneath.engine.test.ts`; here, that it is J-01.
            expect(story!.body).toMatch(/^He was lord of the sea keep and no worse than the lords before him\./);
            expect(story!.body).toMatch(/He never refused anything either\.$/);
            expectNarratorParagraph(slug, story!.body, { capWords: false });
        } else {
            expect(story!.id).toBe(`journal-${slug}`);
            expectNarratorParagraph(slug, story!.body, { capWords: true });
        }
    });

    it.each(chapterOne)('%s has a mercy story exactly when it can be spared', (slug) => {
        const foe = ENEMY_REGISTRY[slug];
        const mercy = foe.mercyEntry;
        if (!canAskMercy(foe)) {
            expect(mercy, `${slug} cannot be spared, so it has no mercy story`).toBeUndefined();
            return;
        }
        expect(mercy, `${slug} mercyEntry`).toBeDefined();
        expect(mercy!.id).toBe(`mercy-${slug}`);
        expect(mercy!.title).toBe(foe.name);
        expectNarratorParagraph(`${slug} mercy`, mercy!.body, { capWords: true });
        // It adds to the story, never repeats it: no sentence is shared.
        const told = new Set(sentences(foe.journalEntry!.body));
        for (const s of sentences(mercy!.body)) expect(told.has(s), `${slug} mercy repeats "${s}"`).toBe(false);
    });

    it('only the boss goes without a mercy story', () => {
        const without = chapterOne.filter(slug => ENEMY_REGISTRY[slug].mercyEntry === undefined);
        expect(without).toEqual(['saint-beneath']);
    });
});
