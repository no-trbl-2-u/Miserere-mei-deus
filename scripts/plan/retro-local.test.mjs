// A chunk close's `retro:` line: its grammar in parsePending, the rules plan-check applies through the settled view,
// and settle's warning on main.
//
//   node --test scripts/plan/retro-local.test.mjs

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { parsePending, pendingFiles } from './pending.mjs'
import { LESSON_RETIRED_FROM, RETRO_FROM, retroError, retroProblems } from './retro-local.mjs'
import { settledView } from './settled.mjs'
import { main as settleMain } from './settle.mjs'
import { runCheck } from '../plan-check.mjs'

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const AFTER = RETRO_FROM
const BEFORE = '2026-12-01'
const close = (extra = '', date = AFTER) => `---\nclose: 07.3\ndate: ${date}\nsays: Empty query shows the empty state\n${extra}---\n`
const parse = (text) => parsePending(text, 'plan/pending/07.3.md')

const FOOTGUNS = '# Footguns\n\n## Watch\n\n- **guard-test-noop** · a trap → a rule · seen 1× · last 2026-12-01 · watch\n'
const NEEDS_T = '# Needs T\n\n- **ruleset-bypass-for-t** · run a command · blocks: x · workaround: none · seen 1× · last 2026-12-01\n'
const GUARD_LINE = '- **a-trap** · the trap → the rule · seen 1× · last 2026-12-06 · open'

