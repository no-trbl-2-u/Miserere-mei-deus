/**
 * CombatEncounterPanel — what waited for this fight is taken at its start: a
 * fight that writes back empties the save's field, one that writes nothing back
 * leaves it.
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import { describe, expect, it } from '@jest/globals';

import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

const WAITING = [{ effect: 'thorns' as const, amount: 5 }];

function mountFight(persistOutcome: boolean) {
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, { player: { nextFight: WAITING } });
    const { tree } = withAllProviders(
        <CombatEncounterPanel
            enemy={enemy} bootstrapPlayer={store.getState().player} seed={7}
            persistOutcome={persistOutcome} onExit={() => undefined}
        />,
        { store },
    );
    render(tree);
    return store.getState().player;
}

describe('CombatEncounterPanel next-fight effects', () => {
    it('empties the field once the fight has opened', () => {
        expect(mountFight(true).nextFight).toBeUndefined();
    });

    it('leaves it for a fight that writes nothing back', () => {
        expect(mountFight(false).nextFight).toEqual(WAITING);
    });
});
