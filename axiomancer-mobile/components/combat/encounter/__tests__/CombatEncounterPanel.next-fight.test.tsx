/**
 * CombatEncounterPanel — what waited for this fight stays on the save while the
 * fight runs, so a reload or a WITHDRAW keeps it. A fought fight takes it
 * (`END_COMBAT`).
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import { describe, expect, it } from '@jest/globals';

import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

const WAITING = [{ effect: 'thorns' as const, amount: 5 }];

function mountFight() {
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, { player: { nextFight: WAITING } });
    const { tree } = withAllProviders(
        <CombatEncounterPanel
            enemy={enemy} bootstrapPlayer={store.getState().player} seed={7}
            persistOutcome onExit={() => undefined}
        />,
        { store },
    );
    render(tree);
    return store;
}

describe('CombatEncounterPanel next-fight effects', () => {
    it('keeps them on the save while the fight runs, and through a withdraw', () => {
        const store = mountFight();
        expect(store.getState().player.nextFight).toEqual(WAITING);
        store.getState().endCombat('flee');
        expect(store.getState().player.nextFight).toEqual(WAITING);
    });

    it.each(['victory', 'defeat'] as const)('takes them once the fight ends in %s', (outcome) => {
        const store = mountFight();
        store.getState().endCombat(outcome);
        expect(store.getState().player.nextFight).toBeUndefined();
    });
});
