/**
 * `ItemGlyph`: the picture of one item, by its id and then its kind. Every
 * screen that shows an item draws it through this.
 */

import React from 'react';
import Svg, { Path } from 'react-native-svg';

import { usePalette } from '@/theme/runtime';
import { ActionIcon } from '@/components/ActionIcon';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { getItemGlyph, getItemGlyphAccents, type ItemGlyphTable } from '@/components/icons/item-glyphs';
import { getItemSprite, getItemSpriteLabel } from '@/components/icons/item-sprites';
import { Image } from '@/lib/platform/image';
import type { InventoryCategory } from '@/state/presenters/inventory.engine';

export interface ItemGlyphProps {
    category: InventoryCategory;
    sub: string | null;
    /** Engine item id. An id with a sprite (`ITEM_SPRITES`) draws T's picture;
     *  one with an entry in the item glyph table draws that icon; any other id
     *  (or none) draws the category glyph below. */
    itemId?: string | null;
    /** Test seam: the table to resolve against (defaults to `ITEM_GLYPH_BY_ID`). */
    glyphs?: ItemGlyphTable;
    /** Draw size in points; defaults to the inventory's 28 (32 for weapon and shield). */
    size?: number;
    /** The drawn glyph's colour; defaults to parchment. A stone ground passes its own ink. */
    ink?: string;
}

export function ItemGlyph({ category, sub, itemId, glyphs, size, ink }: ItemGlyphProps) {
    const AXM = usePalette();
    const line = ink ?? AXM.parchment;
    // T's sheet picture wins when the id has one. A test's fixture glyph table
    // opts out: it names its own icons.
    const sprite = glyphs === undefined ? getItemSprite(itemId) : null;
    if (sprite !== null) {
        const px = size ?? 28;
        return (
            <Image
                source={sprite}
                style={{ width: px, height: px }}
                contentFit="contain"
                transition={0}
                accessibilityRole="image"
                accessibilityLabel={getItemSpriteLabel(itemId) ?? 'Item icon'}
            />
        );
    }
    const byId = getItemGlyph(itemId, glyphs);
    if (byId !== null) {
        // Accents only ride the production table: a test's fixture table names
        // its own icons, so the shipped accents would not fit them.
        const accents = glyphs === undefined ? getItemGlyphAccents(itemId) : [];
        return <AxmIcon name={byId} size={size ?? 28} color={line} accents={accents} />;
    }
    if (category === 'equipment' && sub === 'Weapon') {
        return <ActionIcon kind="sword" size={size ?? 32} color={line} />;
    }
    if (category === 'equipment' && (sub === 'Armor' || sub === 'Shield')) {
        return <ActionIcon kind="shield" size={size ?? 32} color={line} />;
    }
    // The icon is chosen by the slot kind the presenter labels 'Relic'.
    if (category === 'equipment' && sub === 'Relic') {
        return <AxmIcon name="category-relic" size={size ?? 28} color={line} />;
    }
    if (category === 'consumable') {
        return <AxmIcon name="category-consumable" size={size ?? 28} color={line} />;
    }
    if (category === 'material') {
        return (
            <Svg 
                width={size ?? 28} 
                height={size ?? 28} 
                viewBox="0 0 28 28" 
                fill="none"
                accessibilityRole="image"
                accessibilityLabel="Material item icon"
            >
                <Path
                    d="M14 4 L24 10 L24 20 L14 26 L4 20 L4 10 Z"
                    stroke={line}
                    strokeWidth={1.5}
                    fill="none"
                />
                <Path d="M14 4 L14 26 M4 10 L24 20 M24 10 L4 20" stroke={line} strokeWidth={0.7} />
            </Svg>
        );
    }
    if (category === 'quest') {
        return <AxmIcon name="category-quest" size={size ?? 28} color={line} />;
    }
    return <AxmIcon name="mark-unknown" size={size ?? 28} color={AXM.bone} />;
}
