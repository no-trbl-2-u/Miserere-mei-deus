import React, { useState } from 'react';
import { View, Text, ScrollView, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, type GestureType } from 'react-native-gesture-handler';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { ItemCard } from '@/components/inventory/ItemCard';
import { ItemCell } from '@/components/inventory/ItemCell';
import type { InventoryItemRow } from '@/state/presenters/inventory.engine';

/** Cells across, at every width. */
export const GRID_COLUMNS = 6;
/** The space left and right of the grid: 62 pt cells at 390 wide, 57 pt at 360. */
export const GRID_MARGIN = 9;
/** A cell stops growing here, so a wide window does not spread six pieces across it. */
export const GRID_MAX_CELL = 72;
/** The hairline's ivory ink. */
export const GRID_LINE_OPACITY = 0.16;

/** A cell's side for a grid `width` points wide. */
export function gridCellSize(width: number): number {
    return Math.min(Math.floor(width / GRID_COLUMNS), GRID_MAX_CELL);
}

interface EmptySackProps {
    message: string;
}

function EmptySack({ message }: EmptySackProps) {
    const styles = useStyles();
    const AXM = usePalette();
    return (
        <View style={styles.emptyOuter} testID="inventory-empty">
            <AxmIcon name="action-bag" size={64} color={AXM.bone} />
            <Text style={styles.emptyText}>{message}</Text>
        </View>
    );
}

/**
 * The lines between cells: five down, and one across under each row but the
 * last, to the foot of `height`. None runs round the outside.
 */
function GridLines({ cell, height }: { cell: number; height: number }) {
    const styles = useStyles();
    const across = Math.max(0, Math.ceil(height / cell) - 1);
    return (
        <View pointerEvents="none" style={styles.lines} testID="inventory-grid-lines">
            {Array.from({ length: GRID_COLUMNS - 1 }, (_, i) => (
                <View key={`down-${i}`} style={[styles.lineDown, { left: cell * (i + 1) }]} testID="grid-line-down" />
            ))}
            {Array.from({ length: across }, (_, i) => (
                <View key={`across-${i}`} style={[styles.lineAcross, { top: cell * (i + 1) }]} testID="grid-line-across" />
            ))}
        </View>
    );
}

interface ItemGridProps {
    items: readonly InventoryItemRow[];
    emptyMessage: string;
    isEmpty: boolean;
    expandedItemId: string | null;
    onItemTap: (itemId: string) => void;
    onUseOrEquip: (itemId: string) => void;
    onDiscard: (itemId: string) => void;
    /**
     * The drag gesture for a cell, or `undefined` for none (only equipment
     * drags onto the dock). The cell's tap keeps working beside it.
     */
    itemGesture?: (item: InventoryItemRow) => GestureType | undefined;
}

export function ItemGrid({
    items,
    emptyMessage,
    isEmpty,
    expandedItemId,
    onItemTap,
    onUseOrEquip,
    onDiscard,
    itemGesture,
}: ItemGridProps) {
    const styles = useStyles();
    const window = useWindowDimensions();
    const [box, setBox] = useState<{ width: number; height: number } | null>(null);

    if (isEmpty) {
        return (
            <View style={styles.panel}>
                <EmptySack message={emptyMessage} />
            </View>
        );
    }

    const cell = gridCellSize(box?.width ?? window.width - 2 * GRID_MARGIN);
    const rows = Math.ceil(items.length / GRID_COLUMNS);
    const height = Math.max(rows * cell, box?.height ?? 0);
    const open = items.find((it) => it.id === expandedItemId);
    const onLayout = (e: LayoutChangeEvent) => {
        const { width, height: h } = e.nativeEvent.layout;
        setBox({ width, height: h });
    };

    // Contained scroll: the pieces scroll inside this panel rather than
    // scrolling the whole Satchel screen.
    return (
        <View style={styles.panel}>
            {open !== undefined && (
                <ItemCard
                    item={open}
                    expanded
                    onTap={() => onItemTap(open.id)}
                    onUseOrEquip={() => onUseOrEquip(open.id)}
                    onDiscard={() => onDiscard(open.id)}
                />
            )}
            <View style={styles.scroll} onLayout={onLayout} testID="inventory-grid-box">
                <ScrollView
                    style={styles.scroll}
                    showsVerticalScrollIndicator
                    testID="inventory-scroll"
                >
                    <View style={[styles.grid, { width: cell * GRID_COLUMNS, height }]} testID="inventory-grid">
                        <GridLines cell={cell} height={height} />
                        {items.map((it) => {
                            const piece = (
                                <ItemCell
                                    key={it.id}
                                    item={it}
                                    size={cell}
                                    open={it.id === expandedItemId}
                                    onTap={() => onItemTap(it.id)}
                                />
                            );
                            const gesture = itemGesture?.(it);
                            return gesture === undefined ? piece : (
                                <GestureDetector key={it.id} gesture={gesture}>{piece}</GestureDetector>
                            );
                        })}
                    </View>
                </ScrollView>
            </View>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    emptyOuter: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
        gap: 12,
    },
    emptyText: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 13,
        color: AXM.bone,
        textAlign: 'center',
    },
    panel: {
        flex: 1,
        marginHorizontal: GRID_MARGIN,
        marginTop: 4,
    },
    scroll: {
        flex: 1,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignContent: 'flex-start',
        alignSelf: 'center',
    },
    lines: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    lineDown: {
        position: 'absolute', top: 0, bottom: 0, width: 1,
        backgroundColor: AXM.parchment, opacity: GRID_LINE_OPACITY,
    },
    lineAcross: {
        position: 'absolute', left: 0, right: 0, height: 1,
        backgroundColor: AXM.parchment, opacity: GRID_LINE_OPACITY,
    },
}));
