// scripts/skill-tune/narrate-data.test.mjs — the verdict parse and the stable split (spec 190.1, A1 and A2).
//
//   node --test scripts/skill-tune/narrate-data.test.mjs

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  buildPairs,
  loadAll,
  loadBallotPages,
  parseChapter15Ledger,
  parseEnemiesLedger,
  parsePaste,
  parseVerdictLine,
  readBallotPage,
  splitSide,
} from './narrate-data.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8')

const ENEMIES = 'plan/ballots/narrator-enemies.md'
const ROUND2 = 'narrator-enemies-2-2026-11-13'

const all = loadAll(ROOT)
const enemies = all.ledgers.find((l) => l.file === 'narrator-enemies.md')
const round2 = enemies.records.filter((r) => r.ballot === ROUND2)

test('round 2 paste parses to seven keeps and the two starred edits', () => {
  const keeps = round2.filter((r) => r.verdict === 'kept' || r.verdict === 'kept-edited')
  assert.equal(keeps.length, 7)
  assert.deepEqual(keeps.map((r) => r.slot), ['E-01', 'E-02', 'E-03', 'E-04', 'E-05', 'E-06', 'J-01'])
  const edited = keeps.filter((r) => r.verdict === 'kept-edited')
  assert.deepEqual(edited.map((r) => r.slot), ['E-01', 'E-06'])
  assert.match(edited[0].finalText, /They no longer remember his name, and neither does he\.$/)
  assert.match(edited[1].finalText, /but warms nothing\./)
  assert.match(edited[0].text, /It no longer remembers/)
  assert.equal(edited[0].stop, 2)
})

test('round 2: J-01 is kept with no cut, so it makes no pair', () => {
  assert.equal(round2.filter((r) => r.slot === 'J-01').length, 1)
  const pairs = buildPairs(round2)
  assert.equal(pairs.length, 6)
  assert.ok(!pairs.some((p) => p.slot === 'J-01'))
})

