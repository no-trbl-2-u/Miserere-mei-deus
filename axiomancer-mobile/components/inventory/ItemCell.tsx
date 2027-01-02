import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useSlateOn, useTheme } from '@/theme/slate';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { laneSign } from '@/components/icons/lane-signs';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import type { InventoryItemRow } from '@/state/presenters/inventory.engine';

/** The art's size in a cell. */
export const CELL_ART_SIZE = 48;
/** The set sign's size in a cell: the smallest a lane sign is drawn. */
export const SIGN_SIZE = 12;

interface ItemCellProps {
    item: InventoryItemRow;
    /** The cell's width and height. */
    size: number;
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
export function ItemCell({ item, size, onTap }: ItemCellProps) {
    const styles = useStyles();
    const AXM = usePalette();
    const slate = useSlateOn();
    const { stone, inks } = useTheme();
    const ink = slate ? inks.stone.words : undefined;
    // In slate the corner mark is a plain patch of the stone, with no ring.
    const patch = slate ? { backgroundColor: stone.face, borderColor: stone.face } : null;
    const [focused, setFocused] = useState(false);
    const sign = item.set ? laneSign(item.set.laneId) : null;

    return (
        <View testID={`item-card-${item.id}`} collapsable={false} style={{ width: size, height: size }}>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={cellLabel(item)}
                onPress={onTap}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                style={[styles.cell, focused && styles.focused, focused && slate && { borderColor: stone.edge }]}
                testID={`item-${item.id}`}
            >
                {/* The art takes no pointer: a browser would drag the picture itself and cancel the cell's pan. */}
                <View pointerEvents="none" testID={`item-art-${item.id}`}>
                    <ItemGlyph category={item.category} sub={item.sub} itemId={item.id} size={CELL_ART_SIZE} ink={ink} />
                </View>
                {item.quantity > 1 ? (
                    <View style={[styles.corner, patch]} pointerEvents="none">
                        <Text style={[styles.count, slate && { color: ink }]}>{item.quantity}</Text>
                    </View>
                ) : sign !== null ? (
                    <View style={[styles.corner, patch]} pointerEvents="none" testID={`item-sign-${item.id}`}>
                        <AxmIcon name={sign} size={SIGN_SIZE} color={ink ?? AXM.parchment} />
                    </View>
                ) : null}
            </Pressable>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    cell: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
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
    count: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, lineHeight: 16, color: AXM.parchment },
}));
