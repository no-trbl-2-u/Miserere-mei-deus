/**
 * The boss's victory panel from a real boss win.
 *
 * The props are what the fight screen builds from the Saint Beneath's fight in
 * the engine's seeded Breakwater run (`playBreakwaterRun`): the engine's own
 * headline, the settle's paid record read off the player before and after, the
 * foe and the purse. Nothing is skipped: the foe fell in a played fight.
 */

import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { afterEach, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { playBreakwaterRun, type BreakwaterRun } from '@mechanics/test-utils/breakwater-run';

import { VictoryScreen } from '@/components/combat/encounter/VictoryScreen';
import { fightPaidFrom, selectFightEndVM, victoryChapterName } from '@/state/presenters/fight-end.engine';
import { getEncounterEnemyArt } from '@/assets/images/enemies';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => false }));

let run: BreakwaterRun;
beforeAll(() => { run = playBreakwaterRun(); }, 120_000);
beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

describe('the victory panel after the Saint Beneath falls', () => {
    it('renders the boss\'s win: headline, what it paid, the fallen foe and CONTINUE', () => {
        const { boss } = run;
        const paid = fightPaidFrom(boss.playerBefore, boss.playerAfter, boss.shillings);
        expect(paid.xpGained).toBeGreaterThan(0);
        expect(boss.shillings).toBeGreaterThan(0);

        render(withAllProviders(
            <VictoryScreen
                headline={boss.headline}
                paid={paid}
                chapter={victoryChapterName('The Breakwater')}
                purse={boss.playerAfter.currency}
                arena={null}
                foeArt={getEncounterEnemyArt(boss.foe.portraitAsset ?? boss.foe.id)}
                foeName={boss.foe.name}
                offers={[]}
                deck={[]}
                onPick={() => {}}
                onContinue={() => {}}
            />,
        ).tree);

        expect(screen.getByTestId('combat-victory')).toBeTruthy();
        expect(screen.getByTestId('combat-victory-headline').props.children).toBe(boss.headline);
        expect(boss.headline).toMatch(/victory/i);
        expect(screen.getByTestId('combat-victory-paid').props.children).toBe(selectFightEndVM(paid).paidLine);
        expect(screen.getByTestId('combat-victory-foe').props.accessibilityLabel).toBe('The Saint Beneath, fallen');
        expect(screen.getByTestId('combat-victory-purse').props.children).toBe(`Shillings ${boss.playerAfter.currency}`);
        expect(screen.getByTestId('victory-level-panel')).toBeTruthy();
        expect(screen.getByTestId('combat-victory-continue')).toBeTruthy();
    });
});
