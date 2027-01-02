/**
 * END's hourglass (344.5, A11): nothing to round 44, the rounds left from 45,
 * red for the last two, the sand out at 60, and a hold that reads the round
 * limit without ending the turn. The rounds are set on the engine's own state
 * and read through the presenter.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { ROUND_LIMIT, rollEncounterDice } from '@mechanics';
import { CombatBoard, type DragController } from '@/components/combat/encounter/CombatBoard';
import {
    END_BTN_H, END_BTN_W, END_HELD_LINE_MS,
} from '@/components/combat/encounter/CombatFooterDock';
import { hourglassSand } from '@/components/combat/encounter/EndHourglass';
import { ROUND_LIMIT_COPY } from '@/components/combat/encounter/round-limit.copy';
import { buildCombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { createSettingsStore } from '@/state/settings';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { NO_STORAGE, withAllProviders } from '@/test-utils/withAllProviders';
import { currentPalette } from '@/theme/runtime';

const noopDrag = (): DragController =>
    ({ begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);

function renderAt(round: number, reducedMotion: 'on' | 'off' = 'off') {
    const { store, combat } = startRealFight(REAL_FIGHT_FIXTURE, { seed: 16 });
    const vm = buildCombatViewModel({ ...rollEncounterDice(combat).state, round });
    const onEndPhase = jest.fn();
    const settings = createSettingsStore({ storage: NO_STORAGE, initial: { reducedMotion } });
    const { tree } = withAllProviders(
        <CombatBoard
            vm={vm} drag={noopDrag()} stagedUids={[]}
            onApply={jest.fn()} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()}
            onSignature={jest.fn()} onInspect={jest.fn()} onEndPhase={onEndPhase}
        />,
        { store, settings },
    );
    render(tree);
    return { onEndPhase };
}

const end = () => screen.getByTestId('combat-end-phase');
const styleOf = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style) as Record<string, unknown>;

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

describe('A11 — END and the rounds left', () => {
    it('round 44 draws END as it was: no number, no running glass, nothing extra said', () => {
        renderAt(44);
        expect(screen.queryByTestId('combat-end-rounds-left')).toBeNull();
        expect(screen.queryByTestId('combat-end-hourglass')).toBeNull();
        expect(within(end()).getByTestId('combat-end-glyph')).toBeTruthy();
        expect(within(end()).getByText('END')).toBeTruthy();
        expect(end().props.accessibilityLabel).toBe('End phase — the enemy acts, then the next phase begins.');
    });

    const ROUNDS: [number, string, 'sulfur' | 'blood'][] = [
        [45, '15', 'sulfur'],
        [57, '3', 'sulfur'],
        [58, '2', 'blood'],
        [59, '1', 'blood'],
        [60, '0', 'blood'],
    ];
    it.each(ROUNDS)('round %i shows %s in %s, and the button keeps its size', (round, left, ink) => {
        renderAt(round);
        const colour = currentPalette()[ink];
        expect(screen.getByTestId('combat-end-rounds-left').props.children).toBe(Number(left));
        expect(styleOf('combat-end-rounds-left').color).toBe(colour);
        expect(styleOf('combat-end-phase')).toMatchObject({ width: END_BTN_W, height: END_BTN_H, borderColor: colour });
        expect(screen.getByTestId('combat-end-hourglass')).toBeTruthy();
    });

    it('the top bulb is empty on the last round, and its grain has stopped', () => {
        renderAt(ROUND_LIMIT);
        expect(screen.queryByTestId('combat-end-sand-top')).toBeNull();
        expect(screen.getByTestId('combat-end-sand-bottom')).toBeTruthy();
        expect(screen.queryByTestId('combat-end-grain')).toBeNull();
    });

    it('the sand is all above at the start, all below at the end', () => {
        expect(hourglassSand(1)).toEqual({ top: expect.any(String), bottom: null });
        expect(hourglassSand(0)).toEqual({ top: null, bottom: expect.any(String) });
        const half = hourglassSand(0.5);
        expect(half.top).not.toBeNull();
        expect(half.bottom).not.toBeNull();
    });

    it('with reduced motion the glass stands still and the number stays', () => {
        renderAt(50, 'on');
        expect(screen.queryByTestId('combat-end-grain')).toBeNull();
        expect(screen.getByTestId('combat-end-rounds-left').props.children).toBe(10);
    });

    it('without it, a grain falls', () => {
        renderAt(50, 'off');
        expect(screen.getByTestId('combat-end-grain')).toBeTruthy();
    });

    it('a screen reader hears the rounds left with END\'s name, and the limit', () => {
        renderAt(45);
        expect(end().props.accessibilityLabel).toContain('15 rounds left after this one. Every fight is lost at round 60.');
    });

    it('says one round, then the last round', () => {
        expect(ROUND_LIMIT_COPY.spoken(1)).toBe('1 round left after this one.');
        expect(ROUND_LIMIT_COPY.spoken(0)).toBe('This is the last round.');
    });
});

describe('A11 — holding END', () => {
    it.each([3, 45, 60])('at round %i a hold opens the line and ends nothing; the line closes by itself', (round) => {
        const { onEndPhase } = renderAt(round);
        fireEvent(end(), 'longPress');
        expect(within(screen.getByTestId('combat-end-held')).getByText('Every fight is lost at round 60.')).toBeTruthy();
        expect(onEndPhase).not.toHaveBeenCalled();
        act(() => { jest.advanceTimersByTime(END_HELD_LINE_MS + 10); });
        expect(screen.queryByTestId('combat-end-held')).toBeNull();
    });

    it('the next touch closes the line, and a plain press still ends the turn', () => {
        const { onEndPhase } = renderAt(45);
        fireEvent(end(), 'longPress');
        fireEvent(end(), 'pressIn');
        expect(screen.queryByTestId('combat-end-held')).toBeNull();
        fireEvent.press(end());
        expect(onEndPhase).toHaveBeenCalledTimes(1);
    });
});
