// Writes `state/presenters/credits.generated.ts`, the lines of the Settings
// credits sheet, from the records already in the tree. Nothing here is a list of
// assets: every provenance file under `assets/` is found by walking it.
//
//   node scripts/build-credits.mjs           # rewrite the data module
//   node scripts/build-credits.mjs --check   # fail when it is stale
//
// Sources:
//   Icons  components/icons/LICENSE-game-icons.txt, credited per artist prefix
//          in game-icon-paths.ts
//   Art    every provenance file under assets/, outside assets/audio
//   Music  every provenance file under assets/audio
//   Fonts  the @expo-google-fonts imports in theme/fontFaces.ts and each
//          package's LICENSE_FONT
// docs/licences/*.md supply the artist of a record that cites one.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const OUTPUT = 'state/presenters/credits.generated.ts'
export const GROUPS = ['icons', 'art', 'music', 'fonts']

const read = (file) => fs.readFileSync(file, 'utf-8')
const posix = (p) => p.split(path.sep).join('/')

/** What a directory under assets/images holds, in the player's words. */
const SURFACES = {
  cards: 'card paintings',
  combat: 'fight backdrops',
  cutscenes: 'cutscenes',
  enemies: 'foes',
  experience: 'screen frames and buttons',
  givers: 'quest givers',
  items: 'items',
  keepers: 'keepers',
  labyrinth: 'the labyrinth',
  'map-fog': 'map fog',
  maps: 'maps',
  portraits: 'character portraits',
  screens: 'screen backgrounds',
  slate: 'stone panels and buttons',
  splatter: 'ink splatters',
  title: 'the title screen',
  travel: 'travel scenes',
  treasure: 'treasure scenes',
  icon: 'the app icon',
  'splash-icon': 'the launch screen lettering in Grenze Gotisch',
  body: 'figure drawings',
  heart: 'figure drawings',
}

/** First match wins. */
const GENERATORS = [
  [/suno/i, 'Suno'],
  [/chatgpt/i, 'ChatGPT image generation'],
  [/imagegen/i, 'OpenAI ImageGen'],
  [/built-in image generator/i, 'a built-in image generator'],
  [/meshy/i, 'Meshy'],
  [/cursor-agent/i, 'cursor-agent'],
]

export function asksForCredit(licence) {
  return /CC[- ]?BY|creative commons|attribution|\bOFL\b|open font|\bMIT\b|apache/i.test(licence)
}

function licenceName(raw) {
  if (/unresolved/i.test(raw)) return 'Licence not recorded'
  if (/^as the source/i.test(raw)) return 'Same as its source'
  const names = []
  if (/public domain/i.test(raw)) names.push('Public domain')
  if (/CC0/i.test(raw)) names.push('CC0')
  if (/open font|\bOFL\b/i.test(raw)) names.push('SIL Open Font License 1.1')
  if (/javardry/i.test(raw)) names.push('torio free material grant')
  // Two licences in one record say which part each covers, so keep the record's own words.
  if (/public domain/i.test(raw) && names.length > 1) return raw.trim()
  if (names.length > 0) return names.join('; ')
  return /open[- ]source/i.test(raw) ? 'Open source' : raw.trim()
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })
}

export function provenanceFiles(root) {
  return walk(path.join(root, 'assets'))
    .filter((file) => /(^|\.)provenance\.json$/.test(path.basename(file)))
    .map((file) => posix(path.relative(root, file)))
    .sort()
}

/** Every record of one provenance file, without the ones that cover nothing. */
export function records(root, file) {
  const parsed = JSON.parse(read(path.join(root, file)))
  return (Array.isArray(parsed) ? parsed : [parsed]).filter(
    (entry) =>
      !(Array.isArray(entry.covers) && entry.covers.length === 0) && !/^n\/a\b/i.test(String(entry.license)),
  )
}

/** Every string under `key`, at any depth (a record may nest its source plate). */
function valuesOf(node, key, out = []) {
  if (node === null || typeof node !== 'object') return out
  for (const [name, value] of Object.entries(node)) {
    if (name === key && typeof value === 'string') out.push(value)
    else valuesOf(value, key, out)
  }
  return out
}

