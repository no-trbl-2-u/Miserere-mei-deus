// scripts/pr-retro.test.mjs: pins `decideRetro` in `scripts/pr-retro.mjs` (spec 203, A6): a loop:pr or plot PR that
// closes no chunk and says nothing of its Retro fails; one that closes a chunk, a nexus-sync PR, a telemetry-only PR,
// an older PR and a body with the line pass.
//
//   node --test scripts/pr-retro.test.mjs

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { RETRO_FROM } from './plan/retro-local.mjs'
import { PIPELINE_PATHS } from './pr-policy.mjs'
import { closesChunk, decideRetro, retroLine } from './pr-retro.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pr = (extra = {}) => ({ title: 'loop: a fix', labels: ['loop:pr', 'size:S'], head: 'loop/iterate-x', body: '## Summary\nx\n', created: RETRO_FROM, files: ['scripts/a.mjs'], closes: false, ...extra })

test('a loop:pr that closes no chunk and has no Retro line fails, naming what to write', () => {
  const d = decideRetro(pr())
  assert.equal(d.state, 'fail')
  assert.match(d.why, /no "Retro:" line/)
})

test('the same PR passes with a Retro line: clean, or what the Retro filed', () => {
  for (const v of ['clean', 'lesson:guard-test-noop', 'footgun, needs-t:ruleset-bypass-for-t']) {
    const d = decideRetro(pr({ body: `## Summary\nx\n\nRetro: ${v}\n` }))
    assert.equal(d.state, 'pass', v)
  }
  assert.equal(decideRetro(pr({ body: '- **Retro:** clean' })).state, 'pass', 'a bolded bullet reads too')
})

test('a malformed Retro line fails: an unknown token, clean with more, an empty value', () => {
  assert.match(decideRetro(pr({ body: 'Retro: fine' })).why, /"fine"/)
  assert.match(decideRetro(pr({ body: 'Retro: clean, footgun' })).why, /clean together/)
  assert.equal(decideRetro(pr({ body: 'Retro:' })).state, 'fail')
})

test('a plot PR is held to it by its label or its title', () => {
  assert.equal(decideRetro(pr({ labels: ['plot'] })).state, 'fail')
  assert.equal(decideRetro(pr({ labels: [], title: 'plot: RT1 a thing' })).state, 'fail')
  assert.equal(decideRetro(pr({ labels: ['plot'], body: 'Retro: clean' })).state, 'pass')
})

test('a PR that closes a chunk passes: plan-check holds its pending close to retro:', () => {
  const d = decideRetro(pr({ closes: true, files: ['plan/pending/12.1.md', 'scripts/a.mjs'] }))
  assert.equal(d.state, 'pass')
  assert.match(d.why, /plan-check/)
  assert.equal(closesChunk(['plan/pending/12.1.md'], () => '---\nclose: 12.1\ndate: 2026-12-10\n---\n'), true)
  assert.equal(closesChunk(['plan/pending/plot-x.md'], () => '---\ndate: 2026-12-10\n---\n## Notes\nx\n'), false, 'a plot file is no close')
  assert.equal(closesChunk(['plan/pending/README.md'], () => 'close: 1.1'), false)
  assert.equal(closesChunk(['scripts/a.mjs'], () => 'close: 1.1'), false)
})

test('a nexus-sync PR, a telemetry-only PR, an unlabelled PR and one opened before retroFrom are exempt', () => {
  assert.equal(decideRetro(pr({ labels: ['loop:pr', 'nexus-sync'] })).state, 'exempt')
  assert.equal(decideRetro(pr({ head: 'nexus/upgrade-2.4.0' })).state, 'exempt')
  assert.equal(decideRetro(pr({ title: 'plan: sync to nexus 2.4.0' })).state, 'exempt')
  assert.equal(decideRetro(pr({ files: ['telemetry/2026-12-10_abc.md'] })).state, 'exempt')
  assert.equal(decideRetro(pr({ labels: [], title: 'fix: by hand' })).state, 'exempt')
  assert.equal(decideRetro(pr({ created: '2026-12-01' })).state, 'exempt')
})

test('retroLine reads the first line, any case, and nothing mid-sentence', () => {
  assert.equal(retroLine('a\nRetro: clean\nb'), 'clean')
  assert.equal(retroLine('retro: `clean`'), 'clean')
  assert.equal(retroLine('the Retro: was fine'), null)
  assert.equal(retroLine(undefined), null)
})

test('pr-review.yml runs the step beside plan-check, and the script is part of the pipeline', () => {
  const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/pr-review.yml'), 'utf8')
  assert.match(wf, /- name: Plan shape \(plan-check\)\n\s+run: node scripts\/plan-check\.mjs\n\n\s+# [^\n]*\n(?:\s+#[^\n]*\n)*\s+- name: Retro recorded\n\s+run: node scripts\/pr-retro\.mjs --pr "\$PR" --head "\$HEAD_SHA"/)
  assert.ok(PIPELINE_PATHS.includes('scripts/pr-retro.mjs'))
})
