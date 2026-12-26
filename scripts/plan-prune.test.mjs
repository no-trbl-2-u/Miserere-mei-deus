// scripts/plan-prune.test.mjs — fixtures for the scripted queue prune (spec 209, chunk 209.3).
//   node --test scripts/plan-prune.test.mjs

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { cutStale, rejectCandidate } from './plan/promote.mjs'
import { compactText, main as stateMain } from './plan/state.mjs'
import { AGES, ARCHIVE_FILE, BUDGETS, MIN_AGE, NOTES_CAP, blockDate, parseArchive, prune, restore } from './plan-prune.mjs'

const TODAY = '2026-12-17'
const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'plan-prune.mjs')

const AUDIT = `# Audit

> Findings queue.

### [x] [finding] an old finished row (PR #1 review, 2026-09-01)
- category: finding
- detail: closed 2026-09-02, shipped.

### [x] [finding] a young finished row (PR #2 review, 2026-12-14)
- category: finding
- detail: closed 2026-12-15.

### [x] [finding] a finished row with no date at all
- category: finding
- detail: nothing to read.

### [x] [finding] a finished row that names a date after today
- detail: old 2026-08-01 but due 2027-01-01.

## Pending

### [ ] [finding] an old open row (PR #3 review, 2026-08-01)
- category: finding
- detail: still open, so it stays.

### [x] [tests] an old finished row under Pending (PR #4 review, 2026-08-05)
- category: tests
- detail: ticked in place.

## Done

### [x] [process] a finished row under Done (PR #5 review, 2026-10-01)
- detail: moved.
`

const CANDIDATES = `# Phase candidates

> Last pass: 2026-12-16 at commit abc
> Pass count: 65

## Pending

### [ ] [score 5.0] an open candidate, 2026-01-01
- proposed: 2026-01-01

## Promoted

- An old promoted row, 2026-01-01 (stays: Promoted never moves).

## Rejected

- An old rejected row: briefed via \`/plot\` 2026-07-01 as a phase.
- An old rejected row that wraps:
  its second line names 2026-07-02,
  and its third names nothing.
- A young rejected row, 2026-12-01.
- A rejected row with no date.

## Considered (below threshold)

- Pass 12 (2026-08-20): no candidates.

- Pass 63 (2026-12-13): no candidates.

Earlier entries are archived elsewhere.

- (pass 22) a row with no date.
`

const CRITIQUE = `# Critique log

> Last pass: 2026-12-16 at commit 763296f58
> Pass count: 131

> External-observer feedback.

> **[critique pass 131, 2026-12-16, commit 763296f58] Unattended tick.**
> Zero fresh findings.

> **[critique pass 100, 2026-10-01, commit 0f0727a8] Unattended tick.**
> Zero fresh findings.

> **[critique pass 99, 2026-09-30, commit 0f0727a9] Unattended tick.**
> Zero fresh findings 2026-09-30.

## Pending

### [LOW] an open row from 2026-08-01
- pass: 3

## Done

### [x] [LOW] a done row from 2026-08-01
- pass: 2
`

function notesText(n) {
  const out = []
  for (let i = 1; i <= n; i++) {
    out.push(`- note ${i} line one`, `  note ${i} line two`, '')
  }
  return out.join('\n')
}

function tree(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-prune-'))
  fs.mkdirSync(path.join(root, 'plan'), { recursive: true })
  for (const [f, t] of Object.entries(files)) fs.writeFileSync(path.join(root, f), t)
  return root
}

const fixture = () => ({ 'plan/AUDIT.md': AUDIT, 'plan/CANDIDATES.md': CANDIDATES, 'plan/CRITIQUE.md': CRITIQUE, 'plan/notes.md': notesText(100) })

function snapshot(root) {
  const out = {}
  for (const f of fs.readdirSync(path.join(root, 'plan'))) out[f] = fs.readFileSync(path.join(root, 'plan', f), 'utf8')
  return out
}