function licenceRecords(root) {
  const dir = path.join(root, '..', 'docs', 'licences')
  if (!fs.existsSync(dir)) return []
  return walk(dir)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .flatMap((file) => {
      const artist = /\*\*Artist:\*\*\s*(.+)/.exec(read(file))?.[1].trim()
      return artist ? [{ name: path.basename(file), artist }] : []
    })
}

const cleanName = (name) =>
  name.replace(/\s*\([^)]*(\d|died)[^)]*\)/g, '').split(',')[0].trim()

function creators(entry, licences) {
  const out = new Set()
  // A pack is named only when the record names no person.
  const people = ['artist', 'author'].flatMap((key) => valuesOf(entry, key))
  const named = people.length > 0 ? people : valuesOf(entry, 'pack')
  for (const raw of named) {
    if (/machine-generated|^T\b|^as the source/i.test(raw)) continue
    out.add(cleanName(raw))
  }
  const text = JSON.stringify(entry)
  for (const record of licences) {
    if (!text.includes(record.name)) continue
    // The record's own spelling stands in for any spelling of the same artist.
    for (const name of out) if (record.artist.startsWith(name.split(' ')[0])) out.delete(name)
    out.add(record.artist)
  }
  if (/torio javardry/i.test(text)) {
    const torio = licences.find((record) => /torio/i.test(record.name))
    if (torio) {
      for (const name of out) if (/^torio/i.test(name)) out.delete(name)
      out.add(torio.artist)
    }
  }
  // Only the fields that say who or what made it: a source note may mention a tool in passing.
  const made = ['tool', 'model', 'generated_by', 'artist']
    .flatMap((key) => valuesOf(entry, key))
    .filter((value) => !/^none\b/i.test(value))
    .join(' | ')
  const generator = GENERATORS.find(([pattern]) => pattern.test(made))
  if (generator) out.add(`Machine-generated with ${generator[1]}`)
  if (out.size === 0) {
    const supplied = /^(owner|user-supplied)/i.test(String(entry.generated_by)) || named.some((n) => /^T\b/.test(n))
    out.add(supplied ? "Supplied by the game's maker" : 'Made for this game')
  }
  return [...out]
}

function surfaceOf(file) {
  const parts = file.split('/')
  if (parts[1] === 'audio') return null
  const own = parts.length === 3 ? parts[2].split('.')[0] : parts[2]
  return SURFACES[own] ?? own.replace(/-/g, ' ')
}

const trackNames = (entry) =>
  (Array.isArray(entry.covers) ? entry.covers : [])
    .map((name) => path.basename(String(name).split(/\s+/)[0]).replace(/\.\w+$/, '').replace(/[-_]+/g, ' '))

function assetLines(root) {
  const licences = licenceRecords(root)
  const lines = []
  for (const file of provenanceFiles(root)) {
    const group = file.startsWith('assets/audio/') ? 'music' : 'art'
    for (const entry of records(root, file)) {
      const uses = group === 'music' ? trackNames(entry) : [surfaceOf(file)]
      for (const creator of creators(entry, licences)) {
        lines.push({ group, creator, licence: licenceName(String(entry.license ?? 'UNRESOLVED')), uses, from: file })
      }
    }
  }
  return lines
}

