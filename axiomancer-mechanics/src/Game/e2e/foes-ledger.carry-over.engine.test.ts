// guard-test: guards the foes ledger landed in #1907 (204.1); review MED follow-up, so it passes on the parent by design
/**
 * FL1a follow-up (A1): `codex.foes` carries across a run end and a new run,
 * survives a save round-trip, a fresh spare writes its journal entry beside
 * the tally, and the barrel's load cleanup seeds an old save.
 */
import { describe, it, expect } from 'vitest';
import { createGameStore } from '../store';
import { nullAdapter } from '../persistence/null.adapter';
import { createNewGameState, GAME_STATE_VERSION } from '../game.reducer';
import { foeTally } from '../foes-ledger';
import { migrate, seedFoesLedger, selectBestiary } from '../../index';
import { FloatEye, GreenJelly } from '../../Enemy/enemy.library';

describe('FL1a: the ledger across runs and saves', () => {
    it('a run end and a new run keep the tallies', () => {
        const store = createGameStore(nullAdapter);
        store.getState().startCombat(FloatEye);
        store.getState().endCombat('victory');
        store.getState().dispatch({ type: 'RESET_RUN', payload: { keepCharacter: false } });
        expect(foeTally(store.getState(), 'float-eye')).toEqual({ met: 1, spared: 0, felled: 1 });
        store.getState().dispatch({ type: 'RESET_RUN', payload: { keepCharacter: true } });
        expect(foeTally(store.getState(), 'float-eye')).toEqual({ met: 1, spared: 0, felled: 1 });
    });

    it('a fresh spare tallies spared and unlocks its entry', () => {
        const store = createGameStore(nullAdapter);
        store.getState().startCombat(GreenJelly);
        store.getState().endCombat('victory', undefined, { spared: true });
        expect(foeTally(store.getState(), 'green-jelly')).toEqual({ met: 1, spared: 1, felled: 0 });
        expect(store.getState().codex.unlockedEntries).toContain('codex-green-jelly');
    });

    it('a JSON save round-trip keeps codex.foes and does not re-seed over it', () => {
        const store = createGameStore(nullAdapter);
        store.getState().startCombat(FloatEye);
        store.getState().endCombat('victory');
        const saved = JSON.parse(JSON.stringify(store.getState()));
        const loaded = seedFoesLedger(migrate(saved, GAME_STATE_VERSION));
        expect(loaded.codex.foes).toEqual(store.getState().codex.foes);
        expect(seedFoesLedger(loaded)).toBe(loaded);
    });

    it('the barrel load path seeds an old save, and the bestiary reads it', () => {
        const fresh = createNewGameState();
        const { foes: _f, ...codex } = fresh.codex;
        const old = { ...fresh, codex: { ...codex, defeatedEnemies: ['quay-crab' as const] } };
        const loaded = seedFoesLedger(migrate(old, GAME_STATE_VERSION));
        expect(loaded.codex.foes?.['quay-crab']).toEqual({ met: 1, spared: 0, felled: 1 });
        expect(selectBestiary(loaded).regions[0]!.entries[0]).toMatchObject({ slug: 'quay-crab', state: 'beaten' });
    });
});
