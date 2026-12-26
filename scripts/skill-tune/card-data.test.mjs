// scripts/skill-tune/card-data.test.mjs — the card pick records (spec 191.1, A1, A2).
//   node --test scripts/skill-tune/card-data.test.mjs
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  FAMILIES,
  loadAll,
  loadFamily,
  parseCardVerdictLine,
  rotation,
  splitByFamily,
  summarize,
} from './card-data.mjs'

const all = loadAll()
const fam = (name) => all.find((f) => f.family === name)
const records = all.flatMap((f) => f.records)

/** A scratch root holding the plan/ballots files of the given families, with one edit applied to one file. */
function scratch(edit) {
  const root = mkdtempSync(join(tmpdir(), 'card-data-'))
  mkdirSync(join(root, 'plan/ballots'), { recursive: true })
  for (const f of FAMILIES) {
    for (const ext of ['md', 'ballot.html']) {
      cpSync(`plan/ballots/rehearsal-${f}.${ext}`, join(root, `plan/ballots/rehearsal-${f}.${ext}`))
    }
  }
  if (edit) {
    const p = join(root, 'plan/ballots', edit.file)
    const before = readFileSync(p, 'utf8')
    assert.ok(before.includes(edit.from), `fixture edit target missing: ${edit.from}`)
    writeFileSync(p, before.replace(edit.from, edit.to))
  }
  return root
}
const failsWith = (edit, family, pattern) => {
  const root = scratch(edit)
  try {
    assert.throws(() => loadFamily(family, root), pattern)
  } finally {
    rmSync(root, { recursive: true })
  }
}

test('A1: one record per slot, thirty per family, four families', () => {
  assert.deepEqual(all.map((f) => f.family), FAMILIES)
  for (const f of all) assert.equal(f.records.length, 30, f.family)
  assert.equal(records.length, 120)
  const rows = summarize(all)
  for (const r of rows) assert.equal(r.clean + r.edited + r.redrawn + r.cut, 30, r.family)
})

test("A1: Defender's P-01 keeps P-01a, cuts P-01b and P-01c, note 'No max', edited", () => {
  const p01 = fam('defender').records.find((r) => r.slot === 'P-01')
  assert.equal(p01.kept, 'P-01a')
  assert.deepEqual(p01.cuts, ['P-01b', 'P-01c'])
  assert.equal(p01.note, 'No max')
  assert.equal(p01.keep, 'edited')
  assert.equal(p01.subLane, 'Payoff')
  assert.deepEqual(p01.candidates.map((c) => c.id), ['P-01a', 'P-01b', 'P-01c'])
  assert.equal(p01.candidates[0].free, 'DEAL 4, +1 per THORNS you have.')
  assert.match(p01.pitch, /THORNS/)
})

test("A1: Blood Price's table form gives 30 keeps, every other option cut", () => {
  const bp = fam('blood-price').records
  assert.equal(bp.length, 30)
  assert.ok(bp.every((r) => r.kept && r.keep === 'clean' && r.note === ''))
  assert.deepEqual(bp.slice(0, 3).map((r) => r.kept), ['P-01a', 'P-02a', 'P-03a'])
  assert.equal(bp.find((r) => r.slot === 'P-10').kept, 'P-10c')
  for (const r of bp) {
    const ids = r.candidates.map((c) => c.id)
    assert.deepEqual(r.cuts, ids.filter((id) => id !== r.kept), r.slot)
  }
  // the eight purple "d" drafts are kept but were never on the page
  const off = bp.filter((r) => r.keptOffPage)
  assert.equal(off.length, 8)
  assert.ok(off.every((r) => r.kept.endsWith('d') && r.candidates.length === 3))
  assert.equal(bp.reduce((n, r) => n + r.cuts.length, 0), 68)
})

