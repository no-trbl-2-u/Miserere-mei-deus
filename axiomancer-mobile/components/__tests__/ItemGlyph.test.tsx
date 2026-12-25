/**
 * `ItemGlyph` by kind: the mark an item with no picture of its own draws.
 * guard-test: pins the glyph each category draws, which the satchel rework keeps unchanged, so it passes on the base by design.
 */

import { describe, expect, it } from '@jest/globals';
import { render } from '@testing-library/react-native';
import React from 'react';
import Svg from 'react-native-svg';

import { ItemGlyph } from '@/components/inventory/ItemCard';
import { ActionIcon } from '@/components/ActionIcon';

describe('ItemGlyph: category-based icon rendering', () => {
    it('renders ActionIcon with sword for Weapon equipment', () => {
        const tree = render(<ItemGlyph category="equipment" sub="Weapon" />);
        const actionIcons = tree.UNSAFE_queryAllByType(ActionIcon);
        expect(actionIcons).toHaveLength(1);
        expect(actionIcons[0].props.kind).toBe('sword');
    });

    it('renders ActionIcon with shield for Armor equipment', () => {
        const tree = render(<ItemGlyph category="equipment" sub="Armor" />);
        const actionIcons = tree.UNSAFE_queryAllByType(ActionIcon);
        expect(actionIcons).toHaveLength(1);
        expect(actionIcons[0].props.kind).toBe('shield');
    });

    it('renders ActionIcon with shield for Shield equipment', () => {
        const tree = render(<ItemGlyph category="equipment" sub="Shield" />);
        const actionIcons = tree.UNSAFE_queryAllByType(ActionIcon);
        expect(actionIcons).toHaveLength(1);
        expect(actionIcons[0].props.kind).toBe('shield');
    });

    it('draws the registry relic mark for Relic equipment', () => {
        const tree = render(<ItemGlyph category="equipment" sub="Relic" />);
        const svgs = tree.UNSAFE_queryAllByType(Svg);
        expect(svgs).toHaveLength(1);
        expect(svgs[0].props.accessibilityLabel).toBe('Gem on a chain');
    });

    it('draws the registry flask for the consumable category', () => {
        const tree = render(<ItemGlyph category="consumable" sub={null} />);
        const svgs = tree.UNSAFE_queryAllByType(Svg);
        expect(svgs).toHaveLength(1);
        expect(svgs[0].props.accessibilityLabel).toBe('Bubbling flask');
    });

    it('renders custom SVG for material category', () => {
        const tree = render(<ItemGlyph category="material" sub={null} />);
        const svgs = tree.UNSAFE_queryAllByType(Svg);
        expect(svgs).toHaveLength(1);
        expect(svgs[0].props.accessibilityLabel).toBe('Material item icon');
    });

    it('draws the registry key for the quest category', () => {
        const tree = render(<ItemGlyph category="quest" sub={null} />);
        const svgs = tree.UNSAFE_queryAllByType(Svg);
        expect(svgs).toHaveLength(1);
        expect(svgs[0].props.accessibilityLabel).toBe('Key');
    });

    it('draws the registry question mark for an unknown category', () => {
        const tree = render(<ItemGlyph category="equipment" sub="Unknown" />);
        const svgs = tree.UNSAFE_queryAllByType(Svg);
        expect(svgs).toHaveLength(1);
        expect(svgs[0].props.accessibilityLabel).toBe('Question mark');
    });
});
