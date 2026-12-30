// scripts/measured-land.test.mjs — the commit step of measured-truth.yml, run against a main that moved on.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { shardPlan } from './measured-truth.mjs'

const WORKFLOW = readFileSync(new URL('../.github/workflows/measured-truth.yml', import.meta.url), 'utf8')
const STEP = WORKFLOW.slice(WORKFLOW.indexOf('- name: Join the quarters, report and commit'))
const SCRIPT = STEP.slice(STEP.indexOf('run: |\n') + 7).replace(/^ {10}/gm, '')
const AUDIT = 'plan/AUDIT.md'
const HISTORY = 'docs/reports/measured/history.jsonl'
const LATEST = 'docs/reports/measured/latest.md'
const ENV = {
  ...process.env, GITHUB_REF_NAME: 'main', RUNS: '1', DRAWS: '1',
  GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t',
}

test('the report lands beside rows and a report that reached main during the run', { skip: process.platform === 'win32' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'measured-land-'))
  const git = (cwd, ...args) => execFileSync('git', args, { cwd, env: ENV, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  const bare = (...args) => git(dir, '--git-dir', join(dir, 'origin.git'), ...args)
  const write = (repo, file, text) => {
    mkdirSync(join(repo, file, '..'), { recursive: true })
    writeFileSync(join(repo, file), text)
  }
  const audit = (rows) => `# Audit\n\n## Pending\n\n${rows.map((r) => `### [ ] ${r}\n- detail: ${r}\n`).join('\n')}`
  git(dir, 'init', '-q', '--bare', '-b', 'main', 'origin.git')
  const other = join(dir, 'other')
  git(dir, 'clone', '-q', join(dir, 'origin.git'), other)
  git(other, 'checkout', '-q', '-B', 'main')
  write(other, AUDIT, audit(['old']))
  write(other, HISTORY, '1\n')
  write(other, LATEST, 'one\n')
  git(other, 'add', '-A')
  git(other, 'commit', '-qm', 'base')
  git(other, 'push', '-q', 'origin', 'main')

  const run = join(dir, 'run')
  git(dir, 'clone', '-q', join(dir, 'origin.git'), run)
  const sha = git(run, 'rev-parse', 'HEAD').trim()

  // main moves on while the quarters run, and once more while the report is first made.
  const moveMain = (rows, history) => {
    write(other, AUDIT, audit(rows))
    write(other, HISTORY, history)
    write(other, LATEST, 'two\n')
    git(other, 'commit', '-qam', 'main moved on')
  }
  moveMain(['review 1', 'old'], '1\n2\n')
  git(other, 'push', '-q', 'origin', 'main')
  moveMain(['review 2', 'review 1', 'old'], '1\n2\n')

  // Stands in for `npm run measured:truth`: files a row under Pending and appends a history line.
  const bin = join(dir, 'bin')
  mkdirSync(bin)
  const argvLog = join(dir, 'npm-argv.jsonl')
  writeFileSync(join(bin, 'npm'), `#!/usr/bin/env node
const fs = require('node:fs')
fs.appendFileSync(${JSON.stringify(argvLog)}, JSON.stringify(process.argv.slice(2)) + '\\n')
fs.writeFileSync('${AUDIT}', fs.readFileSync('${AUDIT}', 'utf8').replace('## Pending\\n', '## Pending\\n\\n### [ ] drift\\n- detail: drift\\n'))
fs.appendFileSync('${HISTORY}', '3\\n')
fs.writeFileSync('${LATEST}', 'three\\n')
fs.appendFileSync(process.env.GITHUB_OUTPUT, 'drifts=1\\n')
require('node:child_process').execFileSync('git', ['push', '-q', 'origin', 'main'], { cwd: ${JSON.stringify(other)} })
`)
  chmodSync(join(bin, 'npm'), 0o755)
  const output = join(dir, 'output')
  writeFileSync(output, '')

  execFileSync('bash', ['-e', '-o', 'pipefail', '-c', SCRIPT], {
    cwd: run, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...ENV, GITHUB_SHA: sha, GITHUB_OUTPUT: output, PATH: `${bin}:${process.env.PATH}` },
  })

  const calls = readFileSync(argvLog, 'utf8').trim().split('\n').map((l) => JSON.parse(l))
  for (const argv of calls) {
    assert.deepEqual(argv.slice(0, 3), ['run', 'measured:truth', '--'])
    assert.ok(argv.includes('--from=measured-shards'), argv.join(' '))
    assert.ok(argv.includes(`--commit=${sha}`), argv.join(' '))
  }

  const landed = (file) => bare('show', `main:${file}`)
  assert.equal(landed(AUDIT), audit(['drift', 'review 2', 'review 1', 'old']))
  assert.equal(landed(HISTORY), '1\n2\n3\n')
  assert.equal(landed(LATEST), 'three\n')
  assert.equal(readFileSync(output, 'utf8'), 'drifts=1\ndrifts=1\n', 'the report was made twice, once on each main')
  assert.match(bare('log', '-1', '--format=%s', 'main'), /^measured: truth run .* 1 drift\(s\)$/m)
  assert.equal(bare('rev-list', '--merges', '--count', 'main').trim(), '0')
})

test('the workflow measures the ledger in four quarters and joins every one of them', () => {
  const measure = WORKFLOW.slice(WORKFLOW.indexOf('\n  measure:'), WORKFLOW.indexOf('\n  report:'))
  const report = WORKFLOW.slice(WORKFLOW.indexOf('\n  report:'))
  assert.match(WORKFLOW, /^concurrency:\n {2}group: measured-truth\n {2}cancel-in-progress: false$/m)

  const parts = measure.match(/part: \[([\d, ]+)\]/)[1].split(',').map(Number)
  const [, of, shards] = measure.match(/"--part=\$\{PART\}\/(\d+)" --shards=(\d+) --out-dir=measured-shards /).map(Number)
  assert.deepEqual(parts, Array.from({ length: of }, (_, i) => i + 1))
  assert.deepEqual(parts.flatMap((part) => shardPlan({ shards, part, parts: of }).places), Array.from({ length: of * shards }, (_, i) => i + 1))
  assert.match(measure, /PART: \$\{\{ matrix\.part \}\}/)

  assert.match(measure, /upload-artifact@v4\n\s+with:\n\s+name: measured-shards-\$\{\{ matrix\.part \}\}\n\s+path: measured-shards\/\n\s+if-no-files-found: error\n/)
  assert.match(report, /^ {4}needs: measure$/m)
  assert.match(report, /download-artifact@v4\n\s+with:\n\s+pattern: measured-shards-\*\n\s+path: measured-shards\n\s+merge-multiple: true\n/)
})
