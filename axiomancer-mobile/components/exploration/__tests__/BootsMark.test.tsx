import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import { BOOTS_PAIR_IDS } from '@mechanics';
import { BOOTS_PICTURE_FILES } from '@/assets/images/boots';
import { BOOTS_MARK_SIZE, BootsMark } from '@/components/exploration/BootsMark';
import { NODE_SIZE } from '@/components/exploration/ExplorationNode';
import { kindTokenRadius } from '@/components/exploration/KindToken';

describe('BootsMark', () => {
    it.each(BOOTS_PAIR_IDS)('draws the painted picture of the %s boots', (boots) => {
        const tree = render(<BootsMark boots={boots} worn={false} here={false} testID="mark" />);
        expect(tree.getByTestId(`mark-${boots}`).props.source).toEqual([BOOTS_PICTURE_FILES[boots]]);
    });

    it('stands clear of the icon on a small node, the larger quest icon included', () => {
        const tree = render(<BootsMark boots="sea" worn={false} here={false} testID="mark" />);
        const style = StyleSheet.flatten(tree.getByTestId('mark').props.style);
        const centre = NODE_SIZE / 2;
        const apart = Math.hypot(
            centre - (style.left + BOOTS_MARK_SIZE / 2),
            centre - (style.bottom + BOOTS_MARK_SIZE / 2),
        );
        const icon = kindTokenRadius('available', 'quest') * (NODE_SIZE / 32);
        expect(apart).toBeGreaterThanOrEqual(icon + BOOTS_MARK_SIZE / 2);
    });

    it('hangs a worn pair off the right foot and a laid pair off the left, never both on one side', () => {
        const worn = StyleSheet.flatten(render(<BootsMark boots="sea" worn here={false} testID="w" />).getByTestId('w').props.style);
        const laid = StyleSheet.flatten(render(<BootsMark boots="sea" worn={false} here={false} testID="l" />).getByTestId('l').props.style);
        expect(worn.right).toBe(-15);
        expect(worn.left).toBeUndefined();
        expect(laid.left).toBe(-15);
        expect(laid.right).toBeUndefined();
    });

    it('hangs only 4px past the portrait node underfoot, on either side', () => {
        const worn = StyleSheet.flatten(render(<BootsMark boots="sea" worn here testID="w" />).getByTestId('w').props.style);
        const laid = StyleSheet.flatten(render(<BootsMark boots="sea" worn={false} here testID="l" />).getByTestId('l').props.style);
        expect(worn.right).toBe(-4);
        expect(worn.bottom).toBe(-4);
        expect(laid.left).toBe(-4);
        expect(laid.bottom).toBe(-4);
    });
});
