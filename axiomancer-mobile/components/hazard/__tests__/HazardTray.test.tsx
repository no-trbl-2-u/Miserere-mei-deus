import React from 'react';
import { render } from '@testing-library/react-native';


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


import type { HazardViewModel } from '@/state/presenters/hazard.engine';
import type { DragController } from '../hazardDrop';
import { HazardTray, HazardTrashBin } from '../HazardTray';

const die = (id: string) => ({
    id,
    kind: 'red',
    state: 'available',
    isHex: false,
    usable: true,
    temporary: false,
    accessibilityLabel: `${id} label`,
});

const drag: DragController = { begin: jest.fn(), move: jest.fn(), end: jest.fn(), active: null };

describe('HazardTray', () => {
    it('counts ready dice and hexes and lists every die', () => {
        const vm = { dice: [die('a'), die('b')], diceReady: 2, hexCount: 1 } as unknown as HazardViewModel;
        const { getByText, getByTestId } = render(<HazardTray vm={vm} drag={drag} />);
        expect(getByText('2 READY')).toBeTruthy();
        expect(getByText(/1 ✕/)).toBeTruthy();
        expect(getByTestId('hazard-dice-tray').children).toHaveLength(2);
    });

    it('omits the hex count when there are none', () => {
        const vm = { dice: [], diceReady: 0, hexCount: 0 } as unknown as HazardViewModel;
        const { queryByText } = render(<HazardTray vm={vm} drag={drag} />);
        expect(queryByText(/✕/)).toBeNull();
    });
});

describe('HazardTrashBin', () => {
    it('renders the labelled bin', () => {
        const { getByTestId, getByText } = render(<HazardTrashBin binRef={null} dragging={false} />);
        expect(getByTestId('hazard-trash').props.accessibilityLabel).toMatch(/Trash bin/);
        expect(getByText('SCRAP')).toBeTruthy();
    });

    it('turns blood-red only while a card is dragged', () => {
        const idle = render(<HazardTrashBin binRef={null} dragging={false} />);
        const live = render(<HazardTrashBin binRef={null} dragging />);
        const flat = (r: ReturnType<typeof render>) =>
            Object.assign({}, ...[r.getByTestId('hazard-trash').props.style].flat(2).filter(Boolean));
        expect(flat(idle).borderStyle).toBe('dashed');
        expect(flat(live).borderStyle).toBe('solid');
    });
});
