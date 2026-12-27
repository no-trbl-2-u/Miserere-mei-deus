// guard-test: the seven marked scripts are all named in the deviations list today; this pins that the next one cannot land unlisted.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Scripts a kit sync can overwrite: every file in the two kit folders, plus two single files. */
export function kitScripts(dir = root) {
  const out = []
  for (const folder of ['scripts/plan', 'scripts/cloud']) {
    const abs = path.join(dir, folder)
    if (!fs.existsSync(abs)) continue
    for (const f of fs.readdirSync(abs)) if (f.endsWith('.mjs') && !f.endsWith('.test.mjs')) out.push(`${folder}/${f}`)
  }
  for (const f of ['scripts/claims.mjs', 'scripts/plan-check.mjs']) if (fs.existsSync(path.join(dir, f))) out.push(f)
  return out
}

/** The marked scripts the deviations list names by neither path nor file name. */
export function unlisted(dir, deviations) {
  return kitScripts(dir).filter((rel) => {
    if (!/\/\/ Miserere:/.test(fs.readFileSync(path.join(dir, rel), 'utf8'))) return false
    return !deviations.includes(rel) && !deviations.includes(path.basename(rel))
  })
}

test('every kit script with a // Miserere: line is named in docs/nexus-deviations.md', () => {
  const deviations = fs.readFileSync(path.join(root, 'docs/nexus-deviations.md'), 'utf8')
  assert.deepEqual(unlisted(root, deviations), [])
})

test('the seven marked scripts are found', () => {
  const marked = kitScripts().filter((rel) => /\/\/ Miserere:/.test(fs.readFileSync(path.join(root, rel), 'utf8')))
  assert.ok(marked.length >= 7, marked.join(', '))
})

test('a deviations list with every claims.mjs mention removed fails', () => {
  const deviations = fs.readFileSync(path.join(root, 'docs/nexus-deviations.md'), 'utf8').replaceAll('claims.mjs', 'x')
  assert.deepEqual(unlisted(root, deviations), ['scripts/claims.mjs'])
})

test('the settled view\'s footgun check has its own deviations row', () => {
  const rows = fs.readFileSync(path.join(root, 'docs/nexus-deviations.md'), 'utf8').split('\n')
  const row = rows.find((l) => l.startsWith('| settle: the settled view refuses a footgun line'))
  assert.ok(row, 'no row for the settled view\'s footgun check')
  assert.match(row, /scripts\/plan\/settled\.mjs/)
  assert.match(row, /footgunsRefusal/)
})
