/**
 * Hermetic E2E — the smiths' iron report, on tiny runs.
 *
 *   · a loadout is the grey pair with one piece swapped in;
 *   · the shards of a grid hold the cells the whole grid does;
 *   · a piece is over when a figure moves past its limit, inside at the limit,
 *     and not measured when its rule never fired.
 */

import { describe, expect, it } from 'vitest';

import { createCharacter } from '../../Character';
import { Player } from '../../Character/characters.mock';
import { FloatEye } from '../../Enemy/enemy.library';
import { act1FightLedger } from '../../Game/act1-progression';
import { runOneEncounter } from '../combat.encounter.sim';
import {
    IRON_CONTROL, IRON_PIECES, ironCells, ironComparisons, ironReportMarkdown, ironVerdict, wearLoadout,
    type IronCell,
} from '../combat.iron-report';

const HAMMER = 'weapon-cradle-hammer';
const HABIT = 'armor-dark-rule-habit';

const boss = (): ReturnType<typeof act1FightLedger> => act1FightLedger().filter(f => f.isBoss).slice(0, 1);

const cell = (loadout: string, more: Partial<IronCell> = {}): IronCell => ({
    loadout, deck: 'grey', spread: 'even', fight: 'n/boss', isBoss: true,
    runs: 100, wins: 50, roundsSum: 800, roundsSquares: 6500, p10: 0.2, p10Error: 0.01,
    bigPlayRuns: 0, firings: loadout === IRON_CONTROL ? 0 : 100, runsFired: loadout === IRON_CONTROL ? 0 : 60,
    amounts: {}, ...more,
});

const verdict = (loadout: string, more: Partial<IronCell>) =>
    ironVerdict(ironComparisons([cell(IRON_CONTROL), cell(loadout, more)]));

describe('the loadouts', () => {
    const fresh = createCharacter({ name: 'W', level: 1, baseStats: { body: 5, mind: 5, heart: 5 } });

    it('swaps one piece into the grey pair', () => {
        const grey = wearLoadout(fresh, IRON_CONTROL).equipment;
        const hammer = wearLoadout(fresh, HAMMER).equipment;
        const habit = wearLoadout(fresh, HABIT).equipment;
        expect([hammer.weapon?.id, hammer.armor?.id]).toEqual([HAMMER, grey.armor?.id]);
        expect([habit.weapon?.id, habit.armor?.id]).toEqual([grey.weapon?.id, HABIT]);
    });

    it('refuses a piece that does not exist', () => {
        expect(() => wearLoadout(fresh, 'weapon-none')).toThrow(/no equipment/);
    });
});

