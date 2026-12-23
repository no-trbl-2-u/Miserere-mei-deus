/**
 * Iron report CLI — measures the six rule pieces against the grey pair and
 * writes `docs/reports/measured/smiths-iron.md`.
 *
 * The grid splits into shards by loadout and deck, each a child process; the
 * report is the same whatever the number of jobs.
 *
 * Usage:
 *   npm run iron-report -w axiomancer-mechanics
 *   npm run iron-report -w axiomancer-mechanics -- [--jobs=4] [--runs=300] [--seed=1] [--commit=<sha>] [--write=<path>]
 */

import { execFile, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { ironCells, ironReportMarkdown, type IronCell } from '../Combat/combat.iron-report';

const REPORT = path.resolve(__dirname, '../../../docs/reports/measured/smiths-iron.md');

function flag(key: string): string | undefined {
    return process.argv.find(a => a.startsWith(`--${key}=`))?.slice(key.length + 3);
}

/** Runs one shard in a child process, which leaves its cells in `out`. */
function shard(k: number, jobs: number, runs: number, seed: number, out: string): Promise<void> {
    const args = [
        ...process.execArgv, require.resolve('ts-node/dist/bin'), '--transpile-only', __filename,
        `--shard=${k}/${jobs}`, `--runs=${runs}`, `--seed=${seed}`, `--cells=${out}`,
    ];
    return new Promise((resolve, reject) => {
        execFile(process.execPath, args, { maxBuffer: 1024 * 1024 }, error => (error ? reject(error) : resolve()));
    });
}

async function main(): Promise<void> {
    const runs = Number(flag('runs') ?? '300');
    const seed = Number(flag('seed') ?? '1');
    const only = flag('shard');
    if (only) {
        const [k, n] = only.split('/').map(Number);
        fs.writeFileSync(flag('cells')!, JSON.stringify(ironCells({ runs, seed, shard: [k!, n!] })));
        return;
    }
    const jobs = Number(flag('jobs') ?? '4');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-report-'));
    const files = Array.from({ length: jobs }, (_, k) => path.join(dir, `${k}.json`));
    await Promise.all(files.map((file, k) => shard(k, jobs, runs, seed, file)));
    const cells = files.flatMap(file => JSON.parse(fs.readFileSync(file, 'utf8')) as IronCell[]);
    fs.rmSync(dir, { recursive: true, force: true });
    const commit = flag('commit') ?? execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
    const out = flag('write') ?? REPORT;
    fs.writeFileSync(out, ironReportMarkdown(cells, { commit, date: new Date().toISOString().slice(0, 10), seed }));
    process.stdout.write(`iron-report: ${cells.length} cells, ${out}\n`);
}

if (require.main === module) {
    main().catch((error: unknown) => {
        process.stderr.write(`iron-report: ${String(error)}\n`);
        process.exit(1);
    });
}
