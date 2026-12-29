// Hermetic tests for scripts/audit-sweep.mjs (spec 340, A4 and A5): a fixture AUDIT text, a fixed
// today and an injected open-PR set; no git, no GitHub.
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { NOTE_DAYS, SWEEP_FLOOR, SWEEP_ROWS, areaOf, main, openTickedFromGh, parseRows, pathsIn, pick } from './audit-sweep.mjs'

const TODAY = '2026-12-26'

const row = ({ open = true, title, category = 'tests', detail = '', extra = [] }) =>
  [`### ${open ? '[ ] ' : '[x] '}${title}`, `- category: ${category}`, '- impact: 5', '- ease: 5', `- detail: ${detail}`, '- next: `/iterate`: verify the finding on `main`.', ...extra, ''].join('\n')

const med = (n, date, file, words, more = {}) =>
  row({ title: `[tests] \`${file.split('/').pop()}:1\`: ${words} (PR #${n} review, ${date})`, detail: `MED from the \`pass\` verdict on #${n} (https://github.com/o/r/pull/${n}#issuecomment-1). \`${file}:1\`: [tests] ${words}`, ...more })

const FIXTURE = [
  '# Audit',
  '',
  '> Findings queue.',
  '',
  // engine: the most pickable rows, two PRs interleaved by date
  med(2400, '2026-12-20', 'axiomancer-mechanics/src/Combat/a.ts', 'engine one'),
  med(2390, '2026-12-18', 'axiomancer-mechanics/src/Combat/b.ts', 'engine two'),
  med(2400, '2026-12-22', 'axiomancer-mechanics/src/Combat/c.ts', 'engine three'),
  med(2380, '2026-12-19', 'axiomancer-mechanics/src/Cards/d.ts', 'engine four'),
  med(2390, '2026-12-21', 'axiomancer-mechanics/src/Cards/e.ts', 'engine five'),
  row({ title: '[debt] An engine row with no PR (session abc, 2026-12-19)', category: 'debt', detail: '`axiomancer-mechanics/src/World/encounter.ts` keeps a dead branch.' }),
  // engine rows that must never be picked
  row({ title: '[content] measured drift: bw-k2/saint grey winRate 100% -> 7% (even, 2026-12-01)', category: 'content', detail: '`axiomancer-mechanics/src/Combat/x.ts`' }),
  row({ title: '[finding] A finding whose category is content (blind read, 2026-12-01)', category: 'content', detail: '`axiomancer-mechanics/src/Combat/y.ts`' }),
  med(2300, '2026-12-02', 'axiomancer-mechanics/src/Combat/noted.ts', 'noted ten days ago', { extra: ['- note 2026-12-16: looked at and left open: waits on T.'] }),
  med(2301, '2026-12-03', 'axiomancer-mechanics/src/Combat/ticked.ts', 'an open PR ticks this'),
  med(2302, '2026-12-04', 'axiomancer-mechanics/src/Enemy/enemy.library.ts', 'on a content path'),
  med(2303, '2026-12-05', 'axiomancer-mechanics/src/Combat/old-note.ts', 'noted long ago', { extra: ['- note 2026-11-01: looked at and left open: waited on T.'] }),
  row({ open: false, title: '[tests] A ticked row (PR #2200 review, 2026-11-01)', detail: '`axiomancer-mechanics/src/Combat/z.ts`' }),
  // loop: fewer rows; one names a pipeline path
  med(2350, '2026-11-30', 'scripts/plan-check.mjs', 'loop one'),
  med(2351, '2026-12-01', 'scripts/pr-review.mjs', 'on a pipeline path'),
  med(2352, '2026-12-02', '.claude/hooks/telemetry.mjs', 'loop two'),
  // mobile and other
  med(2360, '2026-12-10', 'axiomancer-mobile/state/presenters/a.engine.ts', 'mobile one'),
  row({ title: '[tests] `smoke-screens.mjs`: a row with no path (spec 328 residue, 2026-11-15)' }),
  '',
].join('\n')

