/**
 * The finding panel: offered where a pair stands, beside the
 * stop's own event, and taking the pair leaves the worn one there.
 */

import { describe, expect, it } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { BOOTS_FINDINGS, BOOTS_PAIRS, wornBoots, type GameState } from '@mechanics';

import { BOOTS_PICTURE_FILES } from '@/assets/images/boots';
import { BootsFind } from '@/components/exploration/BootsFind';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { OWN_BOOTS_NAME, bootsStripLabel } from '@/state/presenters/boots.copy';
import { createFixtureStore } from '@/test-utils/fixtureStore';

function mountAt(node: string) {
    const handle = createFixtureStore({
        id: `bt-${node}`, seed: `bt-${node}`,
        world: { continent: 'coastal-continent', map: 'breakwater', node },
    });
    render(
        <GameStoreProvider store={handle.store}>
            <BootsFind />
        </GameStoreProvider>,
    );
    return handle;
}

const state = (handle: ReturnType<typeof mountAt>) => handle.store.getState() as unknown as GameState;

describe('<BootsFind>', () => {
    it('draws nothing where no pair stands', () => {
        mountAt('bw-w2');
        expect(screen.queryByTestId('boots-strip')).toBeNull();
    });

    it('opens on the finding, the gift and the price, and leaving changes nothing', () => {
        const handle = mountAt('bw-h5');
        expect(screen.getByTestId('boots-strip-picture').props.source).toEqual([BOOTS_PICTURE_FILES.sea]);
        fireEvent.press(screen.getByTestId('boots-strip'));
        expect(screen.getByTestId('boots-finding').props.children).toBe(BOOTS_FINDINGS.sea);
        expect(screen.getByTestId('boots-picture').props.source).toEqual([BOOTS_PICTURE_FILES.sea]);
        expect(screen.getByText(new RegExp(BOOTS_PAIRS.sea.price))).toBeTruthy();
        fireEvent.press(screen.getByTestId('boots-leave'));
        expect(wornBoots(state(handle))).toBe('own');
    });

    it('offers the Quiet Boots at the riverbank', () => {
        mountAt('bw-m3');
        fireEvent.press(screen.getByTestId('boots-strip'));
        expect(screen.getByTestId('boots-finding').props.children).toBe(BOOTS_FINDINGS.quiet);
        expect(screen.getByText(new RegExp(BOOTS_PAIRS.quiet.price))).toBeTruthy();
    });

    it('puts the pair on and offers your own boots back', () => {
        const handle = mountAt('bw-h5');
        fireEvent.press(screen.getByTestId('boots-strip'));
        fireEvent.press(screen.getByTestId('boots-take'));
        expect(wornBoots(state(handle))).toBe('sea');
        expect(screen.getByText(bootsStripLabel(OWN_BOOTS_NAME))).toBeTruthy();
        // The penitent's own boots have no painted picture.
        expect(screen.queryByTestId('boots-strip-picture')).toBeNull();
    });
});
