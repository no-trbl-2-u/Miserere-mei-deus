import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { setSign } from '@/components/icons/set-signs';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import type { InventoryItemRow } from '@/state/presenters/inventory.engine';

/** The art's size in a cell. */
export const CELL_ART_SIZE = 48;
const SIGN_SIZE = 12;

interface ItemCellProps {
    item: InventoryItemRow;
    /** The cell's width and height. */
    size: number;
    /** True while the piece's card is open above the grid. */
    open: boolean;
    onTap: () => void;
}

/** A screen reader's words for a cell: the name, then the kind and the set, or the stack's count. */
export function cellLabel(item: InventoryItemRow): string {
    return [
        item.name,
        item.sub,
        item.set ? `${item.set.name} set` : null,
        item.quantity > 1 ? String(item.quantity) : null,
    ].filter((part) => part !== null).join(', ');
}

/** One carried piece: its art, with its set's sign or its stack's count in the lower right corner. */
export function ItemCell({ item, size, open, onTap }: ItemCellProps) {
    const styles = useStyles();
    const AXM = usePalette();
    const [focused, setFocused] = useState(false);
    const sign = item.set ? setSign(item.set.laneId) : null;

    // While the card is open above the grid it owns the piece's test ids.
    return (
        <View testID={open ? undefined : `item-card-${item.id}`} collapsable={false} style={{ width: size, height: size }}>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={cellLabel(item)}
                accessibilityState={{ expanded: open }}
                onPress={onTap}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                style={[styles.cell, open && styles.open, focused && styles.focused]}
                testID={open ? `item-cell-open-${item.id}` : `item-${item.id}`}
            >
                {/* The art takes no pointer: a browser would drag the picture itself and cancel the cell's pan. */}
                <View pointerEvents="none" testID={`item-art-${item.id}`}>
                    <ItemGlyph category={item.category} sub={item.sub} itemId={item.id} size={CELL_ART_SIZE} />
                </View>
                {item.quantity > 1 ? (
                    <View style={styles.corner} pointerEvents="none">
                        <Text style={styles.count}>{item.quantity}</Text>
                    </View>
                ) : sign !== null ? (
                    <View style={styles.corner} pointerEvents="none" testID={`item-sign-${item.id}`}>
                        <AxmIcon name={sign} size={SIGN_SIZE} color={AXM.parchment} />
                    </View>
                ) : null}
            </Pressable>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    cell: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
    open: { backgroundColor: AXM.panelBg },
    focused: { borderColor: AXM.sulfur },
    corner: {
        position: 'absolute',
        right: 2,
        bottom: 2,
        minWidth: 16,
        height: 16,
        borderRadius: 8,
        paddingHorizontal: 2,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: AXM.parchment,
        backgroundColor: AXM.bg,
    },
    count: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 10, lineHeight: 12, color: AXM.parchment },
}));
