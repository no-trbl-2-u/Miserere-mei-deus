// guard-test: guards the foes ledger landed in #1907 (204.1); review MED follow-up, so it passes on the parent by design
/**
 * FL1a follow-up (A1): an old save (no `codex.foes`) loads through the mobile
 * `unwrap` path with the foes ledger seeded from its defeat ledger and spared
 * entries; a save that carries the ledger keeps it.
 */
import { createNewGameState } from '@mechanics';
import { unwrap, wrap } from '../migrations';

const roundTrip = (state: unknown) => unwrap(wrap(JSON.parse(JSON.stringify(state)) as never));

describe('the foes ledger through the mobile load path', () => {
    it('seeds an old save from defeatedEnemies and unlockedEntries', () => {
        const fresh = createNewGameState();
        const { foes: _f, ...codex } = fresh.codex;
        const loaded = roundTrip({
            ...fresh,
            codex: { ...codex, defeatedEnemies: ['float-eye'], unlockedEntries: ['codex-green-jelly'] },
        });
        expect(loaded.codex.foes?.['float-eye']).toEqual({ met: 1, spared: 0, felled: 1 });
        expect(loaded.codex.foes?.['green-jelly']).toEqual({ met: 1, spared: 1, felled: 0 });
    });

    it('keeps a ledger the save already carries', () => {
        const fresh = createNewGameState();
        const foes = { coralback: { met: 4, spared: 2, felled: 1 } };
        const loaded = roundTrip({ ...fresh, codex: { ...fresh.codex, foes } });
        expect(loaded.codex.foes).toEqual(foes);
    });
});