test('verdict forms: REDRAW, CUT slot, MERGE, colour suffix', () => {
  const m = parseCardVerdictLine('P-06: MERGE P-06a + P-06c | cut: P-06b | note: I want both')
  assert.deepEqual([m.kept, m.alsoKept, m.cuts, m.kind], ['P-06a', ['P-06c'], ['P-06b'], 'MERGE'])
  assert.equal(parseCardVerdictLine('E-05: CUT slot | note: None').note, '')
  assert.equal(parseCardVerdictLine('M-10: CUT slot | note: Make it a Global').note, 'Make it a Global')
  assert.equal(parseCardVerdictLine('X-01: REDRAW').kind, 'REDRAW')
  const c = parseCardVerdictLine('P-01: KEEP P-01a (red) | cut: P-01b, P-01c | note: No max')
  assert.deepEqual([c.kept, c.cuts, c.note], ['P-01a', ['P-01b', 'P-01c'], 'No max'])
  const merciful = fam('merciful').records.find((r) => r.slot === 'P-06')
  assert.deepEqual([merciful.kept, merciful.alsoKept, merciful.cuts, merciful.keep], ['P-06a', ['P-06c'], ['P-06b'], 'edited'])
  assert.equal(fam('merciful').records.find((r) => r.slot === 'E-05').keep, 'cut')
})

test('Elementalist sittings merge: a keep beats an unticked CUT, M-10 stays cut', () => {
  const el = fam('elementalist').records
  assert.equal(el.find((r) => r.slot === 'E-01').kept, 'E-01b')
  assert.equal(el.find((r) => r.slot === 'M-10').keep, 'cut')
  assert.equal(el.filter((r) => r.keep === 'cut').length, 1)
  assert.ok(fam('defender').general[0].text.includes('REFLECT'))
})

test('Session 0 rulings are exported per family', () => {
  for (const f of all) assert.ok(f.rulings.length > 200, f.family)
  assert.match(fam('defender').rulings, /turtle with spikes/)
  assert.match(fam('blood-price').rulings, /Blood Price/)
})

test('A2: no colour, job or name on any record or candidate, on all four families', () => {
  const banned = ['color', 'colour', 'job', 'name']
  for (const r of records) {
    for (const k of banned) assert.ok(!(k in r), `${r.family} ${r.slot} has ${k}`)
    for (const c of r.candidates) for (const k of banned) assert.ok(!(k in c), `${r.family} ${c.id} has ${k}`)
    assert.ok(!/\((red|blue|purple)\)/.test(JSON.stringify(r)), `${r.family} ${r.slot} carries a colour`)
  }
})

test('A2: the two families voted before CL1 (Blood Price, Elementalist) carry none', () => {
  for (const name of ['blood-price', 'elementalist']) {
    for (const r of fam(name).records) {
      assert.deepEqual(Object.keys(r).sort(), ['alsoKept', 'candidates', 'cuts', 'family', 'keep', 'kept', 'keptOffPage', 'liked', 'note', 'pitch', 'reason', 'slot', 'subLane'].sort())
      for (const c of r.candidates) assert.deepEqual(Object.keys(c).sort(), ['free', 'id', 'paid', 'type', 'why'])
    }
  }
})

test('A2: a colour, job or name field on a CARDS entry is dropped on read', () => {
  const root = scratch({
    file: 'rehearsal-elementalist.ballot.html',
    from: "{ id: 'P-01a', type: 'Attack',",
    to: "{ id: 'P-01a', color: 'red', job: 'x', name: 'Ember', type: 'Attack',",
  })
  try {
    const c = loadFamily('elementalist', root).records[0].candidates[0]
    assert.deepEqual(Object.keys(c).sort(), ['free', 'id', 'paid', 'type', 'why'])
  } finally {
    rmSync(root, { recursive: true })
  }
})

test('A1: a malformed verdict line fails, naming file and line', () => {
  failsWith(
    { file: 'rehearsal-defender.md', from: 'P-02: KEEP P-02b (blue)', to: 'P-02: KEPT P-02b (blue)' },
    'defender',
    /rehearsal-defender\.md:\d+: cannot read verdict line/,
  )
})

