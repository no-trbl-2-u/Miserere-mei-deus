/**
 * The rock chapel's step: a player standing there may stoop to the shoes,
 * which shows the line and changes nothing. No other node offers it.
 */

import { describe, expect, it } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { BOOTS_CHAPEL_LINE } from '@mechanics';

import { ChapelStoop } from '@/components/exploration/ChapelStoop';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createFixtureStore } from '@/test-utils/fixtureStore';

function mountAt(node: string) {
    const handle = createFixtureStore({
        id: `chapel-${node}`, seed: `chapel-${node}`,
        world: { continent: 'coastal-continent', map: 'charcoal-wood', node },
    });
    render(
        <GameStoreProvider store={handle.store}>
            <ChapelStoop />
        </GameStoreProvider>,
    );
    return handle;
}

describe('the rock chapel step', () => {
    it('offers the stoop on the chapel node, and the stoop shows the line and writes nothing', () => {
        const handle = mountAt('cw-16');
        const before = handle.store.getState();
        fireEvent.press(screen.getByTestId('chapel-stoop'));
        expect(screen.getByTestId('chapel-line').props.children).toBe(BOOTS_CHAPEL_LINE);
        expect(handle.store.getState()).toBe(before);
    });

    it('offers no stoop on any other node', () => {
        mountAt('cw-12');
        expect(screen.queryByTestId('chapel-stoop')).toBeNull();
    });
});
