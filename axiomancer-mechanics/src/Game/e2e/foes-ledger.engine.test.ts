/**
 * The foes ledger (FL1a, A1): START_COMBAT counts a foe met, END_COMBAT counts a
 * win spared or felled, across runs; an old save reads (and loads) as seeded
 * from the defeat ledger and the spared entries.
 */
import { describe, it, expect } from 'vitest';
import { createGameStore } from '../store';
import { nullAdapter } from '../persistence/null.adapter';
import { createNewGameState, GAME_STATE_VERSION } from '../game.reducer';
import { migrate, seedFoesLedger } from '../game.migrate';
import { foeTally, foeTallies } from '../foes-ledger';
import { FloatEye, QuayCrab } from '../../Enemy/enemy.library';

describe('FL1a: the foes ledger', () => {
    it('a new game has met no one', () => {
        expect(foeTally(createNewGameState(), 'float-eye')).toEqual({ met: 0, spared: 0, felled: 0 });
    });

    it('met is counted when the fight starts, before it ends', () => {
        const store = createGameStore(nullAdapter);
        store.getState().startCombat(FloatEye);
        expect(store.getState().codex.foes?.['float-eye']).toEqual({ met: 1, spared: 0, felled: 0 });
    });

    it('a win without mercy is felled, a spare is spared, a defeat or flee only met', () => {
        const store = createGameStore(nullAdapter);
        store.getState().startCombat(QuayCrab);
        store.getState().endCombat('victory');
        expect(foeTally(store.getState(), 'quay-crab')).toEqual({ met: 1, spared: 0, felled: 1 });

        store.getState().startCombat(QuayCrab);
        store.getState().endCombat('victory', undefined, { spared: true });
        expect(foeTally(store.getState(), 'quay-crab')).toEqual({ met: 2, spared: 1, felled: 1 });

        store.getState().startCombat(QuayCrab);
        store.getState().endCombat('defeat');
        store.getState().startCombat(QuayCrab);
        store.getState().endCombat('flee');
        expect(foeTally(store.getState(), 'quay-crab')).toEqual({ met: 4, spared: 1, felled: 1 });
    });
});

describe('FL1a: an old save', () => {
    const old = () => {
        const s = createNewGameState();
        const { foes: _f, ...codex } = s.codex;
        return {
            ...s,
            codex: { ...codex, defeatedEnemies: ['float-eye' as const, 'quay-crab' as const], unlockedEntries: ['journal-quay-crab'] },
        };
    };

    it('reads as seeded: a defeat is felled once, a spared entry is spared once (and not also felled)', () => {
        const t = foeTallies(old());
        expect(t['float-eye']).toEqual({ met: 1, spared: 0, felled: 1 });
        expect(t['quay-crab']).toEqual({ met: 1, spared: 1, felled: 0 });
        expect(t['coralback']).toBeUndefined();
    });

    it("an old save's `codex-green-jelly` entry seeds no spared tally for the Jelly (no migration; known cost of 177.31)", () => {
        const s = old();
        const t = foeTallies({ ...s, codex: { ...s.codex, unlockedEntries: ['codex-green-jelly'], defeatedEnemies: [] } });
        expect(t['green-jelly']).toBeUndefined();
        const felled = foeTallies({ ...s, codex: { ...s.codex, unlockedEntries: ['codex-green-jelly'], defeatedEnemies: ['green-jelly' as const] } });
        expect(felled['green-jelly']).toEqual({ met: 1, spared: 0, felled: 1 });
    });

    it('loads with the seed written, and loading twice changes nothing', () => {
        const loaded = seedFoesLedger(migrate(old(), GAME_STATE_VERSION));
        expect(loaded.codex.foes?.['float-eye']).toEqual({ met: 1, spared: 0, felled: 1 });
        expect(seedFoesLedger(loaded)).toBe(loaded);
    });

    it('a first fight after the old save is added to the seed, not double counted', () => {
        const store = createGameStore(nullAdapter, { codex: old().codex });
        store.getState().startCombat(FloatEye);
        store.getState().endCombat('victory');
        expect(foeTally(store.getState(), 'float-eye')).toEqual({ met: 2, spared: 0, felled: 2 });
        store.getState().startCombat(QuayCrab);
        store.getState().endCombat('victory', undefined, { spared: true });
        expect(foeTally(store.getState(), 'quay-crab')).toEqual({ met: 2, spared: 2, felled: 0 });
    });
});
