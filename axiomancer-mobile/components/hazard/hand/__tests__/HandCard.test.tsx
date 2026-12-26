/**
 * A flat card's refused half: its empty die place blinks once for each touch
 * that found no die, and for nothing else.
 */

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { createHazardPuzzleSession } from '@mechanics';

import { handColumns, selectHazardHandVM } from '@/state/presenters/hazard-hand.engine';
import { withAllProviders } from '@/test-utils/withAllProviders';

import { HAND_CASES } from '../hand.cases';
import { HandCard, type HandCardVM } from '../HandCard';

const mockBlink = jest.fn();
jest.mock('react-native-reanimated', () => {
    const actual = jest.requireActual<Record<string, unknown>>('react-native-reanimated');
    // A blink is the one repeated animation a card has.
    return { ...actual, __esModule: true, withRepeat: (v: unknown) => { mockBlink(); return v; } };
});

const { layout } = HAND_CASES.find((c) => c.id === 'bw-m2')!;
const vm = selectHazardHandVM(createHazardPuzzleSession(layout, layout.route), handColumns(layout, []));
const card = vm.left[0] as HandCardVM;
const dimmed = (state: 'dim' | 'ready'): HandCardVM => ({ ...card, die: { ...card.die, state } });
const tree = (refused: number, state: 'dim' | 'ready' = 'dim') => withAllProviders(
    <HandCard card={dimmed(state)} width={168} height={65} nameHeight={18} freeWidth={76} scale={1} refused={refused} onTouch={() => undefined} onHold={() => undefined} />,
).tree;

beforeEach(() => {
    mockBlink.mockClear();
});

describe('a refused half blinks', () => {
    it('once for each refusal', () => {
        render(tree(0));
        expect(mockBlink).not.toHaveBeenCalled();
        screen.rerender(tree(1));
        expect(mockBlink).toHaveBeenCalledTimes(1);
        screen.rerender(tree(2));
        expect(mockBlink).toHaveBeenCalledTimes(2);
    });

    it('and not again when the half lights up or dims later, or when the card is drawn anew', () => {
        render(tree(0));
        screen.rerender(tree(1));
        screen.rerender(tree(1, 'ready'));
        screen.rerender(tree(1, 'dim'));
        expect(mockBlink).toHaveBeenCalledTimes(1);
        screen.unmount();
        render(tree(1));
        expect(mockBlink).toHaveBeenCalledTimes(1);
    });
});