const OPEN_TICKED = ['[tests] `ticked.ts:1`: an open PR ticks this (PR #2301 review, 2026-12-03)']

test('the constants are the spec\'s numbers', () => {
  assert.equal(SWEEP_ROWS, 12)
  assert.equal(SWEEP_FLOOR, 6)
  assert.equal(NOTE_DAYS, 30)
})

test('areas come from the paths a row names', () => {
  assert.equal(areaOf('axiomancer-mechanics/src/x.ts'), 'engine')
  assert.equal(areaOf('axiomancer-mobile/app/x.tsx'), 'mobile')
  for (const p of ['scripts/x.mjs', 'skills/x.md', '.claude/hooks/x.mjs', '.github/workflows/x.yml', 'plan/AUDIT.md']) assert.equal(areaOf(p), 'loop', p)
  assert.equal(areaOf('docs/game-model.md'), 'other')
  const [noPath] = parseRows(row({ title: '[debt] Four card verbs no card uses (session x, 2026-12-24)' }))
  assert.equal(noPath.area, 'other')
})

test('a path is a file under a slash, never a piece of a URL or prose', () => {
  assert.deepEqual(pathsIn('see https://github.com/o/r/pull/1 and `scripts/a.mjs:12`, scripts/a.mjs. and/or 0/1'), ['scripts/a.mjs'])
  assert.deepEqual(pathsIn('`axiomancer-mobile/app/` and failureOutcome/failedTestNames'), ['axiomancer-mobile/app/'])
})

