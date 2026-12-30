/**
 * Which EXILED card `unexileRandom` brings back: a seeded pick over the whole
 * pile, Curses left where they are.
 */

// guard-test: the pick already works; this pins it, since a wrong roll passed every test
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { Player } from '../../Character/characters.mock';
import { Sandbag_01 } from '../../Enemy/enemy.library';
import { clearSandboxCards, registerSandboxCards } from '../../Cards/cards.sandbox';
import type { Card } from '../../Cards/types';
import { deepClone } from '../../Utils';
import { setSeed } from '../../Utils/rng';
import { initializeCombatEncounter, rollEncounterDice, playCombatCard } from '../combat.engine';

const WILD = { id: 'w', color: 'wild' as const, state: 'available' as const, temporary: false, face: 'mana' as const };
const card = (id: string, extra: Partial<Card> = {}): Card => ({
    id, name: id, color: 'any', description: 'An EXILE test card.',
    tier: 1, rank: 1, cardType: 'skill', targetType: 'self',
    program: { free: { text: 'TEST.', run: () => {} }, paid: { text: 'TEST.', run: c => c.unexileRandom() } },
    ...extra,
});

beforeAll(() => registerSandboxCards([card('ux-pull'), card('ux-curse', { cardType: 'curse' })]));
afterAll(() => clearSandboxCards());

/** The card that leaves EXILE when `ux-pull` is played on this seed. */
function pulled(seed: number): { back: string; left: string[] } {
    let s = initializeCombatEncounter(deepClone(Player), deepClone(Sandbag_01), Array(10).fill('ux-pull'), 7);
    s = rollEncounterDice(s).state;
    setSeed(seed);
    const r = playCombatCard(
        { ...s, hand: [{ uid: 't0', cardId: 'ux-pull' }], dice: [{ ...WILD }], program: { ...s.program!, exiled: ['ux-a', 'ux-curse', 'ux-b', 'ux-c'] } },
        { uid: 't0' }, true, 'w',
    );
    const back = r.events.flatMap(e => (e.kind === 'card-unexiled' ? [e.cardId] : []));
    expect(back).toHaveLength(1);
    expect(r.state.drawPile).toContain(back[0]);
    return { back: back[0]!, left: r.state.program!.exiled };
}

describe('unexileRandom picks by the seed', () => {
    it('can bring back any card in EXILE but the Curse', () => {
        const seen = new Set<string>();
        for (let seed = 1; seed <= 40; seed++) seen.add(pulled(seed).back);
        expect([...seen].sort()).toEqual(['ux-a', 'ux-b', 'ux-c']);
    });

    it('seed 1 brings back the same card each time, and the rest stay', () => {
        const first = pulled(1);
        expect(first).toEqual(pulled(1));
        expect(first).toEqual({ back: 'ux-b', left: ['ux-a', 'ux-curse', 'ux-c'] });
    });
});