function iconLines(root) {
  const licenceFile = 'components/icons/LICENSE-game-icons.txt'
  const licence = read(path.join(root, licenceFile))
  const template = /include a mention "([^"]*\{author\}[^"]*)"/.exec(licence)?.[1]
  if (!template) throw new Error(`${licenceFile}: no attribution text found`)
  const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const authors = new Map(
    [...licence.matchAll(/^- ([^,\n]+?)(?:,.*?)?( - CC0)?\s*$/gm)].map((m) => {
      const name = m[1].replace(/ - CC0$/, '').trim()
      return [slug(name), { name, cc0: / - CC0\s*$/.test(m[0]) }]
    }),
  )
  const paths = read(path.join(root, 'components/icons/game-icon-paths.ts'))
  const used = [...new Set([...paths.matchAll(/source: '([^'/]+)\//g)].map((m) => m[1]))].sort()
  const found = used.map((key) => {
    const author = authors.get(key)
    if (!author) throw new Error(`${licenceFile} names no artist for "${key}"`)
    return author
  })
  const by = found.filter((a) => !a.cc0).map((a) => a.name)
  const free = found.filter((a) => a.cc0).map((a) => a.name)
  const line = (names, name) => ({
    group: 'icons',
    creator: template.replace('{author}', names.join(', ')),
    licence: name,
    uses: ['icons, from game-icons.net'],
    from: licenceFile,
  })
  return [...(by.length ? [line(by, 'CC BY 3.0')] : []), ...(free.length ? [line(free, 'CC0')] : [])]
}

function packageDir(root, name) {
  for (let dir = root; dir !== path.dirname(dir); dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'node_modules', name)
    if (fs.existsSync(candidate)) return candidate
  }
  throw new Error(`${name} is not installed`)
}

function fontLines(root) {
  const faces = read(path.join(root, 'theme/fontFaces.ts'))
  const packages = [...new Set([...faces.matchAll(/from '(@expo-google-fonts\/[^/']+)/g)].map((m) => m[1]))].sort()
  return packages.map((name) => {
    const dir = packageDir(root, name)
    const licence = read(path.join(dir, 'LICENSE_FONT'))
    const holder = /^Copyright(?:\s*\(c\))?\s*[\d-]+,?\s*(?:by\s+)?(.+)$/im.exec(licence)?.[1]
    if (!holder) throw new Error(`${name}: no copyright line in LICENSE_FONT`)
    if (!/SIL Open Font License,?\s+Version 1\.1/i.test(licence)) throw new Error(`${name}: unknown font licence`)
    const family = JSON.parse(read(path.join(dir, 'metadata.json'))).family
    return {
      group: 'fonts',
      creator: holder.split(/\s*[(,]/)[0].trim(),
      licence: 'SIL Open Font License 1.1',
      uses: [`the ${family} typeface`],
      from: 'theme/fontFaces.ts',
    }
  })
}

const sorted = (values) => [...new Set(values)].sort()

/** One line per group, creator and licence, in the sheet's order. */
export function buildCredits(root = MOBILE) {
  const merged = new Map()
  for (const { group, creator, licence, uses, from } of [...iconLines(root), ...assetLines(root), ...fontLines(root)]) {
    const key = [GROUPS.indexOf(group), creator, licence].join('\u0000')
    const line = merged.get(key) ?? { group, creator, licence, uses: [], from: [] }
    line.uses.push(...uses)
    line.from.push(from)
    merged.set(key, line)
  }
  return [...merged.keys()].sort().map((key) => {
    const { group, creator, licence, uses, from } = merged.get(key)
    return { group, creator, licence, use: sorted(uses).join(', '), from: sorted(from) }
  })
}

export function render(lines) {
  return [
    '// GENERATED by scripts/build-credits.mjs. Do not edit; run that script.',
    '',
    'export interface CreditLine {',
    `  readonly group: ${GROUPS.map((g) => `'${g}'`).join(' | ')};`,
    '  readonly creator: string;',
    '  readonly licence: string;',
    '  readonly use: string;',
    '  /** The records the line was built from. */',
    '  readonly from: readonly string[];',
    '}',
    '',
    'export const CREDIT_LINES: readonly CreditLine[] = [',
    ...lines.map((line) => `  ${JSON.stringify(line)},`),
    '];',
    '',
  ].join('\n')
}

export function isStale(root = MOBILE) {
  const file = path.join(root, OUTPUT)
  const current = fs.existsSync(file) ? read(file).replace(/\r\n/g, '\n') : ''
  return current !== render(buildCredits(root))
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv.includes('--check')) {
    fs.writeFileSync(path.join(MOBILE, OUTPUT), render(buildCredits()))
  } else if (isStale()) {
    console.error(`${OUTPUT} is stale: run node scripts/build-credits.mjs`)
    process.exit(1)
  }
}