test('A4: one area only, at most twelve, oldest first with one PR\'s rows together, none held back', () => {
  const { area, rows } = pick(FIXTURE, { today: TODAY, openTicked: OPEN_TICKED })
  assert.equal(area, 'engine')
  assert.ok(rows.length <= SWEEP_ROWS)
  assert.ok(rows.every((r) => r.paths.length && r.paths.every((p) => p.startsWith('axiomancer-mechanics/'))), 'every row is engine')
  assert.deepEqual(rows.map((r) => r.title.replace(/^\[[^\]]+\] (`[^`]+`: )?/, '').replace(/ \(.*$/, '')), [
    'noted long ago', // 12-05
    'engine two', 'engine five', // PR #2390, held together at its oldest row (12-18)
    'engine four', // PR #2380 (12-19), above the same day's no-PR row by file order
    'An engine row with no PR',
    'engine one', 'engine three', // PR #2400 (12-20)
  ])
  const words = rows.map((r) => r.title)
  const at = (w) => words.findIndex((t) => t.includes(w))
  assert.deepEqual(rows.map((r) => r.pr), [2303, 2390, 2390, 2380, null, 2400, 2400])
  assert.ok(at('engine two') + 1 === at('engine five'), 'PR #2390\'s rows sit together')
  assert.ok(at('engine one') + 1 === at('engine three'), 'PR #2400\'s rows sit together')
  assert.equal(rows[0].date, '2026-12-05', 'a note older than NOTE_DAYS no longer holds a row back')
  for (const held of ['content', 'noted ten days ago', 'an open PR ticks this', 'on a content path', 'on a pipeline path', 'A ticked row']) {
    assert.equal(at(held), -1, held)
  }
  assert.deepEqual(rows[1], { title: '[tests] `b.ts:1`: engine two (PR #2390 review, 2026-12-18)', date: '2026-12-18', pr: 2390, paths: ['axiomancer-mechanics/src/Combat/b.ts'] })
})

test('A4: without the open PR its row is picked, and the cap holds at twelve', () => {
  const free = pick(FIXTURE, { today: TODAY, openTicked: [] })
  assert.ok(free.rows.some((r) => r.title.includes('an open PR ticks this')))
  const many = [FIXTURE, ...Array.from({ length: 20 }, (_, i) => med(2500 + i, `2026-12-${String(i + 1).padStart(2, '0')}`, `axiomancer-mobile/app/f${i}.tsx`, `mobile ${i}`))].join('\n')
  const big = pick(many, { today: TODAY, openTicked: OPEN_TICKED })
  assert.equal(big.area, 'mobile')
  assert.equal(big.rows.length, SWEEP_ROWS)
  assert.equal(big.rows[0].title.includes('mobile 0 '), true)
  const dates = big.rows.map((r) => r.date)
  assert.deepEqual(dates, [...dates].sort())
})

test('A4: a tie in count goes to the area holding the oldest row', () => {
  const text = [
    med(1, '2026-12-10', 'axiomancer-mobile/app/a.tsx', 'mobile new'),
    med(2, '2026-12-11', 'axiomancer-mobile/app/b.tsx', 'mobile newer'),
    med(3, '2026-12-12', 'scripts/a.mjs', 'loop new'),
    med(4, '2026-11-01', 'scripts/b.mjs', 'loop oldest'),
  ].join('\n')
  assert.equal(pick(text, { today: TODAY }).area, 'loop')
})

test('the pick names the area it lands under, and none when nothing is pickable', () => {
  const landArea = (file) => pick(med(1, '2026-12-10', file, 'one'), { today: TODAY }).landArea
  assert.equal(landArea('axiomancer-mechanics/src/Combat/a.ts'), 'combat')
  assert.equal(landArea('axiomancer-mobile/app/a.tsx'), 'ui')
  assert.equal(landArea('scripts/a.mjs'), 'loop')
  assert.equal(landArea('docs/a.md'), 'loop')
  assert.deepEqual(pick('# Audit\n', { today: TODAY }), { area: null, landArea: null, rows: [] })
})

test('A5: the same fixture picked twice gives the same rows in the same order', () => {
  const a = pick(FIXTURE, { today: TODAY, openTicked: OPEN_TICKED })
  const b = pick(FIXTURE, { today: TODAY, openTicked: [...OPEN_TICKED] })
  assert.deepEqual(a, b)
  const out = []
  const run = () => main(['pick', '--audit', 'fixture', '--today', TODAY], { read: () => FIXTURE, log: (s) => out.push(s), err: () => {}, ticked: () => OPEN_TICKED })
  assert.equal(run(), 0)
  assert.equal(run(), 0)
  assert.equal(out[0], out[1])
  assert.deepEqual(JSON.parse(out[0]), a)
})

test('the CLI prints the count alone with --count, and --no-gh asks GitHub nothing', () => {
  const out = []
  let asked = 0
  const code = main(['pick', '--count', '--no-gh', '--today', TODAY], { read: () => FIXTURE, log: (s) => out.push(s), ticked: () => (asked++, []) })
  assert.equal(code, 0)
  assert.equal(asked, 0)
  assert.equal(out[0], String(pick(FIXTURE, { today: TODAY }).rows.length))
  assert.equal(main(['nope'], { err: () => {} }), 64)
  assert.equal(main(['pick', '--today', 'soon'], { read: () => FIXTURE, err: () => {}, ticked: () => [] }), 1)
})

test('the open-PR set comes from loop-land rows over every open PR, and is empty when gh fails', () => {
  const calls = []
  const run = (cmd, args) => {
    calls.push([cmd, ...args])
    if (cmd === 'gh') return JSON.stringify([{ number: 7 }, { number: 9 }])
    return JSON.stringify([{ pr: 7, file: 'plan/AUDIT.md', heading: 'H1' }, { pr: 9, file: 'plan/CRITIQUE.md', heading: 'H2' }])
  }
  assert.deepEqual(openTickedFromGh(run), ['H1'])
  assert.ok(calls[1].includes('rows') && calls[1].includes('7') && calls[1].includes('9'))
  assert.deepEqual(openTickedFromGh(() => { throw new Error('no gh') }), [])
})
