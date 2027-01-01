/**
 * guard-test: the dated report already exists with its columns on the base (AUDIT PR #2560 A14), so the report
 * block passes by design; it pins that the report is not deleted or emptied.
 *
 * Whole runs in each pair (chunk 347.7): the pair stays on from start to end
 * and no run sticks. It asserts no rate and no clear.
 */

import { readFileSync } from 'fs';
import { join } from 'path';

import { BOOTS_PAIR_IDS, DEFENDER_POLICY } from '@mechanics';

import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

import { bootsIdOf, holdBoots } from './run-boots';
import { playRun } from './run-driver';
import { startTuning, tunedPolicy } from './run-options';

const SEEDS = [1, 2, 3, 4];

describe('the run driver in the boots', () => {
    it.each(['own', ...BOOTS_PAIR_IDS])('%s: every run ends in the pair it started in', (boots) => {
        const tuning = { boots };
        for (const seed of SEEDS) {
            let worn = 'own';
            playRun({
                policy: tunedPolicy(DEFENDER_POLICY, tuning),
                seed,
                tuning,
                onStep: (store) => { worn = (store.getState() as { boots?: { worn: string } }).boots?.worn ?? 'own'; },
            });
            expect(worn).toBe(boots);
        }
    }, 120_000);

    it('refuses a pair that does not exist', () => {
        expect(() => bootsIdOf('slippers')).toThrow(/--boots/);
    });
});

describe('the dated boots report', () => {
    const report = readFileSync(join(__dirname, '../../docs/reports/sim/2026-12-30-boots.md'), 'utf8').split('\n');

    it('has the runs-in-each-pair table with both columns and a row per pair', () => {
        const at = report.findIndex((l) => l.startsWith('| Pair | Clears |'));
        expect(at).toBeGreaterThan(-1);
        expect(report[at]).toContain('Runs where it acted');
        expect(report[at]).toContain('Times a run');
        const rows: string[] = [];
        for (let i = at + 2; i < report.length && report[i].startsWith('|'); i++) rows.push(report[i]);
        expect(rows).toHaveLength(1 + BOOTS_PAIR_IDS.length);
    });
});

describe('holdBoots: a pair a visitor sells is not paid for', () => {
    it('puts the run pair back and gives back the shillings the sale took in the same write', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        const state = () => store.getState() as never as {
            player: { currency: number };
            boots?: { worn: string };
            visitors?: { boots: string[] };
        };
        store.setState({ player: { ...store.getState().player, currency: 60 } } as never);
        holdBoots(store, 'sea');
        expect(state().boots?.worn).toBe('sea');

        store.setState({
            boots: { worn: 'gambler', left: {}, used: [] },
            player: { ...store.getState().player, currency: 35 },
            visitors: { met: [], nights: 1, villageNights: {}, boots: ['some-visitor'] },
        } as never);
        expect(state().boots?.worn).toBe('sea');
        expect(state().player.currency).toBe(60);
    });

    it('gives the sale back exactly under a shillings scale', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        store.setState({ player: { ...store.getState().player, currency: 60 } } as never);
        const undo = startTuning(store, { boots: 'sea', shillings: 2 });
        store.setState({
            boots: { worn: 'gambler', left: {}, used: [] },
            player: { ...store.getState().player, currency: 35 },
            visitors: { met: [], nights: 1, villageNights: {}, boots: ['some-visitor'] },
        } as never);
        expect(store.getState().player.currency).toBe(60);
        undo();
    });

    it('leaves a plain spend alone', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        store.setState({ player: { ...store.getState().player, currency: 60 } } as never);
        holdBoots(store, 'sea');
        store.setState({ player: { ...store.getState().player, currency: 50 } } as never);
        expect((store.getState() as never as { player: { currency: number } }).player.currency).toBe(50);
    });
});
