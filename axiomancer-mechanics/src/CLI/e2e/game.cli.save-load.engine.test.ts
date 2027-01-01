// guard-test: pins the CLI Save and Load tabs landed in #2374, asked for by the AUDIT row on `game.cli.ts:763`, so it passes on the parent by design
/**
 * Hermetic e2e — the CLI's Save and Load tabs (`runGameCli`, scripted answers).
 *
 * A save written while a place is still owed keeps the random state held for
 * it, not the live one, and a load goes on from there. The run starts from a
 * state that holds one: the CLI's own walk resolves a node as it lands on it.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';

import type { GameState } from '../../Game/types';
import { getRng } from '../../Utils/rng';
import { runGameCli } from '../game.cli';
import { setIoMode, setOutputMode, setStateLogPath } from '../io';

const HELD = 424242;

/** Whether the booted run still owes the place it stands on, with the random state held for it. */
let owes = false;

/** Whether the booted run wears a pair of boots. */
let shod = false;

vi.mock('../../Game/fixtures', async (original) => {
    const actual = await original<typeof import('../../Game/fixtures')>();
    return {
        ...actual,
        buildStateFromFixture: (...args: Parameters<typeof actual.buildStateFromFixture>): GameState => {
            const state = actual.buildStateFromFixture(...args);
            const nodeId = state.world.currentMap.currentNode;
            return {
                ...state,
                world: { ...state.world, currentMap: { ...state.world.currentMap, pendingArrival: owes ? nodeId : null } },
                arrivalRng: { nodeId, rngState: HELD },
                ...(shod ? { boots: { worn: 'sea' as const, left: {}, used: [] } } : {}),
            };
        },
    };
});

const dirs: string[] = [];

afterEach(() => {
    for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true });
    setIoMode({ kind: 'tty' });
    setOutputMode('human');
    setStateLogPath(null);
});

/** Runs the tabs named, then quits. Returns the save it wrote and each logged action's state after. */
async function run(tabs: readonly string[], seed?: GameState) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `axm-cli-save-${randomUUID().slice(0, 8)}-`));
    dirs.push(dir);
    const file = (name: string): string => path.join(dir, name);
    if (seed) fs.writeFileSync(file('save.json'), JSON.stringify(seed));
    fs.writeFileSync(file('script.json'), JSON.stringify([...tabs, 'quit'].map(tab => ({ tab }))));
    await runGameCli([
        '--fixture', 'sage-bw-door-gate', '--script', file('script.json'),
        '--save-file', file('save.json'), '--state-log', file('log.jsonl'),
    ]);
    const log = fs.readFileSync(file('log.jsonl'), 'utf-8').trim().split('\n')
        .map(l => JSON.parse(l) as { action: string; after: GameState });
    return { saved: JSON.parse(fs.readFileSync(file('save.json'), 'utf-8')) as GameState, log };
}

describe('the CLI Save and Load tabs', () => {
    it('a save while the place is owed writes the held random state, and a load goes on from it', async () => {
        owes = true;
        const { saved, log } = await run(['save', 'load']);
        expect(saved.rngState).toBe(HELD);
        expect(saved.world.currentMap.pendingArrival).toBe(saved.world.currentMap.currentNode);
        expect(getRng().getState()).toBe(HELD);
        expect(log.map(l => l.action)).toEqual(['bootstrap', 'save', 'load']);
        // The hold belongs to the running game: the save does not carry it and the load drops it.
        expect(saved).not.toHaveProperty('arrivalRng');
        expect(log[1]!.after.arrivalRng).toEqual({ nodeId: saved.world.currentMap.currentNode, rngState: HELD });
        expect(log[2]!.after).not.toHaveProperty('arrivalRng');
    });

    it('a save with nothing owed writes the live random state', async () => {
        owes = false;
        const { saved } = await run(['save']);
        // Nothing rolls between the save and the quit, so the live state is still the saved one.
        expect(saved.rngState).toBe(getRng().getState());
        expect(saved.rngState).not.toBe(HELD);
        expect(saved).not.toHaveProperty('arrivalRng');
    });

    it('a load of a save with no boots takes the pair off the run', async () => {
        shod = false;
        const { saved } = await run(['save']);
        expect(saved).not.toHaveProperty('boots');
        shod = true;
        const { log } = await run(['load'], saved);
        expect(log[0]!.after.boots).toEqual({ worn: 'sea', left: {}, used: [] });
        expect(log[1]!.action).toBe('load');
        expect(log[1]!.after.boots).toBeUndefined();
        shod = false;
    });
});