/** A scratch repo root holding identity/footguns.md, plan/NEEDS_T.md and one pending file. */
function scratch(pending) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-local-'))
  fs.mkdirSync(path.join(root, 'plan/pending'), { recursive: true })
  fs.mkdirSync(path.join(root, 'identity'))
  fs.writeFileSync(path.join(root, 'identity/footguns.md'), FOOTGUNS)
  fs.writeFileSync(path.join(root, 'plan/NEEDS_T.md'), NEEDS_T)
  fs.writeFileSync(path.join(root, 'plan/pending/07.3.md'), pending)
  return root
}
const problemsOf = (pending) => {
  const root = scratch(pending)
  try {
    return settledView(root).problems
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
}

test('A1: retro is a key parsePending accepts: clean, or a comma list of what the Retro filed', () => {
  assert.equal(parse(close('retro: clean\n')).retro, 'clean')
  assert.equal(parse(close(`retro: lesson:guard-test-noop, footgun, needs-t:ruleset-bypass-for-t\nfootguns: a-trap\n`)).retro, 'lesson:guard-test-noop, footgun, needs-t:ruleset-bypass-for-t')
  assert.equal(parse(close()).retro, null, 'a file without the key still parses')
})

test('A1: clean with anything else, an unknown token and an empty value are named problems', () => {
  assert.match(retroError('clean, footgun'), /clean together with something it filed/)
  assert.match(retroError('fine'), /"fine".*not clean/)
  assert.match(retroError('lesson:'), /"lesson:"/)
  assert.match(retroError('lesson:Bad_Slug'), /"lesson:Bad_Slug"/)
  assert.match(retroError(''), /is empty/)
  assert.match(retroError('footgun,'), /""/)
  assert.equal(retroError('footgun, lesson:a-b', RETRO_FROM), null)
  assert.equal(parse(close('retro: clean, footgun\n')).retro, 'clean, footgun', 'parsePending never throws on a retro value, so settle on main cannot block on one')
  assert.match(problemsOf(close('retro: clean, footgun\n'))[0], /07\.3\.md: retro says clean together/)
  assert.match(problemsOf(close('retro: nope\n'))[0], /retro has "nope"/)
  assert.match(problemsOf(close('retro:\n'))[0], /retro is empty/)
  assert.match(problemsOf('---\ndate: 2026-12-06\nretro: clean\n---\n## Notes\nhi\n')[0], /goes on a chunk's close/)
})

test('A8: from the retirement day lesson:<slug> is refused in a close; a close dated before it is still read', () => {
  const day = LESSON_RETIRED_FROM
  const before = '2026-12-16'
  assert.ok(before < day)
  assert.match(retroError('lesson:x-y', day), /lesson:x-y": lesson:<slug> retired on /)
  assert.match(retroError('footgun, lesson:x-y', day), /retired/)
  assert.equal(retroError('lesson:x-y', before), null)
  assert.equal(retroError('footgun, needs-t:a-b', day), null)
  assert.match(retroError('', day), /^is empty \(clean, or a list of footgun, needs-t:<slug>\)$/)
  assert.match(problemsOf(close('retro: lesson:guard-test-noop\nfootguns: a-trap\n', day))[0], /retro has "lesson:guard-test-noop": lesson:<slug> retired/)
  assert.deepEqual(problemsOf(close('retro: lesson:guard-test-noop\n', before)), [], 'an old lesson: close dated before the day still passes plan-check')
  assert.deepEqual(problemsOf(close('retro: footgun\nfootguns: guard-test-noop\n', day)), [])
})

test('A2: a close dated on or after retroFrom with no retro fails by name; an earlier one passes', () => {
  assert.deepEqual(problemsOf(close('retro: clean\n')), [])
  const late = problemsOf(close())
  assert.equal(late.length, 1)
  assert.match(late[0], /^plan\/pending\/07\.3\.md: retro: a close dated .* needs "retro:"/)
  assert.deepEqual(problemsOf(close('', BEFORE)), [], 'a branch cut before the rule landed is not stranded')
  assert.deepEqual(retroProblems({ close: null, footguns: [], newFootguns: [], date: AFTER, retro: null }, () => null), [], 'no close, no Retro')
})

test('A3: clean contradicts footguns, footgun needs a trap, and a slug must exist', () => {
  assert.match(problemsOf(close('retro: clean\nfootguns: guard-test-noop\n'))[0], /clean contradicts the footguns/)
  assert.match(problemsOf(`${close('retro: clean\n')}## Footguns\n${GUARD_LINE}\n`)[0], /clean contradicts/)
  assert.match(problemsOf(close('retro: footgun\n'))[0], /footgun needs a "footguns:" sighting or a "## Footguns" section/)
  assert.deepEqual(problemsOf(close('retro: footgun\nfootguns: guard-test-noop\n')), [])
  assert.deepEqual(problemsOf(`${close('retro: footgun\n')}## Footguns\n${GUARD_LINE}\n`), [])
  assert.match(problemsOf(close('retro: lesson:missing-slug\n'))[0], /lesson:missing-slug is not in identity\/footguns\.md/)
  assert.deepEqual(problemsOf(close('retro: lesson:guard-test-noop\n')), [])
  assert.match(problemsOf(close('retro: needs-t:missing-slug\n'))[0], /needs-t:missing-slug is not in plan\/NEEDS_T\.md/)
  assert.deepEqual(problemsOf(close('retro: needs-t:ruleset-bypass-for-t\n')), [])
  assert.match(problemsOf(close('retro: needs-t:guard-test-noop\n'))[0], /not in plan\/NEEDS_T\.md/, 'a footgun slug is not a NEEDS_T slug')
})

const SPEC = ['# 07 · Search', '', '## Acceptance', '', '- **A1** A query finds the offices.', '- **A2** A zip finds them too.', '', '## Chunks', '', 'Measure: 2 open · 0 closed · next A3', '', '- [ ] **07.3** Search · S · closes A1 · needs — · alias: XY1a', '- [ ] **07.4** Zip · S · closes A2 · needs — · alias: XY1b', ''].join('\n')
const README = ['# roadmap', '', '## Lanes', '', '**Asap** (in this order):', '', '- (none yet)', '', '**Held**:', '', '## Specs', '', '| # | Spec | File | Status | Left |', '|---|---|---|---|---|', '| 07 | Search | [07-search.md](07-search.md) | planned | 2 left |', ''].join('\n')

function settleDry(pending) {
  const root = scratch(pending)
  try {
    fs.writeFileSync(path.join(root, 'plan/07-search.md'), SPEC)
    fs.writeFileSync(path.join(root, 'plan/README.md'), README)
    fs.writeFileSync(path.join(root, 'plan/ARCHIVE.md'), '# Archive\n')
    const g = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: 'pipe' })
    g('init', '-q', '-b', 'main')
    for (const [k, v] of [['user.email', 't@example.com'], ['user.name', 't']]) g('config', k, v)
    g('add', '-A')
    g('commit', '-q', '-m', 'seed')
    const out = []
    const log = console.log
    console.log = (...a) => out.push(a.join(' '))
    let code
    try {
      code = settleMain(['--dry-run'], { cwd: root })
    } finally {
      console.log = log
    }
    return { text: out.join('\n'), code }
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
}

test('A2: settle on main warns about a missing retro and still settles', () => {
  const { text, code } = settleDry(close())
  assert.match(text, /settle: warning: plan\/pending\/07\.3\.md: retro: a close dated .*needs "retro:".*; settled anyway/)
  assert.doesNotMatch(text, /skipped|held back/)
  assert.match(text, /would write .*ARCHIVE\.md.* and delete plan\/pending\/07\.3\.md/)
  assert.equal(code, 0)
})

test('A1: settle on main warns about a malformed retro and still settles it', () => {
  const { text, code } = settleDry(close('retro: nope\n'))
  assert.match(text, /settle: warning: plan\/pending\/07\.3\.md: retro has "nope".*; settled anyway/)
  assert.doesNotMatch(text, /skipped|held back/)
  assert.match(text, /and delete plan\/pending\/07\.3\.md/)
  assert.equal(code, 0)
})

test('A4: every pending file on the tree this lands on still passes, and plan-check is green', () => {
  assert.deepEqual(settledView(REPO).problems, [])
  for (const f of pendingFiles(REPO)) assert.deepEqual(retroProblems({ ...parsePending(f.text, f.file), file: f.file }, (r) => fs.readFileSync(path.join(REPO, r), 'utf8')), [], f.file)
  assert.deepEqual(runCheck({ repoAbs: REPO }).failures, [])
})

test('A2: plan-check itself fails a late close with no retro, and passes once it carries one', () => {
  const check = (pending) => {
    const root = scratch(pending)
    try {
      fs.writeFileSync(path.join(root, 'plan/07-search.md'), SPEC)
      fs.writeFileSync(path.join(root, 'plan/README.md'), README)
      fs.writeFileSync(path.join(root, 'plan/ARCHIVE.md'), '# Archive\n')
      return runCheck({ repoAbs: root }).failures
    } finally {
      fs.rmSync(root, { recursive: true, force: true })
    }
  }
  assert.match(check(close()).join('\n'), /plan\/pending\/07\.3\.md: retro: a close dated .* needs "retro:"/)
  assert.doesNotMatch(check(close('retro: clean\n')).join('\n'), /retro/)
})

test('A4: the key is documented in plan/pending/README.md and has a deviations row', () => {
  const readme = fs.readFileSync(path.join(REPO, 'plan/pending/README.md'), 'utf8').replace(/\s+/g, ' ')
  assert.match(readme, /`retro:` \(Miserere, spec 203\) goes on every chunk close/)
  const dev = fs.readFileSync(path.join(REPO, 'docs/nexus-deviations.md'), 'utf8')
  assert.match(dev, /settle: a close carries `retro:` \(spec 203/)
  assert.match(dev, /scripts\/plan\/retro-local\.mjs/)
})

/** runCheck over a scratch tree that holds the spec, roadmap, archive and one pending close. */
function checkOf(pending) {
  const root = scratch(pending)
  try {
    fs.writeFileSync(path.join(root, 'plan/07-search.md'), SPEC)
    fs.writeFileSync(path.join(root, 'plan/README.md'), README)
    fs.writeFileSync(path.join(root, 'plan/ARCHIVE.md'), '# Archive\n')
    return runCheck({ repoAbs: root }).failures
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
}

test('A2: plan-check itself fails a late close with no retro, and passes it once retro: is there', () => {
  const failing = checkOf(close())
  assert.ok(failing.some((f) => /^plan\/pending\/07\.3\.md: retro: a close dated .* needs "retro:"/.test(f)), failing.join('\n'))
  assert.deepEqual(checkOf(close('retro: clean\n')), [])
  assert.deepEqual(checkOf(close('', BEFORE)), [], 'a close dated before retroFrom still passes plan-check')
})
