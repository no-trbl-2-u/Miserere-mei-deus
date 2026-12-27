/**
 * The post-combat attribution summary.
 *
 * It is pure presentation over the engine's `buildCombatSummary`, so the whole
 * contract is honesty: every number printed must be a number the summary
 * carried in (P0-truth), the empty case must coach instead of showing a blank
 * panel, and CONTINUE must be the way out on every outcome.
 */

import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import type { CombatSummary } from '@mechanics';
import { PINNED_CONTINUE_BOTTOM, PINNED_CONTINUE_ROW, PINNED_CONTINUE_SCROLL } from '@/components/combat/encounter/pinned-continue';
import { CombatSummaryModal, playsLabel } from '@/components/combat/encounter/CombatSummaryModal';
import { SPARED_GIFTS } from '@/state/dev/spared-gifts';
import { spareGiftVM } from '@/state/presenters/spare-reward.engine';
import { HUE } from '@/theme/hue';
import { withAllProviders } from '@/test-utils/withAllProviders';

let mockReduced = false;
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));
beforeEach(() => { jest.useFakeTimers(); mockReduced = false; });

const flat = (s: unknown): Record<string, unknown> => (Array.isArray(s) ? Object.assign({}, ...s.map(flat)) : (s as Record<string, unknown>) ?? {});
const opacityOf = (testID: string) => flat(screen.getByTestId(testID).props.style).opacity;

const SUMMARY: CombatSummary = {
    outcome: 'victory',
    headline: 'Victory — the enemy falls',
    rows: [
        { cardId: 'spoiled-poultice', name: 'Spoiled Poultice', dotDamage: 14, damageDealt: 0, phases: 9, plays: 4 },
        { cardId: 'thin-hymn', name: 'Thin Hymn', dotDamage: 0, damageDealt: 6, phases: 2, plays: 2 },
    ],
    totalDotDamage: 14,
    directDamage: 6,
    bestCard: 'Spoiled Poultice',
};

const renderSummary = (summary: CombatSummary, onClose: () => void = () => undefined) =>
    render(withAllProviders(<CombatSummaryModal summary={summary} onClose={onClose} />).tree);

