/**
 * CombatEncounterPanel — the first-fight "tap a card, then tap it again" hint
 * (phase CA1a, A1-A3).
 *
 * A fresh run's empty play region and the card detail sheet both carry the one
 * line until the first card is staged; after that neither does, for the rest
 * of the run, including a remount of the panel on the same stored run.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import type { CombatBoardProps } from '@/components/combat/encounter/CombatBoard';
import { PLAY_HINT_COPY } from '@/components/combat/encounter/play-hint.copy';
import { PLAY_HINT_FLAGS } from '@/state/combat/play-hint';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';

const CARDS = ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward'];

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

function mount(store?: ReturnType<typeof startRealFight>['store']) {
    const fight = startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
    });
    const useStore = store ?? fight.store;
    const { tree } = withAllProviders(
        <CombatEncounterPanel
            enemy={fight.enemy} bootstrapPlayer={fight.store.getState().player} deck={CARDS} seed={7}
            persistOutcome={false} onExit={() => undefined}
        />,
        { store: useStore },
    );
    const view = render(tree);
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    act(() => { jest.advanceTimersByTime(5000); });
    return { store: useStore, view, adapter: fight.adapter };
}

function board(): CombatBoardProps {
    return screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;
}

describe('the first-fight play hint', () => {
    it('A1: a fresh run shows the line on the empty play region', () => {
        mount();
        expect(screen.getByTestId('combat-stage-hint')).toHaveTextContent('tap a card, then tap it again to play it');
    });

    it('A3: the card detail shows the same line until the first stage', () => {
        mount();
        act(() => { board().onInspect(board().vm.hand[0]); });
        expect(screen.getByTestId('combat-card-detail-play-hint')).toHaveTextContent(PLAY_HINT_COPY.stage);
    });

    it('A2/A3: after the first stage the line is gone, the slot holds the flag, and a reload from that slot keeps it gone', () => {
        const { store, view, adapter } = mount();
        const savesBefore = adapter.saveCount;
        act(() => { board().onStage(board().vm.hand[0].uid); });
        expect(store.getState().flags).toContain(PLAY_HINT_FLAGS.stage);
        expect(screen.queryByText(PLAY_HINT_COPY.stage)).toBeNull();

        // The first stage saved: the stored slot, not just memory, holds the flag.
        expect(adapter.saveCount).toBeGreaterThan(savesBefore);
        expect(adapter.load()?.flags).toContain(PLAY_HINT_FLAGS.stage);

        act(() => { board().onUnstage(board().vm.hand[0].uid); });
        expect(screen.queryByText(PLAY_HINT_COPY.stage)).toBeNull();
        act(() => { board().onInspect(board().vm.hand[0]); });
        expect(screen.queryByTestId('combat-card-detail-play-hint')).toBeNull();

        // A reload: a fresh store booted from the stored slot alone (the old
        // in-memory store is dropped), the panel mounted over it.
        const stored = adapter.load();
        view.unmount();
        const reloaded = createAppStore({ adapter: createMemoryAdapter(stored) });
        expect(reloaded.getState().flags).toContain(PLAY_HINT_FLAGS.stage);
        mount(reloaded);
        expect(screen.queryByText(PLAY_HINT_COPY.stage)).toBeNull();
    });
});
