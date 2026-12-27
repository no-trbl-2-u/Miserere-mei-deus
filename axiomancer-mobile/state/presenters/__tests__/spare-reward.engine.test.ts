/**
 * The spared end: each table result has a picture and reads as what it paid,
 * the card not taken is never identified, and the journal line shows only when
 * an entry opened.
 */

import { describe, expect, it } from '@jest/globals';
import { createCharacter, getCard, getConsumableById, getRelicById, relicLibrary, type Equipment, type SpareReward } from '@mechanics';
import { FloatEye } from '@mechanics/Enemy/enemy.library';

import { SPARED_LEFT_A11Y, SPARED_LEFT_ELITE_A11Y, SPARED_LEFT_ELITE_LABEL, SPARED_LEFT_LABEL, spareJournalLabel } from '@/state/presenters/mercy-check.copy';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { mercyLineFor, spareGiftVM, spareRewardValue, spareSummaryLines } from '@/state/presenters/spare-reward.engine';

const RELIC = relicLibrary[0] as Equipment;

describe('spareRewardValue', () => {
    it('names the shillings', () => {
        expect(spareRewardValue({ kind: 'shillings', amount: 15 })).toBe('+15 shillings');
    });

    it('names an item by its own name', () => {
        expect(spareRewardValue({ kind: 'relic', item: RELIC })).toBe(RELIC.name);
        expect(spareRewardValue({ kind: 'gear', item: RELIC })).toBe(RELIC.name);
    });

    it.each(['upgrade', 'transform'] as const)('names both cards of a %s', (kind) => {
        const reward: SpareReward = { kind, fromCardId: 'grey-strike', toCardId: 'grey-ward' };
        const value = spareRewardValue(reward);
        expect(value).toContain(getCard('grey-strike')!.name);
        expect(value).toContain(getCard('grey-ward')!.name);
    });
});

describe('spareGiftVM', () => {
    const NORMAL = { difficulty: 'normal' } as const;
    const POTION = getConsumableById('minor-healing-potion')!;

    it('pictures an item by its id, and shillings as shillings', () => {
        expect(spareGiftVM({ kind: 'relic', item: RELIC }, NORMAL).picture).toEqual({ kind: 'item', itemId: RELIC.id, category: 'equipment', sub: 'Relic' });
        expect(spareGiftVM({ kind: 'consumable', item: POTION }, NORMAL).picture).toEqual({ kind: 'item', itemId: POTION.id, category: 'consumable', sub: null });
        expect(spareGiftVM({ kind: 'shillings', amount: 6 }, NORMAL).picture).toEqual({ kind: 'shillings' });
    });

    it.each(['upgrade', 'transform'] as const)('pictures a %s as the new card, with the numbers the stats give it', (kind) => {
        const reward: SpareReward = { kind, fromCardId: 'grey-ward', toCardId: 'grey-strike' };
        const stats = { heart: 8, body: 8, mind: 8 };
        expect(spareGiftVM(reward, NORMAL, { baseStats: stats, equipment: createCharacter({ name: 'Pilgrim', level: 1, baseStats: stats }).equipment }).picture).toEqual({ kind: 'card', card: rewardCardVMs(['grey-strike'], stats)[0] });
        expect(rewardCardVMs(['grey-strike'], stats)[0]).not.toEqual(rewardCardVMs(['grey-strike'])[0]);
        const { giftLabel } = spareGiftVM(reward, NORMAL);
        expect(giftLabel).toBe(`Mercy gave you ${getCard('grey-strike')!.name} in place of ${getCard('grey-ward')!.name}.`);
    });

    it('counts worn gear in the new card\'s numbers', () => {
        const baseStats = { heart: 5, body: 5, mind: 5 };
        const worn = { weapon: null, armor: null, relics: [getRelicById('relic-crimson-circlet')!] };
        const { picture } = spareGiftVM({ kind: 'transform', fromCardId: 'grey-ward', toCardId: 'grey-strike' }, NORMAL, { baseStats, equipment: worn });
        // The circlet gives +5 Body.
        expect(picture).toEqual({ kind: 'card', card: rewardCardVMs(['grey-strike'], { ...baseStats, body: 10 })[0] });
        expect(picture).not.toEqual({ kind: 'card', card: rewardCardVMs(['grey-strike'], baseStats)[0] });
    });

    it('says one shilling as one', () => {
        expect(spareGiftVM({ kind: 'shillings', amount: 1 }, NORMAL).giftLabel).toBe('Mercy gave you 1 shilling.');
    });

    it('names no card for an elite, whose finish may give a relic', () => {
        const words = (difficulty: 'normal' | 'elite') => {
            const { leftName, leftLabel } = spareGiftVM({ kind: 'relic', item: RELIC }, { difficulty });
            return [leftName, leftLabel];
        };
        expect(words('normal')).toEqual([SPARED_LEFT_LABEL, SPARED_LEFT_A11Y]);
        expect(words('elite')).toEqual([SPARED_LEFT_ELITE_LABEL, SPARED_LEFT_ELITE_A11Y]);
    });

    it('holds nothing about the card not taken but fixed words', () => {
        const one = spareGiftVM({ kind: 'shillings', amount: 6 }, NORMAL);
        expect(Object.keys(one).sort()).toEqual(['giftLabel', 'leftLabel', 'leftName', 'name', 'picture']);
    });
});

describe('spareSummaryLines', () => {
    it('is empty when no entry opened: the panel says the gift', () => {
        expect(spareSummaryLines()).toEqual([]);
    });

    it('is the journal line when one did', () => {
        expect(spareSummaryLines('The Green Jelly')).toEqual([{ key: 'journal', label: spareJournalLabel, value: 'The Green Jelly' }]);
    });
});

describe('mercyLineFor', () => {
    const lines = FloatEye.mercyLines;

    it('gives the Spare line for a spare and the Finish line for a finish', () => {
        expect(lines).toBeDefined();
        expect(mercyLineFor(lines, 'spared')).toBe(lines!.spare);
        expect(mercyLineFor(lines, 'finished')).toBe(lines!.finish);
        expect(lines!.spare).not.toBe(lines!.finish);
    });

    it('gives none when the check was never answered', () => {
        expect(mercyLineFor(lines, undefined)).toBeUndefined();
        expect(mercyLineFor(lines, 'none')).toBeUndefined();
        expect(mercyLineFor(lines, 'offered')).toBeUndefined();
    });

    it('gives none for a foe with no lines', () => {
        expect(mercyLineFor(undefined, 'spared')).toBeUndefined();
    });
});
