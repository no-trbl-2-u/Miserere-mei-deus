/**
 * Hermetic component tests: SetRow, the sets under the window. The sets here
 * are invented, so the row is pinned for more of them than the libraries have.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { AXM_ICON_SPECS, type AxmIconName } from '@/components/icons/icon-registry';
import { SET_BUTTON_SIZE, SetRow } from '@/components/inventory/SetRow';
import { withAllProviders } from '@/test-utils/withAllProviders';
import type { SetRowOption } from '@/state/presenters/inventory.engine';

const signs = Object.keys(AXM_ICON_SPECS) as AxmIconName[];
const fixed: SetRowOption[] = [
    { key: 'all', label: 'All', a11yLabel: 'All', sign: null },
    { key: 'none', label: 'No set', a11yLabel: 'No set', sign: null },
];
const invented: SetRowOption[] = Array.from({ length: 12 }, (_, i) => ({
    key: `lane-${i}`,
    label: `Lane ${i}`,
    a11yLabel: `Lane ${i}`,
    sign: signs[i],
}));

function draw(props: Partial<React.ComponentProps<typeof SetRow>> = {}) {
    const onSelect = jest.fn();
    const { tree } = withAllProviders(<SetRow options={[...fixed, ...invented]} selected="all" onSelect={onSelect} {...props} />);
    return { view: render(tree), onSelect };
}

describe('SetRow', () => {
    it('scrolls sideways through twelve sets, and every sign can be pressed (A7)', () => {
        const { view, onSelect } = draw();
        const row = view.getByTestId('set-row');
        expect(row.props.horizontal).toBe(true);
        for (const option of invented) {
            fireEvent.press(view.getByTestId(`set-${option.key}`));
            expect(onSelect).toHaveBeenLastCalledWith(option.key);
        }
        expect(onSelect).toHaveBeenCalledTimes(12);
    });

    it('writes All and No set as words and draws each set as its sign', () => {
        const { view } = draw();
        expect(view.getByText('All')).toBeTruthy();
        expect(view.getByText('No set').props.children).toBe('No\nset');
        expect(view.getByTestId('set-none').props.accessibilityLabel).toBe('No set');
        expect(view.queryByText('Lane 0')).toBeNull();
        expect(view.getByTestId('set-lane-0').props.accessibilityLabel).toBe('Lane 0');
    });

    it('marks only the picked button as selected', () => {
        const { view } = draw({ selected: 'lane-3' });
        expect(view.getByTestId('set-lane-3').props.accessibilityState).toEqual({ selected: true });
        expect(view.getByTestId('set-all').props.accessibilityState).toEqual({ selected: false });
    });

    it('dims while the list is not gear, and still answers a press', () => {
        const { view, onSelect } = draw({ dimmed: true });
        expect(StyleSheet.flatten(view.getByTestId('set-row').props.style).opacity).toBeLessThan(1);
        fireEvent.press(view.getByTestId('set-none'));
        expect(onSelect).toHaveBeenCalledWith('none');
    });

    it('gives each button a target of at least 44 points', () => {
        expect(SET_BUTTON_SIZE).toBeGreaterThanOrEqual(44);
    });
});
