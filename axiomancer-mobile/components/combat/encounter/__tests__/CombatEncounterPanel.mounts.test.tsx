/**
 * CombatEncounterPanel — what it hands to the screens inside it: the draft's
 * lane line from the store to the victory screen's card offer, and the FREE
 * mark legend under an opened card. Real fights, through the board's own
 * handlers.
 */
// guard-test: pins mounts that already hold (the lane line reaching the victory screen, the FREE mark legend), which three review rows asked for; each case was shown to fail by removing the mount it pins.

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { cardLibrary, type EnemyDifficulty } from '@mechanics';

import type { CombatBoardProps } from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { fightRecorder } from '@/lib/fightRecorder';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

beforeEach(() => {
    jest.useFakeTimers();
    devSettingsStore.set({ forceMercyCheck: false, playLogging: false });
});

afterEach(() => {
    devSettingsStore.set({ playLogging: true });
    void fightRecorder.end('retreat');
    jest.useRealTimers();
});

function board(): CombatBoardProps {
    return screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;
}

/** Mount and enter a fight on `cardId` five times over, against a boss with `health` VITAE. */
function enter(cardId: string, health?: number) {
    const cards = Array<string>(5).fill(cardId);
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: cards, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
    });
    const foe = health === undefined ? enemy : { ...enemy, health, difficulty: 'boss' as EnemyDifficulty };
    const { tree } = withAllProviders(
        <CombatEncounterPanel
            enemy={foe} bootstrapPlayer={store.getState().player} deck={cards} seed={7}
            persistOutcome onExit={() => undefined}
        />,
        { store },
    );
    render(tree);
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    act(() => { jest.advanceTimersByTime(5000); });
    return store;
}

describe('the panel passes on', () => {
    it("the stored draft's lane line to the victory screen", () => {
        const store = enter('grey-strike', 1);
        const card = board().vm.hand[0];
        act(() => { board().onStage(card.uid); });
        act(() => { board().onApply(card.uid, null, false); });
        act(() => { jest.advanceTimersByTime(2000); });
        act(() => {
            store.setState({
                combatReward: { ...store.getState().combatReward, offers: ['grey-strike'], claimed: false, laneLine: 'A lane line.' },
            });
        });
        expect(screen.getByTestId('combat-reward-lane-line')).toHaveTextContent('A lane line.');
    });

    it('the FREE mark legend under an opened marked card', () => {
        enter(cardLibrary.find((c) => c.name === 'Salve')!.id);
        act(() => { board().onInspect(board().vm.hand[0]); });
        expect(screen.getByTestId('combat-free-mark-legend')).toHaveTextContent(/^SPLIT TILE: /);
    });
});
