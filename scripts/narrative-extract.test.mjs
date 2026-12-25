import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { extractFile, extractAll, missingFrom, normalise } from './narrative-extract.mjs'

const fixture = (src) => {
  const root = mkdtempSync(join(tmpdir(), 'narrative-extract-'))
  mkdirSync(join(root, 'x'), { recursive: true })
  writeFileSync(join(root, 'x/a.ts'), src)
  return root
}

test('keeps prose and naming fields, drops ids, errors and foe moves', () => {
  const root = fixture(`
    import { y } from './some module path here'
    export const T = { 'bw-h4': { place: 'The Quay', note: 'The water is cold here tonight.' } }
    export const Foe = createEnemy({ id: 'enemy-crab', name: 'Quay Crab', description: 'It eats what the town throws over.', moves: [{ name: 'Snip', text: 'Deal three damage now.' }] })
    const k = 'enemy-crab'
    if (x === 'a long compared string value') throw new Error('this should never be shown')
    const line = \`You come to \${place} in the dark.\`
  `)
  const got = extractFile('x/a.ts', root)
  const texts = got.map((s) => s.text)
  assert.deepEqual(texts, ['The Quay', 'The water is cold here tonight.', 'Quay Crab', 'It eats what the town throws over.', 'You come to {place} in the dark.'])
  const quay = got.find((s) => s.text === 'The Quay')
  assert.equal(quay.nodeId, 'bw-h4')
  assert.equal(quay.mapId, 'breakwater')
  assert.equal(got.find((s) => s.text === 'Quay Crab').enemySlug, 'enemy-crab')
})

test('the check finds a missing line and tolerates wrapping and escapes', () => {
  const strings = [{ text: 'The tide goes round it and not through.' }, { text: 'Never written down.' }]
  const md = '- The tide goes round it\n  and not through\\.'
  assert.deepEqual(missingFrom(md, strings).map((s) => s.text), ['Never written down.'])
  assert.deepEqual(missingFrom(md.replace('round', 'around'), strings).map((s) => s.text), strings.map((s) => s.text), 'an altered line is missing')
  assert.equal(normalise('a \\*b\\*  c'), 'a *b* c')
})

test('--check exits 0 on a file holding every string and 1 on one that lacks a line', () => {
  const root = fileURLToPath(new URL('..', import.meta.url))
  const dir = mkdtempSync(join(tmpdir(), 'narrative-check-'))
  const check = (lines) => {
    const file = join(dir, 'narrative.md')
    writeFileSync(file, lines.join('\n'))
    return spawnSync(process.execPath, [join(root, 'scripts/narrative-extract.mjs'), '--check', relative(root, file)], { encoding: 'utf8' })
  }
  const texts = extractAll().map((s) => s.text)
  const whole = check(texts)
  assert.equal(whole.status, 0, whole.stdout.slice(-2000) + whole.stderr)
  const short = check(texts.slice(1))
  assert.equal(short.status, 1, short.stdout.slice(-2000) + short.stderr)
  assert.match(short.stdout, /^missing {2}/m)
})

test('the real tree yields lines from every narrative surface family', () => {
  const all = extractAll()
  for (const f of ['enemy.library.ts', 'MapEvents/content.ts', 'arrival-lines.ts', 'story-beats.ts', 'breakwater.layout.ts', 'narration.copy.ts']) {
    assert.ok(all.some((s) => s.file.endsWith(f)), `no lines from ${f}`)
  }
  assert.ok(!all.some((s) => /\[content\]/.test(s.text)), 'a placeholder reached the extract')
})
