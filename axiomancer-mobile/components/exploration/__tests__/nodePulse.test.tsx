/** An offered place pulses on the map, and holds still with reduced motion. */

import React from 'react';
import { render } from '@testing-library/react-native';

const mockMotion = { reduced: false };
const mockRepeat = jest.fn((v: number) => v);
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockMotion.reduced }));
jest.mock('react-native-reanimated', () => ({
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    ...require('react-native-reanimated/mock'),
    withRepeat: (v: number) => mockRepeat(v),
}));

import { ExplorationNode } from '../ExplorationNode';

const node = (kind: 'available' | 'completed') => ({
    id: 'n', label: 'A place', kind, type: 'encounter' as const, x: 100, y: 200, triggersCombat: true,
});

const draw = (kind: 'available' | 'completed') => render(<ExplorationNode node={node(kind)} onNodePress={jest.fn()} isSelected={false} />);

beforeEach(() => mockRepeat.mockClear());

it('pulses a place on offer, and no other', () => {
    mockMotion.reduced = false;
    draw('completed');
    expect(mockRepeat).not.toHaveBeenCalled();
    draw('available');
    expect(mockRepeat).toHaveBeenCalledTimes(1);
});

it('holds a place on offer still with reduced motion', () => {
    mockMotion.reduced = true;
    draw('available');
    expect(mockRepeat).not.toHaveBeenCalled();
});