describe('CombatSummaryModal', () => {
    it('renders the headline and one row per contributing card', () => {
        renderSummary(SUMMARY);
        expect(screen.getByTestId('combat-summary')).toBeTruthy();
        expect(screen.getByText(SUMMARY.headline)).toBeTruthy();
        for (const row of SUMMARY.rows) {
            expect(screen.getByTestId(`combat-summary-row-${row.cardId}`)).toBeTruthy();
            expect(screen.getByText(row.name)).toBeTruthy();
        }
    });

    it('prints only real engine units — the DoT card its DoT, the striker its direct damage', () => {
        renderSummary(SUMMARY);
        expect(screen.getByText(/14 dmg/)).toBeTruthy();
        expect(screen.getByText(/6 dmg/)).toBeTruthy();
        expect(screen.getByText(String(SUMMARY.totalDotDamage))).toBeTruthy();
        expect(screen.getByText(String(SUMMARY.directDamage))).toBeTruthy();
    });

    it('spells the play count out instead of an unexplained "ph"', () => {
        renderSummary(SUMMARY);
        expect(screen.getByText(/4 plays/)).toBeTruthy();
        expect(screen.queryByText(/\dph\b/)).toBeNull();
        expect(playsLabel(1)).toBe('1 play');
        expect(playsLabel(12)).toBe('12 plays');
    });

    it('heads the rows as damage by card, so a GUARD card is absent by design', () => {
        renderSummary(SUMMARY);
        expect(screen.getByText('DAMAGE BY CARD')).toBeTruthy();
    });

    it('prints the DoT total only when DoT dealt damage', () => {
        renderSummary(SUMMARY);
        expect(screen.getByTestId('combat-summary-dot-total')).toBeTruthy();
        screen.unmount();
        renderSummary({ ...SUMMARY, rows: [SUMMARY.rows[1]], totalDotDamage: 0 });
        expect(screen.queryByTestId('combat-summary-dot-total')).toBeNull();
        expect(screen.queryByText(/Total DoT damage/)).toBeNull();
    });

    it('names the best card when there is one', () => {
        renderSummary(SUMMARY);
        expect(screen.getByTestId('combat-summary-best')).toBeTruthy();
        expect(screen.getByText(`★ Best card: ${SUMMARY.bestCard}`)).toBeTruthy();
    });

    it('hides the best-card line when the engine named none', () => {
        renderSummary({ ...SUMMARY, bestCard: '' });
        expect(screen.queryByTestId('combat-summary-best')).toBeNull();
    });

    it('coaches instead of showing an empty panel when nothing contributed', () => {
        renderSummary({ ...SUMMARY, rows: [], totalDotDamage: 0, directDamage: 0, bestCard: '' });
        expect(screen.getByText('No status effects contributed.')).toBeTruthy();
        expect(screen.getByText(/POWER a status card/)).toBeTruthy();
    });

    it('caps the row list at six so the panel cannot run off the screen', () => {
        const rows = Array.from({ length: 9 }, (_, i) => ({
            cardId: `card-${i}`, name: `Card ${i}`, dotDamage: i, damageDealt: 0, phases: 1, plays: 1,
        }));
        renderSummary({ ...SUMMARY, rows });
        expect(screen.getByTestId('combat-summary-row-card-5')).toBeTruthy();
        expect(screen.queryByTestId('combat-summary-row-card-6')).toBeNull();
    });

    it('prints the shillings the fight paid, and no line when it paid none', () => {
        render(withAllProviders(<CombatSummaryModal summary={SUMMARY} shillings={15} onClose={() => undefined} />).tree);
        expect(screen.getByTestId('combat-summary-shillings')).toBeTruthy();
        expect(screen.getByText('+15')).toBeTruthy();
        screen.unmount();
        renderSummary(SUMMARY);
        expect(screen.queryByTestId('combat-summary-shillings')).toBeNull();
    });

    it('inks the Victory headline in the darkened green, not the dark panel green', () => {
        renderSummary(SUMMARY);
        expect(screen.getByText(SUMMARY.headline)).toHaveStyle({ color: HUE.vellumVictory });
    });

    it('CONTINUE closes, on every outcome', () => {
        for (const outcome of ['victory', 'mercy'] as const) {
            const onClose = jest.fn();
            const view = renderSummary({ ...SUMMARY, outcome }, onClose as () => void);
            fireEvent.press(screen.getByTestId('combat-summary-close'));
            expect(onClose).toHaveBeenCalledTimes(1);
            view.unmount();
        }
    });

    describe('a spared foe (176 FE1b): its mercy ending, in the house look', () => {
        const MERCY: CombatSummary = { ...SUMMARY, outcome: 'mercy', headline: 'Mercy — the enemy is spared' };
        const LINES = [{ key: 'journal', label: 'Journal:', value: 'Quay-Crab' }];

        it('keeps its headline, spare lines, mercy line and CONTINUE', () => {
            const onClose = jest.fn();
            render(withAllProviders(
                <CombatSummaryModal summary={MERCY} shillings={6} spareLines={LINES} mercyLine="It limps away." onClose={onClose as () => void} />,
            ).tree);
            expect(screen.getByText(MERCY.headline)).toBeTruthy();
            expect(screen.getByTestId('combat-summary-shillings')).toBeTruthy();
            expect(screen.getByTestId('combat-summary-spare-journal')).toBeTruthy();
            expect(screen.getByTestId('combat-summary-mercy-line')).toHaveTextContent('It limps away.');
            fireEvent.press(screen.getByTestId('combat-summary-close'));
            expect(onClose).toHaveBeenCalledTimes(1);
        });

        it('hands the gift to its panel, and draws none for a spare that paid nothing', () => {
            const gift = spareGiftVM(SPARED_GIFTS.gear, { difficulty: 'normal' });
            const { unmount } = render(withAllProviders(<CombatSummaryModal summary={MERCY} spareGift={gift} onClose={() => undefined} />).tree);
            expect(within(screen.getByTestId('combat-summary-spared-panel')).getByTestId('spared-gift-name')).toHaveTextContent(gift.name);
            unmount();
            renderSummary(MERCY);
            expect(screen.queryByTestId('combat-summary-spared-panel')).toBeNull();
        });

        it('wears the dark ground, not the vellum: its headline is not in vellum ink', () => {
            renderSummary(MERCY);
            expect(screen.getByText(MERCY.headline)).toHaveStyle({ color: HUE.tickPurple });
        });
    });
});

describe('the aftermath line (177 NV1y)', () => {
    const MERCY: CombatSummary = { ...SUMMARY, outcome: 'mercy', headline: 'Mercy — the enemy is spared' };
    const show = (summary: CombatSummary, props: Partial<React.ComponentProps<typeof CombatSummaryModal>> = {}) =>
        render(withAllProviders(<CombatSummaryModal summary={summary} onClose={() => undefined} {...props} />).tree);

    it('a spared foe\'s line fades in, and a tap anywhere skips it to fully shown', () => {
        show(MERCY, { mercyLine: 'It limps away.' });
        expect(opacityOf('combat-summary-mercy-line')).toBe(0);
        act(() => { fireEvent(screen.getByTestId('combat-summary-mercy-line'), 'startShouldSetResponderCapture'); });
        expect(opacityOf('combat-summary-mercy-line')).toBe(1);
    });

    it('CONTINUE is pinned to the bottom on a spare, the same place whatever the line', () => {
        show(MERCY, { mercyLine: 'A long line. '.repeat(40), spareLines: [{ key: 'journal', label: 'Journal:', value: 'Quay-Crab' }] });
        const mercy = flat(screen.getByTestId('combat-summary-continue-row').props.style);
        expect(mercy).toMatchObject({ width: '100%', paddingBottom: PINNED_CONTINUE_BOTTOM });
        expect(mercy).toEqual(expect.objectContaining({ ...PINNED_CONTINUE_ROW }));
        expect(flat(screen.getByTestId('combat-summary-scroll').props.style)).toMatchObject({ ...PINNED_CONTINUE_SCROLL });
        expect(screen.getByTestId('combat-summary-scroll').findAll((n: { props: { testID?: string } }) => n.props.testID === 'combat-summary-close')).toHaveLength(0);
    });
});
