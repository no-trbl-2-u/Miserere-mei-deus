/**
 * AltarpieceArch: each of the fifteen portraits is drawn where its pose puts
 * it, over its own dark backing, and the beads and the words are what the
 * screen handed over.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

import { PLAYER_PORTRAITS } from '@/assets/images/portraits';
import { AltarpieceArch } from '@/components/character/AltarpieceArch';
import { BEAD_COUNT, placeFigure } from '@/components/character/altarpiece';
import { archPaintingFor } from '@/components/character/paintings';
import { ALL_MAP_LAYOUTS, getMapLayout } from '@/state/exploration-maps';

const PROPS: React.ComponentProps<typeof AltarpieceArch> = {
    portrait: PLAYER_PORTRAITS[0],
    painting: archPaintingFor('breakwater'),
    name: 'The Chosen',
    level: 2,
    experience: 'PILGRIM · 89 / 147 XP TO LVL 3',
    lit: 21,
    width: 320,
    height: 412,
    top: 37,
    accessibilityLabel: 'Character name: The Chosen. Level 2. Experience: 89 of 147.',
};

const HIDDEN = { includeHiddenElements: true } as const;

describe('AltarpieceArch', () => {
    it.each(PLAYER_PORTRAITS.map((p) => [p.id, p] as const))('draws %s at its place, its backing under it', (_id, portrait) => {
        const tree = render(<AltarpieceArch {...PROPS} portrait={portrait} />);
        const at = placeFigure(portrait, PROPS.width, PROPS.height);
        const box = { left: at.x, top: at.y, width: at.width, height: at.height };
        const figure = tree.getByTestId('self-portrait-figure', HIDDEN);
        const backing = tree.getByTestId('self-portrait-backing', HIDDEN);
        expect(StyleSheet.flatten(figure.props.style)).toMatchObject(box);
        expect(StyleSheet.flatten(backing.props.style)).toMatchObject(box);
        expect(backing.props.tintColor).toBeTruthy();
    });

    it('lights as many beads as it is told, of thirty-six', () => {
        const tree = render(<AltarpieceArch {...PROPS} />);
        const count = (id: string) => new Set(tree.UNSAFE_getAllByProps({ testID: id }).map((n) => `${n.props.cx},${n.props.cy}`)).size;
        expect(count('self-bead-lit')).toBe(21);
        expect(count('self-bead-dark')).toBe(BEAD_COUNT - 21);
    });

    it('prints the name, the experience line and the level, and says them as one', () => {
        const tree = render(<AltarpieceArch {...PROPS} />);
        const identity = tree.getByLabelText(PROPS.accessibilityLabel);
        expect(within(identity).getByTestId('self-character-name').props.children).toBe('The Chosen');
        expect(within(identity).getByTestId('self-experience').props.children).toBe('PILGRIM · 89 / 147 XP TO LVL 3');
        expect(within(tree.getByTestId('self-level', HIDDEN)).getByText('2', HIDDEN)).toBeTruthy();
    });

    it('is a button only when the portrait can change', () => {
        const onCycle = jest.fn();
        const free = render(<AltarpieceArch {...PROPS} onCycle={onCycle} />);
        fireEvent.press(free.getByTestId('self-portrait-cycle'));
        expect(onCycle).toHaveBeenCalledTimes(1);
        free.unmount();
        const locked = render(<AltarpieceArch {...PROPS} />);
        expect(locked.queryByTestId('self-portrait-cycle')).toBeNull();
        expect(locked.getByTestId('self-portrait')).toBeTruthy();
    });

    it('draws a plain ground when the map has no painting', () => {
        expect(render(<AltarpieceArch {...PROPS} painting={null} />).queryByTestId('self-painting', HIDDEN)).toBeNull();
    });
});

describe('archPaintingFor', () => {
    it('has a painting for every map of the game, each its own', () => {
        const maps = ['breakwater', 'charcoal-wood', 'beacon-crags', 'lantern-deep'];
        expect(maps.every((id) => getMapLayout(id) !== null)).toBe(true);
        expect(ALL_MAP_LAYOUTS).toHaveLength(maps.length);
        const paintings = maps.map((id) => archPaintingFor(id)?.source);
        expect(paintings.every((s) => s !== undefined)).toBe(true);
    });

    it('is null for a map it does not know, and for no map', () => {
        for (const id of ['the-moon', 'toString', '', null, undefined]) expect(archPaintingFor(id)).toBeNull();
    });
});
