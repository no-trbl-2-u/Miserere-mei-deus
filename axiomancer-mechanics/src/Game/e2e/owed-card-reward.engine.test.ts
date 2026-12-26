/** The card pick a won fight owes: saved while owed, absent otherwise, and cleaned on load. */

import { describe, expect, it } from 'vitest';

import { cardLibrary } from '../../Cards/cards.library';
import { dropUnknownCardIds } from '../game.migrate';
import { createNewGameState } from '../game.reducer';
import { createGameStore } from '../store';
import type { GameState, OwedCardReward } from '../types';

const [first, second] = cardLibrary.map((c) => c.id) as [string, string];
const owing = (owedCardReward: unknown): GameState => ({ ...createNewGameState(), owedCardReward } as GameState);

describe('owedCardReward', () => {
    it('is written while owed and left out of a save that owes none', () => {
        const written: GameState[] = [];
        const last = (): GameState | undefined => written[written.length - 1];
        const adapter = { load: () => null, save: (s: GameState) => { written.push(s); }, clear: () => {} };
        const store = createGameStore(adapter as never);
        const owed: OwedCardReward = { offers: [first], upgrade: null };
        store.setState({ owedCardReward: owed });
        store.getState().save();
        expect(last()?.owedCardReward).toEqual(owed);
        store.setState({ owedCardReward: undefined });
        store.getState().save();
        expect(last()).not.toHaveProperty('owedCardReward');
    });

    it('an older save, with none, loads as it is', () => {
        const old = createNewGameState();
        expect(dropUnknownCardIds(old)).toBe(old);
    });

    it('drops an offer whose card is gone, and the whole pick when nothing is left', () => {
        expect(dropUnknownCardIds(owing({ offers: [first, 'gone-card'], upgrade: null })).owedCardReward?.offers).toEqual([first]);
        expect(dropUnknownCardIds(owing({ offers: [second], upgrade: { fromCardId: 'gone-card', toCardId: first } })).owedCardReward?.upgrade).toBeNull();
        expect(dropUnknownCardIds(owing({ offers: ['gone-card'], upgrade: null })).owedCardReward).toBeUndefined();
        expect(dropUnknownCardIds(owing('nonsense')).owedCardReward).toBeUndefined();
    });
});
