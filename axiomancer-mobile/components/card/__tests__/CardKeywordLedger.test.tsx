/**
 * The shared keyword ledger: rows, the minor flag, the type tag.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { describe, expect, it } from '@jest/globals';

import { CardKeywordLedger, LEDGER_MAX_HEIGHT, ledgerMaxHeight } from '@/components/card/CardKeywordLedger';
import { withAllProviders } from '@/test-utils/withAllProviders';

function mount(props: React.ComponentProps<typeof CardKeywordLedger>) {
    return render(withAllProviders(<CardKeywordLedger {...props} />).tree);
}

describe('CardKeywordLedger', () => {
    it('renders one row per keyword with its name and definition', () => {
        mount({ keywords: [{ name: 'PROLONG', def: 'Lasts longer.' }, { name: 'GUARD', def: 'Soaks a hit.' }] });
        expect(screen.getAllByTestId('card-keyword-row')).toHaveLength(2);
        expect(screen.getByText('PROLONG')).toBeTruthy();
        expect(screen.getByText('Soaks a hit.')).toBeTruthy();
    });

    it('says a minor rider is minor right now', () => {
        mount({ keywords: [{ name: 'BURN', def: 'Ticks.', minor: true }] });
        expect(screen.getByText('Ticks. (minor right now)')).toBeTruthy();
    });

    it('tags each row from typeTagFor, defaulting to KEYWORD', () => {
        mount({ keywords: [{ name: 'A', def: 'a' }, { name: 'B', def: 'b' }], typeTagFor: (i) => (i === 0 ? 'DOT' : 'EFFECT') });
        expect(screen.getAllByTestId('card-keyword-tag').map((t) => t.props.children)).toEqual(['DOT', 'EFFECT']);
    });

    it('defaults every tag to KEYWORD', () => {
        mount({ keywords: [{ name: 'A', def: 'a' }] });
        expect(screen.getByTestId('card-keyword-tag').props.children).toBe('KEYWORD');
    });

    it('caps its height at the default, or at the height it is given, and shows its scroll bar', () => {
        const cap = () => StyleSheet.flatten(screen.getByTestId('card-keyword-scroll').props.style).maxHeight;
        mount({ keywords: [{ name: 'A', def: 'a' }] });
        expect(cap()).toBe(LEDGER_MAX_HEIGHT);
        expect(screen.getByTestId('card-keyword-scroll').props.showsVerticalScrollIndicator).not.toBe(false);
        expect(screen.getByTestId('card-keyword-scroll').props.persistentScrollbar).toBe(true);
        screen.unmount();
        mount({ keywords: [{ name: 'A', def: 'a' }], maxHeight: 200 });
        expect(cap()).toBe(200);
    });

    it('gives the list 26% of the window, never under the default', () => {
        expect(ledgerMaxHeight(844)).toBe(219);
        expect(ledgerMaxHeight(740)).toBe(192);
        expect(ledgerMaxHeight(400)).toBe(LEDGER_MAX_HEIGHT);
    });

    it('renders nothing for an empty list', () => {
        mount({ keywords: [] });
        expect(screen.queryByTestId('card-keyword-ledger')).toBeNull();
    });
});
