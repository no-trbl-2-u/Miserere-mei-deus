/** The Quiet Boots: nobody comes in the night, and they lie at the riverbank. */
import { describe, expect, it } from 'vitest';
import {
    createNewGameState, rollRestVisit,
    bootsAt, swapBoots, wornBoots,
    type GameState, type RestNight, type Visitor,
} from '../..';

const night = { arriving: 'a', answers: {
    rest: { id: 'r', line: 'r', results: [] },
    attack: { id: 'a', line: 'a', results: [] },
    greet: { id: 'g', line: 'g', results: [] },
} };
const ROSTER: readonly Visitor[] = [
    { id: 'bearer', name: 'bearer', kind: 'camp', nodeId: 'bw-w4', nights: [night] },
    { id: 'pedlar', name: 'pedlar', kind: 'common', nights: [night] },
];
const RUNS = Array.from({ length: 200 }, (_, i) => `run-${i}`);
const STAYS: readonly Omit<RestNight, 'roster' | 'healAmount' | 'price'>[] = [
    { nodeId: 'bw-w4', place: 'camp', choice: 'rest' },
    { nodeId: 'bw-t4', place: 'village' },
];

const fresh = (): GameState => createNewGameState({ characterId: 'the-chosen' });
const visitsIn = (worn: 'own' | 'quiet'): number => RUNS.flatMap((runId) => STAYS.map((stay) =>
    rollRestVisit(
        { ...fresh(), runId, boots: { worn, left: {}, used: [] } },
        { ...stay, roster: ROSTER, healAmount: 25, price: 0 },
    ).visit)).filter(Boolean).length;

describe('the Quiet Boots', () => {
    it('bring no one, at a camp or in a village', () => {
        expect(visitsIn('own')).toBeGreaterThan(0);
        expect(visitsIn('quiet')).toBe(0);
    });

    it('count no night and open no visit, leaving the host to heal the rest as a quiet one', () => {
        const state: GameState = { ...fresh(), boots: { worn: 'quiet', left: {}, used: [] } };
        const rolled = rollRestVisit(state, { nodeId: 'bw-t4', place: 'village', roster: ROSTER, healAmount: 25, price: 6 });
        expect(rolled.visit).toBeNull();
        expect(rolled.state).toBe(state);
        expect(rolled.state.visitors?.nights ?? 0).toBe(0);
    });

    it('lie at the riverbank until taken', () => {
        const base = fresh();
        const state = { ...base, world: { ...base.world, currentMap: { ...base.world.currentMap, currentNode: 'bw-m3' } } };
        expect(bootsAt(state, 'breakwater', 'bw-m3')).toBe('quiet');
        const taken = swapBoots(state);
        expect(wornBoots(taken)).toBe('quiet');
        expect(bootsAt(taken, 'breakwater', 'bw-m3')).toBe('own');
    });

});
