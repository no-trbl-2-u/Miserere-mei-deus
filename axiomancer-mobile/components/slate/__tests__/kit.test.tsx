/**
 * The slate kit's parts: what each one draws, says to a screen reader and
 * refuses, and that words take the ink of the stone they stand on.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { STONES } from '@/assets/images/slate';
import { Image } from '@/lib/platform/image';
import { forceSlate } from '@/theme/slate';
import { THEMES, THEME_ORDER } from '@/theme/themes';
import { SlateBar, SlateLight, SlateMapLight, SlateMarker, SlateNo, SlatePanel, SlatePiece, SlateRow, SlateTab, SlateText, SlateYes } from '..';

beforeEach(() => forceSlate('pale-stone'));
afterEach(() => forceSlate(null));

const PALE = THEMES['pale-stone'];
const flat = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style);
const images = () => screen.UNSAFE_getAllByType(Image);

describe('a slate piece', () => {
    it.each(THEME_ORDER)('in %s is nine images of its own stone', (id) => {
        forceSlate(id);
        render(<SlatePiece piece="k1-panel" />);
        expect(images()).toHaveLength(9);
        for (const image of images()) expect(image.props.source).toBe(STONES[THEMES[id].stone.set]['k1-panel']);
    });

    it('makes its corners smaller in step when its box turns out small', () => {
        render(<SlatePiece piece="k1-panel" testID="stone" />);
        const corner = () => StyleSheet.flatten(images()[5].props.style) as { width: number; height: number };
        const big = corner();
        fireEvent(screen.getByTestId('stone'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 200, height: 50 } } });
        const small = corner();
        expect(small.height).toBeLessThan(big.height * 0.55);
        expect(small.width / small.height).toBeCloseTo(big.width / big.height, 6);
    });
});

describe('words', () => {
    it('take the stone ink inside a panel and the ground ink outside it', () => {
        render(<View><SlateText testID="out">a</SlateText><SlatePanel><SlateText testID="in">b</SlateText><SlateText role="title" testID="title">c</SlateText></SlatePanel></View>);
        expect(flat('out').color).toBe(PALE.inks.ground.words);
        expect(flat('in').color).toBe(PALE.inks.stone.words);
        expect(flat('title').color).toBe(PALE.inks.stone.title);
    });
});

describe('the three answers', () => {
    it('each answers a press', () => {
        const press = jest.fn();
        render(<View><SlateYes label="Take" onPress={press} /><SlateNo label="Leave" onPress={press} /><SlateRow label="Ask" onPress={press} /></View>);
        for (const name of ['Take', 'Leave', 'Ask']) fireEvent.press(screen.getByRole('button', { name }));
        expect(press).toHaveBeenCalledTimes(3);
    });

    it('refused, each keeps its place, does nothing, and says why in an ink that is not faded by opacity', () => {
        const press = jest.fn();
        render(
            <View>
                <SlateYes label="Take" disabled why="Pick a card first" onPress={press} testID="yes" />
                <SlateNo label="Leave" disabled why="The door is shut" onPress={press} testID="no" />
                <SlateRow label="Buy" disabled why="You have 2 shillings" detail="5 shillings" onPress={press} testID="row" />
            </View>,
        );
        for (const [id, why] of [['yes', 'Pick a card first'], ['no', 'The door is shut'], ['row', 'You have 2 shillings']]) {
            const button = screen.getByTestId(id);
            fireEvent.press(button);
            expect(button.props.accessibilityState).toMatchObject({ disabled: true });
            expect(button.props.accessibilityHint).toBe(why);
            expect(screen.getByTestId(`${id}-why`).props.children).toBe(why);
            expect(flat(id).opacity ?? 1).toBe(1);
        }
        expect(press).not.toHaveBeenCalled();
        expect(flat('yes-why').color).toBe(PALE.refused.ink);
        expect(flat('row-why').color).toBe(PALE.inks.stone.quiet);
    });

    it('a picked row is marked in gold and read as selected', () => {
        render(<SlateRow label="Road" picked onPress={() => undefined} testID="row" />);
        expect(flat('row-picked').backgroundColor).toBe(PALE.gold.fill);
        expect(screen.getByTestId('row').props.accessibilityState).toMatchObject({ selected: true });
    });
});

describe('markers, tabs and bars', () => {
    it('hands its glyph the ink of its own stone', () => {
        const ink = jest.fn((_ink: string, _size: number) => null);
        render(<View><SlateMarker size={40} icon={ink} /><SlateMarker size={50} gold icon={ink} /></View>);
        expect(ink.mock.calls).toEqual([[PALE.inks.stone.words, 20], [PALE.gold.ink, 25]]);
    });

    it('paints a node by its kind only where the theme does', () => {
        const art = (id: 'old-colors' | 'night-sea') => {
            forceSlate(id);
            const view = render(<View><SlateMarker size={40} kind="boss" /><SlateMarker size={40} kind="rest" /></View>);
            const ids = images().map((i) => i.props.source);
            view.unmount();
            return ids;
        };
        expect(art('old-colors')).toEqual([THEMES['old-colors'].markers.kinds.boss.art, THEMES['old-colors'].markers.kinds.rest.art]);
        expect(art('night-sea')).toEqual([STONES.sea['k5-marker'], STONES.sea['k5-marker']]);
    });

    it('gives a small marker button a fingertip of room', () => {
        render(<SlateMarker size={30} onPress={() => undefined} accessibilityLabel="Shields" testID="m" />);
        expect(screen.getByTestId('m').props.hitSlop).toBe(7);
    });

    it('the current tab is gold and selected', () => {
        render(<View><SlateTab label="Gear" current onPress={() => undefined} testID="gear" /><SlateTab label="Phials" current={false} onPress={() => undefined} testID="phials" /></View>);
        expect(screen.getByTestId('gear').props.accessibilityState).toMatchObject({ selected: true });
        expect(flat('gear-gold').borderBottomColor).toBe(PALE.gold.fill);
        expect(screen.queryByTestId('phials-gold')).toBeNull();
    });

    it('a bar fills by its share, never past its ends, and reads its numbers', () => {
        render(<View><SlateBar kind="xp" value={40} max={80} accessibilityLabel="XP" testID="xp" /><SlateBar kind="foe" value={9} max={3} accessibilityLabel="Foe" testID="foe" /></View>);
        expect(flat('xp-fill')).toMatchObject({ width: '50%', backgroundColor: PALE.bars.xp });
        expect(flat('foe-fill').width).toBe('100%');
        expect(screen.getByTestId('xp').props.accessibilityValue).toEqual({ min: 0, max: 80, now: 40 });
    });
});

describe('the light', () => {
    it('lies straight in the parent of the art it colours, with no wrapper to blend with instead', () => {
        render(<View testID="box"><SlateLight screen="fight" testID="light" /><SlateMapLight testID="map" /></View>);
        const inBox = (screen.toJSON() as unknown as { children: { props: { testID?: string } }[] }).children.map((n) => n.props.testID);
        expect(inBox).toEqual(['light', 'map-dim', 'map-wash']);
        expect(flat('light')).toMatchObject({ mixBlendMode: 'color', backgroundColor: PALE.light.fight });
    });

    it("leaves the map alone where a theme keeps the map's own sepia", () => {
        forceSlate('slate-on-paper');
        render(<View testID="box"><SlateMapLight testID="map" /></View>);
        expect(screen.queryByTestId('map-dim')).toBeNull();
        expect(screen.queryByTestId('map-wash')).toBeNull();
    });
});
