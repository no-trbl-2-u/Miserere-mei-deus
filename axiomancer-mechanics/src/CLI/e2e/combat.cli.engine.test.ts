/**
 * Hermetic e2e — New Hazard-style Combat CLI (`src/CLI/combat.cli.ts`).
 *
 * Deterministic `--auto` walkthrough fixture.
 *
 * Tests cover:
 *   - Flag parsing (parseCombatArgv)
 *   - Deterministic `--auto` run (same seed → identical outcome)
 *   - State-log JSONL contains expected records (start + end + phase records)
 *   - All four auto policies complete without throwing
 *   - Gate 0 §2 auditor tooling: `--stage` without `--enemy` fights the
 *     stage's roster, and `--auto --json-events` emits a per-play transcript
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import inquirer from 'inquirer';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';

import {
    parseCombatArgv,
    runCombatCli,
    runHazardCombatCliEncounter,
} from '../combat.cli';
import { setIoMode, setOutputMode, setStateLogPath } from '../io';
import { COMBAT_STAGE_PROFILES } from '../../Combat/combat.stage-profiles';
import { ENEMY_REGISTRY } from '../../Enemy/enemy.library';
import type { EnemySlug } from '../../Enemy/enemy.library';
import { FloatEye } from '../../Enemy/enemy.library';
import { mockSequentialRng } from '../../test-utils/rng';
import { deepClone } from '../../Utils';
import { BARNACLE_ID, BARNACLE_SACRIFICE } from '../../Cards/library/enemy-curses.cards';
import { cardLibrary } from '../../Cards/cards.library';

const tmpFiles: string[] = [];
function tmpPath(suffix: string, ext = 'jsonl'): string {
    const p = path.join(os.tmpdir(), `axiomancer-combat-cli-${suffix}-${randomUUID()}.${ext}`);
    tmpFiles.push(p);
    return p;
}

function readLog(p: string): Array<Record<string, unknown>> {
    if (!fs.existsSync(p)) return [];
    return fs.readFileSync(p, 'utf-8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l));
}

afterEach(() => {
    tmpFiles.forEach(f => fs.existsSync(f) && fs.unlinkSync(f));
    tmpFiles.length = 0;
    setStateLogPath(null);
    setOutputMode('human');
    setIoMode({ kind: 'tty' });
    vi.restoreAllMocks();
});

describe('Combat CLI — flag parsing', () => {
    it('parses new-combat flags', () => {
        const flags = parseCombatArgv([
            '--enemy', 'float-eye',
            '--preset', 'apprentice',
            '--seed', '42',
            '--auto',
            '--policy', 'status',
            '--max-turns', '6',
            '--json-events',
            '--state-log', 'trace.jsonl',
        ]);
        expect(flags).toMatchObject({
            enemySlug: 'float-eye',
            presetId: 'apprentice',
            seed: 42,
            auto: true,
            policy: 'status',
            maxTurns: 6,
            jsonEvents: true,
            stateLogPath: 'trace.jsonl',
        });
    });

    it('supports --flag=value form', () => {
        const flags = parseCombatArgv(['--enemy=green-jelly', '--auto']);
        expect(flags.enemySlug).toBe('green-jelly');
        expect(flags.auto).toBe(true);
        expect(flags.policy).toBe('status');
        expect(flags.maxTurns).toBe(8);
    });

    it('marks enemyExplicit only when --enemy was actually passed (phase 26)', () => {
        expect(parseCombatArgv([]).enemyExplicit).toBe(false);
        expect(parseCombatArgv(['--stage', 'early']).enemyExplicit).toBe(false);
        expect(parseCombatArgv(['--enemy', 'green-jelly']).enemyExplicit).toBe(true);
        expect(parseCombatArgv(['--stage', 'early', '--enemy', 'green-jelly']).enemyExplicit).toBe(true);
    });

    it('rejects unknown flags', () => {
        expect(() => parseCombatArgv(['--nope'])).toThrow(/Unknown combat CLI flag/);
    });

    it('rejects invalid policy', () => {
        expect(() => parseCombatArgv(['--policy', 'reckless'])).toThrow(/--policy/);
    });

    it('rejects non-positive --max-turns', () => {
        expect(() => parseCombatArgv(['--max-turns', '0'])).toThrow(/--max-turns/);
    });

    it('rejects non-numeric --seed', () => {
        expect(() => parseCombatArgv(['--seed', 'abc'])).toThrow(/--seed/);
    });
});

describe('Combat CLI — deterministic auto playthrough', () => {
    it('produces a reproducible outcome for a fixed seed', async () => {
        const runOnce = async () => {
            const logPath = tmpPath('auto');
            await runCombatCli([
                '--auto', '--policy', 'status',
                '--enemy', 'float-eye',
                '--preset', 'apprentice',
                '--seed', '42',
                '--max-turns', '12',
                '--state-log', logPath,
            ]);
            const logs = readLog(logPath);
            const start = logs.find(r => r.action === 'hazardCombat:start');
            const end = logs.find(r => r.action === 'hazardCombat:end');
            return { start, end, outcome: (end?.event as Record<string, unknown>)?.outcome as string };
        };

        const a = await runOnce();
        const b = await runOnce();

        expect(a.outcome).toEqual(b.outcome);
        expect(a.start).toBeDefined();
        expect(a.end).toBeDefined();
        expect(['victory', 'defeat', 'retreat']).toContain(a.outcome);
    });

    it('records at least one phase record per run', async () => {
        const logPath = tmpPath('phases');
        await runCombatCli([
            '--auto', '--policy', 'status',
            '--enemy', 'float-eye',
            '--preset', 'apprentice',
            '--seed', '7',
            '--max-turns', '6',
            '--state-log', logPath,
        ]);
        const logs = readLog(logPath);
        const phases = logs.filter(r => r.action === 'hazardCombat:autoPhase');
        expect(phases.length).toBeGreaterThan(0);
    });

    it('--stage without --enemy fights the stage roster, seed-deterministically (Gate 0 §2)', async () => {
        const logPath = tmpPath('stage-roster');
        await runCombatCli([
            '--auto', '--policy', 'status',
            '--stage', 'mid',
            '--seed', '2',
            '--max-turns', '3',
            '--state-log', logPath,
        ]);
        const logs = readLog(logPath);
        const start = logs.find(r => r.action === 'hazardCombat:start');
        const after = start?.after as { enemy?: { name?: string } } | undefined;
        const enemyName = after?.enemy?.name;
        const roster = COMBAT_STAGE_PROFILES.mid.enemySlugs;
        const rosterNames = roster.map(s => ENEMY_REGISTRY[s as EnemySlug].name);
        // The enemy comes from the MID roster (not the float-eye default)…
        expect(rosterNames).toContain(enemyName);
        expect(enemyName).not.toBe(ENEMY_REGISTRY['float-eye'].name);
        // …and the pick is a pure function of the seed.
        expect(enemyName).toBe(ENEMY_REGISTRY[roster[2 % roster.length] as EnemySlug].name);
    });

    it('an explicit --enemy still wins over the --stage roster', async () => {
        const logPath = tmpPath('stage-enemy-explicit');
        await runCombatCli([
            '--auto', '--policy', 'status',
            '--stage', 'mid',
            '--enemy', 'float-eye',
            '--seed', '2',
            '--max-turns', '3',
            '--state-log', logPath,
        ]);
        const logs = readLog(logPath);
        const start = logs.find(r => r.action === 'hazardCombat:start');
        const after = start?.after as { enemy?: { name?: string } } | undefined;
        expect(after?.enemy?.name).toBe(ENEMY_REGISTRY['float-eye'].name);
    });

    it('all four auto policies complete without throwing', async () => {
        for (const policy of ['naive', 'safe', 'aggressive', 'status'] as const) {
            const logPath = tmpPath(`policy-${policy}`);
            await expect(runCombatCli([
                '--auto', '--policy', policy,
                '--enemy', 'green-jelly',
                '--preset', 'apprentice',
                '--seed', '1',
                '--max-turns', '8',
                '--state-log', logPath,
            ])).resolves.toBeUndefined();
            const logs = readLog(logPath);
            expect(logs.find(r => r.action === 'hazardCombat:end')).toBeDefined();
        }
    });

    it('the Turn Law holds through a full CLI auto run: at most one tray per resolved phase', async () => {
        const logPath = tmpPath('turn-law');
        await runCombatCli([
            '--auto', '--policy', 'status',
            '--enemy', 'float-eye',
            '--preset', 'apprentice',
            '--seed', '42',
            '--max-turns', '12',
            '--state-log', logPath,
        ]);
        const logs = readLog(logPath);
        const end = logs.find(r => r.action === 'hazardCombat:end');
        expect(end).toBeDefined();
        const after = end!.after as { log: Array<{ kind: string }>; phaseResults: unknown[] };
        const trayRolls = after.log.filter(e => e.kind === 'turn-dice-rolled').length;
        expect(trayRolls).toBeLessThanOrEqual(after.phaseResults.length + 1);
    });
});

describe('Combat CLI — phase 26: auto mode emits a per-phase JSON transcript', () => {
    it('--json-events --auto emits hazardCombat:autoPhase between start and end', async () => {
        const written: string[] = [];
        vi.spyOn(process.stdout, 'write').mockImplementation(((chunk: string) => {
            written.push(String(chunk));
            return true;
        }) as typeof process.stdout.write);

        await runCombatCli([
            '--auto', '--policy', 'status', '--json-events',
            '--enemy', 'float-eye',
            '--preset', 'apprentice',
            '--seed', '42',
            '--max-turns', '12',
        ]);

        const events = written.map(w => JSON.parse(w.trim()));
        expect(events.some(e => e.type === 'hazardCombat:start')).toBe(true);
        expect(events.some(e => e.type === 'hazardCombat:autoPhase')).toBe(true);
        expect(events.some(e => e.type === 'hazardCombat:end')).toBe(true);
    });
});

describe('Combat CLI — auto mode per-play transcript (Gate 0 §2)', () => {
    it('--auto --json-events streams turn-by-turn events with engine payloads', async () => {
        const lines: string[] = [];
        const spy = vi.spyOn(process.stdout, 'write')
            .mockImplementation((chunk: unknown) => { lines.push(String(chunk)); return true; });
        try {
            await runCombatCli([
                '--auto', '--policy', 'status',
                '--enemy', 'float-eye',
                '--preset', 'apprentice',
                '--seed', '42',
                '--max-turns', '6',
                '--json-events',
            ]);
        } finally {
            spy.mockRestore();
        }
        const events = lines.join('').split('\n').filter(Boolean)
            .map(l => JSON.parse(l) as { type: string; payload?: Record<string, unknown> });
        const types = events.map(e => e.type);
        // The qualitative-audit transcript: one tray roll per phase, per-play
        // card events, and the phase resolutions — no bespoke harness needed.
        expect(types).toContain('hazardCombat:start');
        expect(types).toContain('hazardCombat:turnStart');
        expect(types).toContain('hazardCombat:card');
        expect(types).toContain('hazardCombat:resolvedPhase');
        expect(types).toContain('hazardCombat:end');
        const card = events.find(e => e.type === 'hazardCombat:card')!;
        expect(typeof card.payload?.cardId).toBe('string');
        expect(typeof card.payload?.useBottom).toBe('boolean');
        expect(Array.isArray(card.payload?.events)).toBe(true);
    });
});

describe('Combat CLI — the mercy check at the lethal blow', () => {
    it.each(['naive', 'status'] as const)('an auto fight with the check forced open ends finished, not stalled (%s)', async (policy) => {
        // No seed, so the singleton stays the stub: every draw comes up 0 and the check asks at the first lethal blow.
        mockSequentialRng(0);
        const enemy = deepClone(FloatEye);
        enemy.difficulty = 'normal';
        enemy.health = 1; enemy.maxHealth = 1; enemy.effects = [];
        const result = await runHazardCombatCliEncounter({
            enemy, presetId: 'apprentice', auto: true, policy, maxTurns: 12,
        });
        expect(result.outcome).toBe('victory');
        expect(result.state.finalOutcome).toBe('victory');
        expect(result.state.mercyCheck).toBe('finished');
        expect(result.state.phase).toBe('complete');
    });
});

describe('Combat CLI — auto policy never plays a Barnacle', () => {
    it('--auto leaves a Barnacle-heavy hand to the pay-off, never as a paid play', async () => {
        const lines: string[] = [];
        vi.spyOn(process.stdout, 'write')
            .mockImplementation((chunk: unknown) => { lines.push(String(chunk)); return true; });
        setOutputMode('json');
        const deck = Array.from({ length: 12 }, () => BARNACLE_ID);

        await runHazardCombatCliEncounter({
            enemy: deepClone(FloatEye), presetId: 'apprentice', seed: 5, auto: true, policy: 'aggressive', maxTurns: 3, deck,
        });

        const plays = lines
            .map(l => { try { return JSON.parse(l.trim()); } catch { return null; } })
            .filter(e => e && e.type === 'hazardCombat:card' && e.payload.cardId === BARNACLE_ID);
        expect(plays.length).toBeGreaterThan(0);
        // Every Barnacle event is a real pay-off (a SACRIFICE), never a refused play.
        const kinds = (e: { payload: { events: Array<{ kind: string }> } }) => e.payload.events.map(x => x.kind);
        expect(plays.every(e => kinds(e).includes('vitae-sacrificed'))).toBe(true);
    });
});

describe('Combat CLI: choosing a DISCARD', () => {
    it('asks for the card after the play is picked; backing out plays nothing, a pick discards that card', async () => {
        const lines: string[] = [];
        vi.spyOn(process.stdout, 'write')
            .mockImplementation((chunk: unknown) => { lines.push(String(chunk)); return true; });
        setOutputMode('json');
        const bash = cardLibrary.find(c => c.name === 'Shield Bash')!.id;
        setIoMode({ kind: 'script', answers: [
            { action: 'bot:c1' }, { discard: '__back__' },
            { action: 'bot:c1' }, { discard: 'c3' },
            { action: '__resolve__' },
        ] });

        const result = await runHazardCombatCliEncounter({
            enemy: deepClone(FloatEye), presetId: 'apprentice', seed: 5, maxTurns: 1, deck: Array.from({ length: 12 }, () => bash),
        });

        const plays = lines
            .map(l => { try { return JSON.parse(l.trim()); } catch { return null; } })
            .filter(e => e && e.type === 'hazardCombat:card');
        expect(plays).toHaveLength(1);
        expect(plays[0].payload.events).toContainEqual({ kind: 'cards-discarded', cardIds: [bash] });
        expect(result.state.hand.map(h => h.uid)).not.toContain('c3');
    });
});

describe('Combat CLI — a Barnacle is paid off at the card prompt', () => {
    it('offers `pay:<uid>`, and choosing it SACRIFICEs for the card and takes it from the hand', async () => {
        const offered: string[] = [];
        let paid = '';
        vi.spyOn(inquirer, 'prompt').mockImplementation(((questions: Array<{ choices: Array<{ value: string }> }>) => {
            const values = questions[0]!.choices.map(c => c.value);
            offered.push(...values);
            const pay = paid ? undefined : values.find(v => v.startsWith('pay:'));
            if (pay) paid = pay.slice('pay:'.length);
            return Promise.resolve({ action: pay ?? '__end__', choice: '__skip__' });
        }) as unknown as typeof inquirer.prompt);

        const { state } = await runHazardCombatCliEncounter({
            enemy: deepClone(FloatEye), presetId: 'apprentice', seed: 5, maxTurns: 1,
            deck: Array.from({ length: 12 }, () => BARNACLE_ID),
        });

        expect(paid).not.toBe('');
        expect(offered.filter(v => v.startsWith('top:') || v.startsWith('bot:'))).toEqual([]);
        const sacrificed = state.log.filter(e => e.kind === 'vitae-sacrificed');
        expect(sacrificed).toEqual([expect.objectContaining({ amount: BARNACLE_SACRIFICE })]);
        expect(state.hand.map(h => h.uid)).not.toContain(paid);
    });
});
