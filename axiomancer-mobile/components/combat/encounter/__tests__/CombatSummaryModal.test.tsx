/**
 * The post-combat attribution summary.
 *
 * It is pure presentation over the engine's `buildCombatSummary`, so the whole
 * contract is honesty: every number printed must be a number the summary
 * carried in (P0-truth), the empty case must coach instead of showing a blank
 * panel, and CONTINUE must be the way out on every outcome.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import type { CombatSummary } from '@mechanics';
import { DEFEAT_CAUSE_LINES } from '@/components/combat/encounter/combat-summary.copy';
import { PINNED_CONTINUE_BOTTOM, PINNED_CONTINUE_ROW, PINNED_CONTINUE_SCROLL } from '@/components/combat/encounter/pinned-continue';
import { AFTERMATH_FADE } from '@/state/presenters/aftermath-line.engine';
import { VictoryScreen } from '@/components/combat/encounter/VictoryScreen';
import { fightPaidFrom } from '@/state/presenters/fight-end.engine';
import { CombatSummaryModal, playsLabel } from '@/components/combat/encounter/CombatSummaryModal';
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
        { cardId: 'spoiled-poultice', name: 'Spoiled Poultice', dotDamage: 14, damageDealt: 0, phases: 4 },
        { cardId: 'thin-hymn', name: 'Thin Hymn', dotDamage: 0, damageDealt: 6, phases: 2 },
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
            cardId: `card-${i}`, name: `Card ${i}`, dotDamage: i, damageDealt: 0, phases: 1,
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
        for (const outcome of ['victory', 'defeat', 'mercy'] as const) {
            const onClose = jest.fn();
            const view = renderSummary({ ...SUMMARY, outcome }, onClose as () => void);
            fireEvent.press(screen.getByTestId('combat-summary-close'));
            expect(onClose).toHaveBeenCalledTimes(1);
            view.unmount();
        }
    });

    describe('a defeat (176 FE1d)', () => {
        const DEFEAT: CombatSummary = { ...SUMMARY, outcome: 'defeat', headline: 'Defeat' };

        it('names VITAE 0 as the cause under the headline', () => {
            renderSummary({ ...DEFEAT, defeatCause: 'vitae' });
            expect(screen.getByTestId('combat-summary-cause')).toHaveTextContent(DEFEAT_CAUSE_LINES.vitae);
        });

        it('names the turn limit as the cause when the fight ran out with the player standing', () => {
            renderSummary({ ...DEFEAT, defeatCause: 'turn-limit' });
            expect(screen.getByTestId('combat-summary-cause')).toHaveTextContent(DEFEAT_CAUSE_LINES['turn-limit']);
        });

        it('names no cause when the summary carries none, and never on a win', () => {
            renderSummary(DEFEAT);
            expect(screen.queryByTestId('combat-summary-cause')).toBeNull();
            screen.unmount();
            renderSummary({ ...SUMMARY, defeatCause: 'vitae' });
            expect(screen.queryByTestId('combat-summary-cause')).toBeNull();
        });

        it('keeps its content: headline, rows and totals', () => {
            renderSummary({ ...DEFEAT, defeatCause: 'vitae' });
            expect(screen.getByText('Defeat')).toBeTruthy();
            expect(screen.getByTestId('combat-summary-row-thin-hymn')).toBeTruthy();
            expect(screen.getByText('CONTINUE')).toBeTruthy();
        });
    });

    describe('a spared foe (176 FE1b): its mercy ending, in the house look', () => {
        const MERCY: CombatSummary = { ...SUMMARY, outcome: 'mercy', headline: 'Mercy — the enemy is spared' };
        const LINES = [{ key: 'reward', label: 'Found:', value: 'a phial' }];

        it('keeps its headline, spare lines, mercy line and CONTINUE', () => {
            const onClose = jest.fn();
            render(withAllProviders(
                <CombatSummaryModal summary={MERCY} shillings={6} spareLines={LINES} mercyLine="It limps away." onClose={onClose as () => void} />,
            ).tree);
            expect(screen.getByText(MERCY.headline)).toBeTruthy();
            expect(screen.getByTestId('combat-summary-shillings')).toBeTruthy();
            expect(screen.getByTestId('combat-summary-spare-reward')).toBeTruthy();
            expect(screen.getByTestId('combat-summary-mercy-line')).toHaveTextContent('It limps away.');
            fireEvent.press(screen.getByTestId('combat-summary-close'));
            expect(onClose).toHaveBeenCalledTimes(1);
        });

        it('wears the dark ground, not the vellum: its headline is not in vellum ink', () => {
            renderSummary(MERCY);
            expect(screen.getByText(MERCY.headline)).toHaveStyle({ color: HUE.tickPurple });
        });
    });
});

describe('the aftermath line (177 NV1y)', () => {
    const DEFEAT: CombatSummary = { ...SUMMARY, outcome: 'defeat', headline: 'Defeat', defeatCause: 'vitae' };
    const MERCY: CombatSummary = { ...SUMMARY, outcome: 'mercy', headline: 'Mercy — the enemy is spared' };
    const show = (summary: CombatSummary, props: Partial<React.ComponentProps<typeof CombatSummaryModal>> = {}) =>
        render(withAllProviders(<CombatSummaryModal summary={summary} onClose={() => undefined} {...props} />).tree);

    it('a defeat shows the foe\'s cause line in the cause slot in place of the generic cause', () => {
        show(DEFEAT, { causeLine: 'The claw closes once.' });
        expect(screen.getByTestId('combat-summary-cause')).toHaveTextContent('The claw closes once.');
        expect(screen.queryByText(DEFEAT_CAUSE_LINES.vitae)).toBeNull();
    });

    it('a defeat with no foe line keeps the generic cause', () => {
        show(DEFEAT);
        expect(screen.getByTestId('combat-summary-cause')).toHaveTextContent(DEFEAT_CAUSE_LINES.vitae);
    });

    it('fades in, and a tap anywhere skips it to fully shown; reduced motion shows it at once', () => {
        show(DEFEAT, { causeLine: 'The claw closes once.' });
        expect(opacityOf('combat-summary-cause')).toBe(0);
        act(() => { jest.advanceTimersByTime(AFTERMATH_FADE.delayMs + AFTERMATH_FADE.durationMs + 100); });
        expect(opacityOf('combat-summary-cause')).toBe(1);
        screen.unmount();

        show(DEFEAT, { causeLine: 'The claw closes once.' });
        expect(opacityOf('combat-summary-cause')).toBe(0);
        act(() => { fireEvent(screen.getByText('Defeat'), 'startShouldSetResponderCapture'); });
        expect(opacityOf('combat-summary-cause')).toBe(1);
        screen.unmount();

        mockReduced = true;
        show(DEFEAT, { causeLine: 'The claw closes once.' });
        expect(opacityOf('combat-summary-cause')).toBe(1);
    });

    it('a spared foe\'s line fades and skips the same way', () => {
        show(MERCY, { mercyLine: 'It limps away.' });
        expect(opacityOf('combat-summary-mercy-line')).toBe(0);
        act(() => { fireEvent(screen.getByTestId('combat-summary-mercy-line'), 'startShouldSetResponderCapture'); });
        expect(opacityOf('combat-summary-mercy-line')).toBe(1);
    });

    it('CONTINUE is pinned to the bottom on a defeat and a spare, the same place whatever the line', () => {
        show(DEFEAT, { causeLine: 'Short.' });
        const defeat = flat(screen.getByTestId('combat-summary-continue-row').props.style);
        screen.unmount();
        show(MERCY, { mercyLine: 'A long line. '.repeat(40), spareLines: [{ key: 'reward', label: 'Found:', value: 'a phial' }] });
        const mercy = flat(screen.getByTestId('combat-summary-continue-row').props.style);
        expect(mercy).toEqual(defeat);
        expect(defeat).toMatchObject({ width: '100%', paddingBottom: PINNED_CONTINUE_BOTTOM });
        expect(defeat).toEqual(expect.objectContaining({ ...PINNED_CONTINUE_ROW }));
        expect(flat(screen.getByTestId('combat-summary-scroll').props.style)).toMatchObject({ ...PINNED_CONTINUE_SCROLL });
        expect(screen.getByTestId('combat-summary-scroll').findAll((n: { props: { testID?: string } }) => n.props.testID === 'combat-summary-close')).toHaveLength(0);
    });

    it('CONTINUE is the same place on the victory screen and the defeat screen', () => {
        show(DEFEAT);
        const defeat = flat(screen.getByTestId('combat-summary-continue-row').props.style);
        screen.unmount();
        render(withAllProviders(
            <VictoryScreen
                headline="Victory" paid={fightPaidFrom({ experience: 0, level: 1 }, { experience: 10, level: 1 }, 5)}
                chapter="BREAKWATER" purse={1} arena={null} foeArt={2} foeName="Quay-Crab" offers={[]}
                onPick={() => undefined} onContinue={() => undefined}
            />,
        ).tree);
        const victory = flat(screen.getByTestId('combat-victory-continue-row').props.style);
        expect(victory).toEqual(defeat);
    });
});
