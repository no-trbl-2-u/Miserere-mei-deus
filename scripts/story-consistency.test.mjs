// scripts/story-consistency.test.mjs — the consistency list against the game (spec 177, A31).
//
// `plan/ballots/story-consistency.md` lists the lines that contradict The Carried Light, one
// row each: the line as it stands (`Old`), the source file that holds it (`Where`), what it
// contradicts, its fix and its status. This test reads the list and the sources:
//
//   open   every Old string is still in its Where file (the list has not drifted from the game)
//   fixed  no Old string is left in its Where file, and the row quotes its New line
//
//   node --test scripts/story-consistency.test.mjs

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const LEDGER = 'plan/ballots/story-consistency.md'

const read = (rel) => readFileSync(join(ROOT, rel), 'utf8')

/** The rows of the list: id, title, where (a path), old (strings), and the single-line fields. */
export function parseRows(text) {
  const body = text.split('\n## Rows\n')[1] ?? ''
  return body
    .split(/\n### /)
    .slice(1)
    .map((block) => {
      const lines = block.split('\n')
      const head = lines[0]
      const id = head.match(/^SC-\d+/)?.[0] ?? head
      const field = (name) => {
        const line = lines.find((l) => l.startsWith(`- **${name}:**`))
        return line === undefined ? undefined : line.slice(`- **${name}:**`.length).trim()
      }
      const oldAt = lines.findIndex((l) => l.startsWith('- **Old:**'))
      const old = []
      for (let i = oldAt + 1; oldAt >= 0 && /^ {2}- /.test(lines[i] ?? ''); i++) {
        const quoted = lines[i].match(/^ {2}- `(.+)`$/)
        old.push(quoted ? quoted[1] : null)
      }
      return {
        id,
        where: field('Where')?.match(/`([^`]+)`/)?.[1],
        old,
        oldHeader: oldAt >= 0,
        contradicts: field('Contradicts'),
        fix: field('Fix'),
        replacement: field('New'),
        status: field('Status'),
      }
    })
}

/** Every problem the rows have against the sources; `source` maps a path to its text. */
export function problems(rows, source) {
  const out = []
  const seen = new Set()
  for (const row of rows) {
    const at = row.id
    if (!/^SC-\d+$/.test(at)) out.push(`${at}: the heading is not "SC-<n> · <title>"`)
    if (seen.has(at)) out.push(`${at}: the id is used twice`)
    seen.add(at)
    if (!row.where) out.push(`${at}: no Where path`)
    if (!row.oldHeader || row.old.length === 0) out.push(`${at}: no Old line`)
    if (row.old.includes(null)) out.push(`${at}: an Old bullet is not one backticked string`)
    if (!row.contradicts) out.push(`${at}: Contradicts is empty`)
    if (!row.fix) out.push(`${at}: Fix is empty`)
    if (row.status !== 'open' && row.status !== 'fixed') {
      out.push(`${at}: Status is "${row.status}", not open or fixed`)
      continue
    }
    if (!row.where) continue
    let text
    try {
      text = source(row.where)
    } catch {
      out.push(`${at}: Where ${row.where} cannot be read`)
      continue
    }
    for (const line of row.old.filter((l) => l !== null)) {
      const found = text.includes(line)
      if (row.status === 'open' && !found) {
        out.push(`${at}: open, but its old text is gone from ${row.where}: ${line}`)
      }
      if (row.status === 'fixed' && found) {
        out.push(`${at}: fixed, but its old text is still in ${row.where}: ${line}`)
      }
    }
    if (row.status === 'fixed' && !row.replacement) out.push(`${at}: fixed, but New quotes no line`)
  }
  return out
}

const ledger = () => parseRows(read(LEDGER))

test('the list holds the fifteen contradictions, numbered with no gap', () => {
  const ids = ledger().map((r) => r.id)
  assert.ok(ids.length >= 15)
  assert.deepEqual(ids, ids.map((_, i) => `SC-${String(i + 1).padStart(2, '0')}`))
})

test('every row is well formed and agrees with the game', () => {
  assert.deepEqual(problems(ledger(), read), [])
})

const CANON = 'axiomancer-mechanics/content/story/canon'
const CANON_FILES = ['README.md', 'act1-ending.md', 'open.md', 'people.md', 'places.md', 'the-lamp.md', 'timeline.md']

test('the seven canon files exist with text, and the canon README lists the other six', () => {
  for (const file of CANON_FILES) assert.ok(read(`${CANON}/${file}`).trim().length > 0, `${file} is empty`)
  const readme = read(`${CANON}/README.md`)
  for (const file of CANON_FILES.slice(1)) assert.ok(readme.includes(`\n| \`${file}\` |`), `README.md has no row for ${file}`)
})

/** A synthetic row and its source, so these cases hold whichever real rows are open or fixed. */
const fixture = { id: 'SC-01', where: 'a/b.ts', old: ['the old line'], oldHeader: true, contradicts: 'a ruling', fix: 'a rewrite', replacement: '`a new line`', status: 'open' }
const sourceWith = (text) => () => text

test('a row marked fixed fails while its old text is still in the source', () => {
  const found = problems([{ ...fixture, status: 'fixed' }], sourceWith('has the old line in it'))
  assert.equal(found.length, 1)
  assert.match(found[0], /^SC-01: fixed, but its old text is still in /)
})

test('a row marked fixed with no new line fails', () => {
  const found = problems([{ ...fixture, status: 'fixed', replacement: undefined }], sourceWith('none of it'))
  assert.deepEqual(found, ['SC-01: fixed, but New quotes no line'])
})

test('a row marked open fails when its old text has gone from the source', () => {
  const found = problems([fixture], sourceWith('none of it'))
  assert.equal(found.length, 1)
  assert.match(found[0], /^SC-01: open, but its old text is gone/)
})

test('a row with a bad status, a missing field or a repeated id fails', () => {
  const [first] = ledger()
  assert.match(problems([{ ...first, status: 'maybe' }], read)[0], /not open or fixed/)
  assert.match(problems([{ ...first, fix: undefined }], read)[0], /Fix is empty/)
  assert.match(problems([first, first], read).join('\n'), /the id is used twice/)
  assert.match(problems([{ ...first, where: 'no/such/file.ts' }], read)[0], /cannot be read/)
})

test('the parser reads a row from fixture text', () => {
  const text = [
    '## Rows',
    '',
    '### SC-01 · A line',
    '',
    '- **Where:** `a/b.ts` (node)',
    '- **Old:**',
    '  - `one line`',
    '  - `another line`',
    '- **Contradicts:** a ruling',
    '- **Fix:** a rewrite',
    '- **New:** `the new line`',
    '- **Status:** fixed',
  ].join('\n')
  const [row] = parseRows(`\n${text}\n`)
  assert.deepEqual(
    { id: row.id, where: row.where, old: row.old, status: row.status, replacement: row.replacement },
    { id: 'SC-01', where: 'a/b.ts', old: ['one line', 'another line'], status: 'fixed', replacement: '`the new line`' },
  )
  assert.deepEqual(problems([row], () => 'text with none of it'), [])
  assert.match(problems([row], () => 'has one line in it')[0], /fixed, but its old text is still in/)
})
