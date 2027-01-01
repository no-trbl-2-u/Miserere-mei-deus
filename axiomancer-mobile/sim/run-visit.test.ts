/**
 * guard-test: the dated report already exists and carries its tables on the base (AUDIT PR #2560 A13), so the
 * report block passes by design; it pins that the report is not deleted or emptied.
 *
 * Whole runs with night visitors (chunk 348.8): the driver answers every visit
 * to its end through the app's store, and no run sticks. It asserts no rate and
 * no clear.
 */

import { readFileSync } from 'fs';
import { join } from 'path';

import { BLOOD_PRICE_POLICY, DEFENDER_POLICY, MERCIFUL_POLICY, ELEMENTALIST_POLICY } from '@mechanics';

import { playRun } from './run-driver';
import { tunedPolicy } from './run-options';

jest.mock('@mechanics/World/RestVisit/restvisit.content', () => {
    const wraps = jest.requireActual('./run-wraps') as typeof import('./run-wraps');
    return wraps.wrapVisitContent(jest.requireActual('@mechanics/World/RestVisit/restvisit.content'));
});

const SEEDS = Array.from({ length: 6 }, (_, i) => i + 1);

describe('the run driver at a night visit', () => {
    it.each([BLOOD_PRICE_POLICY, DEFENDER_POLICY, MERCIFUL_POLICY, ELEMENTALIST_POLICY])(
        '$id finishes every run when it sleeps every time',
        (policy) => {
            const tuning = { alwaysSleep: true };
            const visits = SEEDS.flatMap((seed) => playRun({ policy: tunedPolicy(policy, tuning), seed, tuning }).visits);
            expect(visits.length).toBeGreaterThan(0);
        },
        120_000,
    );

    it('meets no one under noVisitors', () => {
        const tuning = { alwaysSleep: true, noVisitors: true };
        for (const seed of SEEDS) {
            const run = playRun({ policy: tunedPolicy(DEFENDER_POLICY, tuning), seed, tuning });
            expect(run.visits).toEqual([]);
        }
    });
});

describe('the dated night-visitors report', () => {
    const report = readFileSync(join(__dirname, '../../docs/reports/sim/2026-12-30-night-visitors.md'), 'utf8');
    const rows = (heading: string): string[] => {
        const lines = report.split('\n');
        const at = lines.findIndex((l) => l.startsWith('|') && l.includes(heading));
        if (at < 0) return [];
        const out: string[] = [];
        for (let i = at + 2; i < lines.length && lines[i].startsWith('|'); i++) out.push(lines[i]);
        return out;
    };

    it('carries the clears table with its columns and a row per bot and flag', () => {
        expect(report).toContain('## Clears, with and without visitors');
        const head = report.split('\n').find((l) => l.startsWith('| Bot | Flags | Clears |')) ?? '';
        for (const col of ['Clears, no visitors', 'Nights a run', 'Visits a run', 'Runs with a visit']) expect(head).toContain(col);
        expect(rows('| Bot | Flags | Clears |')).toHaveLength(8);
    });

    it('carries the visitor frequency table with rows', () => {
        expect(report).toContain('## How often each visitor came');
        expect(rows('| Visitor | Unflagged | Always sleep |').length).toBeGreaterThanOrEqual(8);
    });
});
