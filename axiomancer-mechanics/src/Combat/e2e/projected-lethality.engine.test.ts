/**
 * Hermetic E2E — `projectCombatOutcome`, the consolidated status kill-path
 * readout (pending DoT, "lethal in N rounds", and hand finisher readiness).
 * The projection models poison's ramp. Covers the
 * no-finisher case and the pending-DoT / heal-aware readouts. Seeded RNG only;
 * no disk / network / TTY.
 */

import { describe, it, expect } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy } from '../../Enemy/types';
import { FloatEye } from '../../Enemy/enemy.library';
import { deepClone } from '../../Utils';
import type { ActiveEffect } from '../../Effects/types';
import {
    initializeCombatEncounter, projectCombatOutcome,
} from '../combat.engine';
import { getPendingDotTotal } from '../effects';

const ae = (effectId: string, intensity = 1, remainingDuration = 4): ActiveEffect =>
    ({ effectId, intensity, remainingDuration, appliedAt: 1, tier: 2 });

function makePlayer(cards: string[]): Character {
    const p = deepClone(Player);
    p.knownCards = cards.slice();
    p.baseStats = { heart: 8, body: 8, mind: 8 };
    p.health = 200; p.maxHealth = 200; p.effects = [];
    return p;
}

function makeEnemy(hp: number, effects: ActiveEffect[] = []): Enemy {
    const e = deepClone(FloatEye);
    e.id = 'enemy-test-dummy';
    e.health = hp; e.maxHealth = hp; e.effects = effects;
    e.baseStats = { heart: 2, body: 2, mind: 6 };
    return e;
}

describe('projectCombatOutcome — the consolidated status kill-path readout', () => {
    it('no DoT on the foe — nothing pending, no foreseeable kill', () => {
        const state = initializeCombatEncounter(makePlayer([]), makeEnemy(300), undefined, 7);
        const projection = projectCombatOutcome(state);
        expect(projection.pendingDot).toBe(0);
        expect(projection.roundsToKill).toBeNull();
        expect(projection.isLethalInFlight).toBe(false);
    });

    it('a ramping poison that outpaces a low-HP foe is lethal in N rounds', () => {
        const enemy = makeEnemy(15, [ae('debuff_poison', 3, 5)]);
        const state = initializeCombatEncounter(makePlayer([]), enemy, undefined, 7);
        const projection = projectCombatOutcome(state);

        expect(projection.pendingDot).toBe(getPendingDotTotal(state.enemy, state.round).total);
        expect(projection.pendingDot).toBe(84);
        expect(projection.roundsToKill).toBe(2);
        expect(projection.isLethalInFlight).toBe(true);
    });

    it('a DoT that never outpaces a high-HP foe over its remaining duration is not lethal', () => {
        const enemy = makeEnemy(300, [ae('debuff_poison', 1, 2)]);
        const state = initializeCombatEncounter(makePlayer([]), enemy, undefined, 7);
        const projection = projectCombatOutcome(state);

        expect(projection.pendingDot).toBe(8);
        expect(projection.roundsToKill).toBeNull();
        expect(projection.isLethalInFlight).toBe(false);
    });

    it('poison and mark stay consistent with getPendingDotTotal and cross a low-HP foe', () => {
        const enemyEffects = [ae('debuff_poison', 2, 4), ae('debuff_mark', 1, 4)];
        const enemy = makeEnemy(25, enemyEffects);
        const state = initializeCombatEncounter(makePlayer([]), enemy, undefined, 7);
        const projection = projectCombatOutcome(state);

        expect(projection.pendingDot).toBe(40);
        expect(projection.pendingDot).toBe(getPendingDotTotal(state.enemy, state.round).total);
        expect(projection.roundsToKill).toBe(3);
        expect(projection.isLethalInFlight).toBe(true);
    });
});
