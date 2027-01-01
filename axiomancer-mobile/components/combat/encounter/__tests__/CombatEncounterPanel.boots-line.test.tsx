/**
 * guard-test: AUDIT PR #2556 A12. The panel already passes the saved boots to
 * the defeat screen, so this passes on the base by design; it pins that hand-off.
 *
 * CombatEncounterPanel: the boots line on the defeat screen.
 * A lost fight in the Sea pair shows the Sea pair's last line; real fight.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { BOOTS_LAST_LINES } from '@mechanics';
import type { Enemy, EnemyDifficulty } from '@mechanics';

import type { CombatBoardProps } from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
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

const textOf = (testID: string): string => {
    const node = screen.getByTestId(testID);
    return ([] as unknown[]).concat(node.props.children).join('');
};

describe('a lost fight in the Sea boots', () => {
    it('hands the saved boots to the defeat screen, which shows the pair\'s last line', () => {
        const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
            player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health: 1, maxHealth: 160 },
        });
        store.setState({ boots: { worn: 'sea', left: {}, used: [] } } as never);
        const foe: Enemy = { ...enemy, ...LINES, difficulty: 'boss' as EnemyDifficulty };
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
        act(() => { board().onEndPhase(); });
        act(() => { jest.advanceTimersByTime(15000); });
        expect(screen.getByTestId('defeat-screen')).toBeTruthy();
        expect(textOf('defeat-boots-line')).toBe(BOOTS_LAST_LINES.sea);
    });
});
