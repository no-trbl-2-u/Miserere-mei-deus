/**
 * No builder's note on screen: the tooltips, the keyword registry, the
 * glossary and the card lines the app writes hold no workshop word and no card
 * id, and the effect popup speaks the chip's own span.
 */

import { describe, expect, it } from '@jest/globals';
import { HAZARD_KEYWORDS, cardLibrary, effectsLibrary, getCard } from '@mechanics';

import { SYSTEM_GLOSSARY, allRegistryKeywords, keywordGloss } from '@/state/combat/keywords';
import { programLifecycle, programLinesFor } from '@/state/presenters/card-program.engine';
import {
    LINE_BREAK_HERE, detailStats, effectChipA11y, effectTipMeta, rewardCardVMs, type CombatEffectChipVM,
} from '@/state/presenters/combat-encounter.engine';
import { selectTooltipContentFor, type TooltipKind } from '@/state/presenters/tooltip.engine';
import type { AppStoreState } from '@/state/store';

const NOTE = /sub-lane|trial card|\bplayer\.|experimental/i;
const IDS = cardLibrary.map((c) => c.id).filter((id) => id.includes('-'));
const builderNote = (text: string): string | null => NOTE.exec(text)?.[0] ?? IDS.find((id) => text.includes(id)) ?? null;

describe("no builder's note", () => {
    it('in any tooltip', () => {
        const ids: [TooltipKind, readonly string[]][] = [
            ['stat', ['HEART', 'BODY', 'MIND']],
            ['slot', ['weapon', 'armor', 'relic']],
            ['map-node', ['encounter', 'elite', 'start', 'boss', 'treasure', 'quest', 'story', 'rest', 'waypoint', 'hazard', 'village', 'door', 'current']],
            ['chronicle-entry', ['fight', 'fall', 'errand']],
            ['quest-objective', ['active', 'completed', 'failed']],
            ['disabled-action', ['item']],
            ['effect', [...effectsLibrary.registry.keys()]],
            ['card', cardLibrary.map((c) => c.id)],
            ['card-keyword', allRegistryKeywords()],
            ['hazard-keyword', Object.keys(HAZARD_KEYWORDS)],
        ];
        for (const [kind, all] of ids) {
            for (const id of all) {
                const content = selectTooltipContentFor(kind, id, {} as AppStoreState);
                expect(content).not.toBeNull();
                const text = [content!.title, content!.body, content!.footnote ?? ''].join(' ');
                expect([kind, id, builderNote(text)]).toEqual([kind, id, null]);
            }
        }
    });

    it('in the glossary, a gloss, or a card\'s own lines', () => {
        const texts = [
            ...SYSTEM_GLOSSARY.map((g) => g.def),
            ...allRegistryKeywords().map((k) => keywordGloss(k) ?? ''),
            ...(['global', 'curse', 'skill'] as const).map((cardType) => programLifecycle({ cardType })),
            ...cardLibrary.filter((c) => c.program).flatMap((c) => Object.values(programLinesFor(c))),
        ];
        expect(texts.filter((t) => builderNote(t) !== null)).toEqual([]);
    });

    it('a reward shows no flavour line where a card has none', () => {
        const bare = cardLibrary.find((c) => c.description === '');
        expect(bare).toBeDefined();
        expect(rewardCardVMs([bare!.id])[0]!.flavor).toBeNull();
    });
});

describe('the effect popup and the chip give one span', () => {
    const chip = (over: Partial<CombatEffectChipVM>): CombatEffectChipVM => ({
        effectId: 'burn', glyph: { label: 'Burn', color: '#f00', glyph: '*', kind: 'dot' }, intensity: 3, duration: 2, gloss: null, ...over,
    });

    it.each([
        ['weather-inferno', 0, 'lasts the combat'],
        ['spike-thorns', 0, 'drops by 1 each hit it answers'],
        ['program-mercy', 1, 'bursts in 1 turn'],
        ['enemy-word-brittle', 0, "drops by 1 at the end of the foe's turn"],
        ['burn', 2, '2 turns left'],
    ])('%s', (effectId, duration, span) => {
        const e = chip({ effectId, duration });
        expect(effectTipMeta(e)).toBe(`intensity 3 · ${span}`);
        expect(effectChipA11y(e)).toBe(`Burn, intensity 3, ${span}`);
    });

    it('prints the unit the badge prints, and nothing for a state chip', () => {
        expect(effectTipMeta(chip({ unit: '%' }))).toBe('intensity 3% · 2 turns left');
        expect(effectTipMeta(chip({ noBadge: true }))).toBeNull();
    });
});

it('a die tag may break only between its words', () => {
    for (const { id } of cardLibrary) {
        const { paidTag } = detailStats(getCard(id)!, cardLibrary.find((c) => c.id === id));
        expect(paidTag).toMatch(new RegExp(`^\\+DIE · [A-Z]+/${LINE_BREAK_HERE}WILD$`));
    }
});