test('the defaults are the ones spec 209 names', () => {
  assert.deepEqual(AGES, { audit: 3, banner: 45, candidates: 90 })
  assert.equal(NOTES_CAP, 150)
  assert.equal(BUDGETS['plan/AUDIT.md'], 2800)
  assert.equal(BUDGETS['plan/CANDIDATES.md'], 1900)
  assert.equal(BUDGETS['plan/CRITIQUE.md'], 700)
  assert.ok(MIN_AGE > 0)
})

test('blockDate reads the newest date and refuses a future one', () => {
  assert.equal(blockDate('a 2026-01-02 b 2026-03-04 c', TODAY), '2026-03-04')
  assert.equal(blockDate('no date here', TODAY), null)
  assert.equal(blockDate('2026-01-02 and 2027-01-01', TODAY), null)
  assert.equal(blockDate('not a date 2026-13-45', TODAY), null)
})

test('a ticked, old, dated AUDIT row moves; open, young, undated and future-dated rows stay', () => {
  const root = tree(fixture())
  prune(root, { today: TODAY })
  const audit = fs.readFileSync(path.join(root, 'plan/AUDIT.md'), 'utf8')
  assert.ok(!audit.includes('an old finished row (PR #1'))
  assert.ok(!audit.includes('a finished row under Done'))
  assert.ok(!audit.includes('an old finished row under Pending'))
  assert.ok(audit.includes('a young finished row'))
  assert.ok(audit.includes('a finished row with no date at all'))
  assert.ok(audit.includes('a finished row that names a date after today'))
  assert.ok(audit.includes('an old open row'))
  assert.ok(audit.includes('## Pending') && audit.includes('## Done'))
  assert.ok(audit.startsWith('# Audit\n\n> Findings queue.\n'))
})

test('CANDIDATES moves only old dated items under Rejected and Considered', () => {
  const root = tree(fixture())
  prune(root, { today: TODAY })
  const c = fs.readFileSync(path.join(root, 'plan/CANDIDATES.md'), 'utf8')
  assert.ok(!c.includes('An old rejected row: briefed'))
  assert.ok(!c.includes('its second line names 2026-07-02'))
  assert.ok(!c.includes('Pass 12 (2026-08-20)'))
  for (const keep of ['an open candidate', 'An old promoted row', 'A young rejected row', 'A rejected row with no date', 'Pass 63', 'Earlier entries are archived', '(pass 22) a row with no date']) {
    assert.ok(c.includes(keep), keep)
  }
})

test('CRITIQUE moves old pass banners and nothing else', () => {
  const root = tree(fixture())
  prune(root, { today: TODAY })
  const c = fs.readFileSync(path.join(root, 'plan/CRITIQUE.md'), 'utf8')
  assert.ok(!c.includes('critique pass 100'))
  assert.ok(!c.includes('critique pass 99'))
  assert.ok(c.includes('> Last pass: 2026-12-16 at commit 763296f58\n> Pass count: 131\n'))
  assert.ok(c.includes('critique pass 131'))
  assert.ok(c.includes('> External-observer feedback.'))
  assert.ok(c.includes('### [LOW] an open row from 2026-08-01'))
  assert.ok(c.includes('### [x] [LOW] a done row from 2026-08-01'))
})

