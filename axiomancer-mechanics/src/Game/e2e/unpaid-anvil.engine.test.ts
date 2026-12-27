/** A smith's unpaid bill: saved while it stands, absent otherwise, and gone with the run. */

import { describe, expect, it } from 'vitest';

import { freshRunKeepingCharacter, runOverState } from '../death';
import { createNewGameState } from '../game.reducer';
import { createGameStore } from '../store';
import type { GameState } from '../types';
import type { UnpaidAnvil } from '../../World/Blacksmith/blacksmith.types';

const BILL: UnpaidAnvil = {
    nodeId: 'bw-t4',
    work: [{ verb: 'hone', color: 'heart', cost: 3, before: { dieColor: 'heart', specialFaces: 0, manaFaces: 3 } }],
};
const owing: GameState = { ...createNewGameState(), unpaidAnvil: BILL };

describe('unpaidAnvil', () => {
    it('is written while the bill stands and left out of a save with none', () => {
        const written: GameState[] = [];
        const last = (): GameState | undefined => written[written.length - 1];
        const adapter = { load: () => null, save: (s: GameState) => { written.push(s); }, clear: () => {} };
        const store = createGameStore(adapter as never);
        store.setState({ unpaidAnvil: BILL });
        store.getState().save();
        expect(last()?.unpaidAnvil).toEqual(BILL);
        store.setState({ unpaidAnvil: undefined });
        store.getState().save();
        expect(last()).not.toHaveProperty('unpaidAnvil');
    });

    it('does not outlive the run', () => {
        expect(runOverState(owing).unpaidAnvil).toBeUndefined();
        expect(freshRunKeepingCharacter(owing).unpaidAnvil).toBeUndefined();
    });
});
