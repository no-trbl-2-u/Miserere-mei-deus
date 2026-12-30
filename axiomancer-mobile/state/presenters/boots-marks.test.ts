import { describe, expect, it } from '@jest/globals';
import { BOOTS_PAIRS, type GameState } from '@mechanics';
import { bootsMarks } from './boots.engine';

const sea = BOOTS_PAIRS.sea.source;
const seaNode = sea.kind === 'node' ? sea.nodeId : '';
const noBoots = { boots: undefined } as Pick<GameState, 'boots'>;

describe('bootsMarks: a laid pair still standing where it was found', () => {
    it('marks the source node once visited, and never before', () => {
        expect(bootsMarks(noBoots, 'breakwater').left.has(seaNode)).toBe(false);
        expect(bootsMarks(noBoots, 'breakwater', new Set([seaNode])).left.get(seaNode)).toBe('sea');
    });

    it('leaves the source node bare once the pair is worn', () => {
        const worn = { boots: { worn: 'sea', left: {}, used: [] } } as Pick<GameState, 'boots'>;
        expect(bootsMarks(worn, 'breakwater', new Set([seaNode])).left.has(seaNode)).toBe(false);
    });

    it('shows what was left there instead of the source pair', () => {
        const swapped = { boots: { worn: 'sea', left: { [`breakwater:${seaNode}`]: 'own' }, used: [] } } as Pick<GameState, 'boots'>;
        expect(bootsMarks(swapped, 'breakwater', new Set([seaNode])).left.get(seaNode)).toBe('own');
    });

    it('marks nothing on another map', () => {
        expect(bootsMarks(noBoots, 'charcoal-wood', new Set([seaNode])).left.has(seaNode)).toBe(false);
    });
});