test('notes.md keeps its newest lines, cut on a paragraph edge, and the rest is archived', () => {
  const root = tree(fixture())
  const before = fs.readFileSync(path.join(root, 'plan/notes.md'), 'utf8')
  prune(root, { today: TODAY })
  const after = fs.readFileSync(path.join(root, 'plan/notes.md'), 'utf8')
  assert.ok(after.split('\n').length - 1 <= NOTES_CAP)
  assert.ok(after.startsWith('- note '))
  assert.ok(before.endsWith(after))
  const entries = parseArchive(fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8')).filter((e) => e.file === 'plan/notes.md')
  assert.equal(entries.length, 1)
  assert.equal(entries[0].text + after, before)
})

test('the same input gives the same output', () => {
  const a = tree(fixture())
  const b = tree(fixture())
  prune(a, { today: TODAY })
  prune(b, { today: TODAY })
  assert.deepEqual(snapshot(a), snapshot(b))
})

test('a second run moves nothing', () => {
  const root = tree(fixture())
  prune(root, { today: TODAY })
  const once = snapshot(root)
  const again = prune(root, { today: TODAY })
  assert.deepEqual(snapshot(root), once)
  assert.deepEqual(again.writes, [])
})

test('--dry-run writes nothing and prints a count per file', () => {
  const root = tree(fixture())
  const before = snapshot(root)
  const out = execFileSync('node', [SCRIPT, '--dry-run', '--today', TODAY, '--root', root], { encoding: 'utf8' })
  assert.deepEqual(snapshot(root), before)
  assert.ok(!fs.existsSync(path.join(root, ARCHIVE_FILE)))
  for (const f of ['plan/AUDIT.md', 'plan/CANDIDATES.md', 'plan/CRITIQUE.md', 'plan/notes.md']) assert.ok(out.includes(f), f)
  assert.match(out, /dry run/)
  assert.match(out, /plan\/AUDIT\.md: \d+ -> \d+ lines.*\d+ rows, \d+ lines/)
})

test('cutting the moved text from the archive and pasting it back gives the original bytes', () => {
  const originals = fixture()
  const root = tree(originals)
  prune(root, { today: TODAY })
  const archive = fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8')
  const moved = snapshot(root)
  for (const f of Object.keys(originals)) {
    assert.notEqual(moved[path.basename(f)], originals[f], `${f} should have lost something`)
    assert.equal(restore(moved[path.basename(f)], archive, f), originals[f], f)
  }
})

test('a block that ended the file leaves no blank line at the end', () => {
  const root = tree(fixture())
  prune(root, { today: TODAY })
  const audit = fs.readFileSync(path.join(root, 'plan/AUDIT.md'), 'utf8')
  assert.ok(audit.endsWith('\n') && !audit.endsWith('\n\n'))
  assert.ok(audit.endsWith('## Done\n'))
})

test('two moved rows at the end of the file still leave no blank line at the end', () => {
  const text = '# Audit\n\n### [ ] [finding] open (2026-12-16)\n- detail: x\n\n### [x] [finding] old a (2026-01-01)\n- detail: x\n\n### [x] [finding] old b (2026-01-02)\n- detail: x\n'
  const root = tree({ 'plan/AUDIT.md': text })
  prune(root, { today: TODAY })
  const left = fs.readFileSync(path.join(root, 'plan/AUDIT.md'), 'utf8')
  assert.equal(left, '# Audit\n\n### [ ] [finding] open (2026-12-16)\n- detail: x\n')
  assert.equal(restore(left, fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8'), 'plan/AUDIT.md'), text)
})

test('an archive entry names its source file, section and date', () => {
  const root = tree(fixture())
  prune(root, { today: TODAY })
  const entries = parseArchive(fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8'))
  const old = entries.find((e) => e.text.includes('an old finished row (PR #1'))
  assert.deepEqual([old.file, old.section, old.date], ['plan/AUDIT.md', '-', '2026-09-02'])
  const under = entries.find((e) => e.text.includes('a finished row under Done'))
  assert.deepEqual([under.file, under.section, under.date], ['plan/AUDIT.md', 'Done', '2026-10-01'])
  const rej = entries.find((e) => e.text.includes('An old rejected row: briefed'))
  assert.deepEqual([rej.file, rej.section, rej.date], ['plan/CANDIDATES.md', 'Rejected', '2026-07-01'])
})

test('a second run appends to the archive and never rewrites it', () => {
  const root = tree(fixture())
  prune(root, { today: TODAY })
  const first = fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8')
  fs.appendFileSync(path.join(root, 'plan/CRITIQUE.md'), '\n> **[critique pass 98, 2026-08-01, commit x] Old.**\n')
  // The appended banner sits after the rows, so it is a block too; a later run takes it.
  prune(root, { today: TODAY })
  const second = fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8')
  assert.ok(second.startsWith(first))
  assert.ok(second.length > first.length)
})

test('a file over budget gives up its oldest finished rows, never one younger than MIN_AGE', () => {
  const rows = []
  for (let d = 1; d <= 28; d++) {
    const date = `2026-11-${String(d).padStart(2, '0')}`
    rows.push(`- row ${d} (${date})`, '  a second line', '')
  }
  // Young enough that the age rule keeps all of it (today is 2026-12-17).
  const young = '- too young (2026-12-16)\n'
  const big = ['# Phase candidates', '', '## Rejected', '', ...rows, young].join('\n') + '\n'
  const root = tree({ 'plan/CANDIDATES.md': big })
  const old = BUDGETS['plan/CANDIDATES.md']
  BUDGETS['plan/CANDIDATES.md'] = 60
  try {
    prune(root, { today: TODAY })
  } finally {
    BUDGETS['plan/CANDIDATES.md'] = old
  }
  const after = fs.readFileSync(path.join(root, 'plan/CANDIDATES.md'), 'utf8')
  assert.ok(after.split('\n').length - 1 <= 60)
  assert.ok(after.includes('too young'))
  assert.ok(!after.includes('row 1 ('))
  assert.ok(after.includes('row 28 ('), 'the newest of the old rows is the last to go')
})

test('a fenced heading is not a row', () => {
  const text = '# Audit\n\n```\n### [x] [finding] inside a fence (2026-01-01)\n- detail: x\n```\n\n### [ ] [finding] open (2026-01-01)\n- detail: x\n'
  const root = tree({ 'plan/AUDIT.md': text })
  const r = prune(root, { today: TODAY })
  assert.deepEqual(r.writes, [])
  assert.equal(fs.readFileSync(path.join(root, 'plan/AUDIT.md'), 'utf8'), text)
})

test('CRLF bytes survive the move', () => {
  const crlf = AUDIT.replace(/\n/g, '\r\n')
  const root = tree({ 'plan/AUDIT.md': crlf })
  prune(root, { today: TODAY })
  const left = fs.readFileSync(path.join(root, 'plan/AUDIT.md'), 'utf8')
  assert.ok(!/[^\r]\n/.test(left))
  assert.equal(restore(left, fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8'), 'plan/AUDIT.md'), crlf)
})

test('restore puts back entries of two prune runs for one file, in their original order', () => {
  const head = '# Audit\n\n'
  const row = (name, date) => `### [x] [finding] ${name} (${date})\n- detail: x\n\n`
  const audit = head + row('b ages in later', '2026-11-01') + row('a old at once', '2026-08-01') + '### [ ] [finding] open (2026-12-16)\n- detail: x\n'
  const base = notesText(100)
  const extra = notesText(60).replace(/note/g, 'later note')
  const root = tree({ 'plan/AUDIT.md': audit, 'plan/notes.md': base })
  const first = '2026-10-01'
  prune(root, { today: first })
  assert.ok(fs.readFileSync(path.join(root, 'plan/AUDIT.md'), 'utf8').includes('b ages in later'))
  fs.appendFileSync(path.join(root, 'plan/notes.md'), extra)
  prune(root, { today: TODAY })
  const archive = fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8')
  const entries = parseArchive(archive)
  assert.deepEqual([...new Set(entries.map((e) => e.run))], [0, 1])
  assert.equal(entries.filter((e) => e.file === 'plan/notes.md' && e.line === 1).length, 2)
  const left = snapshot(root)
  assert.ok(!left['AUDIT.md'].includes('b ages in later'))
  assert.equal(restore(left['AUDIT.md'], archive, 'plan/AUDIT.md'), audit)
  assert.equal(restore(left['notes.md'], archive, 'plan/notes.md'), base + extra)
})

test('a ticked AUDIT row survives state.mjs compact at 40 days, and the prune archives it once past its own age', () => {
  const audit = '# Audit\n\n### [x] [finding] closed 40 days ago (2026-11-07)\n- detail: x\n\n### [ ] [finding] open (2026-12-16)\n- detail: x\n'
  const doneRow = '### [x] [finding] kept by the prune\n- detail: closed 2026-11-07\n'
  const critique = `# Critique\n\n## Pending\n\n${doneRow}`
  const compacted = compactText(audit, { date: TODAY, file: 'plan/AUDIT.md' })
  assert.equal(compacted.text, audit)
  assert.deepEqual(compacted.removed, [])
  assert.equal(compactText(audit, { date: TODAY }).removed.length, 1, 'a file the prune does not own still compacts')
  assert.equal(compactText(critique, { date: TODAY, file: 'plan/CRITIQUE.md' }).removed.length, 1)
  const root = tree({ 'plan/AUDIT.md': audit })
  prune(root, { today: '2026-11-10' })
  assert.equal(fs.readFileSync(path.join(root, 'plan/AUDIT.md'), 'utf8'), audit, 'a 3-day row is not past the prune age')
  prune(root, { today: '2026-11-11' })
  const archive = fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8')
  assert.ok(archive.includes('closed 40 days ago'))
  assert.ok(!fs.readFileSync(path.join(root, 'plan/AUDIT.md'), 'utf8').includes('closed 40 days ago'))
})

test('state.mjs compact names each queue file, so the ticked AUDIT row the prune owns is not written away', () => {
  const audit = '# Audit\n\n### [x] [finding] closed long ago (2026-11-07)\n- detail: x\n'
  const root = tree({ 'plan/AUDIT.md': audit })
  const said = []
  const code = stateMain(['compact', '--write', '--today', TODAY], { root, blame: () => () => '2026-11-07', log: (l) => said.push(l) })
  assert.equal(code, 0)
  assert.deepEqual(said, ['clean'])
  assert.equal(fs.readFileSync(path.join(root, 'plan/AUDIT.md'), 'utf8'), audit)
})

test('compact drops an old ticked AUDIT row that carries no date, which the prune could never move', () => {
  const undated = '### [x] [finding] ticked with no date (review of #9)\n- detail: x\n\n'
  const future = '### [x] [finding] names a later day\n- detail: due 2027-03-01\n'
  const r = compactText(`# Audit\n\n${undated}${future}`, { date: TODAY, file: 'plan/AUDIT.md', blame: () => '2026-11-01' })
  assert.deepEqual(r.removed.map((x) => x.heading), ['### [x] [finding] ticked with no date (review of #9)'])
  assert.equal(r.text, `# Audit\n\n${future}`)
})

test('the one pass moves every Rejected and Considered item, dates the undated ones with the day, and touches nothing else', () => {
  const root = tree(fixture())
  const before = snapshot(root)
  const r = prune(root, { today: TODAY, onePass: true })
  assert.deepEqual(r.writes, ['plan/CANDIDATES.md'], 'only CANDIDATES is written')
  const after = snapshot(root)
  for (const f of ['AUDIT.md', 'CRITIQUE.md', 'notes.md']) assert.equal(after[f], before[f])
  const left = after['CANDIDATES.md']
  assert.ok(left.includes('an open candidate'), 'Pending stays')
  assert.ok(left.includes('An old promoted row'), 'Promoted stays')
  assert.ok(left.includes('Earlier entries are archived elsewhere.'), 'a paragraph that is no item stays')
  for (const gone of ['An old rejected row:', 'A young rejected row', 'A rejected row with no date', 'Pass 12', 'Pass 63', '(pass 22)']) {
    assert.ok(!left.includes(gone), `${gone} moved`)
  }
  const entries = parseArchive(fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8'))
  assert.equal(entries.length, 7)
  assert.ok(entries.every((e) => e.file === 'plan/CANDIDATES.md' && /^\d{4}-\d{2}-\d{2}$/.test(e.date)))
  const dateOf = (needle) => entries.find((e) => e.text.includes(needle)).date
  assert.equal(dateOf('A rejected row with no date'), TODAY)
  assert.equal(dateOf('(pass 22)'), TODAY)
  assert.equal(dateOf('A young rejected row'), '2026-12-01')
  assert.equal(dateOf('An old rejected row that wraps'), '2026-07-02')
})

test('restore on a copy reproduces CANDIDATES as it was before the one pass', () => {
  const root = tree(fixture())
  prune(root, { today: TODAY, onePass: true })
  const left = fs.readFileSync(path.join(root, 'plan/CANDIDATES.md'), 'utf8')
  const archive = fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8')
  assert.equal(restore(left, archive, 'plan/CANDIDATES.md'), CANDIDATES)
})

test('after the one pass the same prune finds no Rejected or Considered item to move', () => {
  const root = tree(fixture())
  prune(root, { today: TODAY, onePass: true })
  const again = prune(root, { today: TODAY, onePass: true })
  assert.deepEqual(again.writes, [])
})

test('--one-pass on the command line archives and --dry-run with it writes nothing', () => {
  const root = tree(fixture())
  const dry = execFileSync('node', [SCRIPT, '--root', root, '--today', TODAY, '--one-pass', '--dry-run'], { encoding: 'utf8' })
  assert.match(dry, /plan\/CANDIDATES\.md: \d+ -> \d+ lines/)
  assert.ok(!dry.includes('plan/AUDIT.md'), 'no other file is planned')
  assert.ok(!fs.existsSync(path.join(root, ARCHIVE_FILE)))
  execFileSync('node', [SCRIPT, '--root', root, '--today', TODAY, '--one-pass'], { encoding: 'utf8' })
  assert.ok(fs.existsSync(path.join(root, ARCHIVE_FILE)))
  assert.ok(!fs.readFileSync(path.join(root, 'plan/CANDIDATES.md'), 'utf8').includes('A rejected row with no date'))
})

const FINISHED_SRC = [
  '# Phase candidates', '',
  '## Pending', '',
  '### [ ] [score 5.5] An old cut', '- proposed: 2026-06-01', '- proposed scope: 1 phase', '  - nested bullet', '- conflicts: none', '',
  '### [ ] [score 5.0] A young cut', '- proposed: 2026-06-02', '- conflicts: none', '',
  '## Promoted', '',
  '### [promoted 2026-06-10 → spec 98] [score 6.0] An old veto', '- proposed: 2026-06-01', '- veto #44', '',
  '### [promoted 2026-12-10 → spec 99] [score 6.0] A young veto', '- proposed: 2026-12-01', '- veto #55', '',
  '## Rejected', '',
  '(empty)', '',
  '## Considered (below threshold)', '',
  '- Pass 12 (2026-08-20): no candidates.', '',
].join('\n')

function finishedText() {
  let t = cutStale(FINISHED_SRC, ['An old cut'], '2026-06-05')
  t = cutStale(t, ['A young cut'], '2026-12-16')
  t = rejectCandidate(t, 98, 44, '2026-06-06').text
  return rejectCandidate(t, 99, 55, '2026-12-16').text
}

test('a cut row and a vetoed row move whole when their heading date is old, a younger one stays', () => {
  const text = finishedText()
  const root = tree({ 'plan/CANDIDATES.md': text })
  prune(root, { today: TODAY })
  const c = fs.readFileSync(path.join(root, 'plan/CANDIDATES.md'), 'utf8')
  for (const gone of ['An old cut', 'nested bullet', 'An old veto', '- veto #44', 'proposed scope: 1 phase', 'Pass 12']) assert.ok(!c.includes(gone), gone)
  for (const keep of ['### [rejected 2026-12-16] [score 5.0] A young cut', '- reason: stale: below cap cut 2026-12-16', '### [vetoed 2026-12-16 (#55)]', '- veto #55', '- conflicts: none']) {
    assert.ok(c.includes(keep), keep)
  }
  const archive = fs.readFileSync(path.join(root, ARCHIVE_FILE), 'utf8')
  assert.ok(archive.includes('### [rejected 2026-06-05] [score 5.5] An old cut\n- reason: stale: below cap cut 2026-06-05\n- proposed: 2026-06-01'))
  assert.ok(archive.includes('### [vetoed 2026-06-06 (#44)]'))
  assert.equal(restore(c, archive, 'plan/CANDIDATES.md'), text)
  const second = prune(root, { today: TODAY })
  assert.equal(fs.readFileSync(path.join(root, 'plan/CANDIDATES.md'), 'utf8'), c)
  assert.ok(second)
})
