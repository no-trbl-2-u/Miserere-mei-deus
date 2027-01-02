/**
 * A deck row's two columns: what the card does with no die and with one, whole.
 *
 * The deck here is the `deck-full` fixture: every card, every upgrade of it and a
 * Barnacle. Jest lays no text out, so "uncut" is held from both sides: nothing on
 * a row can shorten a line (no line cap, no fixed height), and no word of any line
 * is wider than its column at 390 and 360, measured in the font file itself. The
 * browser half is case D of `scripts/fixture-e2e.mjs`.
 */

import { afterEach, beforeAll, beforeEach, describe, expect, it } from '@jest/globals';
import { render, screen, within } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet, type TextStyle } from 'react-native';

import { BARNACLE_ID, buildStateFromFixture, getStateFixtureById, type Character } from '@mechanics';
import { StanceCube } from '@/components/combat/encounter/CombatBoard';
import { DECK_ROW, deckColumnWidth } from '@/components/deck/deck-columns';
import { DeckLedger } from '@/components/deck/DeckLedger';
import { DeckGroupHeading } from '@/components/deck/DeckSummaryHeader';
import {
    NO_DIE_HEAD, WITH_DIE_HEAD, printedLine, selectDeckViewModel, type DeckCardVM, type DeckViewModel,
} from '@/state/presenters/deck.engine';
import { forceSlate } from '@/theme/slate';
import { textWidth } from '@/test-utils/fontAdvance';
import { withAllProviders } from '@/test-utils/withAllProviders';

const WIDTHS = [390, 360] as const;
/** Room for one draw of the whole library on a slow machine. */
const SWEEP_MS = 60_000;

const mount = (vm: DeckViewModel) => render(withAllProviders(<DeckLedger vm={vm} />).tree);
const cardsOf = (vm: DeckViewModel): DeckCardVM[] => vm.groups.flatMap((g) => g.cards);
const styleOf = (node: { props: { style?: unknown } }) => StyleSheet.flatten(node.props.style as TextStyle) as TextStyle;

let player: Character;
let full: DeckViewModel;
beforeAll(() => {
    player = buildStateFromFixture(getStateFixtureById('deck-full')!).player as Character;
    full = selectDeckViewModel({ player });
});

const deckAt = (stat: number, knownCards: string[]): DeckViewModel =>
    selectDeckViewModel({
        player: { ...player, baseStats: { heart: stat, body: stat, mind: stat }, knownCards, combatRewardCards: [] },
    });

/** The drawn nodes whose testID starts with `prefix`, by card id: one pass over the tree, not one a card. */
const drawn = (prefix: string) =>
    new Map(screen.queryAllByTestId(new RegExp(`^${prefix}`)).map((n) => [(n.props.testID as string).slice(prefix.length), n]));

describe('every card of the library on a deck row', () => {
    it('prints both of its lines whole, with nothing that could cut one', () => {
        mount(full);
        const cards = cardsOf(full);
        expect(cards).toHaveLength(player.knownCards.length);
        const [noDie, withDie, rows] = [drawn('deck-no-die-'), drawn('deck-with-die-'), drawn('deck-card-')];
        const wrong: string[] = [];
        for (const { cardId, face: { detail } } of cards) {
            const shown = [noDie.get(cardId), withDie.get(cardId)];
            const texts = shown.map((n) => n?.props.children as string | undefined);
            if (texts[0] !== printedLine(detail.freePill)) wrong.push(`${cardId}, no die: ${texts[0]}`);
            if (texts[1] !== (detail.diePaidLine === null ? undefined : printedLine(detail.diePaidLine))) wrong.push(`${cardId}, with a die: ${texts[1]}`);
            for (const node of shown) {
                if (node && (node.props.numberOfLines !== undefined || styleOf(node).height !== undefined)) wrong.push(`${cardId}: a line is capped`);
            }
            const row = styleOf(rows.get(cardId)!);
            if (row.height !== undefined || row.maxHeight !== undefined) wrong.push(`${cardId}: the row cannot grow`);
        }
        expect(wrong).toEqual([]);
    }, SWEEP_MS);

    it.each(WIDTHS)('has no word wider than its column at %i', (width) => {
        mount(deckAt(5, ['grey-strike']));
        const words = (pick: (card: DeckCardVM) => string | null) => new Set(cardsOf(full).flatMap((c) => (pick(c) ?? '').split(/\s+/)));
        const wide: string[] = [];
        for (const [testID, column] of [
            ['deck-no-die-grey-strike', words((c) => c.freeText)],
            ['deck-with-die-grey-strike', words((c) => c.paidText)],
        ] as const) {
            const { fontFamily, fontSize } = styleOf(screen.getByTestId(testID));
            // A point of slack for a renderer's rounding.
            wide.push(...[...column].filter((word) => textWidth(fontFamily!, word, fontSize!) + 1 > deckColumnWidth(width)));
        }
        expect(wide).toEqual([]);
    });
});

