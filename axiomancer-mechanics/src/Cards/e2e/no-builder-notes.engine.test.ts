/**
 * No builder's note reaches the player: every text a card prints and every
 * refusal the engine speaks is free of workshop words and card ids.
 *
 * Hermetic: engine statics only, no RNG, no disk / network / TTY.
 */

import { describe, expect, it } from 'vitest';

import { Player } from '../../Character/characters.mock';
import { deepClone } from '../../Utils';
import { SACRIFICE_FLOOR_REASON, DISCARD_SHORTFALL_REASON } from '../../Combat/combat.card-program';
import { CURFEW_REFUSAL } from '../../Combat/combat.enemy-riders';
import { TANGLE_FREE_REFUSAL } from '../../Combat/combat.enemy-words';
import { cardLibrary } from '../cards.library';
import { MIN_COMBAT_DECK_SIZE, removeCardFromCombatDeck } from '../card.removal';
import { ENEMY_CURSE_CARDS } from '../library/enemy-curses.cards';
import type { Card } from '../types';

const CARDS: readonly Card[] = [...cardLibrary, ...ENEMY_CURSE_CARDS];
/** Ids that are not also a word of English: a one-word id ('pledge') may be the card's own name. */
const IDS = CARDS.map(c => c.id).filter(id => id.includes('-'));
const NOTE = /sub-lane|trial card|\bplayer\.|experimental/i;

/** The builder's note or card id in a text, or null when it holds none. */
function builderNote(text: string): string | null {
    return NOTE.exec(text)?.[0] ?? IDS.find(id => text.includes(id)) ?? null;
}

/** Every text a card can print. */
function textsOf(card: Card): string[] {
    const p = card.program;
    return [card.name, card.description, card.paidSummary, p?.free?.text, p?.paid?.text]
        .filter((t): t is string => typeof t === 'string');
}

describe('no builder\'s note on screen', () => {
    it('the check itself catches each kind', () => {
        expect(builderNote('Blood Price trial card, Misc sub-lane.')).toBe('trial card');
        expect(builderNote('progress lives in player.quests')).toBe('player.');
        expect(builderNote('Copies stack (experimental).')).toBe('experimental');
        expect(builderNote(`Cannot remove '${IDS[0]}'`)).toBe(IDS[0]);
        expect(builderNote('Copies stack.')).toBeNull();
    });

    it('no card in the game prints one', () => {
        const found = CARDS.flatMap(c => textsOf(c).filter(t => builderNote(t) !== null).map(t => `${c.id}: ${t}`));
        expect(found).toEqual([]);
    });

    it('no fixed refusal speaks one', () => {
        for (const text of [SACRIFICE_FLOOR_REASON, DISCARD_SHORTFALL_REASON, CURFEW_REFUSAL, TANGLE_FREE_REFUSAL]) {
            expect(builderNote(text)).toBeNull();
        }
    });

    it('a removal refusal names the card, for every card and both refusals', () => {
        for (const card of cardLibrary) {
            const p = deepClone(Player);
            p.combatRewardCards = [];
            p.knownCards = Array.from({ length: MIN_COMBAT_DECK_SIZE }, () => card.id);
            const atFloor = removeCardFromCombatDeck(p, card.id);
            const other = cardLibrary.find(c => c.id !== card.id)!;
            const absent = removeCardFromCombatDeck({ ...p, knownCards: Array.from({ length: MIN_COMBAT_DECK_SIZE }, () => other.id) }, card.id);
            expect(atFloor.refusal?.code).toBe('deck-at-floor');
            expect(absent.refusal?.code).toBe('not-in-deck');
            for (const r of [atFloor, absent]) {
                expect(r.refusal!.reason).toContain(`Cannot remove ${card.name}:`);
                expect(builderNote(r.refusal!.reason)).toBeNull();
            }
        }
    });
});
