/**
 * Hermetic component tests: InventoryTabs, the words over the grid. Pure
 * presentation over the presenter's InventoryTabRow[].
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { InventoryTabs } from '@/components/inventory/InventoryTabs';
import { withAllProviders } from '@/test-utils/withAllProviders';
import type { InventoryTab, InventoryTabRow } from '@/state/presenters/inventory.engine';

const tabs: readonly InventoryTabRow[] = [
    { key: 'equipment', label: 'Gear', count: 36 },
    { key: 'consumable', label: 'Phials', count: 1 },
    { key: 'quest', label: 'Sealed', count: 0 },
];

function draw(activeTab: InventoryTab = 'equipment', onTabPress = jest.fn()) {
    const { tree } = withAllProviders(<InventoryTabs tabs={tabs} activeTab={activeTab} onTabPress={onTabPress} />);
    return render(tree);
}

describe('InventoryTabs', () => {
    it('draws each word with its count, an empty one included', () => {
        const view = draw();
        for (const word of ['Gear', '36', 'Phials', '1', 'Sealed', '0']) expect(view.getByText(word)).toBeTruthy();
    });

    it('calls onTabPress with the tab key', () => {
        const onTabPress = jest.fn();
        fireEvent.press(draw('equipment', onTabPress).getByTestId('tab-consumable'));
        expect(onTabPress).toHaveBeenCalledWith('consumable');
    });

    it('marks only the picked word as selected', () => {
        const view = draw('consumable');
        expect(view.getByTestId('tab-consumable').props.accessibilityState).toEqual({ selected: true });
        expect(view.getByTestId('tab-equipment').props.accessibilityState).toEqual({ selected: false });
    });

    it('says the count, or "empty", to a screen reader', () => {
        const view = draw();
        expect(view.getByTestId('tab-equipment').props.accessibilityLabel).toBe('Gear, 36 items');
        expect(view.getByTestId('tab-consumable').props.accessibilityLabel).toBe('Phials, 1 item');
        expect(view.getByTestId('tab-quest').props.accessibilityLabel).toBe('Sealed, empty');
    });

    it('gives each word a target at least 44 points high and wide', () => {
        const view = draw();
        for (const t of tabs) {
            const style = StyleSheet.flatten(view.getByTestId(`tab-${t.key}`).props.style);
            expect(style.minHeight).toBeGreaterThanOrEqual(44);
            expect(style.minWidth).toBeGreaterThanOrEqual(44);
        }
    });
});
