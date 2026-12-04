import { describe, it, expect } from 'vitest';
import { previewStatAllocation, allocateStatPoint, createCharacter } from '../index';
import { BaseStats } from '../types';
import { calculateMaxHealth } from '../../Utils';

describe('previewStatAllocation', () => {
    const baseStats: BaseStats = { heart: 3, body: 4, mind: 5 };
    const level = 2;

    it('should preview single stat allocation effects', () => {
        const allocation = { heart: 1, body: 0, mind: 0 };
        const preview = previewStatAllocation(baseStats, level, allocation);

        expect(preview.maxHealth).toBeGreaterThan(0);
    });

    it('should match allocateStatPoint results without character mutation', () => {
        const character = createCharacter({
            name: 'Preview Test', level: 2, baseStats: { heart: 3, body: 4, mind: 5 },
        });
        character.availableStatPoints = 1;

        const originalBaseStats = character.baseStats;
        const allocation = { heart: 1, body: 0, mind: 0 };

        const preview = previewStatAllocation(originalBaseStats, character.level, allocation);

        const afterAllocation = allocateStatPoint(character, 'heart');

        expect(preview.maxHealth).toEqual(afterAllocation.maxHealth);

        expect(character.baseStats).toEqual(originalBaseStats);
    });

    it('should handle multi-stat allocation', () => {
        const allocation = { heart: 1, body: 2, mind: 1 };
        const preview = previewStatAllocation(baseStats, level, allocation);

        expect(preview.maxHealth).toBeGreaterThan(0);

        const expectedStats: BaseStats = {
            heart: baseStats.heart + allocation.heart,
            body: baseStats.body + allocation.body,
            mind: baseStats.mind + allocation.mind,
        };

        expect(preview.maxHealth).toEqual(calculateMaxHealth(level, expectedStats));
    });

    it('should handle zero allocation (no-op preview)', () => {
        const allocation = { heart: 0, body: 0, mind: 0 };
        const preview = previewStatAllocation(baseStats, level, allocation);

        expect(preview.maxHealth).toEqual(calculateMaxHealth(level, baseStats));
    });

    it('should handle negative allocation (stat reduction)', () => {
        const allocation = { heart: -1, body: 0, mind: 0 };
        const preview = previewStatAllocation(baseStats, level, allocation);

        const reducedStats = { ...baseStats, heart: baseStats.heart - 1 };
        expect(preview.maxHealth).toEqual(calculateMaxHealth(level, reducedStats));
    });

    it('should compute maxHealth from allocated stat sum, not level multiplier', () => {
        const allocation = { heart: 1, body: 1, mind: 0 };
        
        const level1Preview = previewStatAllocation(baseStats, 1, allocation);
        const level3Preview = previewStatAllocation(baseStats, 3, allocation);

        expect(level3Preview.maxHealth).toBe(level1Preview.maxHealth);
    });
});