describe('the grid', () => {
    const options = { runs: 2, loadouts: [IRON_CONTROL, HAMMER, HABIT], decks: ['grey', 'defender'], fights: boss() };
    const key = (c: IronCell) => `${c.loadout} ${c.deck} ${c.spread} ${c.fight}`;
    const sorted = (cells: IronCell[]) => [...cells].sort((a, b) => key(a).localeCompare(key(b)));

    it('is the same cells however it is shared out', () => {
        const whole = ironCells(options);
        const shared = [0, 1].flatMap(k => ironCells({ ...options, shard: [k, 2] }));
        expect(whole).toHaveLength(12);
        expect(sorted(shared)).toEqual(sorted(whole));
    });

    it('counts firings for a worn piece and none for the grey pair', () => {
        const cells = ironCells({ ...options, runs: 5 });
        expect(cells.filter(c => c.loadout === IRON_CONTROL).map(c => c.firings)).toEqual([0, 0, 0, 0]);
        expect(cells.filter(c => c.loadout === HABIT).every(c => c.firings > 0)).toBe(true);
    });

    it('counts as big only the runs where one play took over half the foe\'s VITAE', () => {
        const fights = [{ ...act1FightLedger()[0]!, level: 1 }];
        const bigRuns = (deck: string) => ironCells({
            runs: 20, loadouts: [IRON_CONTROL], decks: [deck], spreads: ['even'], fights,
        })[0]!.bigPlayRuns;
        expect(bigRuns('grey')).toBe(0);
        expect(bigRuns('blood-price')).toBeGreaterThan(0);
        expect(bigRuns('blood-price')).toBeLessThan(20);
    });

    it('writes a section per piece measured, whatever order the cells come in', () => {
        const cells = ironCells(options);
        const meta = { commit: 'abc1234', date: '2026-01-01', seed: 1 };
        const report = ironReportMarkdown(cells, meta);
        expect(report).toContain('## Cradle Hammer: ');
        expect(report).toContain('## The Dark-Rule Habit: ');
        expect(report).toContain('measured at abc1234');
        const reshared = [2, 0, 1].flatMap(k => ironCells({ ...options, shard: [k, 3] }));
        expect(ironReportMarkdown(reshared, meta)).toBe(report);
    });

    it('marks each piece inside or over, and prints the limits, the figure past one and the firings', () => {
        const meta = { commit: 'abc1234', date: '2026-01-01', seed: 1 };
        const report = ironReportMarkdown([
            cell(IRON_CONTROL), cell(HAMMER, { wins: 75 }), cell(HABIT, { firings: 250 }),
        ], meta);
        expect(report).toContain('## Cradle Hammer: over');
        expect(report).toContain('## The Dark-Rule Habit: inside');
        expect(report).toContain('**+25.0 over**');
        expect(report).toMatch(/^\| The Dark-Rule Habit \| inside \|.*\| 2\.50 \| 60\.0% \|$/m);
        expect(report).toContain('## Limits');
        expect(report).toContain('rises by more than 10 points');
        expect(report).toContain('fall by more than 25%');
    });
});

describe('the sim\'s biggest play', () => {
    it('is the most VITAE one card took: a deck of Strikes reports its DEAL', () => {
        const foe = { ...FloatEye, health: 500, maxHealth: 500 };
        for (const body of [5, 10]) {
            const player = { ...Player, knownCards: ['grey-strike'], baseStats: { body, mind: 5, heart: 5 } };
            const run = runOneEncounter(player, foe, 1, 'greedy', { deck: Array<string>(10).fill('grey-strike') });
            expect(run.biggestPlay).toBe(body);
        }
    });
});

describe('the limits', () => {
    const rake = IRON_PIECES[1]!;

    it.each([
        ['door win rate', { wins: 60 }, { wins: 61 }],
        ['rounds', { roundsSum: 600 }, { roundsSum: 599 }],
        ['lowest VITAE', { p10: 0.35 }, { p10: 0.36 }],
    ])('%s: inside at the limit, over past it', (_name, at, past) => {
        expect(verdict(rake, at)).toBe('inside');
        expect(verdict(rake, past)).toBe('over');
    });

    it('holds the Hammer alone to the single-play limit', () => {
        expect(verdict(HAMMER, { bigPlayRuns: 5 })).toBe('inside');
        expect(verdict(HAMMER, { bigPlayRuns: 6 })).toBe('over');
        expect(verdict(rake, { bigPlayRuns: 60 })).toBe('inside');
    });

    it('calls a rule that never fired not measured, even past a limit', () => {
        expect(verdict(rake, { firings: 0, runsFired: 0, wins: 100 })).toBe('not measured');
    });

    it('reads the door win rate off the door fights and rounds off every fight', () => {
        const fights = (loadout: string, wins: number) => [
            cell(loadout), cell(loadout, { fight: 'n/other', isBoss: false, wins }),
        ];
        const [only] = ironComparisons([...fights(IRON_CONTROL, 50), ...fights(rake, 100)]);
        expect(only!.win.move).toBe(0);
    });

    it('refuses a piece with no control to read it against', () => {
        expect(() => ironComparisons([cell(rake)])).toThrow(/no control/);
    });
});
