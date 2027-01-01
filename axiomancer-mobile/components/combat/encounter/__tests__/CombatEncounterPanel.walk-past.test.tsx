/**
 * CombatEncounterPanel: the Sea Boots' WALK PAST on the reveal. The button only
 * shows with a pair that can walk, asks first (price and what is missed), goes
 * back without using, uses on the yes, and the ask is a capped column, not the
 * full width of the screen.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { BOOTS_PAIRS } from '@mechanics';

import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { fightRecorder } from '@/lib/fightRecorder';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { bootsAsk } from '@/state/presenters/boots.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/lib/buildProfile', () => ({
    isDevToolsEnabled: jest.fn(() => true),
    getBuildProfile: jest.fn(() => 'preview'),
    getBuildCommit: jest.fn(() => 'abc1234'),
}));

const CARDS = ['grey-strike', 'grey-strike', 'grey-strike', 'grey-strike', 'grey-strike'];

beforeEach(() => {
    jest.useFakeTimers();
    devSettingsStore.set({ forceMercyCheck: false, playLogging: false });
});

afterEach(() => {
    devSettingsStore.set({ forceMercyCheck: false, playLogging: true });
    void fightRecorder.end('retreat');
    jest.useRealTimers();
    jest.restoreAllMocks();
});

function mount(walk: boolean) {
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
    });
    const onUse = jest.fn();
    const { tree } = withAllProviders(
        <CombatEncounterPanel
            enemy={enemy} bootstrapPlayer={store.getState().player} deck={CARDS} seed={7}
            persistOutcome={false} onExit={() => undefined}
            walkPast={walk ? { ask: bootsAsk('sea', ['The fight with the foe.']), onUse } : undefined}
        />,
        { store },
    );
    render(tree);
    return { onUse };
}

describe('WALK PAST on the reveal', () => {
    it('is absent without a pair that can walk', () => {
        mount(false);
        expect(screen.queryByTestId('combat-walk-past')).toBeNull();
    });

    it('asks first: the price and what is missed, in a capped column, and BACK uses nothing', () => {
        const { onUse } = mount(true);
        expect(screen.queryByTestId('boots-ask')).toBeNull();
        act(() => { fireEvent.press(screen.getByTestId('combat-walk-past')); });
        expect(screen.getByTestId('boots-ask')).toBeTruthy();
        expect(screen.getByText(BOOTS_PAIRS.sea.price)).toBeTruthy();
        expect(screen.getByText('The fight with the foe.')).toBeTruthy();
        const column = StyleSheet.flatten(screen.getByTestId('combat-walk-ask').props.style);
        expect(column.maxWidth).toBeLessThanOrEqual(420);
        act(() => { fireEvent.press(screen.getByTestId('boots-ask-back')); });
        expect(screen.queryByTestId('boots-ask')).toBeNull();
        expect(screen.getByTestId('combat-enter')).toBeTruthy();
        expect(onUse).not.toHaveBeenCalled();
    });

    it('USE THEM uses the pair once', () => {
        const { onUse } = mount(true);
        act(() => { fireEvent.press(screen.getByTestId('combat-walk-past')); });
        act(() => { fireEvent.press(screen.getByTestId('boots-ask-use')); });
        expect(onUse).toHaveBeenCalledTimes(1);
    });
});
