// scripts/pr-resolve.test.mjs — witness for pr-resolve's merge of main into a
// plot PR (Phase MD1b). Runs the real `mergeMain(branch, cwd)` against a
// scratch bare origin: two plot branches that each add asap build-plan rows, an
// Item, an Unscheduled line and a Change log line settle with no Haiku entry,
// keep every added row once, re-derive the Item Status cells main's shipped
// rows made stale, leave LIVE_DEADLINES.md alone, and pass check-deadlines.
//
//   node --test scripts/pr-resolve.test.mjs

import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { lintTree, treeVerdict } from './pr-merge.mjs'
import { mergeAudit } from './audit-merge.mjs'
import { lintQueue } from './check-plan-queues.mjs'
import { conclusionsFromRuns, decideRefresh, driverCommand, MERGE_DRIVERS, mainChecksFrom, mergeMain, refreshPr as refreshOne, unionMerge, updateBranch } from './pr-resolve.mjs'
import { reportSettle, settleMain, settleStuck } from './pr-settle.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ARCHIVE = 'plan/ARCHIVE.md'
const DEADLINES = 'plan/deadlines.md'
const COPIED_SCRIPTS = [
  'audit-merge.mjs',
  'build-plan-merge.mjs',
  'check-deadlines.mjs',
  'check-lessons.mjs',
  'deadlines-lib.mjs',
  'deadlines-merge.mjs',
  'deadlines.mjs',
  'lessons-merge.mjs',
  // check-deadlines reads plan/pending/ through the kit's plan modules (phase NX1e).
  'owner.mjs',
  'plan/config.mjs',
  'plan/footguns.mjs',
  'plan/pending.mjs',
  'plan/retire-local.mjs',
  'plan/retro-local.mjs',
  'plan/settle.mjs',
  'plan/settled.mjs',
  // The scan CLI itself, for the stuck-settle report (spec 209 A8): pr-resolve.mjs loads pr-settle.mjs,
  // which loads plan-check.mjs and its secrets manifest.
  'plan-check.mjs',
  'plan/secrets-manifest.mjs',
  'pr-resolve.mjs',
  'pr-settle.mjs',
]

const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8')
const write = (dir, rel, text) => fs.writeFileSync(path.join(dir, rel), text)
const count = (text, needle) => text.split(needle).length - 1

