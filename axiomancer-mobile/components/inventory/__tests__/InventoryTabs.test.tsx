/**
 * Hermetic component tests — InventoryTabs.
 *
 * Pins the render contract for the inventory category tab row:
 * tab rendering, active-state accessibility, count-badge
 * visibility, dimmed (disabled) state, and press delegation.
 *
 * The component is pure presentation over the presenter's
 * InventoryTabRow[] — no store reads, no engine calls. Props drive
 * every rendering branch.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { tabLabelSize } from '@/state/presenters/inventory.engine';

import { InventoryTabs } from '@/components/inventory/InventoryTabs';
import { withAllProviders } from '@/test-utils/withAllProviders';
import type { InventoryTabRow } from '@/state/presenters/inventory.engine';

const mockTabs: readonly InventoryTabRow[] = [
    { key: 'all', label: 'All', count: 5 },
    { key: 'equipment', label: 'Equipment', count: 2 },
    { key: 'consumable', label: 'Consumable', count: 0 },
];

describe('InventoryTabs', () => {
    it('renders one button per tab row', () => {
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);

        expect(rendered.getByTestId('tab-all')).toBeTruthy();
        expect(rendered.getByTestId('tab-equipment')).toBeTruthy();
        expect(rendered.getByTestId('tab-consumable')).toBeTruthy();
    });

    it('renders each tab label', () => {
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);

        expect(rendered.getByText('All')).toBeTruthy();
        expect(rendered.getByText('Equipment')).toBeTruthy();
        expect(rendered.getByText('Consumable')).toBeTruthy();
    });

    it('calls onTabPress with the tab key when a tab is pressed', () => {
        const onTabPress = jest.fn();
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="all" onTabPress={onTabPress} />
        );
        const rendered = render(tree);

        fireEvent.press(rendered.getByTestId('tab-equipment'));

        expect(onTabPress).toHaveBeenCalledTimes(1);
        expect(onTabPress).toHaveBeenCalledWith('equipment');
    });

    it('marks the active tab as selected for accessibility', () => {
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="equipment" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);

        expect(rendered.getByTestId('tab-equipment').props.accessibilityState).toEqual({
            selected: true,
        });
        expect(rendered.getByTestId('tab-all').props.accessibilityState).toEqual({
            selected: false,
        });
    });

    it('exposes count in the accessibility label using pluralized item wording', () => {
        const singleTabs: readonly InventoryTabRow[] = [
            { key: 'all', label: 'All', count: 1 },
            { key: 'equipment', label: 'Equipment', count: 2 },
        ];

        const { tree } = withAllProviders(
            <InventoryTabs tabs={singleTabs} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);

        expect(rendered.getByTestId('tab-all').props.accessibilityLabel).toBe('All, 1 item');
        expect(rendered.getByTestId('tab-equipment').props.accessibilityLabel).toBe(
            'Equipment, 2 items'
        );
    });

    // A bare word with no badge and no count reads as a tab that failed to
    // load rather than one that is empty, so an empty tab says so in both
    // channels.
    it('says "empty" in the accessibility label when count is zero', () => {
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);

        expect(rendered.getByTestId('tab-consumable').props.accessibilityLabel).toBe(
            'Consumable, empty'
        );
    });

    it('renders a count badge on every tab, including the empty ones', () => {
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);

        expect(rendered.getByText('5')).toBeTruthy();
        expect(rendered.getByText('2')).toBeTruthy();
        // A zero is shown, not hidden.
        expect(rendered.queryAllByText('0').length).toBeGreaterThan(0);
    });

    it('dims the badge on an empty tab so empty still looks different', () => {
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);

        const zero = rendered.queryAllByText('0')[0];
        const style = Array.isArray(zero.props.style)
            ? Object.assign({}, ...zero.props.style.flat(Infinity).filter(Boolean))
            : zero.props.style;
        expect(style.opacity).toBeLessThan(1);
    });

    // A two-digit count (PHIALS 10 on the midgame save) must not break
    // across two lines inside the badge.
    it('keeps a two-digit count on one line', () => {
        const twoDigit = mockTabs.map((t) =>
            t.key === 'consumable' ? { ...t, count: 10 } : t,
        );
        const { tree } = withAllProviders(
            <InventoryTabs tabs={twoDigit} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);

        const badge = rendered.getByText('10');
        expect(badge.props.numberOfLines).toBe(1);
        const style = Array.isArray(badge.props.style)
            ? Object.assign({}, ...badge.props.style.flat(Infinity).filter(Boolean))
            : badge.props.style;
        expect(style.flexShrink).toBe(0);
    });

    it('still renders the tabs when dimmed', () => {
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="all" onTabPress={jest.fn()} dimmed />
        );
        const rendered = render(tree);

        expect(rendered.getByTestId('tab-all')).toBeTruthy();
        expect(rendered.getByTestId('tab-equipment')).toBeTruthy();
    });

    it('blocks press interaction when dimmed via pointerEvents none', () => {
        const onTabPress = jest.fn();
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="all" onTabPress={onTabPress} dimmed />
        );
        const rendered = render(tree);

        fireEvent.press(rendered.getByTestId('tab-equipment'));

        expect(onTabPress).not.toHaveBeenCalled();
    });

    it('renders without breaking for an empty tab list', () => {
        const { tree } = withAllProviders(
            <InventoryTabs tabs={[]} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);

        expect(rendered.queryByTestId('tab-all')).toBeNull();
    });

    it('keeps each label on one line and lets it shrink to fit the plate', () => {
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);
        const label = rendered.getByText('Consumable');

        expect(label.props.numberOfLines).toBe(1);
        expect(label.props.adjustsFontSizeToFit).toBe(true);
    });

    it('sizes a long label by its length, since web ignores fit-to-width', () => {
        const { tree } = withAllProviders(
            <InventoryTabs tabs={mockTabs} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);
        const flat = (name: string) => StyleSheet.flatten(rendered.getByText(name).props.style);

        expect(flat('Consumable').fontSize).toBe(tabLabelSize('Consumable'));
        expect(tabLabelSize('GEAR')).toBe(11);
        expect(tabLabelSize('PHIALS')).toBeLessThan(tabLabelSize('GEAR'));
        expect(tabLabelSize('SEALED')).toBeGreaterThanOrEqual(11 * 0.7);
        // A two-digit count widens the badge, so the label steps down once.
        expect(tabLabelSize('STUFF', 12)).toBe(tabLabelSize('STUFF') - 1);
        expect(tabLabelSize('SEALED', 10)).toBe(tabLabelSize('SEALED') - 1);
        expect(tabLabelSize('SEALED', 9)).toBe(tabLabelSize('SEALED'));
        expect(tabLabelSize('SEALED', 99)).toBeGreaterThanOrEqual(11 * 0.7);
        // A three-digit count steps once more, and never under the floor.
        expect(tabLabelSize('STUFF', 100)).toBe(tabLabelSize('STUFF', 12) - 1);
        expect(tabLabelSize('SEALED', 100)).toBe(8);
        expect(tabLabelSize('SEALED', 1000)).toBeGreaterThanOrEqual(11 * 0.7);
    });

    it('passes each tab count to the label size, so a two-digit count steps the label down', () => {
        const tabs: readonly InventoryTabRow[] = [
            { key: 'all', label: 'All', count: 3 },
            { key: 'equipment', label: 'Sealed', count: 12 },
        ];
        const { tree } = withAllProviders(
            <InventoryTabs tabs={tabs} activeTab="all" onTabPress={jest.fn()} />
        );
        const rendered = render(tree);
        const flat = (name: string) => StyleSheet.flatten(rendered.getByText(name).props.style);

        expect(flat('Sealed').fontSize).toBe(tabLabelSize('Sealed', 12));
        expect(flat('Sealed').fontSize).toBe(tabLabelSize('Sealed') - 1);
        expect(flat('All').fontSize).toBe(tabLabelSize('All', 3));
    });
});
