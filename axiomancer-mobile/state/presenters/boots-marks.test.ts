import { describe, expect, it } from '@jest/globals';
import { BOOTS_PAIRS, createStartingWorld, syncMoveLists, type GameState, type WorldState } from '@mechanics';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { bootsMarks } from './boots.engine';
import { selectExplorationViewModel } from './exploration.engine';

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

describe('the map reads the marks with the nodes the player has been to', () => {
    function viewOf(at: string, walked: readonly string[]) {
        const w = createStartingWorld('breakwater');
        const world: WorldState = {
            ...w,
            currentMap: syncMoveLists({
                ...w.currentMap, currentNode: at, pendingArrival: null, arrivedFrom: null,
                completedNodes: [...walked], consumedNodes: [...walked], seenScenes: [...walked],
            }),
        };
        const store = createAppStore({ adapter: createMemoryAdapter(), overrides: { world } });
        return selectExplorationViewModel(store.getState()).nodes;
    }

    it('a spent source node carries the pair', () => {
        const node = viewOf('bw-w1', ['bw-w1', seaNode]).find((n) => n.id === seaNode);
        expect(node?.leftBoots).toBe('sea');
    });

    it('the node underfoot counts as reached though not yet spent', () => {
        const node = viewOf(seaNode, ['bw-w1']).find((n) => n.id === seaNode);
        expect(node?.leftBoots).toBe('sea');
    });

    it('a source node not reached carries nothing', () => {
        const node = viewOf('bw-w1', ['bw-w1']).find((n) => n.id === seaNode);
        expect(node?.leftBoots).toBeUndefined();
    });
});