/** Run git in `dir`; stdout. */
const git = (dir, ...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

// --- text edits shaped like a plot's own ------------------------------------

// Since the nexus v2 cut-over (NX1d) a plot adds a spec file of its own, whose chunks keep
// family-style ids as their `alias:`; a new file conflicts with nothing. Its roadmap row is left
// out here: two plots appending to plan/README.md's table meet at one spot, which phase NX1e's
// pending files settle (the build-plan merge driver retired with the build plan).
const SPEC_NUM = { ZA: 901, ZB: 902, ZS: 903, ZC: 904 }
const specFile = (tag) => `plan/${SPEC_NUM[tag]}-fixture-${tag.toLowerCase()}.md`

/** A spec with one attended chunk per id (aliases `ids`), so an Item's `Rows` may name them. */
function addSpec(dir, tag, ids) {
  const n = SPEC_NUM[tag]
  const chunks = ids.map((id, i) => `- [ ] **${n}.${i + 1}** fixture chunk ${id} (attended) · S · closes A${i + 1} · needs — · alias: ${id}`)
  const acc = ids.map((id, i) => `- **A${i + 1}** fixture ${id}.`)
  write(dir, specFile(tag), [`# ${n} — fixture ${tag}`, '', '> fixture', '', '## Acceptance', '', ...acc, '', '## Chunks', '', `Measure: ${ids.length} open · 0 closed · next A${ids.length + 1}`, '', ...chunks, ''].join('\n'))
}

/** Close a chunk the way a shipped PR does: its line leaves the spec, an archive line keeps its alias. */
function shipChunk(dir, tag, id) {
  const file = specFile(tag)
  const md = read(dir, file)
  const line = md.split('\n').find((l) => l.endsWith(`alias: ${id}`))
  assert.ok(line, `${file} has a chunk aliased ${id}`)
  const chunk = line.match(/\*\*(\S+)\*\*/)[1]
  write(dir, file, md.replace(`${line}\n`, ''))
  write(dir, ARCHIVE, `${read(dir, ARCHIVE).trimEnd()}\n- 2026-10-28 · ${chunk} (alias: ${id}) · fixture shipped · (#9001)\n`)
}

/** An Items row at the top of the table; its fixture rows are attended, so `Rows` may name them. */
function addItem(md, name, due, rows) {
  const lines = md.split('\n')
  const head = lines.indexOf('| Status | Due | Item | Goal | How AI helps | Window | Rows | Waits on |')
  assert.ok(head > 0)
  lines.splice(head + 2, 0, `| [ ] | ${due} | ${name} | - | - | W1 | ${rows} | - |`)
  return lines.join('\n')
}

/** A line at the end of `## Unscheduled`. */
function addUnscheduled(md, id) {
  return md.replace('\n## How a window closes', `- ${id} — fixture; date not set.\n\n## How a window closes`).replace(/\n\n\n## How a window closes/, '\n\n## How a window closes')
}

// The live plan is a queue: an act carries its window's milestone date, and the lint fails any other. Read W1's
// from the plan, so moving a milestone never breaks these fixtures.
const MILESTONE = fs.readFileSync(path.join(ROOT, DEADLINES), 'utf8').match(/^\| \[[ x]\] \| (\d{4}-\d{2}-\d{2}) \|[^\n]*\| W1 \|/m)[1]

const addChangeLog = (md, what) => md.replace('\n## Change log\n\n', `\n## Change log\n\n- **2026-10-28** — **${what}** (T).\n`)

/**
 * A scratch bare origin and a clone of it holding the live plan files, the
 * scripts the merge needs and `.gitattributes`. `base(dir)` edits the base
 * commit; the clone is left on main. `root` is the checkout the plan files are read from (the live
 * one, or a fixture); the scripts always come from this checkout.
 */
function scratch(base, root = ROOT) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-resolve-test-'))
  const origin = path.join(dir, 'origin.git')
  const work = path.join(dir, 'work')
  git(dir, 'init', '-q', '--bare', '-b', 'main', origin)
  git(dir, 'clone', '-q', origin, work)
  git(work, 'config', 'user.email', 't@example.com')
  git(work, 'config', 'user.name', 't')
  git(work, 'switch', '-q', '-c', 'main')
  fs.mkdirSync(path.join(work, 'plan'), { recursive: true })
  fs.mkdirSync(path.join(work, 'scripts', 'plan'), { recursive: true })
  const specs = fs.readdirSync(path.join(root, 'plan')).filter((n) => /^\d{2,}-[a-z0-9][a-z0-9-]*\.md$/.test(n)).map((n) => `plan/${n}`)
  // The live plan includes its pending closes: a chunk closed by a pending file has already left deadlines.md's
  // Unscheduled list, so a copy without them reads it as open with no home (NX1g, the first pending close).
  fs.mkdirSync(path.join(work, 'plan', 'pending'), { recursive: true })
  const pending = fs.readdirSync(path.join(root, 'plan', 'pending')).filter((n) => n.endsWith('.md')).map((n) => `plan/pending/${n}`)
  for (const f of ['.gitattributes', 'LIVE_DEADLINES.md', 'plan/README.md', ARCHIVE, DEADLINES, ...specs, ...pending]) write(work, f, fs.readFileSync(path.join(root, f), 'utf8'))
  for (const f of COPIED_SCRIPTS) fs.copyFileSync(path.join(ROOT, 'scripts', f), path.join(work, 'scripts', f))
  write(work, 'notes.txt', 'one\n')
  base?.(work)
  git(work, 'add', '-A')
  git(work, 'commit', '-q', '-m', 'base')
  git(work, 'push', '-q', 'origin', 'main')
  return { dir, work }
}

/** Commit the working tree on `branch` (cut from main) and push it. */
function branchWith(work, branch, edit) {
  git(work, 'switch', '-q', '-c', branch, 'main')
  edit(work)
  git(work, 'add', '-A')
  git(work, 'commit', '-q', '-m', `plot ${branch}`)
  git(work, 'push', '-q', 'origin', branch)
  git(work, 'switch', '-q', 'main')
}

// The live plan is the queue model (T, 2026-11-10): it lists T's acts only, so a plot adds an Item and a
// change-log line, and its loop chunk (`${tag}2`) needs no line there.
const plot = (tag, due) => (dir) => {
  addSpec(dir, tag, [`${tag}1`, `${tag}2`])
  const d = addItem(read(dir, DEADLINES), `Item ${tag}`, due, `${tag}1`)
  write(dir, DEADLINES, addChangeLog(d, `plot ${tag}`))
}

const checkDeadlines = (dir) =>
  execFileSync(process.execPath, ['scripts/check-deadlines.mjs'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

test('two plot branches settle through mergeMain: no Haiku entry, every added row once, Status re-derived, check-deadlines green', () => {
  // ZS1 is an open row with no Item; plot B gives it one while main ships it.
  const { dir, work } = scratch((d) => {
    addSpec(d, 'ZS', ['ZS1'])
  })
  try {
    assert.equal(checkDeadlines(work).length > 0, true, 'the base passes check-deadlines')
    branchWith(work, 'plot-a', plot('ZA', MILESTONE))
    branchWith(work, 'plot-b', (d) => {
      plot('ZB', MILESTONE)(d)
      write(d, DEADLINES, addItem(read(d, DEADLINES), 'Item ZS', MILESTONE, 'ZS1'))
    })
    // main: plot A merges by the merge button, then ZS1 ships.
    git(work, 'merge', '-q', '--no-edit', '--no-ff', 'plot-a')
    shipChunk(work, 'ZS', 'ZS1')
    git(work, 'commit', '-q', '-am', 'ship ZS1')
    git(work, 'push', '-q', 'origin', 'main')

    const before = Number(git(work, 'rev-list', '--count', 'origin/plot-b').trim())
    const { merged, rest } = mergeMain('plot-b', work)

    assert.equal(merged, true)
    assert.deepEqual(rest, [], 'nothing is left for a Haiku run')
    const plan = ['ZA', 'ZB', 'ZS'].map((tag) => read(work, specFile(tag))).join('\n') + read(work, ARCHIVE)
    const dl = read(work, DEADLINES)
    for (const needle of ['alias: ZA1', 'alias: ZA2', 'alias: ZB1', 'alias: ZB2', '(alias: ZS1)']) {
      assert.equal(count(plan, needle), 1, `plan: ${needle}`)
    }
    for (const needle of ['| Item ZA |', '| Item ZB |', '| Item ZS |', 'plot ZA**', 'plot ZB**']) {
      assert.equal(count(dl, needle), 1, `deadlines: ${needle}`)
    }
    assert.ok(!/^(<{7}|={7}|>{7})/m.test(plan + dl), 'no conflict marker')
    assert.ok(dl.includes(`| [x] | ${MILESTONE} | Item ZS |`), 'the Status main made stale is re-derived')
    assert.ok(dl.indexOf('| Item ZB |') < dl.indexOf('| Item ZA |'), 'new Items stay in due-date order')
    const head = git(work, 'rev-list', '--parents', '-n', '1', 'HEAD').trim().split(' ')
    assert.equal(head.length, 3, 'HEAD is the merge commit')
    assert.equal(Number(git(work, 'rev-list', '--count', 'HEAD').trim()) - before, 4, 'the Status edit amended the merge: no extra commit')
    assert.equal(git(work, 'status', '--porcelain').trim(), '', 'LIVE_DEADLINES.md is back as the merge left it')
    assert.equal(read(work, 'LIVE_DEADLINES.md'), fs.readFileSync(path.join(ROOT, 'LIVE_DEADLINES.md'), 'utf8'))
    checkDeadlines(work) // throws when red
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('the scratch repo carries the plan pending closes: without them a closed chunk reads open and its Item goes stale', () => {
  // A live plan with a fixture chunk (904.1, alias ZC1) closed by a pending file, and a ticked Item naming it, as /next's close
  // leaves it. A fixture, not a real chunk, so the test does not depend on which chunks the live plan has settled.
  const live = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-resolve-live-'))
  try {
    fs.mkdirSync(path.join(live, 'plan', 'pending'), { recursive: true })
    for (const n of ['.gitattributes', 'LIVE_DEADLINES.md']) fs.copyFileSync(path.join(ROOT, n), path.join(live, n))
    for (const n of fs.readdirSync(path.join(ROOT, 'plan')).filter((n) => n.endsWith('.md'))) fs.copyFileSync(path.join(ROOT, 'plan', n), path.join(live, 'plan', n))
    // The real pending files too: a pending plot adds Unscheduled lines whose rows live only there (plot 137, CF1e/CF1f).
    for (const n of fs.readdirSync(path.join(ROOT, 'plan', 'pending')).filter((n) => n.endsWith('.md'))) fs.copyFileSync(path.join(ROOT, 'plan', 'pending', n), path.join(live, 'plan', 'pending', n))
    addSpec(live, 'ZC', ['ZC1'])
    write(live, DEADLINES, addItem(read(live, DEADLINES), 'Item ZC', MILESTONE, 'ZC1').replace(`| [ ] | ${MILESTONE} | Item ZC |`, `| [x] | ${MILESTONE} | Item ZC |`))
    write(live, 'plan/pending/904.1.md', ['---', 'close: 904.1', 'date: 2026-11-01', 'says: fixture chunk ZC1 shipped', '---', ''].join('\n'))
    const { dir, work } = scratch(undefined, live)
    try {
      assert.ok(fs.existsSync(path.join(work, 'plan/pending/904.1.md')), 'the pending close is copied')
      checkDeadlines(work) // throws when red
      fs.rmSync(path.join(work, 'plan/pending/904.1.md'))
      assert.throws(() => checkDeadlines(work), /Item "Item ZC" has Status \[x\], but its rows say \[ \]/, 'without the copy the close is lost')
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  } finally {
    fs.rmSync(live, { recursive: true, force: true })
  }
})

test('a merge that touches neither deadline file adds no commit beyond the merge', () => {
  const { dir, work } = scratch()
  try {
    branchWith(work, 'code-b', (d) => write(d, 'branch.txt', 'b\n'))
    write(work, 'main.txt', 'm\n')
    git(work, 'add', '-A')
    git(work, 'commit', '-q', '-m', 'main moves')
    git(work, 'push', '-q', 'origin', 'main')
    const { merged, rest } = mergeMain('code-b', work)
    assert.equal(merged, true)
    assert.deepEqual(rest, [])
    assert.equal(git(work, 'log', '--format=%s', '-n', '1').trim().startsWith('Merge'), true)
    assert.equal(git(work, 'rev-list', '--count', 'HEAD').trim(), '4', 'base, the branch commit, main, one merge')
    assert.equal(git(work, 'status', '--porcelain').trim(), '')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('a cell both plots changed to different values is listed for Haiku, as before', () => {
  const { dir, work } = scratch((d) => {
    addSpec(d, 'ZC', ['ZC1', 'ZC2', 'ZC3'])
    write(d, DEADLINES, addItem(read(d, DEADLINES), 'Item ZC', '2026-10-31', 'ZC1'))
    write(d, DEADLINES, addUnscheduled(addUnscheduled(read(d, DEADLINES), 'ZC2'), 'ZC3'))
  })
  try {
    const setRows = (rows) => (d) => write(d, DEADLINES, read(d, DEADLINES).replace('| Item ZC | - | - | W1 | ZC1 | - |', `| Item ZC | - | - | W1 | ${rows} | - |`))
    branchWith(work, 'plot-c', setRows('ZC1, ZC2'))
    branchWith(work, 'plot-d', setRows('ZC1, ZC3'))
    setRows('ZC1, ZC2')(work)
    git(work, 'commit', '-q', '-am', 'plot C merged')
    git(work, 'push', '-q', 'origin', 'main')
    const { merged, rest } = mergeMain('plot-d', work)
    assert.equal(merged, false)
    assert.deepEqual(rest, [DEADLINES])
    git(work, 'merge', '--abort')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

// --- the merge job's tree check (phase MD1c) ---------------------------------

const NEEDS = 'plan/NEEDS_T.md'
const needsRow = (move) => `- **zz-md1c-dup** · ${move} · blocks: nothing · workaround: none · seen 1× · last 2026-10-28`

/** Insert `line` after the `n`th row of the live file. */
function insertRow(md, n, line) {
  const lines = md.split('\n')
  let seen = 0
  const at = lines.findIndex((l) => l.startsWith('- **') && ++seen === n)
  assert.ok(at > 0, `the live NEEDS_T file has ${n} rows`)
  lines.splice(at + 1, 0, line)
  return lines.join('\n')
}

/** A scratch repo with the live NEEDS_T file; the branch and main add one slug in different places. */
function needsClash(branchMove, mainMove, extra) {
  const made = scratch((d) => {
    for (const f of [NEEDS, 'plan/AUDIT.md', 'plan/CRITIQUE.md', 'plan/CANDIDATES.md']) write(d, f, fs.readFileSync(path.join(ROOT, f), 'utf8'))
  })
  const { work } = made
  assert.throws(() => git(work, 'config', 'merge.lessons.driver'), 'the scratch repo registers no driver, as GitHub has none')
  branchWith(work, 'pr-branch', (d) => {
    write(d, NEEDS, insertRow(read(d, NEEDS), 1, needsRow(branchMove)))
    extra?.(d)
  })
  write(work, NEEDS, insertRow(read(work, NEEDS), 3, needsRow(mainMove)))
  git(work, 'commit', '-q', '-am', 'main bumps the same slug')
  git(work, 'push', '-q', 'origin', 'main')
  // The tree GitHub's merge button would make: a plain line merge, no driver.
  git(work, 'switch', '-q', '-c', 'server-merge', 'origin/pr-branch')
  git(work, 'merge', '-q', '--no-edit', 'origin/main')
  const serverTree = git(work, 'rev-parse', 'HEAD').trim()
  git(work, 'switch', '-q', 'main')
  return { ...made, serverTree }
}

const treeLints = (work, treeish) => lintTree({ scriptsDir: path.join(ROOT, 'scripts'), repo: work, treeish })
const redOf = (results) => results.filter((r) => !r.ok)

test('a same-slug NEEDS_T add is red as GitHub merges it, green and one row after update, and the verdicts go update then go', () => {
  const { dir, work, serverTree } = needsClash('a move', 'a move')
  try {
    const red = redOf(treeLints(work, serverTree))
    assert.deepEqual(red.map((r) => r.name), ['check-lessons'], 'the line merge keeps two rows of one slug')
    assert.match(red[0].detail, /zz-md1c-dup/)
    assert.equal(count(git(work, 'show', `${serverTree}:${NEEDS}`), '**zz-md1c-dup**'), 2)
    assert.equal(treeVerdict({ red }).action, 'update')

    let named = ''
    const r = updateBranch('pr-branch', work, (head) => { named = head })
    assert.equal(r.state, 'updated')
    assert.equal(named, r.head, 'the marker can name the new head before the push')
    assert.equal(git(work, 'rev-parse', 'origin/pr-branch').trim(), r.head, 'pushed')
    assert.equal(count(git(work, 'show', `origin/pr-branch:${NEEDS}`), '**zz-md1c-dup**'), 1, 'one row')
    assert.deepEqual(redOf(treeLints(work, 'origin/pr-branch')), [], 'green under the same lints')
    assert.equal(treeVerdict({ red: [], updated: true }).action, 'go')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('a clash the drivers cannot fix holds, naming the lint', () => {
  const { dir, work, serverTree } = needsClash('the branch move', 'the main move')
  try {
    const red = redOf(treeLints(work, serverTree))
    assert.deepEqual(red.map((r) => r.name), ['check-lessons'])
    assert.equal(treeVerdict({ red }).action, 'update')
    const before = git(work, 'rev-parse', 'origin/pr-branch').trim()
    const r = updateBranch('pr-branch', work)
    assert.equal(r.state, 'conflict', 'the driver refuses two rewrites of one row, and the file is no union path')
    assert.deepEqual(r.rest, [NEEDS])
    assert.equal(git(work, 'rev-parse', 'origin/pr-branch').trim(), before, 'nothing pushed')
    const held = treeVerdict({ red, updated: true, updateFailed: true })
    assert.equal(held.action, 'hold')
    assert.match(held.reason, /check-lessons/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('updateBranch aborts a conflict outside the union files and pushes nothing; a current branch pushes nothing', () => {
  const { dir, work } = scratch()
  try {
    branchWith(work, 'pr-x', (d) => write(d, 'notes.txt', 'branch\n'))
    write(work, 'notes.txt', 'main\n')
    git(work, 'commit', '-q', '-am', 'main edits notes')
    git(work, 'push', '-q', 'origin', 'main')
    const before = git(work, 'rev-parse', 'origin/pr-x').trim()
    const r = updateBranch('pr-x', work)
    assert.equal(r.state, 'conflict')
    assert.deepEqual(r.rest, ['notes.txt'])
    assert.equal(git(work, 'status', '--porcelain').trim(), '', 'the merge was aborted')
    assert.equal(git(work, 'rev-parse', 'origin/pr-x').trim(), before)
    assert.equal(treeVerdict({ red: [{ name: 'check-lessons' }], updated: true, updateFailed: true }).action, 'hold')

    branchWith(work, 'pr-y', (d) => write(d, 'other.txt', 'y\n'))
    git(work, 'merge', '-q', '--no-edit', 'origin/pr-y')
    assert.equal(updateBranch('pr-y', work).state, 'current')
    assert.throws(() => updateBranch('main', work), /never main/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('update runs main\'s drivers and scripts by absolute path: the PR worktree\'s own copies never run', () => {
  const sentinel = path.join(os.tmpdir(), `md1c-sentinel-${process.pid}-${Date.now()}`)
  const poison = `import fs from 'node:fs'\nfs.writeFileSync(${JSON.stringify(sentinel)}, 'ran')\nprocess.exit(1)\n`
  const { dir, work } = needsClash('a move', 'a move', (d) => {
    write(d, 'scripts/lessons-merge.mjs', poison)
    write(d, 'scripts/deadlines.mjs', poison)
  })
  try {
    const mainRoot = path.join(dir, 'main-checkout')
    fs.cpSync(path.join(ROOT, 'scripts'), path.join(mainRoot, 'scripts'), { recursive: true })
    const wt = path.join(dir, 'pr-worktree')
    git(work, 'worktree', 'add', '-q', '--detach', wt, 'origin/main')
    const r = updateBranch('pr-branch', wt, undefined, mainRoot)
    assert.equal(r.state, 'updated')
    assert.equal(fs.existsSync(sentinel), false, 'no PR-branch script ran')
    for (const d of MERGE_DRIVERS) {
      const set = git(wt, 'config', `merge.${d.key}.driver`).trim()
      assert.equal(set, driverCommand(d.driver, mainRoot))
      assert.ok(set.includes(path.join(mainRoot, 'scripts')), 'main\'s absolute script path')
      assert.ok(!set.includes(wt), 'never the worktree\'s')
    }
    assert.equal(count(git(work, 'show', `origin/pr-branch:${NEEDS}`), '**zz-md1c-dup**'), 1, 'main\'s NEEDS_T driver merged by slug')
  } finally {
    fs.rmSync(sentinel, { force: true })
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('the update CLI mode uses the invoking checkout\'s drivers, never the poisoned branch\'s', () => {
  const sentinel = path.join(os.tmpdir(), `md1c-cli-sentinel-${process.pid}-${Date.now()}`)
  const poison = `import fs from 'node:fs'\nfs.writeFileSync(${JSON.stringify(sentinel)}, 'ran')\nprocess.exit(1)\n`
  const { dir, work } = needsClash('a move', 'a move', (d) => {
    write(d, 'scripts/lessons-merge.mjs', poison)
    write(d, 'scripts/deadlines.mjs', poison)
  })
  try {
    // `work` is main's checkout (on main, never switched); the CLI is its own copy of the script.
    fs.copyFileSync(path.join(ROOT, 'scripts', 'pr-resolve.mjs'), path.join(work, 'scripts', 'pr-resolve.mjs'))
    const r = spawnSync(process.execPath, [path.join(work, 'scripts', 'pr-resolve.mjs'), 'update', '--branch', 'pr-branch'], { cwd: work, encoding: 'utf8' })
    assert.equal(r.status, 0, r.stderr)
    assert.match(r.stdout, /^updated [0-9a-f]{40}/)
    assert.equal(fs.existsSync(sentinel), false, 'no PR-branch script ran')
    assert.equal(git(work, 'branch', '--show-current').trim(), 'main', 'the invoking checkout stays on main')
    assert.equal(count(git(work, 'show', `origin/pr-branch:${NEEDS}`), '**zz-md1c-dup**'), 1, 'main\'s NEEDS_T driver merged by slug')
    assert.ok(git(work, 'config', 'merge.lessons.driver').includes(path.join(work, 'scripts')), 'driver path is the invoking checkout\'s')
  } finally {
    fs.rmSync(sentinel, { force: true })
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('a spec\'s last close without absorb: fails the run, and the failure names the missing key', () => {
  // One chunk and no Acceptance section, so the only thing between the close and a retire is the key.
  const { dir, work } = scratch((d) => {
    write(d, specFile('ZC'), ['# 904 — fixture ZC', '', '## Chunks', '', 'Measure: 1 open · 0 closed · next A2', '', '- [ ] **904.1** fixture chunk ZC1 · S · closes A1 · needs — · alias: ZC1', ''].join('\n'))
    write(d, 'plan/pending/904.1.md', ['---', 'close: 904.1', 'date: 2026-11-01', 'says: fixture chunk ZC1 shipped', '---', ''].join('\n'))
  })
  try {
    const lines = []
    // `{}`: never this test run's own $GITHUB_OUTPUT on Actions.
    const failure = reportSettle(() => settleMain({ root: work, lint: () => [], log: () => {} }), (s) => lines.push(s), {})
    assert.match(failure, /held back plan\/pending\/904\.1\.md: it would leave plan\/904-fixture-zc\.md with no chunk: absorb the spec by hand/)
    assert.match(failure, /or give this close the missing "absorb:" key \(where the spec's lasting rules went: D\?<slug> decisions in this file, a file named, or none\)/)
    assert.match(lines.at(-1), /^::error::pr-settle: .*held back plan\/pending\/904\.1\.md/, 'the run goes red on it')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

// Footgun parallel-last-close: two chunks of one spec built in parallel each saw the other open, so neither close
// carried absorb: and the second to settle stranded on main. The rule: each such close carries it anyway (inert on a non-last close).
function parallelClosesScratch(absorb) {
  return scratch((d) => {
    fs.rmSync(path.join(d, 'plan', 'pending'), { recursive: true, force: true })
    fs.mkdirSync(path.join(d, 'plan', 'pending'), { recursive: true })
    addSpec(d, 'ZC', ['ZC1', 'ZC2'])
    const extra = absorb ? ['absorb: none'] : []
    write(d, 'plan/pending/904.1.md', ['---', 'close: 904.1', 'date: 2026-11-01', 'says: fixture chunk ZC1 shipped', 'retro: clean', ...extra, '---', ''].join('\n'))
    write(d, 'plan/pending/904.2.md', ['---', 'close: 904.2', 'date: 2026-11-02', 'says: fixture chunk ZC2 shipped', 'retro: clean', ...extra, '---', ''].join('\n'))
  })
}

test('two parallel closes of one spec strand the second without absorb:, and settle cleanly when each carries it', () => {
  const bare = parallelClosesScratch(false)
  const armed = parallelClosesScratch(true)
  try {
    const trap = reportSettle(() => settleMain({ root: bare.work, lint: () => [], log: () => {} }), () => {}, {})
    assert.match(trap, /held back plan\/pending\/904\.2\.md: it would leave plan\/904-fixture-zc\.md with no chunk/, 'the trap: the later close is held')
    const ok = reportSettle(() => settleMain({ root: armed.work, lint: () => [], log: () => {} }), () => {}, {})
    assert.ok(!ok, `absorb: on each close settles with no failure: ${ok}`)
    git(armed.work, 'pull', '-q', '--ff-only', 'origin', 'main')
    assert.equal(fs.existsSync(path.join(armed.work, specFile('ZC'))), false, 'the spec is retired by the last close')
  } finally {
    fs.rmSync(bare.dir, { recursive: true, force: true })
    fs.rmSync(armed.dir, { recursive: true, force: true })
  }
})

// --- a settle that will not apply reports itself (spec 209 A8) ---------------
//
// 2026-12-10 to 2026-12-17: a pending `## Edit` whose old text main no longer held, then five
// footgun lines over the byte cap, kept pr-resolve's scan red for days and nobody was told.

const STUCK = 'plan/pending/904.1.md'

const CLOSE_ZC1 = ['---', 'close: 904.1', 'date: 2026-11-01', 'says: fixture chunk ZC1 shipped', 'retro: clean', '---']

/**
 * A scratch main whose only pending file is a close of 904.1. By default its `## Edit` quotes text main
 * no longer holds; `edit: false` makes it a plain close, and `asap` adds that line to plan/README.md's Asap lane.
 */
function stuckScratch({ edit = true, asap } = {}) {
  return scratch((d) => {
    fs.rmSync(path.join(d, 'plan', 'pending'), { recursive: true, force: true })
    fs.mkdirSync(path.join(d, 'plan', 'pending'), { recursive: true })
    addSpec(d, 'ZC', ['ZC1', 'ZC2'])
    const body = edit ? [`## Edit ${specFile('ZC')}`, '~~~ old', 'a sentence main rewrote since', '~~~', '~~~ new', 'its new form', '~~~'] : []
    write(d, STUCK, [...CLOSE_ZC1, ...body, ''].join('\n'))
    if (asap) {
      const readme = read(d, 'plan/README.md')
      const head = readme.match(/^\*\*Asap\*\*[^\n]*\n[^\n]*\n/m)
      assert.ok(head, 'plan/README.md has an Asap lane heading')
      write(d, 'plan/README.md', readme.replace(head[0], `${head[0]}\n${asap}\n`))
    }
  })
}

/** Scratch files standing in for $GITHUB_OUTPUT and $GITHUB_STEP_SUMMARY. */
function actionsEnv(dir) {
  const env = { GITHUB_OUTPUT: path.join(dir, 'output.txt'), GITHUB_STEP_SUMMARY: path.join(dir, 'summary.md') }
  for (const f of Object.values(env)) fs.writeFileSync(f, '')
  return env
}

/** Run the scan CLI from `work`'s own scripts with a `gh` stub that lists `prs` for every label. */
function runScan(dir, work, prs, env) {
  const bin = path.join(dir, 'bin')
  fs.mkdirSync(bin, { recursive: true })
  fs.writeFileSync(path.join(bin, 'gh'), `#!/bin/sh\nif [ "$1 $2" = "pr list" ]; then printf '%s' '${JSON.stringify(prs)}'; exit 0; fi\necho "gh stub: $*" >&2\nexit 1\n`, { mode: 0o755 })
  return spawnSync(process.execPath, [path.join(work, 'scripts', 'pr-resolve.mjs'), 'scan'], {
    cwd: work, encoding: 'utf8', env: { ...process.env, ...env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, GH_REPO: 'o/r' },
  })
}

test('a settle that will not apply sets settle_stuck and a summary line naming the pending file', () => {
  const { dir, work } = stuckScratch()
  try {
    const env = actionsEnv(dir)
    const lines = []
    const r = settleMain({ root: work, lint: () => [], log: () => {} })
    assert.equal(r.state, 'refused')
    assert.deepEqual(settleStuck(r), [STUCK])
    const failure = reportSettle(() => r, (s) => lines.push(s), env)
    assert.match(failure, /settle settled nothing; these stay pending.*plan\/pending\/904\.1\.md/, 'the failure (and so the exit code) is as before')
    assert.match(lines.at(-1), /^::error::pr-settle: /)
    const out = read(dir, 'output.txt')
    assert.match(out, /^settle_stuck=plan\/pending\/904\.1\.md$/m)
    assert.match(out, /^settle_reason=settle settled nothing; .*plan\/pending\/904\.1\.md$/m)
    assert.match(read(dir, 'summary.md'), /Settle will not apply:\*\* `plan\/pending\/904\.1\.md` stay pending on main/)
    assert.ok(fs.existsSync(path.join(work, STUCK)), 'settle wrote nothing: the file stays pending')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('a settle refused for a hand (settle exit 2) sets settle_stuck through the real settle', () => {
  // An Asap lane line naming the closed chunk in prose settle will not rewrite: it stops for a hand.
  const { dir, work } = stuckScratch({ edit: false, asap: '- Whatever 904.1 needs, it needs first.' })
  try {
    const env = actionsEnv(dir)
    const r = settleMain({ root: work, lint: () => [], log: () => {} })
    assert.equal(r.state, 'refused', JSON.stringify(r))
    assert.match(r.reason, /settle left lines for a hand \(exit 2\).*plan\/README\.md:\d+ still names 904\.1/)
    assert.match(reportSettle(() => r, () => {}, env), /exit 2/)
    assert.match(read(dir, 'output.txt'), /^settle_stuck=plan\/pending\/904\.1\.md$/m)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('a settle refused because it turns the plan lints red sets settle_stuck through the real settle', () => {
  const { dir, work } = stuckScratch({ edit: false })
  try {
    const env = actionsEnv(dir)
    let calls = 0
    // Green before the settle, red after it: the settle adds a failure.
    const r = settleMain({ root: work, lint: () => (calls++ % 2 ? ['plan-check: the settle broke something'] : []), log: () => {} })
    assert.equal(r.state, 'refused', JSON.stringify(r))
    assert.match(r.reason, /the settle turns the plan lints red: plan-check: the settle broke something/)
    assert.match(reportSettle(() => r, () => {}, env), /lints red/)
    const out = read(dir, 'output.txt')
    assert.match(out, /^settle_stuck=plan\/pending\/904\.1\.md$/m)
    assert.equal(out.match(/^settle_reason=(.*)$/m)[1], 'the settle turns the plan lints red: plan-check: the settle broke something')
    git(work, 'fetch', '-q', 'origin')
    assert.ok(git(work, 'ls-tree', '--name-only', 'origin/main', 'plan/pending/').includes(STUCK), 'nothing was pushed: the file stays pending')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('settle_reason is one line: a carriage return or a newline in the failure never splits $GITHUB_OUTPUT', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-resolve-stuck-'))
  try {
    const env = actionsEnv(dir)
    reportSettle(() => ({ state: 'refused', stuck: ['plan/pending/a.md'], reason: 'first\r\nsecond\rthird \n fourth' }), () => {}, env)
    assert.equal(read(dir, 'output.txt'), 'settle_stuck=plan/pending/a.md\nsettle_reason=first second third fourth\n')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('the scan CLI: a stuck settle sets settle_stuck and stays red; the merge scan still runs', () => {
  const { dir, work } = stuckScratch()
  try {
    const env = actionsEnv(dir)
    const before = git(work, 'rev-parse', 'origin/main').trim()
    const r = runScan(dir, work, [], env)
    assert.equal(r.status, 1, `the run stays red\n${r.stdout}\n${r.stderr}`)
    const out = read(dir, 'output.txt')
    assert.match(out, /^settle_stuck=plan\/pending\/904\.1\.md$/m)
    assert.match(out, /^claude=\[\]$/m, 'the scan ran to its end and wrote its own output')
    git(work, 'fetch', '-q', 'origin')
    assert.equal(git(work, 'rev-parse', 'origin/main').trim(), before, 'nothing was pushed to main')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('the scan CLI: a scan that fails on a merge, with nothing stuck, leaves settle_stuck unset', () => {
  const { dir, work } = scratch((d) => {
    fs.rmSync(path.join(d, 'plan', 'pending'), { recursive: true, force: true })
  })
  try {
    const env = actionsEnv(dir)
    // A conflicting PR whose branch origin does not have: the merge's fetch fails and the scan errors.
    const r = runScan(dir, work, [{ number: 7, headRefName: 'loop/next-gone', headRefOid: 'a'.repeat(40), mergeable: 'CONFLICTING', isCrossRepository: false, labels: [{ name: 'loop:pr' }] }], env)
    assert.equal(r.status, 1, 'the scan failed')
    assert.match(r.stderr, /loop\/next-gone/)
    assert.doesNotMatch(read(dir, 'output.txt'), /settle_stuck/)
    assert.equal(read(dir, 'summary.md'), '')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('reportSettle: only a settle that will not apply sets the outputs; an error or a lost push leaves them unset', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-resolve-stuck-'))
  try {
    const env = actionsEnv(dir)
    const quiet = () => {}
    assert.match(reportSettle(() => { throw new Error('no git') }, quiet, env), /settle errored/)
    assert.match(reportSettle(() => ({ state: 'lost', reason: 'rejected 3 times' }), quiet, env), /rejected 3 times/)
    assert.match(reportSettle(() => ({ state: 'refused', reason: 'settle exited 3' }), quiet, env), /exited 3/)
    assert.equal(reportSettle(() => ({ state: 'nothing' }), quiet, env), null)
    assert.equal(reportSettle(() => ({ state: 'settled', ids: ['07.1'], left: [] }), quiet, env), null)
    assert.equal(read(dir, 'output.txt'), '', 'none of these is a settle that will not apply')
    assert.equal(read(dir, 'summary.md'), '')
    // A settle that landed but left a file pending names only that file.
    assert.match(reportSettle(() => ({ state: 'settled', ids: ['07.1'], left: ['plan/pending/07.2.md'] }), quiet, env), /1 stay pending/)
    assert.match(read(dir, 'output.txt'), /^settle_stuck=plan\/pending\/07\.2\.md$/m)
    // A refusal for a hand or for red lints names every pending file it kept.
    assert.deepEqual(settleStuck({ state: 'refused', stuck: ['plan/pending/a.md', 'plan/pending/b.md'], reason: 'x' }), ['plan/pending/a.md', 'plan/pending/b.md'])
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

/** The `run: |` script of the pr-resolve.yml step named `name`, its indentation stripped. */
function stepScript(name) {
  const lines = read(ROOT, '.github/workflows/pr-resolve.yml').replace(/\r\n/g, '\n').split('\n')
  const at = lines.indexOf(`      - name: ${name}`)
  assert.ok(at > 0, `pr-resolve.yml has the step "${name}"`)
  const run = lines.findIndex((l, i) => i > at && l === '        run: |')
  const out = []
  for (let i = run + 1; i < lines.length && (lines[i] === '' || lines[i].startsWith('          ')); i++) out.push(lines[i].slice(10))
  return `${out.join('\n').trimEnd()}\n`
}

/**
 * Run the issue step's own script with a `gh` stub: `gh issue list` answers `issues` through the step's real
 * `--jq` filter (jq stands in for gh's), and every other gh call is logged. Returns the logged calls.
 */
function runIssueStep(dir, issues) {
  const bin = path.join(dir, 'bin')
  fs.mkdirSync(bin, { recursive: true })
  const log = path.join(dir, 'gh.log')
  fs.writeFileSync(path.join(dir, 'issues.json'), JSON.stringify(issues))
  fs.writeFileSync(path.join(bin, 'gh'), [
    '#!/bin/sh',
    'if [ "$1 $2" = "issue list" ]; then',
    '  while [ $# -gt 0 ]; do if [ "$1" = "--jq" ]; then q="$2"; fi; shift; done',
    `  jq -r "$q" "${path.join(dir, 'issues.json')}"; exit $?`,
    'fi',
    `printf '%s' "$*" | tr '\\n' ' ' >> "${log}"`,
    `echo >> "${log}"`,
    '',
  ].join('\n'), { mode: 0o755 })
  fs.writeFileSync(path.join(dir, 'step.sh'), stepScript('Report a settle that will not apply'))
  const r = spawnSync('bash', ['-e', path.join(dir, 'step.sh')], {
    encoding: 'utf8',
    env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, GH_REPO: 'o/r', STUCK: STUCK, REASON: 'settle settled nothing', RUN_URL: 'https://example.invalid/run/1' },
  })
  assert.equal(r.status, 0, r.stderr)
  return fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n') : []
}

const ISSUE_TITLE = 'pr-resolve: a pending file will not settle on main'
const HAS_JQ = spawnSync('jq', ['--version']).status === 0

test('the issue step, run with a gh stub: an open issue of that exact title is edited, anything else creates one', { skip: !HAS_JQ && 'no jq on this machine' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-resolve-issue-'))
  try {
    const edited = runIssueStep(dir, [{ number: 4, title: `${ISSUE_TITLE} (old)` }, { number: 5, title: ISSUE_TITLE }])
    assert.equal(edited.length, 1, edited.join('\n'))
    assert.match(edited[0], /^issue edit 5 --repo o\/r --body These pending files stay on main, because settle will not apply them: plan\/pending\/904\.1\.md/)
    assert.match(edited[0], /Why \(newest run, https:\/\/example\.invalid\/run\/1\): settle settled nothing/)
    fs.rmSync(path.join(dir, 'gh.log'))
    // A near miss (search matches words, not the whole title) is not the same issue.
    const nearMiss = runIssueStep(dir, [{ number: 4, title: `${ISSUE_TITLE} (old)` }, { number: 6, title: 'Heartbeat: pr-resolve red 3 runs in a row' }])
    assert.equal(nearMiss.length, 1, nearMiss.join('\n'))
    assert.match(nearMiss[0], new RegExp(`^issue create --repo o/r --title ${ISSUE_TITLE} --body These pending files`))
    fs.rmSync(path.join(dir, 'gh.log'))
    assert.match(runIssueStep(dir, [])[0], /^issue create /, 'no open issue: one is created')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('pr-resolve.yml opens one issue from settle_stuck, never fails the run, and names a title of its own', () => {
  const yml = read(ROOT, '.github/workflows/pr-resolve.yml').replace(/\r\n/g, '\n')
  const at = yml.indexOf('- name: Report a settle that will not apply')
  assert.ok(at > yml.indexOf('node scripts/pr-resolve.mjs scan'), 'the step follows the scan')
  const step = yml.slice(at, yml.indexOf('\n      - name:', at + 1))
  assert.match(step, /if: \$\{\{ !cancelled\(\) && steps\.scan\.outputs\.settle_stuck != '' \}\}/, 'it runs after a red scan, only with the output set')
  assert.match(step, /continue-on-error: true/)
  assert.match(step, /STUCK: \$\{\{ steps\.scan\.outputs\.settle_stuck \}\}/)
  assert.match(step, /title='pr-resolve: a pending file will not settle on main'/)
  assert.doesNotMatch(step, /Heartbeat:/, 'a title of its own, apart from heartbeat\'s red-streak issue')
  assert.match(step, /gh issue list [^\n]*--state open/, 'deduped by an open issue of that title')
  assert.match(step, /gh issue edit "\$n"/)
  assert.match(step, /gh issue create/)
  assert.doesNotMatch(step, /exit 1|git push/, 'the step writes nothing but the issue')
})

// --- plan/AUDIT.md merges by row (2026-11-22: PRs #1680, #1686, #1689, #1695) ---
//
// Main closed one AUDIT row (Pending to Done) while a PR branch closed another.
// The line union glued the PR's closed row to the next header, and
// check-plan-queues failed with "header follows line N-1 with no blank line".

const AUDIT = 'plan/AUDIT.md'
const auditRow = (title, impact, closed = false) => [
  `### ${closed ? '[x] ' : ''}[debt] ${title}${closed ? ' — CLOSED 2026-11-22 (fixed)' : ''}`,
  '- category: debt',
  `- impact: ${impact}`,
  '- ease: 5',
  `- detail: ${title} detail.`,
  '- next: /iterate',
]
const auditFile = (pending, done) =>
  ['# Audit', '', '## Pending', ...pending.flatMap((r) => ['', ...r]), '', '## Done', ...done.flatMap((r) => ['', ...r]), ''].join('\n')
const rowA = (c) => auditRow('row A', 3, c)
const rowB = (c) => auditRow('row B', 4, c)
const rowC = () => auditRow('row C', 2)
const rowZ = () => auditRow('old row Z', 1, true)
// Each side moves a different row to the top of Done.
const AUDIT_BASE = auditFile([rowA(), rowB(), rowC()], [rowZ()])
const AUDIT_OURS = auditFile([rowB(), rowC()], [rowA(true), rowZ()])
const AUDIT_THEIRS = auditFile([rowA(), rowC()], [rowB(true), rowZ()])
const auditFindings = (text) => lintQueue(text, 'audit').findings
const headers = (text) => text.split('\n').filter((l) => l.startsWith('### '))

/** Both closes in Done once, row C still open, and the file lints clean. */
function assertBothClosed(text) {
  assert.deepEqual(auditFindings(text), [])
  const [pending, done] = text.split('\n## Done\n')
  assert.deepEqual(headers(pending), [rowC()[0]])
  assert.deepEqual(headers(done).sort(), [rowA(true)[0], rowB(true)[0], rowZ()[0]].sort())
}

test('AUDIT: the line union of two different closes cuts a row short (the 2026-11-22 defect)', () => {
  for (const f of [AUDIT_BASE, AUDIT_OURS, AUDIT_THEIRS]) assert.deepEqual(auditFindings(f), [], 'each side lints clean')
  const findings = auditFindings(unionMerge(AUDIT_BASE, AUDIT_OURS, AUDIT_THEIRS))
  assert.ok(findings.some((f) => /header follows line \d+ with no blank line \(the row above was cut short\)/.test(f)), findings.join('\n'))
})

test('AUDIT: the row merge keeps both closes in Done, one blank line between rows', () => {
  assertBothClosed(mergeAudit(AUDIT_BASE, AUDIT_OURS, AUDIT_THEIRS))
})

test('AUDIT: the row merge adds, edits and deletes ours\' rows, and never reopens a row theirs closed', () => {
  const rowD = () => auditRow('row D', 1)
  const editedC = () => [...rowC().slice(0, -1), '- next: /iterate (edited)']
  const base = auditFile([rowA(), rowB(), rowC()], [rowZ()])
  // Ours: adds D after C, edits C, deletes B, and edits A's body while it is open.
  const ours = auditFile([[...rowA().slice(0, -1), '- next: ours'], editedC(), rowD()], [rowZ()])
  // Theirs: closes A.
  const theirs = auditFile([rowB(), rowC()], [rowA(true), rowZ()])
  const out = mergeAudit(base, ours, theirs)
  assert.deepEqual(auditFindings(out), [])
  const [pending, done] = out.split('\n## Done\n')
  assert.deepEqual(headers(pending), [rowC()[0], rowD()[0]], 'B deleted, D added after C')
  assert.ok(pending.includes('- next: /iterate (edited)'), 'ours\' edit of C')
  assert.deepEqual(headers(done), [rowA(true)[0], rowZ()[0]], 'A stays closed')
  assert.equal(mergeAudit(base, base, theirs), theirs, 'an untouched branch takes main as it is')
  assert.equal(mergeAudit(base, ours, base), ours, 'an untouched main takes the branch as it is')
})

test('AUDIT: mergeMain settles a branch that closed a different row than main, check-plan-queues green', () => {
  const { dir, work } = scratch((d) => write(d, AUDIT, AUDIT_BASE))
  try {
    branchWith(work, 'pr-audit', (d) => write(d, AUDIT, AUDIT_OURS))
    write(work, AUDIT, AUDIT_THEIRS)
    git(work, 'commit', '-q', '-am', 'main closes row B')
    git(work, 'push', '-q', 'origin', 'main')
    const r = mergeMain('pr-audit', work)
    assert.deepEqual(r.rest, [], 'no Haiku entry')
    if (!r.merged) git(work, 'commit', '-q', '--no-edit')
    assertBothClosed(read(work, AUDIT))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('AUDIT: a row one side retitled is the same row: the other side\'s close or edit lands on it', () => {
  const retitled = (closed) => [rowA(closed)[0].replace('row A', 'row A, renamed'), ...rowA(closed).slice(1)]
  const base = auditFile([rowA(), rowC()], [rowZ()])
  // Ours retitles A while theirs closes it: one row, closed, with ours' title.
  const closedByTheirs = mergeAudit(base, auditFile([retitled(), rowC()], [rowZ()]), auditFile([rowC()], [rowA(true), rowZ()]))
  assert.deepEqual(auditFindings(closedByTheirs), [])
  assert.deepEqual(headers(closedByTheirs), [rowC()[0], retitled(true)[0], rowZ()[0]])
  // Theirs retitles A while ours closes it: one row, closed, with theirs' title.
  const closedByOurs = mergeAudit(base, auditFile([rowC()], [rowA(true), rowZ()]), auditFile([retitled(), rowC()], [rowZ()]))
  assert.deepEqual(auditFindings(closedByOurs), [])
  assert.deepEqual(headers(closedByOurs), [rowC()[0], retitled(true)[0], rowZ()[0]])
})

// Both sides close row A but file it at different places in Done: a plain diff3 merges that with
// no conflict, so pr-resolve's union never runs, and the file carries row A twice (the shape of the
// clean merge 1365ad0e). Only the `merge.audit` driver sees it.
const SAME_BASE = auditFile([rowA(), rowB()], [rowZ(), auditRow('old row Y', 1, true)])
const SAME_OURS = auditFile([rowB()], [rowA(true), rowZ(), auditRow('old row Y', 1, true)])
const SAME_THEIRS = auditFile([rowB()], [rowZ(), rowA(true), auditRow('old row Y', 1, true)])

test('AUDIT: the merge.audit driver CLI reads %O %A %B and writes the merge to %A', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-driver-'))
  try {
    const [o, a, b] = ['base', 'ours', 'theirs'].map((n) => path.join(dir, n))
    write(dir, 'base', AUDIT_BASE)
    write(dir, 'ours', AUDIT_OURS)
    write(dir, 'theirs', AUDIT_THEIRS)
    const d = MERGE_DRIVERS.find((x) => x.key === 'audit')
    assert.equal(d.driver, 'node scripts/audit-merge.mjs %O %A %B %P')
    const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'audit-merge.mjs'), o, a, b, AUDIT], { encoding: 'utf8' })
    assert.equal(r.status, 0, r.stderr)
    assert.equal(read(dir, 'ours'), mergeAudit(AUDIT_BASE, AUDIT_OURS, AUDIT_THEIRS))
    assertBothClosed(read(dir, 'ours'))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('AUDIT: a clean diff3 merge doubles a row; a plain git merge with merge.audit registered keeps it once', () => {
  const { dir, work } = scratch((d) => write(d, AUDIT, SAME_BASE))
  try {
    branchWith(work, 'pr-same', (d) => write(d, AUDIT, SAME_OURS))
    write(work, AUDIT, SAME_THEIRS)
    git(work, 'commit', '-q', '-am', 'main files row A lower in Done')
    /** Merge main into a fresh copy of the PR branch; git throws on a conflict. */
    const mergeOnto = (name) => {
      git(work, 'switch', '-q', '-C', name, 'pr-same')
      git(work, 'merge', '-q', '--no-edit', 'main')
      const text = read(work, AUDIT)
      git(work, 'switch', '-q', 'main')
      return text
    }
    // .gitattributes names merge=audit, but the scratch repo has no driver yet: git's own merge.
    assert.throws(() => git(work, 'config', 'merge.audit.driver'))
    const without = mergeOnto('try-plain')
    assert.ok(auditFindings(without).some((f) => /repeats/.test(f)), 'git\'s own merge writes row A twice')
    git(work, 'config', 'merge.audit.driver', `"${process.execPath}" scripts/audit-merge.mjs %O %A %B %P`)
    const merged = mergeOnto('try-driver')
    assert.deepEqual(auditFindings(merged), [])
    assert.equal(count(merged, rowA(true)[0]), 1)
    assert.equal(count(merged, rowA()[0]), 0)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('AUDIT: the merge rules that decide data loss', () => {
  const edit = (rowFn, next) => [...rowFn().slice(0, -1), `- next: ${next}`]
  const base = auditFile([rowA(), rowB(), rowC()], [rowZ()])
  // Both sides edit the same row: ours' edit wins, once.
  const both = mergeAudit(base, auditFile([edit(rowA, 'ours'), rowB(), rowC()], [rowZ()]), auditFile([edit(rowA, 'theirs'), rowB(), rowC()], [rowZ()]))
  assert.deepEqual(auditFindings(both), [])
  assert.equal(count(both, '- next: ours'), 1)
  assert.equal(count(both, '- next: theirs'), 0)
  assert.equal(count(both, rowA()[0]), 1)
  // Theirs edits a row ours deleted: theirs' edit is kept (no work lost).
  const kept = mergeAudit(base, auditFile([rowA(), rowC()], [rowZ()]), auditFile([rowA(), edit(rowB, 'theirs'), rowC()], [rowZ()]))
  assert.deepEqual(headers(kept), [rowA()[0], rowB()[0], rowC()[0], rowZ()[0]])
  assert.ok(kept.includes('- next: theirs'))
  // Ours deletes a row theirs left alone: it goes.
  assert.deepEqual(headers(mergeAudit(base, auditFile([rowA(), rowC()], [rowZ()]), base)), [rowA()[0], rowC()[0], rowZ()[0]])
  // Both sides add a row at the same spot: both survive, each once.
  const rowD = () => auditRow('row D', 1)
  const rowE = () => auditRow('row E', 1)
  const added = mergeAudit(base, auditFile([rowA(), rowB(), rowC(), rowD()], [rowZ()]), auditFile([rowA(), rowB(), rowC(), rowE()], [rowZ()]))
  assert.deepEqual(auditFindings(added), [])
  assert.deepEqual(headers(added).sort(), [rowA()[0], rowB()[0], rowC()[0], rowD()[0], rowE()[0], rowZ()[0]].sort())
  // Both sides add the same row: one copy.
  const same = mergeAudit(base, auditFile([rowA(), rowB(), rowC(), rowD()], [rowZ()]), auditFile([rowA(), rowB(), rowC(), rowD()], [rowZ()]))
  assert.equal(count(same, rowD()[0]), 1)
})

test('AUDIT: text outside rows is taken from the side that changed it, or unioned when both did', () => {
  const withIntro = (lines) => auditFile([rowA()], [rowZ()]).replace('## Pending\n', `## Pending\n\n${lines.join('\n')}\n`)
  const base = withIntro(['> intro'])
  assert.ok(mergeAudit(base, withIntro(['> intro, ours']), base).includes('> intro, ours'), 'only ours changed it')
  assert.ok(mergeAudit(base, base, withIntro(['> intro, theirs'])).includes('> intro, theirs'), 'only theirs changed it')
  const both = mergeAudit(base, withIntro(['> intro', '> ours adds']), withIntro(['> intro', '> theirs adds']))
  assert.deepEqual(auditFindings(both), [])
  for (const l of ['> intro', '> ours adds', '> theirs adds']) assert.equal(count(both, `${l}\n`), 1, l)
})

test('AUDIT: a CRLF file merges by row and keeps its CRLF line ends', () => {
  const crlf = (text) => text.replace(/\n/g, '\r\n')
  const out = mergeAudit(crlf(AUDIT_BASE), crlf(AUDIT_OURS), crlf(AUDIT_THEIRS))
  assert.equal(out, crlf(mergeAudit(AUDIT_BASE, AUDIT_OURS, AUDIT_THEIRS)))
  assert.doesNotMatch(out, /[^\r]\n/, 'no bare LF')
})

test('AUDIT: audit-merge.mjs is pipeline code, held for T like pr-resolve.mjs that imports it', async () => {
  const { PIPELINE_PATHS } = await import('./pr-policy.mjs')
  assert.match(read(ROOT, 'scripts/pr-resolve.mjs'), /^import \{ mergeAudit \} from '\.\/audit-merge\.mjs'$/m)
  assert.ok(PIPELINE_PATHS.includes('scripts/pr-resolve.mjs'))
  assert.ok(PIPELINE_PATHS.includes('scripts/audit-merge.mjs'))
})

// --- decideRefresh (phase CG1b, spec 195 A3) ---------------------------------

const refreshPr = (over = {}) => ({
  labels: ['loop:pr'], mergeable: 'MERGEABLE', behind: true,
  headChecks: { 'verify-root': 'failure', judge: 'success' },
  mainChecks: { 'verify-root': 'success', judge: 'success' },
  ...over,
})

test('decideRefresh: a loop PR behind main, red on a check green on main, is refreshed', () => {
  const d = decideRefresh(refreshPr())
  assert.deepEqual(d, { refresh: true, reason: 'refresh', checks: ['verify-root'] })
  for (const c of ['verify-gate', 'judge']) {
    assert.equal(decideRefresh(refreshPr({ headChecks: { [c]: 'failure' }, mainChecks: { [c]: 'success' } })).refresh, true, c)
  }
  assert.equal(decideRefresh(refreshPr({ headChecks: { 'verify-gate': 'timed_out' }, mainChecks: { 'verify-gate': 'success' } })).refresh, true)
})

test('decideRefresh: skips a plot PR, a conflicting PR, and a PR already refreshed for this main head', () => {
  assert.equal(decideRefresh(refreshPr({ labels: ['plot'] })).reason, 'plot')
  assert.equal(decideRefresh(refreshPr({ labels: ['loop:pr', 'plot'] })).refresh, false)
  assert.equal(decideRefresh(refreshPr({ mergeable: 'CONFLICTING' })).reason, 'conflict')
  // refreshed for this main head = the head already contains it, so it is not behind
  assert.equal(decideRefresh(refreshPr({ behind: false })).reason, 'current')
})

test('decideRefresh: skips a PR not red, red on its own change, or red on a check main does not have green', () => {
  assert.equal(decideRefresh(refreshPr({ headChecks: { 'verify-root': 'success' } })).reason, 'not-red')
  assert.equal(decideRefresh(refreshPr({ headChecks: { 'verify-root': null } })).reason, 'not-red')
  assert.equal(decideRefresh(refreshPr({ mainChecks: { 'verify-root': 'failure' } })).reason, 'red-on-main')
  assert.equal(decideRefresh(refreshPr({ mainChecks: {} })).reason, 'red-on-main')
  assert.equal(decideRefresh(refreshPr({ headChecks: { 'verify-mechanics': 'failure' }, mainChecks: { 'verify-mechanics': 'success' } })).reason, 'not-red')
  assert.equal(decideRefresh(refreshPr({ labels: [] })).reason, 'not-loop')
})

test('decideRefresh: a hand-built set of PR states picks the behind, red, loop PRs and skips plot and current heads', () => {
  const red = { 'verify-root': 'failure' }
  const set = [
    { n: 1794, pr: refreshPr({ labels: ['plot'], headChecks: red }) },
    { n: 1805, pr: refreshPr({ behind: false, headChecks: { 'verify-gate': 'failure' } }) },
    { n: 1806, pr: refreshPr({ headChecks: red }) },
    { n: 1807, pr: refreshPr({ headChecks: red }) },
    { n: 1808, pr: refreshPr({ behind: false, headChecks: { judge: 'failure' } }) },
  ]
  assert.deepEqual(set.filter((x) => decideRefresh(x.pr).refresh).map((x) => x.n), [1806, 1807])
})

// --- the scan's refresh path on recorded API shapes, through injected stubs -----

// check-run rows as `GET /repos/:r/commits/:sha/check-runs` returns them (only the fields read).
const CHECK_RUNS = {
  'sha-red': [
    { name: 'root', status: 'completed', conclusion: 'failure', started_at: '2026-12-04T10:00:00Z' },
    { name: 'root', status: 'completed', conclusion: 'success', started_at: '2026-12-04T09:00:00Z' },
    { name: 'verify-gate', status: 'completed', conclusion: 'timed_out', started_at: '2026-12-04T10:05:00Z' },
    { name: 'judge', status: 'in_progress', conclusion: null, started_at: '2026-12-04T10:01:00Z' },
  ],
  'sha-green': [
    { name: 'verify-root', status: 'completed', conclusion: 'success', started_at: '2026-12-04T10:00:00Z' },
  ],
}
// `gh pr list --json ...` rows.
const PRS = [
  { number: 1806, headRefName: 'loop/next-a', headRefOid: 'sha-red', mergeable: 'MERGEABLE', labels: [{ name: 'loop:pr' }] },
  { number: 1807, headRefName: 'loop/next-b', headRefOid: 'sha-green', mergeable: 'MERGEABLE', labels: [{ name: 'loop:pr' }] },
  { number: 1794, headRefName: 'plot/x', headRefOid: 'sha-red', mergeable: 'MERGEABLE', labels: [{ name: 'plot' }] },
  { number: 1809, headRefName: 'loop/next-c', headRefOid: 'sha-red', mergeable: 'CONFLICTING', labels: [{ name: 'loop:pr' }] },
  { number: 1810, headRefName: 'loop/next-d', headRefOid: 'sha-red', mergeable: 'MERGEABLE', labels: [{ name: 'loop:pr' }] },
]

function stubs(over = {}) {
  const seen = { fetched: [], updated: [], logs: [], checked: [] }
  const behindSet = new Set(['loop/next-a', 'loop/next-b', 'plot/x', 'loop/next-c'])
  const deps = {
    fetch: (b) => seen.fetched.push(b),
    behind: (b) => behindSet.has(b),
    checks: (sha) => { seen.checked.push(sha); return conclusionsFromRuns(CHECK_RUNS[sha] ?? []) },
    mainChecks: () => mainChecksFrom('success'),
    update: (b) => { seen.updated.push(b); return { state: 'updated', head: 'new' } },
    dryRun: false,
    log: (l) => seen.logs.push(l),
    ...over,
  }
  return { deps, seen }
}

test('conclusionsFromRuns: the latest run of a name wins, an unfinished one reads null', () => {
  assert.deepEqual(conclusionsFromRuns(CHECK_RUNS['sha-red']), { root: 'failure', 'verify-gate': 'timed_out', judge: null })
  assert.deepEqual(conclusionsFromRuns([]), {})
})

test('mainChecksFrom: main\'s latest completed verify-root answers for every refresh check; no run reads as not green', () => {
  assert.deepEqual(mainChecksFrom('success'), { 'verify-root': 'success', root: 'success', 'verify-gate': 'success', judge: 'success' })
  assert.equal(decideRefresh(refreshPr({ mainChecks: mainChecksFrom(null) })).reason, 'red-on-main')
  assert.equal(decideRefresh(refreshPr({ mainChecks: mainChecksFrom('failure') })).reason, 'red-on-main')
  // a PR red only on the PR-only checks is refreshable when main's verify-root is green
  const d = decideRefresh(refreshPr({ headChecks: { 'verify-gate': 'failure', judge: 'cancelled' }, mainChecks: mainChecksFrom('success') }))
  assert.deepEqual(d.checks, ['verify-gate', 'judge'])
})

test('refresh scan on recorded shapes: a red loop PR is refreshed, the rest are left alone', () => {
  const { deps, seen } = stubs()
  const out = PRS.map((pr) => [pr.number, refreshOne(pr, deps)])
  assert.deepEqual(out.map(([n, r]) => [n, r.refresh, r.reason]), [
    [1806, true, 'refresh'],
    [1807, false, 'not-red'],
    [1794, false, 'plot'],
    [1809, false, 'conflict'],
    [1810, false, 'current'],
  ])
  assert.deepEqual(seen.updated, ['loop/next-a'], 'only the red, behind loop PR is merged and pushed')
  assert.match(seen.logs.join('\n'), /#1806 loop\/next-a: refreshed from main \(root, verify-gate/)
  assert.deepEqual(seen.checked, ['sha-red', 'sha-green', 'sha-red'], 'head checks are read only for behind loop PRs (not plot, not a current head)')
})

test('refresh scan --dry-run decides but never merges or pushes', () => {
  const { deps, seen } = stubs({ dryRun: true })
  const r = refreshOne(PRS[0], deps)
  assert.deepEqual(r, { refresh: true, reason: 'dry-run' })
  assert.deepEqual(seen.updated, [])
  assert.match(seen.logs[0], /#1806 loop\/next-a: would refresh/)
})

test('refresh scan: main not green leaves a red PR alone; a conflict in the merge is reported, not pushed', () => {
  const red = stubs({ mainChecks: () => mainChecksFrom('failure') })
  assert.equal(refreshOne(PRS[0], red.deps).reason, 'red-on-main')
  assert.deepEqual(red.seen.updated, [])
  const clash = stubs({ update: () => ({ state: 'conflict', rest: ['notes.txt'] }) })
  assert.equal(refreshOne(PRS[0], clash.deps).state, 'conflict')
  assert.match(clash.seen.logs[0], /refresh conflicted, left to the conflict path/)
})

test('updateBranch aborts a merge a failing commit left half done, so the next branch can switch', () => {
  const { dir, work } = scratch()
  try {
    // Both sides append to a union file: the union settles it, the commit step runs, and a hook refuses it.
    write(work, 'plan/CRITIQUE.md', '# c\n')
    git(work, 'add', '-A')
    git(work, 'commit', '-q', '-m', 'critique')
    git(work, 'push', '-q', 'origin', 'main')
    const base = read(work, 'plan/CRITIQUE.md')
    branchWith(work, 'pr-arch', (d) => write(d, 'plan/CRITIQUE.md', `${base}\nbranch line\n`))
    write(work, 'plan/CRITIQUE.md', `${base}\nmain line\n`)
    git(work, 'commit', '-q', '-am', 'main archive')
    git(work, 'push', '-q', 'origin', 'main')
    for (const hook of ['pre-commit', 'pre-merge-commit']) fs.writeFileSync(path.join(work, '.git', 'hooks', hook), '#!/bin/sh\nexit 1\n', { mode: 0o755 })
    assert.throws(() => updateBranch('pr-arch', work))
    assert.equal(spawnSync('git', ['rev-parse', '-q', '--verify', 'MERGE_HEAD'], { cwd: work }).status, 1, 'no merge left in progress')
    assert.equal(git(work, 'status', '--porcelain').trim(), '')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
