import React from 'react';
import { StyleSheet, View } from 'react-native';
import { act, fireEvent, render, within } from '@testing-library/react-native';

import { HazardBoard } from '../HazardBoard';
import type { HazardViewModel } from '@/state/presenters/hazard.engine';
import type { DragController } from '../HazardBoard';
import { playEffect } from '@/lib/platform/audio';

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Reanimated = require('react-native-reanimated/mock');
    
    // The mock for `call` immediately calls the callback which is incorrect
    // So we override it with a no-op
    Reanimated.default.call = () => {};
    
    return Reanimated;
});

// Mock react-native-gesture-handler with a chainable builder — the real
// Gesture API returns `this` from every configurator (minDistance,
// enabled, maxDistance, onStart, …), so a partial object breaks render.
jest.mock('react-native-gesture-handler', () => {
    const chainable = () => {
        const gesture: Record<string, unknown> = {};
        for (const method of [
            'minDistance', 'maxDistance', 'enabled',
            'onStart', 'onUpdate', 'onEnd', 'onFinalize',
        ]) {
            gesture[method] = () => gesture;
        }
        return gesture;
    };
    return {
        Gesture: {
            Pan: chainable,
            Tap: chainable,
            Exclusive: (...gestures: unknown[]) => gestures[0],
        },
        GestureDetector: ({ children }: { children: React.ReactNode }) => children,
    };
});

const mockHazardViewModel: HazardViewModel = {
    active: true,
    phase: 'playing',
    title: 'Forest Ambush',
    scenario: 'Bandits block your path',
    boardHeadline: 'The Ambush Springs',
    boardNote: 'Cast your dice',
    roundLabel: 'Round 1',
    roundRoman: 'I',
    totalRounds: 3,
    marks: [],
    routeKey: 'risk',
    routeLabel: 'Risky Route',
    routeChoices: [],
    hand: [
        {
            uid: 'hand-1',
            cardId: 'strike',
            name: 'Strike',
            kind: 'red',
            rarity: 'common',
            dead: false,
            utility: false,
            free: { force: 2, escape: 0 },
            powered: { force: 4, escape: 0 },
            freeEffects: [], poweredEffects: [], freeEffectLabel: '',
            poweredEffectLabel: '',
            flavor: 'Basic attack',
            keywords: [],
            dieAvailable: true,
            poweredByDieId: null,
            applied: false,
            salvageLabel: null,
        },
    ],
    play: [],
    deckCount: 10,
    discardCount: 2,
    thresholdLadder: [
        { key: 'force', label: 'FORCE', values: [4, 8, 12] },
        { key: 'escape', label: 'ESCAPE', values: [3, 6, 9] },
    ],
    resolveEnabled: true,
    resolveLabel: 'CAST DICE',
    resolveSubLabel: 'RESOLVE',
    resolveFlash: null,
    outcome: null,
    dice: [
        {
            id: 'die-1',
            kind: 'red',
            state: 'available',
            isHex: false,
            usable: true,
            temporary: false,
            accessibilityLabel: 'Red die, available',
        },
    ],
    diceReady: 1,
    hexCount: 0,
    bothRequired: false,
    meters: [
        {
            key: 'force',
            label: 'FORCE',
            value: 2,
            valueLabel: '2',
            debt: false,
            need: 12,
            met: false,
        },
    ],
    meterDetail: null,
    momentumNote: null,
    rewards: null,
};

const mockDragController: DragController = {
    begin: jest.fn(),
    move: jest.fn(),
    end: jest.fn(),
    active: null,
};

