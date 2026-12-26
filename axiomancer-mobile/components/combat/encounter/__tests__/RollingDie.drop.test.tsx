/**
 * The throw of a die that missed ends on one picture, the hole and no cube,
 * however it gets there: played through, skipped, or not played at all.
 */
import React from 'react';
import { act, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { RollingDie } from '@/components/combat/encounter/RollingDie';
import { planDiceRoll, type RollMode } from '@/state/combat/dice-roll-ritual';
import { DICE_ROLL_TIMING } from '@/state/combat/dice-roll-ritual.timing';
import type { CombatDieVM } from '@/state/presenters/combat-encounter.engine';

const MISSED = {
    id: 'd', color: 'body', colorHex: '#c23b3b', glyph: '♦', stanceLabel: 'BODY',
    spent: false, isX: false, draggable: false, face: 'miss',
} as CombatDieVM;

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

const throwDie = (mode: RollMode, die: CombatDieVM = MISSED) => {
    const plan = planDiceRoll([die], null, mode, DICE_ROLL_TIMING)[0];
    const onTumbleChange = jest.fn<(id: string, on: boolean) => void>();
    const at = (skipNonce: number) => <RollingDie die={die} mode={mode} plan={plan} skipNonce={skipNonce} onTumbleChange={onTumbleChange} />;
    const view = render(at(0));
    return { onTumbleChange, skip: () => view.rerender(at(1)), plan };
};
const wait = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });

const expectHoleOnly = () => {
    expect(screen.getByTestId('combat-hole-d')).toBeTruthy();
    expect(screen.queryByTestId('combat-falling-d')).toBeNull();
    expect(screen.queryByTestId('combat-cube-d')).toBeNull();
};

describe('a die that missed', () => {
    it('falls as a cube, then is a hole, and reports the throw over once', () => {
        const { onTumbleChange, plan } = throwDie('animate');
        expect(plan.tumbles).toBe(true);
        expect(screen.getByTestId('combat-falling-d', { includeHiddenElements: true })).toBeTruthy();
        expect(onTumbleChange.mock.calls).toEqual([['d', true]]);
        wait(plan.startDelayMs + plan.tumbleDurationMs + DICE_ROLL_TIMING.dropPauseMs + DICE_ROLL_TIMING.dropMs + 200);
        expectHoleOnly();
        expect(onTumbleChange.mock.calls).toEqual([['d', true], ['d', false]]);
    });

    it('a skip lands on the same picture', () => {
        const { onTumbleChange, skip } = throwDie('animate');
        act(() => { skip(); });
        expectHoleOnly();
        expect(onTumbleChange.mock.calls.at(-1)).toEqual(['d', false]);
    });

    it('with reduced motion it starts there', () => {
        const { onTumbleChange } = throwDie('instant');
        expectHoleOnly();
        expect(onTumbleChange).not.toHaveBeenCalled();
    });
});

it('a die that hit never draws a hole', () => {
    throwDie('animate', { ...MISSED, face: 'mana', draggable: true });
    expect(screen.queryByTestId('combat-hole-d')).toBeNull();
    expect(screen.getByTestId('combat-cube-d')).toBeTruthy();
});
