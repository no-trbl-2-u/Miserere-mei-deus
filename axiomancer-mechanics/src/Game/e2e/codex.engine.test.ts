/**
 * Codex / journal-entry surface.
 *
 * Pins the auto-firing unlock matrix on a spared foe + the
 * dispatchable `unlockCodexEntry` surface.
 */
import { describe, it, expect } from 'vitest';
import { createGameStore } from '../store';
import { nullAdapter } from '../persistence/null.adapter';
import { createNewGameState } from '../game.reducer';
import { QuayCrab, Sandbag_01 } from '../../Enemy/enemy.library';

describe('Phase 73 — codex / journal-entry surface', () => {
    it('new game starts with an empty codex slice', () => {
        const state = createNewGameState();
        expect(state.codex).toEqual({ unlockedEntries: [] });
    });

    it('sparing a foe with a journal entry (Quay Crab) unlocks codex entry + surfaces { id, title } on report', () => {
        const store = createGameStore(nullAdapter);
        // Drive the ending directly — combat resolution lives outside
        // the store now, so endCombat takes the resolved outcome.
        store.getState().startCombat(QuayCrab);
        const report = store.getState().endCombat('victory', undefined, { spared: true });
        expect(report.outcome).toBe('victory');
        expect(store.getState().codex.unlockedEntries).toContain('journal-quay-crab');
        expect(report.journalEntryUnlocked).toEqual({
            id: 'journal-quay-crab',
            title: QuayCrab.name,
        });
    });

    it('unlockCodexEntry de-dupes on repeat dispatch', () => {
        const store = createGameStore(nullAdapter);
        store.getState().unlockCodexEntry('codex-test');
        store.getState().unlockCodexEntry('codex-test'); // repeat
        expect(store.getState().codex.unlockedEntries).toEqual(['codex-test']);
    });

    it('sparing a foe with no journalEntry (the Sandbag test dummy) leaves codex empty + no report field', () => {
        const store = createGameStore(nullAdapter);
        store.getState().startCombat({ ...Sandbag_01, difficulty: 'normal' });
        const report = store.getState().endCombat('victory', undefined, { spared: true });
        expect(report.spared).toBe(true);
        expect(store.getState().codex.unlockedEntries).toEqual([]);
        expect(report.journalEntryUnlocked).toBeUndefined();
    });

    it('a finish against Quay Crab does NOT unlock the codex entry', () => {
        const store = createGameStore(nullAdapter);
        store.getState().startCombat(QuayCrab);
        const report = store.getState().endCombat('victory');
        expect(report.outcome).toBe('victory');
        expect(store.getState().codex.unlockedEntries).toEqual([]);
        expect(report.journalEntryUnlocked).toBeUndefined();
    });

});