describe('HazardBoard', () => {
    const mockProps = {
        vm: mockHazardViewModel,
        drag: mockDragController,
        onStage: jest.fn(),
        onUnstage: jest.fn(),
        onPower: jest.fn(),
        onDiscard: jest.fn(),
        onResolve: jest.fn(),
        onApply: jest.fn(),
        onInspect: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders without crashing with valid props', () => {
        const { root } = render(<HazardBoard {...mockProps} />);
        expect(root).toBeTruthy();
    });

    it('renders round information', () => {
        const { getByText } = render(<HazardBoard {...mockProps} />);
        expect(getByText('Round 1')).toBeTruthy();
    });

    it('renders hand cards', () => {
        const { getByText } = render(<HazardBoard {...mockProps} />);
        expect(getByText('Strike')).toBeTruthy();
    });

    it('renders resolve button when enabled', () => {
        const { getByText } = render(<HazardBoard {...mockProps} />);
        // The button face is fixed PLAY copy; the VM drives the sub-label.
        expect(getByText('PLAY')).toBeTruthy();
        expect(getByText('RESOLVE')).toBeTruthy();
    });

    it('draws the bin', () => {
        const { getByTestId, getByText } = render(<HazardBoard {...mockProps} />);
        expect(getByTestId('hazard-trash')).toBeTruthy();
        expect(getByText('SCRAP')).toBeTruthy();
    });

    it('only the story strip gives up room to the staged cards (339 A21)', () => {
        const { getByTestId } = render(<HazardBoard {...mockProps} vm={{ ...mockHazardViewModel, play: mockHazardViewModel.hand, hand: [] }} />);
        const flat = (id: string) => StyleSheet.flatten(getByTestId(id).props.style);
        expect(getByTestId('hazard-apply-hand-1')).toBeTruthy();
        // The strip gives up its room first; only then does the play area
        // shrink, and its cards scroll in it rather than run under PLAY.
        expect(flat('hazard-play-area')).toMatchObject({ flexGrow: 1, flexShrink: 1, minHeight: 0 });
        expect(flat('hazard-story-strip').flexShrink).toBeGreaterThan(100);
        expect(flat('hazard-play-area').flexBasis).toBeUndefined();
        expect(flat('hazard-play-area').flex).toBeUndefined();
        expect(flat('hazard-dock').flexShrink).toBe(0);
        expect(flat('hazard-story-strip')).toMatchObject({ minHeight: 0, overflow: 'hidden' });
    });

    it('scrolls the staged cards and the whole hint together, never squeezing the hint', () => {
        const { getByTestId } = render(<HazardBoard {...mockProps} vm={{ ...mockHazardViewModel, play: mockHazardViewModel.hand, hand: [] }} />);
        const scroll = within(getByTestId('hazard-play-scroll'));
        expect(scroll.getByTestId('hazard-apply-hand-1')).toBeTruthy();
        expect(scroll.getByTestId('hazard-play-hint').props.numberOfLines).toBeUndefined();
    });

    it('scrolls the play area only when what is in it does not fit', () => {
        const { getByTestId } = render(<HazardBoard {...mockProps} />);
        const scroll = () => getByTestId('hazard-play-scroll');
        fireEvent(scroll(), 'layout', { nativeEvent: { layout: { height: 150 } } });
        fireEvent(scroll(), 'contentSizeChange', 320, 150);
        expect(scroll().props.scrollEnabled).toBe(false);
        fireEvent(scroll(), 'contentSizeChange', 320, 300);
        expect(scroll().props.scrollEnabled).toBe(true);
    });

    it('renders progress meters', () => {
        const { getByText } = render(<HazardBoard {...mockProps} />);
        expect(getByText('FORCE')).toBeTruthy();
    });

    it('draws no debt mark on a meter at or above zero', () => {
        const { queryByTestId } = render(<HazardBoard {...mockProps} />);
        expect(queryByTestId('hazard-meter-force-debt')).toBeNull();
    });

    // A staged Toll with no die pushes the total below zero: the meter shows
    // the debt, signed, instead of clamping to an empty bar at 0.
    it('shows a meter below zero as a debt, signed and announced', () => {
        const vm: HazardViewModel = {
            ...mockHazardViewModel,
            meters: [{ key: 'force', label: 'FORCE', value: -2, valueLabel: '−2', debt: true, need: 4, met: false }],
        };
        const { getByTestId, getByText, getByLabelText } = render(<HazardBoard {...mockProps} vm={vm} />);
        expect(getByTestId('hazard-meter-force-debt')).toBeTruthy();
        expect(getByText('−2', { exact: false })).toBeTruthy();
        expect(getByLabelText('FORCE progress: debt of 2, goal 4 - not yet met')).toBeTruthy();
    });

    it('handles disabled resolve button', () => {
        const vmWithDisabledResolve = {
            ...mockHazardViewModel,
            resolveEnabled: false,
        };
        
        const { root } = render(
            <HazardBoard 
                {...mockProps} 
                vm={vmWithDisabledResolve} 
            />
        );
        expect(root).toBeTruthy();
    });
});
describe('HazardBoard — a die dropped loosely in the play area', () => {
    const AREA = { x: 0, y: 0, width: 300, height: 200 };
    const inView = { x: 0, y: 10, width: 100, height: 150 };
    const scrolledOut = { x: 0, y: 260, width: 100, height: 150 };
    let spy: jest.SpyInstance;
    afterEach(() => spy.mockRestore());

    /** Drops a red die clear of every card; `cards` says where each red staged card lies. */
    async function drop(cards: Record<string, typeof AREA>) {
        // Jest lays nothing out: each node answers with its rect, and every other node with the play area's.
        spy = jest.spyOn(View.prototype as unknown as { measure: (cb: (...a: number[]) => void) => void }, 'measure')
            .mockImplementation(function (this: { props?: { testID?: string } }, cb) {
                const at = cards[(this.props?.testID ?? '').replace('hazard-staged-', '')] ?? AREA;
                cb(0, 0, at.width, at.height, at.x, at.y);
            });
        const onPower = jest.fn();
        const noop = () => undefined;
        const drag = { begin: noop, move: noop, end: noop, active: null } as DragController & { resolveDrop?: (p: unknown, x: number, y: number) => Promise<void> };
        const vm: HazardViewModel = { ...mockHazardViewModel, play: Object.keys(cards).map((uid) => ({ ...mockHazardViewModel.hand[0], uid })) };
        render(<HazardBoard vm={vm} drag={drag} onStage={noop} onUnstage={noop} onPower={onPower} onApply={noop} onDiscard={noop} onResolve={noop} onInspect={noop} />);
        await act(async () => { await drag.resolveDrop!({ type: 'die', dieId: 'die-1', die: vm.dice[0] }, 250, 100); });
        return onPower.mock.calls;
    }

    it('goes to the one card in view that takes it, whatever is scrolled out of view', async () => {
        expect(await drop({ a: inView, b: scrolledOut })).toEqual([['a', 'die-1']]);
    });
    it('never goes to a card the player cannot see', async () => {
        expect(await drop({ b: scrolledOut })).toEqual([]);
    });
    it('goes nowhere when two cards in view take it', async () => {
        expect(await drop({ a: inView, c: { ...inView, x: 110 } })).toEqual([]);
    });
});

