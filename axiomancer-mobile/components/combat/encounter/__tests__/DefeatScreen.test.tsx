/**
 * guard-test: the boots line already renders on the base (AUDIT PR #2556 A12); the boots block pins its testID and words.
 *
 * The defeat screen: a lost fight's last turns. The view draws what
 * `selectDefeatVM` made of the turn records and works nothing out: the foe,
 * the turn and what the foe had left at the top, up to four earlier turns
 * oldest first, the last blow framed with the Curses it counted, the foe's
 * cause line fading in, and CONTINUE pinned where the victory screen's and
 * the spared foe's sit.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { BOOTS_LAST_LINES } from '@mechanics';
import type { CombatSummary, CombatTurnRecord } from '@mechanics';

import { CombatSummaryModal } from '@/components/combat/encounter/CombatSummaryModal';
import { DefeatScreen } from '@/components/combat/encounter/DefeatScreen';
import { VictoryScreen } from '@/components/combat/encounter/VictoryScreen';
import { PINNED_CONTINUE_ROW, PINNED_CONTINUE_SCROLL } from '@/components/combat/encounter/pinned-continue';
import { AFTERMATH_FADE } from '@/state/presenters/aftermath-line.engine';
import { DEFEAT_LAST_TURNS_HEAD, DEFEAT_TURNS_RAN_OUT, DEFEAT_VITAE_HEAD } from '@/state/presenters/defeat-screen.copy';
import type { DefeatInput } from '@/state/presenters/defeat-screen.engine';
import { fightPaidFrom } from '@/state/presenters/fight-end.engine';
import { HUE } from '@/theme/hue';
import { withAllProviders } from '@/test-utils/withAllProviders';

let mockReduced = false;
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));
beforeEach(() => { jest.useFakeTimers(); mockReduced = false; });

const flat = (s: unknown): Record<string, unknown> => (Array.isArray(s) ? Object.assign({}, ...s.map(flat)) : (s as Record<string, unknown>) ?? {});
const opacityOf = (testID: string) => flat(screen.getByTestId(testID).props.style).opacity;
const textOf = (testID: string): string => ([] as unknown[]).concat(screen.getByTestId(testID).props.children).join('');

const COMMUNION = { name: 'Communion', kind: 'attack' };
const rec = (over: Partial<CombatTurnRecord> & { turn: number }): CombatTurnRecord => ({
    move: COMMUNION, vitaeStart: 0, vitaeEnd: 0, healed: 0, losses: [], cursesCounted: [], barnaclesGained: 0, ...over,
});
const hit = (name: string, amount: number, blocked = 0) => ({ source: 'foe' as const, name, amount, blocked });

const RECORDS: CombatTurnRecord[] = [
    rec({ turn: 9, vitaeStart: 220, vitaeEnd: 197, losses: [hit('Communion', 23)] }),
    rec({ turn: 10, vitaeStart: 197, vitaeEnd: 169, losses: [hit('Communion', 28, 4)] }),
    rec({ turn: 11, move: { name: 'Swell', kind: 'danger' }, vitaeStart: 169, vitaeEnd: 169, barnaclesGained: 3 }),
    rec({ turn: 12, vitaeStart: 169, vitaeEnd: 105, losses: [hit('Communion', 64)], cursesCounted: Array(4).fill('barnacle') }),
    rec({ turn: 13, move: { name: 'Tithe of the Drowned', kind: 'danger' }, vitaeStart: 105, vitaeEnd: 70, losses: [hit('Tithe of the Drowned', 35, 7)] }),
    rec({ turn: 14, vitaeStart: 70, vitaeEnd: 0, losses: [hit('Communion', 70)], cursesCounted: Array(7).fill('barnacle') }),
];

const DEFEAT: DefeatInput = {
    foeName: 'The Saint Beneath', turn: 14, foeVitae: 143, foeMaxVitae: 640, playerMaxVitae: 220, records: RECORDS, cause: 'vitae',
};

const show = (props: Partial<React.ComponentProps<typeof DefeatScreen>> = {}) =>
    render(withAllProviders(
        <DefeatScreen headline="Defeat" defeat={DEFEAT} foeArt={1} onClose={() => undefined} {...props} />,
    ).tree);

describe('DefeatScreen: the boots line (AUDIT PR #2556 A12)', () => {
    const boots = (worn: string) => ({ worn, left: {}, used: [] }) as unknown as DefeatInput['boots'];

    it('draws the worn pair\'s last line under defeat-boots-line', () => {
        show({ defeat: { ...DEFEAT, boots: boots('sea') } });
        expect(textOf('defeat-boots-line')).toBe(BOOTS_LAST_LINES.sea);
    });

    it('draws no boots line in the penitent\'s own boots', () => {
        show({ defeat: { ...DEFEAT, boots: boots('own') } });
        expect(screen.queryByTestId('defeat-boots-line')).toBeNull();
    });
});

describe('DefeatScreen: the top and the rows (A10)', () => {
    it('shows the foe in its ring, "Defeat", the foe\'s name, the turn and what the foe had left', () => {
        show();
        expect(screen.getByTestId('defeat-foe').props.accessibilityLabel).toBe('The Saint Beneath');
        expect(textOf('defeat-headline')).toBe('Defeat');
        expect(textOf('defeat-foe-name')).toBe('The Saint Beneath');
        expect(textOf('defeat-turn-line')).toBe('Turn 14 · 143 of 640 left');
        expect(screen.getByText(DEFEAT_LAST_TURNS_HEAD)).toBeTruthy();
        expect(screen.getByText(DEFEAT_VITAE_HEAD)).toBeTruthy();
    });

    it('shows four earlier turns oldest first, then the last blow set apart', () => {
        show();
        const order = screen.getAllByTestId(/^defeat-(row-\d+|last)$/).map(n => n.props.testID);
        expect(order).toEqual(['defeat-row-10', 'defeat-row-11', 'defeat-row-12', 'defeat-row-13', 'defeat-last']);
        expect(screen.queryByTestId('defeat-row-9')).toBeNull();
    });

    it('draws a row as its record says: the loss in red, a grey 0, the VITAE left', () => {
        show();
        expect(textOf('defeat-row-12-title')).toBe('Communion');
        expect(textOf('defeat-row-12-detail')).toBe('4 Barnacles, 16 each');
        expect(textOf('defeat-row-12-loss')).toBe('−64');
        expect(screen.getByTestId('defeat-row-12-loss')).toHaveStyle({ color: HUE.damageRed });
        expect(textOf('defeat-row-12-left')).toBe('105');
        expect(textOf('defeat-row-11-loss')).toBe('0');
        expect(screen.getByTestId('defeat-row-11-loss')).not.toHaveStyle({ color: HUE.damageRed });
    });

    it('a screen reader hears each row as one sentence', () => {
        show();
        expect(screen.getByTestId('defeat-row-10').props.accessibilityLabel).toBe('Turn 10: Communion, 4 blocked. 28 VITAE lost, 169 left.');
        expect(screen.getByTestId('defeat-last').props.accessible).toBe(true);
    });

    it('drops the damage by card and the best card', () => {
        show();
        expect(screen.queryByText('DAMAGE BY CARD')).toBeNull();
        expect(screen.queryByText(/Best card/)).toBeNull();
    });
});

describe('DefeatScreen: the last blow (A12, A13)', () => {
    it('seven counted Curses draw five pictures, "+2" and what each dealt', () => {
        show();
        expect(textOf('defeat-last-title')).toBe('Communion');
        expect(textOf('defeat-last-loss')).toBe('−70');
        expect(textOf('defeat-last-left')).toBe('0');
        expect(screen.getByTestId('defeat-last-curses')).toBeTruthy();
        expect(screen.getAllByTestId(/^defeat-last-curse-\d$/)).toHaveLength(5);
        expect(textOf('defeat-last-curses-more')).toBe('+2');
        expect(textOf('defeat-last-curses-each')).toBe('× 10');
        expect(textOf('defeat-last-detail')).toMatch(/^7 Barnacles, 10 each/);
    });

    it('the turns running out says so, and shows the VITAE left', () => {
        const records = [...RECORDS.slice(0, -1), rec({ turn: 14, vitaeStart: 70, vitaeEnd: 40, losses: [hit('Communion', 30)] })];
        show({ defeat: { ...DEFEAT, records, cause: 'turn-limit' } });
        expect(textOf('defeat-last-title')).toBe(DEFEAT_TURNS_RAN_OUT);
        expect(textOf('defeat-last-left')).toBe('40');
        expect(screen.queryByTestId('defeat-last-curses')).toBeNull();
    });

    it('a fight with no turn written shows no rows', () => {
        show({ defeat: { ...DEFEAT, records: [] } });
        expect(screen.queryByTestId('defeat-turns')).toBeNull();
        expect(screen.getByTestId('combat-summary-close')).toBeTruthy();
    });
});

describe('DefeatScreen: the cause line and CONTINUE', () => {
    it('shows the foe\'s cause line, faded in; a tap anywhere shows it at once; reduced motion shows it at once', () => {
        show({ causeLine: 'The claw closes once.' });
        expect(textOf('defeat-cause')).toBe('The claw closes once.');
        expect(opacityOf('defeat-cause')).toBe(0);
        act(() => { jest.advanceTimersByTime(AFTERMATH_FADE.delayMs + AFTERMATH_FADE.durationMs + 100); });
        expect(opacityOf('defeat-cause')).toBe(1);
        screen.unmount();

        show({ causeLine: 'The claw closes once.' });
        act(() => { fireEvent(screen.getByTestId('defeat-headline'), 'startShouldSetResponderCapture'); });
        expect(opacityOf('defeat-cause')).toBe(1);
        screen.unmount();

        mockReduced = true;
        show({ causeLine: 'The claw closes once.' });
        expect(opacityOf('defeat-cause')).toBe(1);
    });

    it('CONTINUE closes', () => {
        const onClose = jest.fn();
        show({ onClose: onClose as () => void });
        fireEvent.press(screen.getByTestId('combat-summary-close'));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('CONTINUE is pinned below the scroll, where the victory screen\'s and a spared foe\'s sit', () => {
        show({ causeLine: 'A long line. '.repeat(40) });
        const defeat = flat(screen.getByTestId('defeat-continue-row').props.style);
        expect(defeat).toEqual(expect.objectContaining({ ...PINNED_CONTINUE_ROW }));
        expect(flat(screen.getByTestId('defeat-screen-scroll').props.style)).toMatchObject({ ...PINNED_CONTINUE_SCROLL });
        expect(screen.getByTestId('defeat-screen-scroll').findAll((n: { props: { testID?: string } }) => n.props.testID === 'combat-summary-close')).toHaveLength(0);
        screen.unmount();

        render(withAllProviders(
            <VictoryScreen
                headline="Victory" paid={fightPaidFrom({ experience: 0, level: 1 }, { experience: 10, level: 1 }, 5)}
                chapter="BREAKWATER" purse={1} arena={null} foeArt={2} foeName="Quay-Crab" offers={[]} deck={[]}
                onPick={() => undefined} onContinue={() => undefined}
            />,
        ).tree);
        expect(flat(screen.getByTestId('combat-victory-continue-row').props.style)).toEqual(defeat);
        screen.unmount();

        const mercy: CombatSummary = {
            outcome: 'mercy', headline: 'Mercy — the enemy is spared', rows: [], totalDotDamage: 0, directDamage: 0, bestCard: '',
        };
        render(withAllProviders(<CombatSummaryModal summary={mercy} onClose={() => undefined} />).tree);
        expect(flat(screen.getByTestId('combat-summary-continue-row').props.style)).toEqual(defeat);
    });
});
