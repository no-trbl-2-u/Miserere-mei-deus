/**
 * The rock chapel's step: the panel of the chapel node
 * offers STOOP TO THE SHOES, which shows the line and changes nothing. Any
 * other node's panel offers no stoop.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { NodeConfirmPanel } from '@/components/exploration/NodeConfirmPanel';
import { BOOTS_CHAPEL_LINE } from '@mechanics';
import { CHAPEL_STOOP_LABEL } from '@/state/presenters/defeat-screen.copy';

const option = (nodeId: string) => ({
    nodeId, label: 'The Rock Chapel', type: 'encounter', description: 'A chapel cut into the rock.', warning: null, purse: null,
}) as never;

describe('the rock chapel step', () => {
    it('offers the stoop on the chapel node, and the stoop shows the line and nothing else', () => {
        const onConfirm = jest.fn();
        const screen = render(
            <NodeConfirmPanel selected={option('cw-16')} onConfirm={onConfirm} onCancel={jest.fn()} emptyMessage="" />,
        );
        expect(screen.queryByTestId('node-confirm-chapel-line')).toBeNull();
        fireEvent.press(screen.getByTestId('node-confirm-chapel-stoop'));
        expect(screen.getByTestId('node-confirm-chapel-line').props.children).toBe(BOOTS_CHAPEL_LINE);
        expect(onConfirm).not.toHaveBeenCalled();
        expect(screen.getByLabelText(CHAPEL_STOOP_LABEL)).toBeTruthy();
    });

    it('offers no stoop on any other node', () => {
        const screen = render(
            <NodeConfirmPanel selected={option('cw-12')} onConfirm={jest.fn()} onCancel={jest.fn()} emptyMessage="" />,
        );
        expect(screen.queryByTestId('node-confirm-chapel-stoop')).toBeNull();
    });
});
