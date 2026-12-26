/**
 * The fight summary's plays count cards played, not the parts of a play: a
 * card whose line DEALs twice is one play.
 *
 * Hermetic: fixed RNG, sandbox cards, no disk / network / TTY.
 */

import { afterAll, beforeAll, expect, it } from 'vitest';

import { Player } from '../../Character/characters.mock';
import { clearSandboxCards, registerSandboxCards } from '../../Cards/cards.sandbox';
import { FloatEye } from '../../Enemy/enemy.library';
import { deepClone } from '../../Utils';
import { buildCombatSummary, initializeCombatEncounter, playCombatCard, rollEncounterDice } from '../combat.engine';
import type { CombatEncounterState } from '../combat.encounter.types';

const rng = (): number => 0.5;
const TWICE = 'sp-twice';
const ONCE = 'sp-once';

beforeAll(() => registerSandboxCards([
    {
        id: TWICE, name: 'Twice', color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'spell', targetType: 'enemy',
        program: {
            free: { text: 'DEAL 2. DEAL 2.', run: c => { c.deal(2, { exact: true }); c.deal(2, { exact: true }); } },
            paid: { text: 'DEAL 3.', run: c => { c.deal(3, { exact: true }); } },
        },
    },
    { id: ONCE, name: 'Once', color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'spell', targetType: 'enemy', free: { damage: 1 } },
]));
afterAll(() => clearSandboxCards());

it('each row\'s plays equal the times that card was played', () => {
    const p = deepClone(Player);
    p.baseStats = { heart: 5, body: 5, mind: 5 };
    p.effects = [];
    p.knownCards = [TWICE, ONCE];
    const foe = { ...deepClone(FloatEye), health: 1000, maxHealth: 1000, effects: [] };
    let s: CombatEncounterState = rollEncounterDice(initializeCombatEncounter(p, foe, [TWICE, ONCE], 7), rng).state;
    s = { ...s, hand: [{ uid: 'a', cardId: TWICE }, { uid: 'b', cardId: TWICE }, { uid: 'c', cardId: ONCE }] };
    for (const uid of ['a', 'b', 'c']) s = playCombatCard(s, { uid }, false, undefined, rng).state;

    const rows = Object.fromEntries(buildCombatSummary(s).rows.map(r => [r.cardId, r]));
    expect(rows[TWICE]).toMatchObject({ plays: 2, damageDealt: 8 });
    expect(rows[ONCE]).toMatchObject({ plays: 1 });
    const played = s.log.filter(e => e.kind === 'card-played').length;
    expect(Object.values(rows).reduce((n, r) => n + (r.plays ?? 0), 0)).toBe(played);
});
