/**
 * A lane seal that stands on a card face stands over the painting: no row of
 * any card's PAID line is ever under its wax or its number.
 */

import React from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { describe, expect, it } from '@jest/globals';
import { cardLibrary } from '@mechanics';

import { SEAL_OVER_LEDGER } from '@/components/card/LaneSeal';
import { DeckCardDetail } from '@/components/deck/DeckCardDetail';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { openedCardVM } from '@/state/presenters/deck.engine';
import { cardLane } from '@/state/presenters/lane-set.engine';
import { PAID_LEDGER_H, PAID_LINE_LEADING, paidLineFit, paidLineLead } from '@/state/presenters/paid-line.engine';
import { withAllProviders } from '@/test-utils/withAllProviders';

const flat = (node: { props: { style?: unknown } }) => StyleSheet.flatten(node.props.style as ViewStyle) as ViewStyle;

/** The hand card's width, then the faces a seal stands on: the shop's smallest and largest, the deck's and the cache's. */
const FACE_WIDTHS = [120, 140, 170, 220];

describe('the seal on a card face', () => {
    const cards = rewardCardVMs(cardLibrary.map((c) => c.id));

    it('stands above the ledger, which holds every card\'s whole PAID line', () => {
        expect(SEAL_OVER_LEDGER).toBeGreaterThan(PAID_LEDGER_H);
        for (const card of cards) {
            for (const width of FACE_WIDTHS) {
                const fit = paidLineFit({ width, line: card.face.paidLine, lead: paidLineLead(13) });
                const tall = (fit.cap ?? fit.rows) * Math.round(fit.size * PAID_LINE_LEADING);
                expect({ card: card.name, width, fits: tall <= PAID_LEDGER_H }).toEqual({ card: card.name, width, fits: true });
            }
        }
    });

    it.each(cards.filter((c) => cardLane(c.cardId)).map((c) => [c.name, c] as const))('%s: the opened deck card keeps its seal off the PAID line', (_name, card) => {
        render(withAllProviders(<DeckCardDetail card={openedCardVM(card)} />).tree);
        const seal = flat(screen.getByTestId(`lane-seal-${cardLane(card.cardId)!.id}`));
        const ledger = flat(screen.getByTestId('combat-card-face-ledger'));
        expect(Number(seal.bottom)).toBeGreaterThan(Number(ledger.height));
    });
});