describe('HazardBoard — the round hazard\'s verdict sound', () => {
    const drag = { begin: jest.fn(), move: jest.fn(), end: jest.fn(), active: null } as unknown as DragController;
    const noop = () => undefined;
    const board = (vm: HazardViewModel) => (
        <HazardBoard vm={vm} drag={drag} onStage={noop} onUnstage={noop} onPower={noop} onApply={noop} onDiscard={noop} onResolve={noop} onInspect={noop} />
    );
    const ended = (tier: 'perfect' | 'complete' | 'failure'): HazardViewModel => ({
        ...mockHazardViewModel,
        phase: 'outcome',
        outcome: { tier, word: '', sub: '', line: '', ctaLabel: '', marks: [] },
    });

    beforeEach(() => jest.mocked(playEffect).mockClear());

    it.each([['perfect', 'win'], ['complete', 'win'], ['failure', 'fall']] as const)(
        'a %s hazard asks for %s, once',
        (tier, id) => {
            const view = render(board(mockHazardViewModel));
            view.rerender(board(ended(tier)));
            view.rerender(board(ended(tier)));
            expect(jest.mocked(playEffect).mock.calls).toEqual([[id]]);
        },
    );

    it('a board mounted on an ended hazard says nothing', () => {
        render(board(ended('failure')));
        expect(playEffect).not.toHaveBeenCalled();
    });
});
