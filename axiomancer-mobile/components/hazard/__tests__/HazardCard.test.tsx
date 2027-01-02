import React from 'react';
import { render, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { TYPE_ROLES } from '@/theme/axm';

import { HAZARD_CRACK_CARD, HAZARD_DECK } from '@mechanics';
import { HazardCard, CardArt, DETAIL_EFFECT_LINE_H, handArtSize, playArtSize, ROW_FIT, chipWidth, statPairWidth, playEffectFontSize, handEffectFontSize, handNameFontSize, wordFitSize, CARD_SIDES, OFFER_W, PLAY_W } from '../HazardCard';
import { cardNameWidth } from '@/components/combat/encounter/card-name-fit';
import { cardVMFromId } from '@/state/presenters/hazard.engine';
import type { HazardCardVM } from '@/state/presenters/hazard.engine';

const mockCardVM: HazardCardVM = {
    uid: 'test-card-1',
    cardId: 'test-card',
    name: 'Test Card',
    kind: 'red',
    rarity: 'common',
    dead: false,
    utility: false,
    free: { force: 3, escape: 1 },
    powered: { force: 5, escape: 2 },
    freeEffects: [], poweredEffects: [], freeEffectLabel: '',
    poweredEffectLabel: '',
    flavor: 'A powerful card for testing',
    keywords: [],
    dieAvailable: true,
    poweredByDieId: null,
    applied: false,
    salvageLabel: null,
};

describe('HazardCard', () => {
    it('renders card in hand mode with proper structure', () => {
        const { getByText } = render(
            <HazardCard card={mockCardVM} mode="hand" />
        );
        
        expect(getByText('Test Card')).toBeTruthy();
    });

    it('renders card in play mode with compact layout', () => {
        const { getByText } = render(
            <HazardCard card={mockCardVM} mode="play" />
        );
        
        expect(getByText('Test Card')).toBeTruthy();
    });

    it('renders card in detail mode with full information', () => {
        const { getByText } = render(
            <HazardCard card={mockCardVM} mode="detail" />
        );
        
        expect(getByText('Test Card')).toBeTruthy();
        expect(getByText('FREE')).toBeTruthy();
        expect(getByText('MANA')).toBeTruthy();
    });

    // The two printed marks carry no names, so the pair
    // must announce itself: FREE row first, SURGE row second.
    it('announces each number pair by type name', () => {
        const { getByLabelText } = render(
            <HazardCard card={mockCardVM} mode="hand" />
        );

        expect(getByLabelText('FORCE 3, ESCAPE 1')).toBeTruthy();
        expect(getByLabelText('FORCE 5, ESCAPE 2')).toBeTruthy();
    });

    it('prints FORCE and ESCAPE in the open-zero face, so 0 never reads as 8 (critique pass 104)', () => {
        const { getByLabelText } = render(<HazardCard card={mockCardVM} mode="hand" />);
        const values = within(getByLabelText('FORCE 3, ESCAPE 1')).getAllByText(/\d/);
        expect(values).toHaveLength(2);
        for (const v of values) expect(StyleSheet.flatten(v.props.style).fontFamily).toBe(TYPE_ROLES.chip.fontFamily);
    });

    it('renders card in offer mode for rewards', () => {
        const { getByText } = render(
            <HazardCard card={mockCardVM} mode="offer" />
        );
        
        expect(getByText('Test Card')).toBeTruthy();
    });

    it('shows mana socket when card is powered', () => {
        const { getByText } = render(
            <HazardCard card={mockCardVM} mode="detail" />
        );
        
        expect(getByText('MANA')).toBeTruthy();
    });

    it('handles utility cards correctly', () => {
        const utilityCard = { ...mockCardVM, utility: true, freeEffectLabel: 'Heal 2', poweredEffectLabel: 'Heal 4' };
        const { getByText } = render(
            <HazardCard card={utilityCard} mode="detail" />
        );
        
        // Hybrid detail rows show the effect with a ⬡ glyph prefix.
        expect(getByText(/Heal 2/)).toBeTruthy();
        expect(getByText(/Heal 4/)).toBeTruthy();
    });

    it('displays rarity indicator', () => {
        const rareCard = { ...mockCardVM, rarity: 'rare' as const };
        const { getByText } = render(
            <HazardCard card={rareCard} mode="detail" />
        );
        
        // The rarity should be reflected in the styling (this tests the component renders without crash)
        expect(getByText('Test Card')).toBeTruthy();
    });

    it('handles dead cards', () => {
        const deadCard = { ...mockCardVM, dead: true };
        const { getByText } = render(
            <HazardCard card={deadCard} mode="hand" />
        );
        
        expect(getByText('Test Card')).toBeTruthy();
    });
});

describe('CardArt', () => {
    it('renders card art with default size', () => {
        const { root } = render(<CardArt kind="red" />);
        expect(root).toBeTruthy();
    });

    it('renders card art with custom size', () => {
        const { root } = render(<CardArt kind="blue" size={60} />);
        expect(root).toBeTruthy();
    });

    it('renders different colors correctly', () => {
        const colors = ['red', 'blue', 'purple', 'gold'] as const;
        colors.forEach(color => {
            const { root } = render(<CardArt kind={color} />);
            expect(root).toBeTruthy();
        });
    });
});
describe('handNameFontSize', () => {
    it('sizes a multi-word name by its longest word, which cannot break', () => {
        expect(handNameFontSize('FAITH LEAP')).toBe(14);
        expect(handNameFontSize('UNBROKEN OATH', 22)).toBe(handNameFontSize('UNBROKEN', 22));
        expect(handNameFontSize('UNBROKEN OATH', 22)).toBeLessThan(14);
    });

    it('keeps a short single word at full size', () => {
        expect(handNameFontSize('GRIT')).toBe(14);
    });

    it('shrinks a single word too long for a covered phone strip instead of breaking it', () => {
        // 375 phone: the fan covers 22px of each card but the last.
        const covered = handNameFontSize('CLIFFRUNNER', 22);
        expect(covered).toBeLessThan(14);
        expect(covered).toBeGreaterThanOrEqual(7);
        expect(handNameFontSize('CLIFFRUNNER', 0)).toBeGreaterThan(covered);
    });
});

describe('handArtSize', () => {
    // A utility card prints an effect line under both stat rows, and each half's
    // mark stands on its own line: no medallion fits beside them in the frame.
    it('drops the medallion on a utility card so both effect lines fit the frame', () => {
        expect(handArtSize(true)).toBe(0);
        expect(handArtSize(false)).toBe(26);
        expect(playArtSize(true)).toBe(0);
        expect(playArtSize(false)).toBe(18);
    });

    it.each(['hand', 'play'] as const)('draws no medallion on a utility card in %s mode', (mode) => {
        const utilityCard = { ...mockCardVM, utility: true, freeEffectLabel: 'DRAW 1', poweredEffectLabel: 'DRAW 2' };
        const { toJSON } = render(<HazardCard card={utilityCard} mode={mode} />);
        const json = JSON.stringify(toJSON());
        expect(json).not.toContain('"width":26,"height":26');
        expect(json).not.toContain('"width":18,"height":18');
    });
});

// A FREE mark beside the numbers ran off the card's edge. Every width a row
// draws is held to the room it has, for every card the game can deal.
describe.each(['hand', 'play'] as const)('%s card rows fit the card', (mode) => {
    const fit = ROW_FIT[mode];
    const cards = [...HAZARD_DECK, HAZARD_CRACK_CARD].map((def) => cardVMFromId(def.id));

    it.each(cards.map((vm) => [vm.name, vm] as const))('%s', (_, vm) => {
        expect(chipWidth('FREE', fit.free)).toBeLessThanOrEqual(fit.room);
        expect(fit.free).toBeGreaterThanOrEqual(10);
        expect(fit.socket).toBeLessThanOrEqual(fit.room);
        for (const pair of [vm.free, vm.powered]) {
            expect(statPairWidth(pair.force, pair.escape, fit.stat, fit.gap)).toBeLessThanOrEqual(fit.room);
        }
        const labels = [vm.freeEffectLabel, vm.poweredEffectLabel];
        const size = (mode === 'play' ? playEffectFontSize : handEffectFontSize)(...labels);
        for (const label of labels) {
            if (vm.utility && label !== null) expect(chipWidth(label, size)).toBeLessThanOrEqual(fit.room);
        }
    });

    it('holds two-digit numbers', () => {
        expect(statPairWidth(12, 12, fit.stat, fit.gap)).toBeLessThanOrEqual(fit.room);
    });

    it('stacks the FREE mark above its numbers, never beside them', () => {
        const { getByText } = render(<HazardCard card={cards[0]} mode={mode} />);
        let row = getByText('FREE').parent;
        while (row && !StyleSheet.flatten(row.props.style)?.paddingHorizontal) row = row.parent;
        expect(StyleSheet.flatten(row!.props.style).flexDirection ?? 'column').toBe('column');
    });
});

describe('handEffectFontSize', () => {
    const utility = HAZARD_DECK.map(def => cardVMFromId(def.id)).filter(vm => vm.utility);

    it('keeps short effect lines at full size', () => {
        expect(handEffectFontSize('DRAW 1', 'DRAW 2')).toBe(13);
        expect(handEffectFontSize('RE-CAST', 'RE-CAST +DIE')).toBe(11);
    });

    // Read the Wind's two lines were cut to "CONVERT 1 …" and "CONVERT …" on the
    // 90px hand card. In Grenze semibold the marks of "CONVERT ✕→◆ ALL" leave it
    // 7px in the row's 65px; the estimate must not pick a larger size.
    it('shrinks a long convert line until the whole label fits the hand row', () => {
        expect(handEffectFontSize('CONVERT 1 ✕→◆', 'CONVERT ✕→◆ ALL')).toBe(7);
    });

    it('sizes every library utility card legibly, one size for both rows', () => {
        expect(utility.length).toBeGreaterThan(0);
        for (const vm of utility) {
            const size = handEffectFontSize(vm.freeEffectLabel, vm.poweredEffectLabel);
            expect(size).toBeGreaterThanOrEqual(7);
            expect(size).toBeLessThanOrEqual(handEffectFontSize(vm.freeEffectLabel));
            expect(size).toBeLessThanOrEqual(handEffectFontSize(vm.poweredEffectLabel));
        }
    });

    it('prints the whole label without the ⬡ mark in hand mode', () => {
        const wind = cardVMFromId('windread');
        const { getByText, queryByText } = render(<HazardCard card={wind} mode="hand" />);
        expect(getByText('ALL ✕→◆ +◆')).toBeTruthy();
        expect(getByText('1 ✕→◆')).toBeTruthy();
        expect(queryByText(/⬡/)).toBeNull();
    });
});

describe('detail mode effect line', () => {
    // Pilgrim's Blessing printed "⬡ RE-CAST +DIE" beside its stats, which pushed MANA
    // and the socket square out of the 234px card (seen in the web build's reward
    // preview, also on Read the Wind and Balance Pole). The effect takes its own line.
    it('prints a utility card\'s effect under the stat row, not beside MANA', () => {
        const blessing = cardVMFromId('blessing');
        const { getByText, getAllByText } = render(<HazardCard card={blessing} mode="detail" />);
        let headerRow = getByText('MANA');
        while (headerRow.props.style?.justifyContent !== 'space-between') headerRow = headerRow.parent!;
        expect(within(headerRow).queryByText(/RE-CAST/)).toBeNull();
        expect(getAllByText(/⬡ RE-CAST \+DIE/)).toHaveLength(2);
    });

    // The close-up is at least this tall and grows to fit its effect sentences.
    it('grows a utility card by its two effect lines and leaves the rest at 330', () => {
        const height = (card: HazardCardVM) =>
            JSON.stringify(render(<HazardCard card={card} mode="detail" />).toJSON());
        expect(height(cardVMFromId('blessing'))).toContain(`"minHeight":${330 + 2 * DETAIL_EFFECT_LINE_H}`);
        expect(height(mockCardVM)).toContain('"minHeight":330');
    });
});

describe('cost cards', () => {
    const MINUS = '−';
    const flat = (node: unknown): Record<string, unknown> =>
        Array.isArray(node) ? Object.assign({}, ...node.map(flat)) : ((node ?? {}) as Record<string, unknown>);
    const powered = (card: HazardCardVM): HazardCardVM => ({ ...card, poweredByDieId: 'd1' });

    // A cost prints with a true minus sign, in the cost ink and at full
    // strength, where a zero dims and a gain keeps its type ink.
    function costTextColor(view: ReturnType<typeof render>, kind: 'force' | 'escape'): unknown {
        const cost = view.getAllByTestId(`stat-cost-${kind}`)[0];
        expect(flat(cost.props.style).opacity).toBe(1);
        return flat(within(cost).getByText(/−\d/).props.style).color;
    }

    it('a Toll in hand prints its free cost with a minus, in a colour apart from a gain', () => {
        const view = render(<HazardCard card={cardVMFromId('stones')} mode="hand" />);
        expect(view.getByLabelText(`FORCE ${MINUS}2, ESCAPE 0`)).toBeTruthy();
        const gain = within(view.getByLabelText('FORCE 2, ESCAPE 0')).getByText('2');
        expect(costTextColor(view, 'force')).not.toBe(flat(gain.props.style).color);
        expect(view.getAllByTestId('stat-cost-force')).toHaveLength(1);
    });

    it('a Toll staged in the play area still prints its cost', () => {
        const view = render(<HazardCard card={cardVMFromId('tithe')} mode="play" />);
        expect(view.getByLabelText(`FORCE ${MINUS}2, ESCAPE ${MINUS}2`)).toBeTruthy();
        expect(view.getAllByTestId('stat-cost-escape')).toHaveLength(1);
    });

    it('a Debt prints a cost on both lines, staged and powered', () => {
        const view = render(<HazardCard card={powered(cardVMFromId('pawn'))} mode="play" />);
        expect(view.getAllByLabelText(`FORCE ${MINUS}2, ESCAPE ${MINUS}2`)).toHaveLength(2);
        expect(view.getAllByTestId('stat-cost-force')).toHaveLength(2);
        expect(costTextColor(view, 'escape')).toBeDefined();
    });

    it('an Overdrive prints its larger powered cost beside its larger gain', () => {
        const view = render(<HazardCard card={powered(cardVMFromId('breakneck'))} mode="detail" />);
        expect(view.getByLabelText(`FORCE 3, ESCAPE ${MINUS}1`)).toBeTruthy();
        expect(view.getByLabelText(`FORCE 6, ESCAPE ${MINUS}3`)).toBeTruthy();
        expect(view.queryAllByTestId('stat-cost-force')).toHaveLength(0);
        expect(view.getAllByTestId('stat-cost-escape')).toHaveLength(2);
    });
});

describe('the staged and offered card names', () => {
    const names = ['CLIFFRUNNER', "WAYFARER'S", 'BREAKNECK', 'SCRAMBLE', "PILGRIM'S"];
    it.each(names)('%s fits one line of either card', (name) => {
        for (const [width, max] of [[PLAY_W, 14], [OFFER_W, 16]] as const) {
            const size = wordFitSize(name, width - CARD_SIDES, max);
            expect(cardNameWidth(name, size)).toBeLessThanOrEqual(width - CARD_SIDES);
            expect(size).toBeGreaterThanOrEqual(9);
        }
    });
});
