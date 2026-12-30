/**
 * The EXILE pile on the board (A15): no button while the pile is empty, the
 * count on it once it holds a card, and a list of the cards behind it, Curses
 * included. The pile is set on the engine's own state and read through the
 * presenter.
 */

import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { BARNACLE_ID, BARNACLE_SACRIFICE, rollEncounterDice } from '@mechanics';
import { initProgramLedger } from '@mechanics/Combat/combat.card-program';
import { CombatBoard, type DragController } from '@/components/combat/encounter/CombatBoard';
import { buildCombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { createSettingsStore } from '@/state/settings';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { NO_STORAGE, withAllProviders } from '@/test-utils/withAllProviders';

const noopDrag = (): DragController =>
    ({ begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);

const fight = () => startRealFight(REAL_FIGHT_FIXTURE, { seed: 16 });

function renderWith(exiled: string[]) {
    const { store, combat } = fight();
    const state = rollEncounterDice(combat).state;
    const vm = buildCombatViewModel({ ...state, program: { ...(state.program ?? initProgramLedger()), exiled } });
    const settings = createSettingsStore({ storage: NO_STORAGE, initial: { reducedMotion: 'off' } });
    const { tree } = withAllProviders(
        <CombatBoard
            vm={vm} drag={noopDrag()} stagedUids={[]}
            onApply={jest.fn()} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()}
            onSignature={jest.fn()} onInspect={jest.fn()} onEndPhase={jest.fn()}
        />,
        { store, settings },
    );
    render(tree);
}

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

describe('A15 — the EXILE pile', () => {
    it('is not there at 0', () => {
        renderWith([]);
        expect(screen.getByTestId('combat-piles')).toBeTruthy();
        expect(screen.queryByTestId('combat-exile')).toBeNull();
    });

    it('shows the count, and opens a list of the cards that closes again', () => {
        renderWith([BARNACLE_ID, BARNACLE_ID]);
        expect(screen.getByTestId('combat-exile-count').props.children).toBe(2);
        expect(screen.getByTestId('combat-exile').props.accessibilityLabel).toBe('EXILE, 2 cards');
        expect(screen.queryByTestId('combat-exile-list')).toBeNull();

        fireEvent.press(screen.getByTestId('combat-exile'));
        const list = screen.getByTestId('combat-exile-list');
        // Two copies are two rows, each the opened card with its lines.
        expect(within(list).getAllByTestId(`deck-detail-${BARNACLE_ID}`)).toHaveLength(2);
        expect(within(list).getAllByTestId('deck-line-0')).toHaveLength(2);

        fireEvent.press(screen.getByTestId('combat-exile-close'));
        expect(screen.queryByTestId('combat-exile-list')).toBeNull();
    });

    it('prints a Curse\'s whole rule, the body die way out with it', () => {
        renderWith([BARNACLE_ID]);
        fireEvent.press(screen.getByTestId('combat-exile'));
        const list = screen.getByTestId('combat-exile-list');
        expect(within(list).getByText(new RegExp(`SACRIFICE ${BARNACLE_SACRIFICE} to be rid of it, or spend a body die`))).toBeTruthy();
    });

    it('lists a deck card beside a Curse, and the backdrop closes it', () => {
        const own = fight().combat.deck[0]!;
        renderWith([own, BARNACLE_ID]);
        fireEvent.press(screen.getByTestId('combat-exile'));
        const list = screen.getByTestId('combat-exile-list');
        expect(within(list).getByTestId(`deck-detail-${own}`)).toBeTruthy();
        expect(within(list).getByTestId(`deck-detail-${BARNACLE_ID}`)).toBeTruthy();
        fireEvent.press(screen.getByTestId('combat-exile-backdrop'));
        expect(screen.queryByTestId('combat-exile-list')).toBeNull();
    });
});
