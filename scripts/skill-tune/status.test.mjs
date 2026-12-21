// scripts/skill-tune/status.test.mjs — the tuning status, card target (spec 191.6, A8).
//   node --test scripts/skill-tune/status.test.mjs
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { FAMILIES } from './card-data.mjs'
import { cardStatus, lastRuledCardProposal, render, status } from './status.mjs'

const FAMILY_IDS = ['blood-price-2026-09-30', 'elementalist-2026-10-22', 'defender-2026-10-26', 'merciful-2026-10-29']
const SEEN_ALL = `- Ballots seen: ${FAMILY_IDS.join(', ')}`

/** An index.html whose BALLOTS array holds the four families and any `extra` entries. */
function indexWith(extra = []) {
  const rows = [
    { id: 'blood-price-2026-09-30', family: 'Blood Price', file: 'rehearsal-blood-price.ballot.html', ledger: 'rehearsal-blood-price.md', status: 'complete', date: '2026-09-30', kind: 'cards' },
    { id: 'elementalist-2026-10-22', family: 'The Elementalist', file: 'rehearsal-elementalist.ballot.html', ledger: 'rehearsal-elementalist.md', status: 'complete', date: '2026-10-22', kind: 'cards' },
    { id: 'defender-2026-10-26', family: 'The Defender', file: 'rehearsal-defender.ballot.html', ledger: 'rehearsal-defender.md', status: 'complete', date: '2026-10-26', kind: 'cards' },
    { id: 'merciful-2026-10-29', family: 'The Merciful', file: 'rehearsal-merciful.ballot.html', ledger: 'rehearsal-merciful.md', status: 'closed', date: '2026-10-29', kind: 'cards' },
    { id: 'fonts-2026-11-06', family: 'Fonts', file: 'fonts.ballot.html', ledger: 'fonts.md', status: 'closed', date: '2026-11-06', kind: 'look' },
    ...extra,
  ]
  return `<script>\nconst BALLOTS = [\n${rows.map((r) => `  ${JSON.stringify(r)},`).join('\n')}\n];\n</script>\n`
}

/** A scratch root: the four families' files, an index, and the given tuning proposals and ledger additions. */
function scratch({ extra = [], proposals = {}, append = {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'skill-status-'))
  mkdirSync(join(root, 'plan/ballots/tuning'), { recursive: true })
  for (const f of FAMILIES) {
    for (const ext of ['md', 'ballot.html']) cpSync(`plan/ballots/rehearsal-${f}.${ext}`, join(root, `plan/ballots/rehearsal-${f}.${ext}`))
  }
  writeFileSync(join(root, 'plan/ballots/index.html'), indexWith(extra))
  for (const [name, text] of Object.entries(proposals)) writeFileSync(join(root, 'plan/ballots/tuning', name), text)
  for (const [ledger, text] of Object.entries(append)) {
    const p = join(root, 'plan/ballots', ledger)
    writeFileSync(p, `${readFileSync(p, 'utf8')}\n${text}`)
  }
  return root
}
const withRoot = (root, fn) => {
  try {
    return fn(root)
  } finally {
    rmSync(root, { recursive: true })
  }
}
const ruled = (seen) => `# A proposal\n\n## Ruling\n\nAdopt.\n\n${seen}\n`

const AB = { id: 'blood-price-ab-2026-12-21', family: 'Blood Price A/B', file: 'blood-price-ab.ballot.html', ledger: 'rehearsal-blood-price.md', date: '2026-12-21', kind: 'cards' }
const AB_VERDICTS = [
  '## A/B verdicts blood-price-ab-2026-12-21',
  '',
  '```',
  'BALLOT blood-price-ab-2026-12-21',
  'P-01: KEEP P-01c | cut: P-01a, P-01b, P-01d, P-01e, P-01f',
  'P-02: KEEP P-02a | cut: P-02b, P-02c, P-02d, P-02e, P-02f | liked: P-02e',
  'P-03: KEEP P-03f | cut: P-03a, P-03b, P-03c, P-03d, P-03e | note: No max',
  '```',
  '',
].join('\n')

