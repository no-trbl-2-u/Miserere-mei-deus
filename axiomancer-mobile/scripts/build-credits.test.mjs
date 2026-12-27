// The credits sheet's data: current, complete for every licence that asks for
// credit, and built by walking the tree rather than from a list of files.
//
//   node --test axiomancer-mobile/scripts/build-credits.test.mjs

import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { MOBILE, asksForCredit, buildCredits, isStale, provenanceFiles, records } from './build-credits.mjs'

/** Records of a tree whose licence asks for credit and that no line was built from. */
function uncredited(root, lines) {
  return provenanceFiles(root).filter(
    (file) =>
      records(root, file).some((entry) => asksForCredit(String(entry.license))) &&
      !lines.some((line) => line.from.includes(file)),
  )
}

/** A copy of everything the generator reads, small enough to edit. */
function scratchTree() {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'credits-'))
  const root = path.join(repo, 'axiomancer-mobile')
  const put = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    fs.writeFileSync(path.join(root, file), text)
  }
  put('components/icons/LICENSE-game-icons.txt', '- Lorc, http://example.test\n\nPlease, include a mention "Icons made by {author}" in your derivative work.\n')
  put('components/icons/game-icon-paths.ts', "{ source: 'lorc/cog' }\n")
  put('theme/fontFaces.ts', '')
  put('assets/images/maps/provenance.json', JSON.stringify([{ license: 'Public domain', artist: 'A Painter', covers: ['a.webp'] }]))
  return { repo, root, put }
}

test('the committed data module matches the records in the tree', () => {
  assert.equal(isStale(), false, 'run node scripts/build-credits.mjs')
})

test('every record whose licence asks for credit has a line', () => {
  assert.deepEqual(uncredited(MOBILE, buildCredits()), [])
})

test('a credit-asking record with no line is caught', () => {
  const { repo, root, put } = scratchTree()
  try {
    const before = buildCredits(root)
    put('assets/audio/provenance.json', JSON.stringify([{ license: 'CC BY 4.0', author: 'A Player', covers: ['bell.mp3'] }]))
    assert.deepEqual(uncredited(root, before), ['assets/audio/provenance.json'])
  } finally {
    fs.rmSync(repo, { recursive: true, force: true })
  }
})

test('a new record is picked up by itself and makes the data module stale', () => {
  const { repo, root, put } = scratchTree()
  try {
    put('state/presenters/credits.generated.ts', '')
    put('assets/audio/bell.provenance.json', JSON.stringify({ license: 'CC BY 4.0', author: 'A Player', tool: 'none', covers: ['bell-toll.mp3'] }))
    const music = buildCredits(root).filter((line) => line.group === 'music')
    assert.deepEqual(music.map((l) => [l.creator, l.licence, l.use]), [['A Player', 'CC BY 4.0', 'bell toll']])
    assert.equal(isStale(root), true)
  } finally {
    fs.rmSync(repo, { recursive: true, force: true })
  }
})

test('a pack is not a second creator beside its author', () => {
  const { repo, root, put } = scratchTree()
  try {
    put('assets/audio/provenance.json', JSON.stringify([{ license: 'CC0 1.0', author: 'A Player', pack: 'A Pack', covers: ['die.mp3'] }]))
    const music = buildCredits(root).filter((line) => line.group === 'music')
    assert.deepEqual(music.map((l) => [l.creator, l.licence]), [['A Player', 'CC0']])
  } finally {
    fs.rmSync(repo, { recursive: true, force: true })
  }
})

test('machine-made work is listed with the tool its record names', () => {
  const { repo, root, put } = scratchTree()
  try {
    put('assets/images/cards/provenance.json', JSON.stringify({ license: 'open source', tool: 'ChatGPT image generation', covers: ['x.webp'] }))
    const line = buildCredits(root).find((l) => l.use === 'card paintings')
    assert.equal(line.creator, 'Machine-generated with ChatGPT image generation')
  } finally {
    fs.rmSync(repo, { recursive: true, force: true })
  }
})

test('the icons line is the licence file sentence with the artists in it', () => {
  const icons = buildCredits().filter((line) => line.group === 'icons')
  const licence = fs.readFileSync(path.join(MOBILE, 'components/icons/LICENSE-game-icons.txt'), 'utf-8')
  const sentence = /include a mention "([^"]*)"/.exec(licence)[1]
  assert.equal(sentence, 'Icons made by {author}')
  const by = icons.find((l) => l.licence === 'CC BY 3.0')
  assert.equal(by.creator, sentence.replace('{author}', 'Delapouite, Lorc, Sbed, Skoll'))
})

test('no line carries two licences, and the icons and the lettering each have their own', () => {
  const lines = buildCredits()
  assert.deepEqual(lines.filter((l) => /;/.test(l.licence)).map((l) => l.licence), [])
  const icon = lines.find((l) => l.from.includes('assets/images/icon.provenance.json'))
  assert.deepEqual([icon.creator, icon.licence], ['Gustave Doré', 'Public domain'])
  assert.match(icon.use, /the app icon/)
  const lettering = lines.find((l) => l.from.includes('assets/images/splash-icon.provenance.json'))
  assert.equal(lettering.licence, 'SIL Open Font License 1.1')
  assert.match(lettering.use, /Uncial Antiqua/)
})

test('the theme and the fight track share one line, with the free plan in it', () => {
  const suno = buildCredits().filter((l) => /Suno/.test(l.creator))
  assert.deepEqual(suno.map((l) => [l.licence, l.use]), [['Suno free plan: non-commercial use only', 'combat track, miserere theme']])
})
