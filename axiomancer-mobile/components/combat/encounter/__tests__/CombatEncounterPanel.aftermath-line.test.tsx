/**
 * CombatEncounterPanel — the aftermath line on the end screens.
 *
 * A won fight shows exactly one narrative line, chosen by the mercy check:
 * Spare shows the foe's spare line, Finish its finish line, and no check (a
 * boss) its final-blow line, the variant the felling hit's size picks. A lost
 * fight shows the foe's brutal cause line in the cause slot. A foe with no
 * lines shows the screen it showed before: no line on a win, the generic cause
 * on a defeat. Real fights, through the board's own handlers.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { Enemy, EnemyDifficulty } from '@mechanics';

import type { CombatBoardProps } from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { DEFEAT_CAUSE_LINES } from '@/components/combat/encounter/combat-summary.copy';
import { fightRecorder } from '@/lib/fightRecorder';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/lib/buildProfile', () => ({
    isDevToolsEnabled: jest.fn(() => true),
    getBuildProfile: jest.fn(() => 'preview'),
    getBuildCommit: jest.fn(() => 'abc1234'),
}));

const CARDS = ['grey-strike', 'grey-strike', 'grey-strike', 'grey-strike', 'grey-strike'];

const LINES = {
    finalBlowLines: { brutal: 'BRUTAL final blow.', quiet: 'QUIET final blow.', ironic: 'IRONIC final blow.' },
    mercyLines: { spare: 'SPARE line.', finish: 'FINISH line.' },
    causeLines: { brutal: 'BRUTAL cause.', broken: 'BROKEN cause.', quiet: 'QUIET cause.' },
};

beforeEach(() => {
    jest.useFakeTimers();
    devSettingsStore.set({ forceMercyCheck: false, playLogging: false });
});

afterEach(() => {
    devSettingsStore.set({ forceMercyCheck: false, playLogging: true });
    void fightRecorder.end('retreat');
    jest.useRealTimers();
    jest.restoreAllMocks();
});

function board(): CombatBoardProps {
    return screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;
}

/** Mount a fight against `foe` (its lines overridden by `over`) with the pilgrim at `health`. */
function enter(over: Partial<Enemy>, health = 160) {
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health, maxHealth: 160 },
    });
    const foe: Enemy = { ...enemy, ...over };
    const { tree } = withAllProviders(
        <CombatEncounterPanel
            enemy={foe} bootstrapPlayer={store.getState().player} deck={CARDS} seed={7}
            persistOutcome onExit={() => undefined}
        />,
        { store },
    );
    render(tree);
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    act(() => { jest.advanceTimersByTime(5000); });
    return foe;
}

/** Strike the foe once with the first card in hand. */
function strike() {
    const card = board().vm.hand[0];
    act(() => { board().onStage(card.uid); });
    act(() => { board().onApply(card.uid, null, false); });
    act(() => { jest.advanceTimersByTime(2000); });
}

const textOf = (testID: string): string => {
    const node = screen.getByTestId(testID);
    return ([] as unknown[]).concat(node.props.children).join('');
};

describe('a win with no mercy check (a boss)', () => {
    const felled = (over: Partial<Enemy> = {}) => { enter({ health: 1, difficulty: 'boss' as EnemyDifficulty, ...LINES, ...over }); strike(); };

    it('shows the one final-blow line, the variant the felling hit picks, and no other narrative line', () => {
        felled();
        const lines = Object.values(LINES.finalBlowLines);
        const shown = textOf('combat-victory-line');
        expect(lines).toContain(shown);
        expect(screen.queryByTestId('combat-victory-finish-line')).toBeNull();
        for (const other of [...Object.values(LINES.mercyLines), ...Object.values(LINES.causeLines)]) {
            expect(screen.queryByText(other)).toBeNull();
        }
        // This strike lands under 10: the ironic line.
        expect(shown).toBe(LINES.finalBlowLines.ironic);
    });

    it('shows no line for a foe with none', () => {
        felled({ finalBlowLines: undefined, mercyLines: undefined, causeLines: undefined });
        expect(screen.getByTestId('combat-victory')).toBeTruthy();
        expect(screen.queryByTestId('combat-victory-line')).toBeNull();
    });
});

describe('the mercy check answered', () => {
    const asked = () => {
        devSettingsStore.set({ forceMercyCheck: true, playLogging: false });
        enter({ health: 1, difficulty: 'normal' as EnemyDifficulty, ...LINES });
        strike();
    };

    it('Finish shows the finish line alone, not the final-blow line', () => {
        asked();
        act(() => { fireEvent.press(screen.getByTestId('combat-mercy-finish')); });
        expect(textOf('combat-victory-line')).toBe(LINES.mercyLines.finish);
        expect(screen.queryByText(LINES.finalBlowLines.ironic)).toBeNull();
    });

    it('Spare shows the spare line alone', () => {
        asked();
        act(() => { fireEvent.press(screen.getByTestId('combat-mercy-spare')); });
        expect(textOf('combat-summary-mercy-line')).toBe(LINES.mercyLines.spare);
        expect(screen.getByTestId('combat-summary')).toBeTruthy();
        expect(screen.queryByTestId('defeat-screen')).toBeNull();
        expect(screen.queryByText(LINES.finalBlowLines.ironic)).toBeNull();
        expect(screen.queryByText(LINES.mercyLines.finish)).toBeNull();
    });
});

describe('a lost fight', () => {
    /** The pilgrim at 1 VITAE, the foe at full: end the turn and let it strike. */
    const lost = (over: Partial<Enemy>) => {
        enter({ difficulty: 'boss' as EnemyDifficulty, ...over }, 1);
        act(() => { board().onEndPhase(); });
        act(() => { jest.advanceTimersByTime(15000); });
    };

    it('shows the foe\'s brutal cause line in the cause slot, whatever the cause', () => {
        lost(LINES);
        expect(screen.getByTestId('defeat-screen')).toBeTruthy();
        expect(screen.queryByTestId('combat-summary-best')).toBeNull();
        expect(textOf('defeat-cause')).toBe(LINES.causeLines.brutal);
    });

    it('keeps the generic cause for a foe with no lines', () => {
        lost({ finalBlowLines: undefined, mercyLines: undefined, causeLines: undefined });
        expect(textOf('defeat-cause')).toBe(DEFEAT_CAUSE_LINES.vitae);
    });

    it('shows the last turn that lost it, read off the fight\'s own turn records', () => {
        lost(LINES);
        const last = screen.getByTestId('defeat-last');
        expect(last.props.accessibilityLabel).toMatch(/^Turn \d+: .+\. \d+ VITAE lost, 0 left\.$/);
        expect(textOf('defeat-last-left')).toBe('0');
        expect(textOf('defeat-turn-line')).toMatch(/^Turn \d+ · \d+ of \d+ left$/);
    });
});