describe('the rows on stone', () => {
    beforeEach(() => forceSlate('slate-on-paper'));
    afterEach(() => forceSlate(null));

    // The stone's margin and the room inside its bevel take 20 pt from a row.
    it.each([375, 360])('have no word wider than their narrower column at %i', (width) => {
        mount(deckAt(5, ['grey-strike']));
        expect(screen.getByTestId('deck-stone-attack')).toBeTruthy();
        const stone = styleOf(screen.getByTestId('deck-stone-attack')) as { marginHorizontal: number; paddingHorizontal: number };
        const column = deckColumnWidth(width - 2 * (stone.marginHorizontal + stone.paddingHorizontal));
        const words = (pick: (card: DeckCardVM) => string | null) => new Set(cardsOf(full).flatMap((c) => (pick(c) ?? '').split(/\s+/)));
        const wide: string[] = [];
        for (const [testID, texts] of [
            ['deck-no-die-grey-strike', words((c) => c.freeText)],
            ['deck-with-die-grey-strike', words((c) => c.paidText)],
        ] as const) {
            const { fontFamily, fontSize } = styleOf(screen.getByTestId(testID));
            wide.push(...[...texts].filter((word) => textWidth(fontFamily!, word, fontSize!) + 1 > column));
        }
        expect(wide).toEqual([]);
    });
});

describe('the column heads', () => {
    it('stand once over each group', () => {
        const oneOfEach = deckAt(5, full.groups.map((g) => g.cards[0]!.cardId));
        expect(oneOfEach.groups.map((g) => g.key)).toEqual(['attack', 'skill', 'spell', 'global', 'curse']);
        mount(oneOfEach);
        expect(screen.getAllByText(NO_DIE_HEAD)).toHaveLength(5);
        expect(screen.getAllByText(WITH_DIE_HEAD)).toHaveLength(5);
    });

    it.each(WIDTHS)('fit beside the group\'s name and its count at %i', (width) => {
        const measured = (text: string) => {
            const { fontFamily, fontSize } = styleOf(screen.getByText(text));
            return textWidth(fontFamily!, text, fontSize!) + 1;
        };
        for (const { title } of full.groups) {
            const { unmount } = render(withAllProviders(<DeckGroupHeading title={title} count={888} />).tree);
            expect([title, measured(title) <= DECK_ROW.thumb + DECK_ROW.gap]).toEqual([title, true]);
            const indent = styleOf(screen.getByText(NO_DIE_HEAD)).marginLeft as number;
            // A padded column would be wider than the rows' columns under it.
            const column = styleOf(screen.getByTestId('deck-head-no-die'));
            expect([column.flex, column.paddingLeft, column.marginLeft]).toEqual([1, undefined, undefined]);
            expect(indent + measured(NO_DIE_HEAD)).toBeLessThanOrEqual(deckColumnWidth(width));
            expect(measured(WITH_DIE_HEAD) + measured('888')).toBeLessThanOrEqual(deckColumnWidth(width));
            unmount();
        }
    });
});

describe('the die beside the line', () => {
    const dice = (cardId: string) => within(screen.getByTestId(`deck-card-${cardId}`)).UNSAFE_queryAllByType(StanceCube);

    it('wears the card\'s own colour, and only where a die adds a line', () => {
        const colours = [...new Map(cardsOf(full).map((c) => [c.stance, c.cardId])).values()];
        expect(colours).toHaveLength(4);
        const vm = deckAt(5, colours);
        expect(new Set(cardsOf(vm).map((c) => c.stanceColor)).size).toBe(4);
        mount(vm);
        for (const { cardId, stanceColor } of cardsOf(vm)) {
            expect([cardId, dice(cardId).map((d) => d.props.color)]).toEqual([cardId, [stanceColor]]);
        }
    });

    it('a Barnacle has its one line under "No die" and no die', () => {
        mount(deckAt(5, [BARNACLE_ID]));
        expect(screen.getByTestId(`deck-no-die-${BARNACLE_ID}`).props.children).toMatch(/^SACRIFICE \d+$/);
        expect(screen.queryByTestId(`deck-with-die-${BARNACLE_ID}`)).toBeNull();
        expect(dice(BARNACLE_ID)).toHaveLength(0);
    });

    it('a card whose two lines are the same says it once, under "No die"', () => {
        // At 1 in every stat Ward's two lines round to the same number.
        const low = deckAt(1, ['grey-ward']);
        const [ward] = cardsOf(low);
        expect(printedLine(ward.face.detail.freePill)).toBe(printedLine(ward.face.detail.diePaidLine!));
        mount(low);
        expect(screen.getByTestId('deck-no-die-grey-ward').props.children).toBe('GUARD 1');
        expect(screen.queryByTestId('deck-with-die-grey-ward')).toBeNull();
        expect(dice('grey-ward')).toHaveLength(0);
        screen.unmount();

        mount(deckAt(5, ['grey-ward']));
        expect(screen.getByTestId('deck-with-die-grey-ward')).toBeTruthy();
        expect(dice('grey-ward')).toHaveLength(1);
    });
});

describe('a screen reader', () => {
    it('hears both columns of a row, and one of a one-line card', () => {
        mount(deckAt(5, ['grey-strike', BARNACLE_ID]));
        const label = (id: string) => screen.getByTestId(`deck-card-${id}`).props.accessibilityLabel as string;
        expect(label('grey-strike')).toMatch(/\. No die: DEAL 2\. With a die: DEAL 5\.$/);
        expect(label(BARNACLE_ID)).toMatch(/\. No die: SACRIFICE \d+\.$/);
    });
});
