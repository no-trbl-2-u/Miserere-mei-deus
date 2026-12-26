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
import { HazardHeader } from '../HazardHeader';

const vm = {
    title: 'Forest Ambush',
    routeKey: 'risk',
    routeLabel: 'Risky Route',
    roundLabel: 'Round 2',
    marks: ['hit', 'miss'],
    boardHeadline: 'The Ambush Springs',
    boardNote: 'Cast your dice',
} as unknown as HazardViewModel;

describe('HazardHeader', () => {
    it('shows the title, route, round, headline and note', () => {
        const { getByText } = render(<HazardHeader vm={vm} />);
        expect(getByText('Forest Ambush')).toBeTruthy();
        expect(getByText('Risky Route')).toBeTruthy();
        expect(getByText('Round 2')).toBeTruthy();
        expect(getByText('The Ambush Springs')).toBeTruthy();
        expect(getByText('— Cast your dice')).toBeTruthy();
    });

    it('drops the story strip when the board gives its room up', () => {
        const { queryByText } = render(<HazardHeader vm={vm} sceneHeight={0} />);
        expect(queryByText('The Ambush Springs')).toBeNull();
        expect(queryByText('Forest Ambush')).toBeTruthy();
    });

    it('draws the subtitle under the title when the vm has one', () => {
        const { getByTestId, queryByTestId, rerender } = render(<HazardHeader vm={{ ...vm, title: 'The wreck', subtitle: 'THE FAILING LEDGE' } as HazardViewModel} />);
        expect(getByTestId('hazard-header-subtitle')).toBeTruthy();
        rerender(<HazardHeader vm={vm} />);
        expect(queryByTestId('hazard-header-subtitle')).toBeNull();
    });

    it('draws one ledger mark per round result', () => {
        const { getByTestId } = render(<HazardHeader vm={vm} />);
        expect(getByTestId('hazard-ledger').children).toHaveLength(2);
    });
});