test('A1: a kept or cut id with no CARDS entry fails', () => {
  failsWith(
    { file: 'rehearsal-defender.md', from: 'cut: P-01b, P-01c', to: 'cut: P-01b, P-01z' },
    'defender',
    /rehearsal-defender\.md:\d+: P-01z has no CARDS entry/,
  )
  failsWith(
    { file: 'rehearsal-blood-price.md', from: 'P-01a, P-02a', to: 'P-01q, P-02a' },
    'blood-price',
    /rehearsal-blood-price\.md:\d+: P-01q has no CARDS entry/,
  )
})

test('A1: a CARDS entry it cannot read fails, naming the page and line', () => {
  failsWith(
    { file: 'rehearsal-defender.ballot.html', from: "why: 'Reads the spikes\\' size.'", to: "why: ''" },
    'defender',
    /rehearsal-defender\.ballot\.html:\d+: CARDS entry P-01a has no why/,
  )
})

test('a header that disagrees with the lines, or a slot with no verdict, fails', () => {
  failsWith({ file: 'rehearsal-defender.md', from: 'kept 29 of 90', to: 'kept 28 of 90' }, 'defender', /says kept 28/)
  failsWith({ file: 'rehearsal-merciful.md', from: 'M-01: KEEP M-01b | cut: M-01a, M-01c\n', to: '' }, 'merciful', /says kept 29 but its lines keep 28/)
  failsWith(
    { file: 'rehearsal-merciful.md', from: 'kept 29 of 90\n-- Payoff --\nP-01: KEEP P-01a | cut: P-01b, P-01c\n', to: 'kept 28 of 90\n-- Payoff --\n' },
    'merciful',
    /no verdict for slot P-01/,
  )
})

test('the split is by family: the rotation yields four held-out families', () => {
  const held = [...rotation(records)]
  assert.deepEqual(held.map((s) => s.heldOut), FAMILIES)
  for (const s of held) {
    assert.equal(s.test.length, 30)
    assert.equal(s.train.length, 90)
    assert.ok(s.test.every((r) => r.family === s.heldOut))
    assert.ok(s.train.every((r) => r.family !== s.heldOut))
  }
  assert.throws(() => splitByFamily(records, 'nobody'), /no records/)
})

test('counts per family (clean, edited, redrawn, cut)', () => {
  const by = Object.fromEntries(summarize(all).map((r) => [r.family, r]))
  assert.deepEqual([by['blood-price'].clean, by['blood-price'].edited], [30, 0])
  assert.deepEqual([by.elementalist.clean, by.elementalist.edited, by.elementalist.cut], [9, 20, 1])
  assert.deepEqual([by.defender.clean, by.defender.edited, by.defender.cut], [11, 18, 1])
  assert.deepEqual([by.merciful.clean, by.merciful.edited, by.merciful.cut], [18, 10, 2])
})

test('A11: a liked list and a reason read off the line; a reason alone leaves the keep clean', () => {
  const both = parseCardVerdictLine('P-01: KEEP P-01a | cut: P-01b, P-01c | liked: P-01b | reason: cleanest trigger')
  assert.deepEqual([both.kept, both.cuts, both.liked, both.reason, both.note], ['P-01a', ['P-01b', 'P-01c'], ['P-01b'], 'cleanest trigger', ''])
  const all3 = parseCardVerdictLine('P-01: KEEP P-01a | cut: P-01b, P-01c | liked: P-01b, P-01c | reason: the PAID jump feels right | note: No max')
  assert.deepEqual([all3.liked, all3.reason, all3.note], [['P-01b', 'P-01c'], 'the PAID jump feels right', 'No max'])
  const merge = parseCardVerdictLine('P-06: MERGE P-06a + P-06c | cut: P-06b | liked: P-06b | reason: both')
  assert.deepEqual([merge.alsoKept, merge.liked, merge.reason], [['P-06c'], ['P-06b'], 'both'])
  const cutSlot = parseCardVerdictLine('E-05: CUT slot | liked: E-05a')
  assert.deepEqual([cutSlot.kind, cutSlot.liked, cutSlot.reason], ['CUT', ['E-05a'], ''])
  const plain = parseCardVerdictLine('P-01: KEEP P-01a | cut: P-01b, P-01c')
  assert.deepEqual([plain.liked, plain.reason], [[], ''])
  // text that merely looks like a segment, inside a note, is the note
  const inNote = parseCardVerdictLine('P-01: KEEP P-01a | cut: P-01b, P-01c | note: try | liked: P-01b')
  assert.deepEqual([inNote.liked, inNote.reason, inNote.note], [[], '', 'try | liked: P-01b'])
  assert.throws(() => parseCardVerdictLine('P-01: KEEP P-01a | cut: P-01b | reason: x | liked: P-01c'), /cannot read verdict line/)
})