test('A8: on a fixture ledger with three new slots the status prints 3', () => {
  withRoot(
    scratch({
      extra: [{ ...AB, status: 'closed' }],
      proposals: { 'card-guidance-2026-12-09.md': ruled(SEEN_ALL) },
      append: { 'rehearsal-blood-price.md': AB_VERDICTS },
    }),
    (root) => {
      const s = cardStatus(root)
      assert.equal(s.newSlots, 3)
      assert.deepEqual(s.ballots, [{ id: AB.id, slots: 3 }])
      assert.equal(s.since, 'plan/ballots/tuning/card-guidance-2026-12-09.md')
      assert.match(render(status(root)), /^card: 3 new slots since plan\/ballots\/tuning\/card-guidance-2026-12-09\.md/)
    },
  )
})

test('an open ballot, and a closed one the last ruling saw, add nothing', () => {
  withRoot(
    scratch({
      extra: [{ ...AB, status: 'open' }],
      proposals: { 'card-guidance-2026-12-09.md': ruled(SEEN_ALL) },
      append: { 'rehearsal-blood-price.md': AB_VERDICTS },
    }),
    (root) => assert.equal(cardStatus(root).newSlots, 0),
  )
  withRoot(
    scratch({
      extra: [{ ...AB, status: 'closed' }],
      proposals: { 'card-guidance-2026-12-09.md': ruled(SEEN_ALL), 'card-guidance-2026-12-30.md': ruled(`${SEEN_ALL}, ${AB.id}`) },
      append: { 'rehearsal-blood-price.md': AB_VERDICTS },
    }),
    (root) => {
      assert.equal(cardStatus(root).newSlots, 0)
      assert.equal(lastRuledCardProposal(root).file, 'plan/ballots/tuning/card-guidance-2026-12-30.md')
    },
  )
})

test('a proposal with no ruling is not the last ruled one; with none ruled every voted slot is new', () => {
  withRoot(
    scratch({ proposals: { 'card-drafting-2026-12-07.md': '# A round\n\nNo change proposed.\n' } }),
    (root) => {
      assert.equal(lastRuledCardProposal(root), null)
      assert.equal(cardStatus(root).newSlots, 120)
      assert.match(render(status(root)), /^card: 120 new slots with no ruled proposal yet/)
    },
  )
  withRoot(
    scratch({ proposals: { 'card-guidance-2026-12-09.md': ruled('- Ballots seen: blood-price-2026-09-30, elementalist-2026-10-22, defender-2026-10-26') } }),
    (root) => assert.deepEqual(cardStatus(root).ballots, [{ id: 'merciful-2026-10-29', slots: 30 }]),
  )
})

test('a ruling with no "Ballots seen" line throws, naming the file', () => {
  withRoot(scratch({ proposals: { 'card-guidance-2026-12-09.md': '# P\n\n## Ruling\n\nAdopt.\n' } }), (root) =>
    assert.throws(() => cardStatus(root), /card-guidance-2026-12-09\.md: its Ruling has no "- Ballots seen:" line/),
  )
})

test('the live tree: the script runs and prints the card target', () => {
  const s = cardStatus()
  assert.ok(Number.isInteger(s.newSlots) && s.newSlots >= 0)
  assert.ok(s.since, 'a card proposal is ruled')
  assert.match(execFileSync(process.execPath, ['scripts/skill-tune/status.mjs'], { encoding: 'utf8' }), /^card: \d+ new slots since /)
})

test('step 5 of /lane-creator names the status', () => {
  const cmd = readFileSync('.claude/commands/lane-creator.md', 'utf8')
  const step5 = cmd.slice(cmd.indexOf('5. **The verdicts'), cmd.indexOf('6. **The sims'))
  assert.match(step5, /node scripts\/skill-tune\/status\.mjs/)
})
