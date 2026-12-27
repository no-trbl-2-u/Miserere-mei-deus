/**
 * StatArch: one arched stat panel. The glyph, name and number; "from N" and a
 * gold edge once a point is in it; the plus and minus gated and keeping the
 * level-up sheet's test ids; and the bare arch with no controls.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

import { StatArch, archPath } from '@/components/levelup/StatArch';
import { usePalette } from '@/theme/runtime';

function renderArch(overrides: Partial<React.ComponentProps<typeof StatArch>> = {}) {
    const onInc = jest.fn();
    const onDec = jest.fn();
    const props: React.ComponentProps<typeof StatArch> = {
        stance: 'body',
        current: 3,
        spent: 0,
        width: 114,
        height: 246,
        controls: { canInc: true, canDec: false, onInc, onDec },
        testID: 'levelup-modal-row-body',
        ...overrides,
    };
    return { tree: render(<StatArch {...props} />), onInc, onDec };
}

/** The palette as the arch reads it. */
function palette() {
    let AXM: ReturnType<typeof usePalette> | null = null;
    function Probe() {
        AXM = usePalette();
        return null;
    }
    render(<Probe />);
    return AXM as unknown as ReturnType<typeof usePalette>;
}

describe('StatArch: what it shows', () => {
    it('shows the name and the number, with no "from" line before a point is spent', () => {
        const { tree } = renderArch();
        expect(tree.queryByText('BODY')).not.toBeNull();
        expect(tree.queryByText('3')).not.toBeNull();
        expect(tree.queryByText(/from/)).toBeNull();
    });

    it('with a point in it, shows the new number and "from" the real starting value', () => {
        const { tree } = renderArch({ current: 3, spent: 1 });
        expect(tree.queryByText('4')).not.toBeNull();
        expect(tree.queryByText('from 3')).not.toBeNull();
    });

    it('takes a gold edge when a point is in it, and an ash one when not', () => {
        const AXM = palette();
        const plain = renderArch().tree.UNSAFE_getByProps({ d: archPath(114, 246, 1) });
        expect(plain.props.stroke).toBe(AXM.ash);
        const lit = renderArch({ spent: 1 }).tree.UNSAFE_getByProps({ d: archPath(114, 246, 2) });
        expect(lit.props.stroke).toBe(AXM.sulfur);
    });

    it('stands at the size it is given', () => {
        const { tree } = renderArch({ width: 104, height: 220 });
        const style = StyleSheet.flatten(tree.getByTestId('levelup-modal-row-body').props.style);
        expect(style).toMatchObject({ width: 104, height: 220 });
    });
});

describe('StatArch: the plus and the minus', () => {
    it('keeps the stance-scoped test ids and labels', () => {
        const { tree } = renderArch({ stance: 'mind', testID: undefined });
        expect(tree.getByTestId('levelup-modal-inc-mind').props.accessibilityLabel).toBe('Increment mind');
        expect(tree.getByTestId('levelup-modal-dec-mind').props.accessibilityLabel).toBe('Decrement mind');
    });

    it('the plus is wider than the minus, both at least 44 by 38', () => {
        const { tree } = renderArch({ width: 104 });
        const plus = StyleSheet.flatten(tree.getByTestId('levelup-modal-inc-body').props.style);
        const minus = StyleSheet.flatten(tree.getByTestId('levelup-modal-dec-body').props.style);
        expect(plus.width).toBeGreaterThan(minus.width);
        expect(minus.width).toBeGreaterThanOrEqual(44);
        expect(plus.height).toBeGreaterThanOrEqual(38);
        expect(minus.height).toBeGreaterThanOrEqual(38);
    });

    it('fires only when enabled, and says so in its accessibility state', () => {
        const live = renderArch({ controls: { canInc: true, canDec: true, onInc: jest.fn(), onDec: jest.fn() } });
        const dead = renderArch({ controls: { canInc: false, canDec: false, onInc: jest.fn(), onDec: jest.fn() } });
        expect(live.tree.getByTestId('levelup-modal-inc-body').props.accessibilityState).toMatchObject({ disabled: false });
        expect(dead.tree.getByTestId('levelup-modal-inc-body').props.accessibilityState).toMatchObject({ disabled: true });
        expect(dead.tree.getByTestId('levelup-modal-dec-body').props.accessibilityState).toMatchObject({ disabled: true });

        const { tree, onInc, onDec } = renderArch();
        fireEvent.press(tree.getByTestId('levelup-modal-inc-body'));
        fireEvent.press(tree.getByTestId('levelup-modal-dec-body'));
        expect(onInc).toHaveBeenCalledTimes(1);
        expect(onDec).not.toHaveBeenCalled();
    });

    it('draws no controls when given none', () => {
        const { tree } = renderArch({ controls: undefined });
        expect(tree.queryByTestId('levelup-modal-inc-body')).toBeNull();
        expect(tree.queryByTestId('levelup-modal-dec-body')).toBeNull();
        expect(tree.queryByText('BODY')).not.toBeNull();
    });
});

describe('StatArch: the small arch of the Character screen', () => {
    it('shows the glyph, the number and the name in a gold edge, and nothing to press', () => {
        const AXM = palette();
        const { tree } = renderArch({ small: true, controls: undefined, width: 96, height: 94, testID: 'self-base-arch-body' });
        expect(tree.getByTestId('self-base-arch-body-glyph')).toBeTruthy();
        expect(tree.queryByText('BODY')).not.toBeNull();
        expect(tree.queryByText('3')).not.toBeNull();
        expect(tree.queryByTestId('levelup-modal-inc-body')).toBeNull();
        expect(tree.UNSAFE_getByProps({ d: archPath(96, 94, 1.5) }).props.stroke).toBe(AXM.sulfur);
    });
});
