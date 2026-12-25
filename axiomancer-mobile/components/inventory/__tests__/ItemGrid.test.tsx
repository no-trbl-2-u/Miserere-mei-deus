/**
 * Hermetic component tests — the satchel's grid of carried pieces.
 *
 * Six cells across with a hairline between them and none round the outside,
 * the set's sign or the stack's count in a cell's corner, a screen reader's
 * label, the card a tapped non-gear piece opens, and the drag beside the tap.
 * Props drive every branch: no store reads, no engine calls.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { GRID_MARGIN, GRID_MAX_CELL, gridCellSize, ItemGrid } from '@/components/inventory/ItemGrid';
import { useDockDrag, type DockDragController } from '@/components/inventory/useDockDrag';
import type { DockDragPayload } from '@/state/presenters/inventory.drag';
import { withAllProviders } from '@/test-utils/withAllProviders';
import type { InventoryItemRow } from '@/state/presenters/inventory.engine';

// Test fixtures for different item types
const mockEquipmentWeapon: InventoryItemRow = {
    id: 'sword-basic',
    name: 'Iron Sword',
    category: 'equipment',
    sub: 'Weapon',
    set: { laneId: 'blood-price', name: 'Blood Price' },
    quantity: 1,
    rarity: 'common',
    equipped: false,
    wornLabel: null,
    actionLabel: 'EQUIP',
    description: 'A sturdy iron blade.',
    canUse: true,
    canDiscard: true,
    replacePreview: null,
    equipDelta: null,
};

const mockConsumable: InventoryItemRow = {
    id: 'health-potion',
    name: 'Health Potion',
    category: 'consumable',
    sub: null,
    quantity: 3,
    rarity: null,
    equipped: false,
    wornLabel: null,
    actionLabel: 'USE',
    description: 'Restores vitality.',
    canUse: true,
    canDiscard: true,
    replacePreview: null,
    equipDelta: null,
};

const mockMaterial: InventoryItemRow = {
    id: 'iron-ore',
    name: 'Iron Ore',
    category: 'material',
    sub: null,
    quantity: 5,
    rarity: null,
    equipped: false,
    wornLabel: null,
    actionLabel: 'USE',
    description: 'Raw metal for smithing.',
    canUse: false,
    canDiscard: true,
    replacePreview: null,
    equipDelta: null,
};

const mockQuestItem: InventoryItemRow = {
    id: 'ancient-key',
    name: 'Ancient Key',
    category: 'quest',
    sub: null,
    quantity: 1,
    rarity: null,
    equipped: false,
    wornLabel: null,
    actionLabel: 'USE',
    description: 'Opens forgotten doors.',
    canUse: false,
    canDiscard: false,
    replacePreview: null,
    equipDelta: null,
};

describe('ItemGrid: empty state', () => {
    const mockHandlers = {
        onItemTap: jest.fn(),
        onUseOrEquip: jest.fn(),
        onDiscard: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders empty sack when isEmpty is true', () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={[]}
                emptyMessage="Carry nothing here yet — gather provisions."
                isEmpty={true}
                expandedItemId={null}
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        expect(rendered.getByTestId('inventory-empty')).toBeTruthy();
        // The bag drawing is the registry's, not an inline one-off (IT2b).
        expect(rendered.getByLabelText('Bag or inventory')).toBeTruthy();
        expect(rendered.getByText('Carry nothing here yet — gather provisions.')).toBeTruthy();
        expect(rendered.queryByTestId('inventory-scroll')).toBeNull();
    });

    it('renders empty sack with custom message', () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={[]}
                emptyMessage="The satchel lies vacant."
                isEmpty={true}
                expandedItemId={null}
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        expect(rendered.getByText('The satchel lies vacant.')).toBeTruthy();
    });
});

describe('ItemGrid: populated state', () => {
    const mixedItems: InventoryItemRow[] = [
        mockEquipmentWeapon,
        mockConsumable,
        mockMaterial,
        mockQuestItem,
    ];

    const mockHandlers = {
        onItemTap: jest.fn(),
        onUseOrEquip: jest.fn(),
        onDiscard: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders scrollable grid when items are present', () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={mixedItems}
                emptyMessage="Empty message"
                isEmpty={false}
                expandedItemId={null}
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        expect(rendered.getByTestId('inventory-scroll')).toBeTruthy();
        expect(rendered.queryByTestId('inventory-empty')).toBeNull();
    });

    it('draws one cell per piece and no category headers', () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={mixedItems}
                emptyMessage="Empty message"
                isEmpty={false}
                expandedItemId={null}
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        for (const id of ['sword-basic', 'health-potion', 'iron-ore', 'ancient-key']) {
            expect(rendered.getByTestId(`item-${id}`)).toBeTruthy();
        }
        expect(rendered.queryByText(/✠/)).toBeNull();
        expect(rendered.queryByText('Iron Sword')).toBeNull();
    });
});

describe('ItemGrid: six across on a light grid', () => {
    const noop = { onItemTap: jest.fn(), onUseOrEquip: jest.fn(), onDiscard: jest.fn() };

    function layout(rendered: ReturnType<typeof render>, width: number, height: number) {
        fireEvent(rendered.getByTestId('inventory-grid-box'), 'layout', {
            nativeEvent: { layout: { width, height, x: 0, y: 0 } },
        });
    }

    function grid(count: number) {
        const items = Array.from({ length: count }, (_, i) => ({ ...mockEquipmentWeapon, id: `piece-${i}` }));
        const { tree } = withAllProviders(
            <ItemGrid items={items} emptyMessage="" isEmpty={false} expandedItemId={null} {...noop} />
        );
        return render(tree);
    }

    const styleOf = (node: { props: { style?: unknown } }) =>
        StyleSheet.flatten(node.props.style as ViewStyle);

    it('sizes six cells to the width: 62 at 390, 57 at 360, and no wider than 72', () => {
        expect(gridCellSize(390 - 2 * GRID_MARGIN)).toBe(62);
        expect(gridCellSize(360 - 2 * GRID_MARGIN)).toBe(57);
        expect(gridCellSize(1200)).toBe(GRID_MAX_CELL);
        const rendered = grid(8);
        layout(rendered, 342, 300);
        expect(styleOf(rendered.getByTestId('inventory-grid')).width).toBe(57 * 6);
        expect(styleOf(rendered.getByTestId('item-card-piece-0'))).toMatchObject({ width: 57, height: 57 });
    });

    it('draws five lines down and the lines across to the foot of the panel, none round the outside', () => {
        const rendered = grid(2);
        layout(rendered, 372, 300);
        const down = rendered.getAllByTestId('grid-line-down').map((n) => styleOf(n).left);
        expect(down).toEqual([62, 124, 186, 248, 310]);
        const across = rendered.getAllByTestId('grid-line-across').map((n) => styleOf(n).top);
        expect(across).toEqual([62, 124, 186, 248]);
        for (const line of rendered.getAllByTestId('grid-line-across')) {
            expect(styleOf(line).opacity).toBe(0.16);
        }
        expect(styleOf(rendered.getByTestId('item-card-piece-0')).borderWidth).toBeUndefined();
    });

    it('36 pieces make six rows that scroll, taller than three rows of panel', () => {
        const rendered = grid(36);
        layout(rendered, 342, 3 * 57);
        expect(styleOf(rendered.getByTestId('inventory-grid')).height).toBe(6 * 57);
        expect(rendered.getAllByTestId('grid-line-across')).toHaveLength(5);
        expect(rendered.getByTestId('item-piece-35')).toBeTruthy();
    });

    it("puts the set's sign in a set piece's corner, a stack's count in a stack's, and nothing on a piece in no set", () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={[mockEquipmentWeapon, { ...mockEquipmentWeapon, id: 'plain', set: null }, mockConsumable]}
                emptyMessage="" isEmpty={false} expandedItemId={null} {...noop}
            />
        );
        const rendered = render(tree);
        expect(rendered.getByTestId('item-sign-sword-basic')).toBeTruthy();
        expect(rendered.queryByTestId('item-sign-plain')).toBeNull();
        expect(rendered.queryByTestId('item-sign-health-potion')).toBeNull();
        expect(rendered.getByText('3')).toBeTruthy();
    });

    it('takes no pointer on the art, so a browser never drags the picture in place of the cell', () => {
        const rendered = grid(1);
        expect(rendered.getByTestId('item-art-piece-0', { includeHiddenElements: true }).props.pointerEvents).toBe('none');
    });

    it("names each cell for a screen reader with its kind and its set, or its stack's count", () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={[mockEquipmentWeapon, mockConsumable]}
                emptyMessage="" isEmpty={false} expandedItemId={null} {...noop}
            />
        );
        const rendered = render(tree);
        expect(rendered.getByLabelText('Iron Sword, Weapon, Blood Price set')).toBeTruthy();
        expect(rendered.getByLabelText('Health Potion, 3')).toBeTruthy();
    });
});

describe('ItemGrid: expansion state handling', () => {
    const items: InventoryItemRow[] = [mockEquipmentWeapon, mockConsumable];

    const mockHandlers = {
        onItemTap: jest.fn(),
        onUseOrEquip: jest.fn(),
        onDiscard: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('passes expanded state to ItemCard when item is expanded', () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={items}
                emptyMessage="Empty message"
                isEmpty={false}
                expandedItemId="sword-basic"
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        const expandedCard = rendered.getByTestId('item-sword-basic');
        expect(expandedCard.props.accessibilityState.expanded).toBe(true);
        // The card above the grid owns the piece's ids while it is open.
        expect(rendered.getByTestId('item-cell-open-sword-basic')).toBeTruthy();
        expect(rendered.getByTestId('use-sword-basic')).toBeTruthy();
    });

    it('does not expand items when expandedItemId is null', () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={items}
                emptyMessage="Empty message"
                isEmpty={false}
                expandedItemId={null}
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        const card1 = rendered.getByTestId('item-sword-basic');
        const card2 = rendered.getByTestId('item-health-potion');
        expect(card1.props.accessibilityState.expanded).toBe(false);
        expect(card2.props.accessibilityState.expanded).toBe(false);
    });
});

describe('ItemGrid: handler delegation', () => {
    const items: InventoryItemRow[] = [mockEquipmentWeapon];

    const mockHandlers = {
        onItemTap: jest.fn(),
        onUseOrEquip: jest.fn(),
        onDiscard: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("delegates a cell's tap to onItemTap", () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={items}
                emptyMessage="Empty message"
                isEmpty={false}
                expandedItemId={null}
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        fireEvent.press(rendered.getByTestId('item-sword-basic'));
        expect(mockHandlers.onItemTap).toHaveBeenCalledWith('sword-basic');
        expect(mockHandlers.onItemTap).toHaveBeenCalledTimes(1);
    });

    it('delegates onUseOrEquip to ItemCard use handler when expanded', () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={items}
                emptyMessage="Empty message"
                isEmpty={false}
                expandedItemId="sword-basic"
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        fireEvent.press(rendered.getByTestId('use-sword-basic'));
        expect(mockHandlers.onUseOrEquip).toHaveBeenCalledWith('sword-basic');
        expect(mockHandlers.onUseOrEquip).toHaveBeenCalledTimes(1);
    });

    it('delegates onDiscard to ItemCard discard handler when expanded', () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={items}
                emptyMessage="Empty message"
                isEmpty={false}
                expandedItemId="sword-basic"
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        fireEvent.press(rendered.getByTestId('discard-sword-basic'));
        expect(mockHandlers.onDiscard).toHaveBeenCalledWith('sword-basic');
        expect(mockHandlers.onDiscard).toHaveBeenCalledTimes(1);
    });
});

describe('ItemGrid: accessibility and testIDs', () => {
    const items: InventoryItemRow[] = [mockEquipmentWeapon, mockConsumable];

    const mockHandlers = {
        onItemTap: jest.fn(),
        onUseOrEquip: jest.fn(),
        onDiscard: jest.fn(),
    };

    it('sets proper testID for scroll container', () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={items}
                emptyMessage="Empty message"
                isEmpty={false}
                expandedItemId={null}
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        expect(rendered.getByTestId('inventory-scroll')).toBeTruthy();
    });

    it('enables vertical scroll indicator', () => {
        const { tree } = withAllProviders(
            <ItemGrid
                items={items}
                emptyMessage="Empty message"
                isEmpty={false}
                expandedItemId={null}
                {...mockHandlers}
            />
        );
        const rendered = render(tree);

        const scrollView = rendered.getByTestId('inventory-scroll');
        expect(scrollView.props.showsVerticalScrollIndicator).toBe(true);
    });
});

describe('ItemGrid: a drag gesture beside the tap', () => {
    let dockDrag: DockDragController;
    const onItemTap = jest.fn();
    const sword: DockDragPayload = {
        itemId: 'sword-basic', name: 'Iron Sword', sub: 'Weapon', kind: 'weapon', from: 'satchel', wornRow: null,
    };
    const getPayload = jest.fn(() => sword);

    function DragHarness() {
        const { drag } = useDockDrag({ onDrop: () => undefined, measure: async () => null });
        dockDrag = drag;
        return (
            <ItemGrid
                items={[mockEquipmentWeapon, mockConsumable]}
                emptyMessage=""
                isEmpty={false}
                expandedItemId={null}
                onItemTap={(id) => { if (!drag.suppressTap()) onItemTap(id); }}
                onUseOrEquip={jest.fn()}
                onDiscard={jest.fn()}
                itemGesture={(item) => item.category === 'equipment'
                    ? drag.gestureFor(`item-${item.id}`, getPayload, 'tile')
                    : undefined}
            />
        );
    }

    beforeEach(() => { jest.clearAllMocks(); });

    it('the pan on an equipment tile starts a drag; the tile still taps once it is over', async () => {
        const now = jest.spyOn(Date, 'now');
        try {
            now.mockReturnValue(1_000);
            const { tree } = withAllProviders(<DragHarness />);
            const rendered = render(tree);
            await act(async () => {
                fireGestureHandler(getByGestureTestId('dock-drag-item-sword-basic'), [
                    { state: State.BEGAN, absoluteX: 10, absoluteY: 10 },
                    { state: State.ACTIVE, absoluteX: 30, absoluteY: 30 },
                    { state: State.END, absoluteX: 30, absoluteY: 30 },
                ]);
                await Promise.resolve();
            });
            // The drag began (its payload was read) and has let go.
            expect(getPayload).toHaveBeenCalledTimes(1);
            expect(dockDrag.active).toBeNull();
            // A press right as the drag lets go is its own release, not a tap.
            fireEvent.press(rendered.getByTestId('item-sword-basic'));
            expect(onItemTap).not.toHaveBeenCalled();

            now.mockReturnValue(5_000);
            fireEvent.press(rendered.getByTestId('item-sword-basic'));
            expect(onItemTap).toHaveBeenCalledWith('sword-basic');
        } finally {
            now.mockRestore();
        }
    });

    it('only equipment tiles carry the drag; every tile still taps', () => {
        const { tree } = withAllProviders(<DragHarness />);
        const rendered = render(tree);
        expect(() => getByGestureTestId('dock-drag-item-health-potion')).toThrow();
        fireEvent.press(rendered.getByTestId('item-health-potion'));
        fireEvent.press(rendered.getByTestId('item-sword-basic'));
        expect(onItemTap.mock.calls.map((c) => c[0])).toEqual(['health-potion', 'sword-basic']);
    });
});