test('A11: a ledger line with liked and reason loads as one liked id and a clean keep with its reason', () => {
  const root = scratch({
    file: 'rehearsal-merciful.md',
    from: 'P-01: KEEP P-01a | cut: P-01b, P-01c\n',
    to: 'P-01: KEEP P-01a | cut: P-01b, P-01c | liked: P-01b | reason: cleanest trigger\n',
  })
  try {
    const r = loadFamily('merciful', root).records.find((x) => x.slot === 'P-01')
    assert.deepEqual([r.kept, r.liked, r.reason, r.keep, r.note], ['P-01a', ['P-01b'], 'cleanest trigger', 'clean', ''])
    assert.deepEqual(r.cuts, ['P-01b', 'P-01c'])
  } finally {
    rmSync(root, { recursive: true })
  }
})

test('A11: a liked id of another slot, or one that is also the keep, fails', () => {
  failsWith(
    { file: 'rehearsal-merciful.md', from: 'P-01: KEEP P-01a | cut: P-01b, P-01c\n', to: 'P-01: KEEP P-01a | cut: P-01b, P-01c | liked: P-02b\n' },
    'merciful',
    /liked P-02b is not a candidate of P-01/,
  )
  failsWith(
    { file: 'rehearsal-merciful.md', from: 'P-01: KEEP P-01a | cut: P-01b, P-01c\n', to: 'P-01: KEEP P-01a | cut: P-01b, P-01c | liked: P-01a\n' },
    'merciful',
    /P-01a is both kept and liked/,
  )
})

test('A11: every existing ledger reads unchanged, with no liked mark and no reason', () => {
  for (const r of records) {
    assert.deepEqual(r.liked, [], `${r.family} ${r.slot}`)
    assert.equal(r.reason, '', `${r.family} ${r.slot}`)
  }
  assert.equal(records.length, 120)
})

test('a paste that also votes the rest of the lane reads the same thirty cards', () => {
  const line = readFileSync('plan/ballots/rehearsal-merciful.md', 'utf8').split('\n').find((l) => l.startsWith('P-01: KEEP '))
  const lane = [
    '-- Relics --',
    'R-01: KEEP R-01c | cut: R-01a, R-01b, R-01d, R-01e | note: cost 4',
    'G-01: USE G-01b, for R-01',
    '-- Weapon + armor --',
    'W-01: MERGE W-01a + W-01b | cut: W-01c, W-01d, W-01e',
    'A-01: CUT slot',
    '-- Icon --',
    'I-01: KEEP I-01c | cut: I-01a, I-01b, I-01d, I-01e',
    '-- Image prompt --',
    'G-00: IMAGE PROMPT yes, 30 images, 6 each of R-01, R-02, R-03, W-01, A-01',
  ]
  const root = scratch({ file: 'rehearsal-merciful.md', from: line, to: [line, ...lane].join('\n') })
  try {
    assert.deepEqual(loadFamily('merciful', root).records, fam('merciful').records)
  } finally {
    rmSync(root, { recursive: true })
  }
})
