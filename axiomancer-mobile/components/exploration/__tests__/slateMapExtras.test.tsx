/**
 * The map screen's smaller pieces in slate: the boots ask and finding, the
 * chapel step, the tap toast, the new-event badge and the recentre button.
 * Each draws a slate stone, no brass or vellum piece, and keeps its words,
 * test ids and presses.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { STONES } from '@/assets/images/slate';
import { BrassButton } from '@/components/experience/BrassButton';
import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { BootsAskPanel } from '@/components/exploration/BootsAskPanel';
import { BootsFind } from '@/components/exploration/BootsFind';
import { ChapelStoop } from '@/components/exploration/ChapelStoop';
import { EventBadge } from '@/components/exploration/EventBadge';
import { NodeToast } from '@/components/exploration/NodeToast';
import { Image } from '@/lib/platform/image';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { bootsAsk } from '@/state/presenters/boots.engine';
import { createFixtureStore } from '@/test-utils/fixtureStore';
import { forceSlate } from '@/theme/slate';

beforeEach(() => forceSlate('slate-on-paper'));
afterEach(() => forceSlate(null));

type Tree = ReturnType<typeof render>;

/** Every painted slate stone drawn in the tree. */
function stonesIn(tree: Tree): unknown[] {
    const painted: unknown[] = Object.values(STONES.paper);
    const images = tree.UNSAFE_root.findAllByType(Image) as { props: { source?: unknown } }[];
    return images.map((i) => i.props.source).filter((source) => painted.includes(source));
}

function expectSlate(tree: Tree) {
    expect(stonesIn(tree).length).toBeGreaterThan(0);
    expect(tree.UNSAFE_queryAllByType(KitBackdrop)).toHaveLength(0);
    expect(tree.UNSAFE_queryAllByType(BrassButton)).toHaveLength(0);
}

function atNode(map: 'breakwater' | 'charcoal-wood', node: string, child: React.ReactElement) {
    const handle = createFixtureStore({ id: node, seed: node, world: { continent: 'coastal-continent', map, node } });
    return render(<GameStoreProvider store={handle.store}>{child}</GameStoreProvider>);
}

describe('the map\'s smaller pieces in slate', () => {
    it('the boots ask keeps both answers and their presses', () => {
        const use = jest.fn();
        const back = jest.fn();
        const r = render(<BootsAskPanel ask={bootsAsk('warden')} onUse={use} onBack={back} />);
        expectSlate(r);
        fireEvent.press(r.getByTestId('boots-ask-use'));
        fireEvent.press(r.getByTestId('boots-ask-back'));
        expect(use).toHaveBeenCalledTimes(1);
        expect(back).toHaveBeenCalledTimes(1);
    });

    it('the finding strip opens a slate panel with its two answers', () => {
        const r = atNode('breakwater', 'bw-h5', <BootsFind />);
        expectSlate(r);
        fireEvent.press(r.getByTestId('boots-strip'));
        expectSlate(r);
        for (const id of ['boots-panel', 'boots-finding', 'boots-picture', 'boots-take', 'boots-leave']) {
            expect(r.getByTestId(id)).toBeTruthy();
        }
    });

    it('the tap toast and the event badge stand on stone', () => {
        const toast = render(<NodeToast tip="No road you have walked leads there." />);
        expectSlate(toast);
        expect(toast.getByText('No road you have walked leads there.')).toBeTruthy();
        const badge = render(<EventBadge eventCallout={{ iconKey: 'sword', title: 'A Foe' }} />);
        expectSlate(badge);
        expect(badge.getByText('A Foe')).toBeTruthy();
    });

    it('the chapel step stands on stone and still stoops', () => {
        const r = atNode('charcoal-wood', 'cw-16', <ChapelStoop />);
        expectSlate(r);
        fireEvent.press(r.getByTestId('chapel-stoop'));
        expect(r.getByTestId('chapel-line')).toBeTruthy();
    });
});