test('round 1 is all redrawn with T\'s notes; REDRAW lines redraw every candidate', () => {
  const r1 = enemies.records.filter((r) => r.ballot === 'narrator-enemies-2026-11-12')
  assert.ok(r1.length > 0 && r1.every((r) => r.verdict === 'redrawn'))
  assert.match(r1[0].note, /Don't be so literal/)
  const e10 = enemies.records.filter((r) => r.ballot === 'narrator-enemies-3-2026-11-13' && r.slot === 'E-10')
  assert.equal(e10.length, 2)
  assert.ok(e10.every((r) => r.verdict === 'redrawn' && /many moons ago/.test(r.note)))
})

test('every record has the full shape and a verdict from the four', () => {
  assert.ok(all.records.length > 0)
  for (const r of all.records) {
    assert.deepEqual(Object.keys(r).sort(), ['ballot', 'finalText', 'note', 'slot', 'stop', 'surface', 'text', 'verdict'])
    assert.ok(['kept', 'kept-edited', 'cut', 'redrawn'].includes(r.verdict))
    assert.ok(r.text.length > 0 && r.surface)
  }
})

test('narrator-chapter1-5.md yields zero records and does not error', () => {
  const l = all.ledgers.find((x) => x.file === 'narrator-chapter1-5.md')
  assert.equal(l.records.length, 0)
  assert.deepEqual(parseChapter15Ledger('# x\n\n## Verdicts\n\nNone yet.\n'), [])
  assert.throws(() => parseChapter15Ledger('# x\n\n## Verdicts\n\nT kept P-01a.\n'), /does not know/)
})

test('chapter 1 lines are kept with no cut; voice round 1 locks N-01 and N-02', () => {
  const ch = all.ledgers.find((x) => x.file === 'narrator-chapter1.md')
  assert.equal(ch.pairs.length, 0)
  assert.ok(ch.records.every((r) => r.verdict === 'kept'))
  const voice = all.ledgers.find((x) => x.file === 'narrator-voice.md')
  const locked = voice.records.filter((r) => r.verdict === 'kept-edited').map((r) => r.slot)
  assert.deepEqual(locked, ['N-01', 'N-02'])
  assert.ok(voice.pairs.length > 0)
})

test('a verdict line it cannot read fails, naming file and line', () => {
  assert.throws(() => parseVerdictLine('E-01: MAYBE E-01b | cut: E-01a', 'x.md', 7), /x\.md:7: cannot read verdict line/)
  assert.throws(() => parseVerdictLine('E-01: KEEP E-02b | cut: -', 'x.md', 3), /not a candidate of E-01/)
  const paste = 'BALLOT: b-1\nkept 1 of 2\nE-01: KEEP E-01a | cut: E-01b\nE-02 KEEP E-02a'
  assert.throws(() => parsePaste(paste, 'b-1', 'x.md', 10), /x\.md:13: cannot read verdict line/)
  assert.throws(() => parsePaste('kept 2 of 2\nE-01: KEEP E-01a | cut: -', 'b-1', 'x.md', 1), /says kept 2 but has 1/)
})

test('a malformed line in the real ledger fails the parse', () => {
  const bad = read(ENEMIES).replace('E-02: KEEP E-02b | cut: E-02a', 'E-02: KEEP E-02b | cutt: E-02a')
  const pages = loadBallotPages(ROOT)
  assert.throws(() => parseEnemiesLedger(bad, pages, ENEMIES), /narrator-enemies\.md:\d+: cannot read verdict line/)
})

test('a KEEP id with no CARDS text fails', () => {
  const html = "const BALLOT_ID = 'b-1'; const SLOTS = [{ slot: 'E-01', role: 'r' }]; const CARDS = [{ id: 'E-01a', stop: 1, text: 'one' }];"
  const pages = new Map([['b-1', readBallotPage(html)]])
  const ledger = (line) =>
    `\n## Verdicts\n\n- **2026-11-13, T, attended, round 2 (\`b-1\`):**\n\n  \`\`\`\n  kept 1 of 1\n  ${line}\n  \`\`\`\n`
  assert.equal(parseEnemiesLedger(ledger('E-01: KEEP E-01a | cut: -'), pages, 'l.md').length, 1)
  assert.throws(() => parseEnemiesLedger(ledger('E-01: KEEP E-01b | cut: -'), pages, 'l.md'), /E-01b has no text/)
  assert.throws(() => parseEnemiesLedger(ledger('E-01: KEEP E-01a | cut: E-01z'), pages, 'l.md'), /E-01z has no text/)
})

test('ballot pages are read as text: CARDS in JS or JSON literal form', () => {
  const js = readBallotPage("const BALLOT_ID = 'p-1'; const SLOTS = []; const CARDS = [{ id: 'A-01a', text: 'it\\'s [x]' }];")
  assert.equal(js.cards[0].text, "it's [x]")
  const json = readBallotPage('const BALLOT_ID = "p-2"'.replace(/"/g, "'") + ';const SLOTS = [];\nconst CARDS = [{"id":"A-01a","text":"t"}];')
  assert.equal(json.cards[0].id, 'A-01a')
})

test('the split is stable and keyed by slot id alone', () => {
  assert.equal(splitSide('E-06'), 'heldout')
  assert.equal(splitSide('E-01'), 'train')
  for (const s of ['E-01', 'E-06', 'N-01', 'J-01', 'S-01']) assert.equal(splitSide(s), splitSide(s))
  // every pair carries the side its slot id hashes to, across ballots
  for (const p of all.pairs) assert.equal(p.side, splitSide(p.slot))
  const again = loadAll(ROOT)
  assert.deepEqual(again.pairs.map((p) => p.side), all.pairs.map((p) => p.side))
  assert.ok(all.pairs.some((p) => p.side === 'heldout') && all.pairs.some((p) => p.side === 'train'))
})
