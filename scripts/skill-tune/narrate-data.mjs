// scripts/skill-tune/narrate-data.mjs — T's narrator verdicts as records and pairs (spec 190.1).
//
// Reads the four narrator ledgers under plan/ballots/ and the ballot pages that
// hold the candidate text, and prints what T judged. It writes NOTHING to disk:
// the ledgers stay the only record, this is generated on demand.
//
//   node scripts/skill-tune/narrate-data.mjs          counts
//   node scripts/skill-tune/narrate-data.mjs --json   records, pairs and the split as JSON
//
// RECORD  one per judged candidate:
//   { ballot, slot, surface, stop, text, verdict, note, finalText }
//   verdict is kept | kept-edited | cut | redrawn. finalText is T's final words
//   when T changed the kept line (a `*` in the paste's note, or the ledger's
//   Approved text differing from the drafted candidate), else null.
// PAIR    one per cut in a slot that has a keep: { ballot, slot, kept, cut, note }.
//   `kept` is the drafted candidate T kept; `keptFinal` is T's edited text or null.
//
// THE SPLIT  A pair is held-out when sha256(slotId) read as a uint32 mod 100 is
//   below 30 (about 30%), else train. The key is the slot id ALONE, not the
//   ballot: E-01 redrawn in round 2 must stay on the side E-01 was on in round 1,
//   or a round could tune on a slot's earlier draw and be scored on its later one.
//   Slot ids reused by another ledger (J-01 in both enemies and voice) share a
//   side; that costs nothing. A new ballot's slots fall by the same hash.
//
// HOW EACH LEDGER IS READ
//   narrator-enemies.md   Verdicts: round 1 says "no slot kept; all redrawn" (every
//     card of that ballot is redrawn, T's quoted notes attached). Rounds 2 to 4 are
//     fenced pastes, one `SLOT: KEEP x | cut: y | note: z` or `SLOT: REDRAW | note: z`
//     line per slot; the ballot id is named on the verdict bullet. T's final words
//     come from the `## Approved...` sections (no round named = round 2).
//   narrator-voice.md     Verdicts `### Round N (T, DATE)`. The ledger names no ballot
//     id, so the round maps to the page whose BALLOT_ID is `narrator-voice-DATE`.
//     Round 1 locks slots ("**N-01 ...** (b, ...)" plus T's blockquote, edited text);
//     the other cards of a locked slot count as cut, "Everything else is redrawn".
//     Rounds 4 and 5 closed with no per-slot picks: no records.
//   narrator-chapter1.md  Lines approved as written, no cut: one `kept` record per
//     scene (S), quest log line (C), refusal (R) and gate line (G). W and E-01 are
//     not read: T delegated them unread. No ballot page; the id is
//     `narrator-chapter1-<verdict date>`.
//   narrator-chapter1-5.md  "None yet." gives zero records; anything else there that
//     this reader does not know throws, so a first verdict cannot be silently lost.
//
// STRICT  an unreadable verdict line, a KEEP/cut id with no CARDS text, or a
// `kept N of M` header that disagrees with the KEEP lines throws, naming file:line.

import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const BALLOTS = 'plan/ballots'

export const LEDGER_FILES = [
  'narrator-enemies.md',
  'narrator-voice.md',
  'narrator-chapter1.md',
  'narrator-chapter1-5.md',
]

export const HELD_OUT_PERCENT = 30

const fail = (file, line, msg) => {
  throw new Error(`${file}${line ? `:${line}` : ''}: ${msg}`)
}
const norm = (s) => s.replace(/\s+/g, ' ').trim()
const lineOf = (text, index) => text.slice(0, index).split('\n').length

// ---------------------------------------------------------------- the split

export function splitSide(slot) {
  const n = createHash('sha256').update(slot).digest().readUInt32BE(0)
  return n % 100 < HELD_OUT_PERCENT ? 'heldout' : 'train'
}

// ------------------------------------------------------------ verdict lines

const ID = '[A-Z]-\\d{2}'
const VERDICT_LINE = new RegExp(
  `^(${ID}): (?:KEEP (${ID}[a-z]) \\| cut: (-|${ID}[a-z](?:, ${ID}[a-z])*)|REDRAW)(?: \\| note: (.+))?$`,
)

/** One paste line to { slot, verdict, keep, cuts, note }. Throws on anything else. */
export function parseVerdictLine(line, file = '(line)', lineNo = 0) {
  const m = VERDICT_LINE.exec(line.trim())
  if (!m) fail(file, lineNo, `cannot read verdict line: ${JSON.stringify(line)}`)
  const [, slot, keep, cut, note] = m
  if (keep && !keep.startsWith(slot)) fail(file, lineNo, `KEEP ${keep} is not a candidate of ${slot}`)
  return {
    slot,
    verdict: keep ? 'KEEP' : 'REDRAW',
    keep: keep ?? null,
    cuts: !cut || cut === '-' ? [] : cut.split(', '),
    note: note ?? '',
    line: lineNo,
  }
}

/** The body of a fenced paste to its verdict entries; checks the `kept N of M` header. */
export function parsePaste(body, ballot, file, firstLine) {
  const entries = []
  let claimed = null
  body.split('\n').forEach((raw, i) => {
    const lineNo = firstLine + i
    const line = raw.trim()
    if (!line || /^-- .+ --$/.test(line)) return
    if (line.startsWith('BALLOT:')) {
      const id = line.slice(7).trim().split(/\s+/)[0]
      if (id !== ballot) fail(file, lineNo, `paste is for ${id}, the verdict bullet names ${ballot}`)
      return
    }
    const k = /^kept (\d+) of \d+$/.exec(line)
    if (k) {
      claimed = Number(k[1])
      return
    }
    entries.push(parseVerdictLine(line, file, lineNo))
  })
  const kept = entries.filter((e) => e.verdict === 'KEEP').length
  if (claimed !== null && claimed !== kept) {
    fail(file, firstLine, `paste says kept ${claimed} but has ${kept} KEEP lines`)
  }
  return entries
}

// ---------------------------------------------------------- ballot pages

function literalAfter(html, marker, file) {
  const at = html.indexOf(marker)
  if (at < 0) fail(file, 0, `no \`${marker}\` in the page`)
  const open = html.indexOf('[', at)
  let depth = 0
  let quote = null
  for (let i = open; i < html.length; i++) {
    const c = html[i]
    if (quote) {
      if (c === '\\') i++
      else if (c === quote) quote = null
    } else if (c === "'" || c === '"' || c === '`') quote = c
    else if (c === '[') depth++
    else if (c === ']' && --depth === 0) return html.slice(open, i + 1)
  }
  return fail(file, 0, `unterminated array after \`${marker}\``)
}

/** A ballot page to { id, cards, slots }. The page is read as text, never run. */
export function readBallotPage(html, file = '(page)', opts = {}) {
  // opts.fallbackId names a page that carries no BALLOT_ID (card family pages, spec 191);
  // opts.tabs also returns the page's TABS. Neither changes the narrator reads.
  const id = /const BALLOT_ID = '([^']+)'/.exec(html)?.[1] ?? opts.fallbackId
  if (!id) fail(file, 0, 'no BALLOT_ID')
  const evalLit = (marker) =>
    JSON.parse(JSON.stringify(vm.runInNewContext(`(${literalAfter(html, marker, file)})`, Object.create(null), { timeout: 1000 })))
  const page = { id, cards: evalLit('const CARDS ='), slots: evalLit('const SLOTS =') }
  if (opts.tabs) page.tabs = evalLit('const TABS =')
  return page
}

/** Every narrator-*.ballot.html under plan/ballots, keyed by BALLOT_ID. */
export function loadBallotPages(root = ROOT) {
  const dir = join(root, BALLOTS)
  const pages = new Map()
  for (const f of readdirSync(dir).filter((n) => n.startsWith('narrator-') && n.endsWith('.ballot.html'))) {
    const rel = `${BALLOTS}/${f}`
    const page = readBallotPage(readFileSync(join(dir, f), 'utf8'), rel)
    pages.set(page.id, { ...page, file: rel })
  }
  return pages
}

// ------------------------------------------------------------- surfaces

const LETTER_SURFACE = { E: 'enemy description', J: 'enemy journal', S: 'scene', C: 'quest log', R: 'refusal', G: 'gate line' }

function surfaceFor(slot, role) {
  if (slot[0] === 'E' || slot[0] === 'J') return LETTER_SURFACE[slot[0]]
  if (role) {
    const head = role.split(':')[0]
    if (head !== role && head.length <= 40) return head.trim().toLowerCase()
    const first = role.split('.')[0]
    if (first.length <= 40) return first.trim().toLowerCase()
  }
  return LETTER_SURFACE[slot[0]] ?? 'unknown'
}

// ------------------------------------------------------- shared record build

const stripTitle = (t) => norm(t.replace(/^[A-Z' -]{4,}\.\s+/, ''))

function mkRecord(ballot, slot, surface, stop, text, verdict, note, finalText) {
  return { ballot, slot, surface, stop: stop ?? null, text, verdict, note: note ?? '', finalText: finalText ?? null }
}

/**
 * Records for one ballot round from per-slot decisions.
 * decisions: [{ slot, keep, cuts, note, redraw, line }]; approved: { slot: text }.
 */
function buildRound({ file, ballot, page, decisions, approved = {}, kind, redrawRest }) {
  const byId = new Map(page.cards.map((c) => [c.id, c]))
  const roleOf = (slot) => page.slots.find((s) => s.slot === slot)?.role
  const card = (id, line) => {
    const c = byId.get(id)
    if (!c || typeof c.text !== 'string' || !c.text) fail(file, line, `${id} has no text in ballot ${ballot}`)
    return c
  }
  const out = []
  const seen = new Set()
  for (const d of decisions) {
    seen.add(d.slot)
    const surface = surfaceFor(d.slot, roleOf(d.slot))
    if (d.redraw) {
      const cards = page.cards.filter((c) => c.id.startsWith(d.slot) && c.id.length === d.slot.length + 1)
      if (!cards.length) fail(file, d.line, `${d.slot} has no candidates in ballot ${ballot}`)
      for (const c of cards) out.push(mkRecord(ballot, d.slot, surface, c.stop, c.text, 'redrawn', d.note))
      continue
    }
    const kept = card(d.keep, d.line)
    let finalText = d.finalText ?? null
    const star = d.note.includes('*')
    const appr = approved[d.slot]
    if (!finalText && appr && (star || stripTitle(appr) !== stripTitle(kept.text))) finalText = appr
    if (star && !finalText) fail(file, d.line, `${d.keep} is edited (*) but no Approved text for ${d.slot}`)
    out.push(mkRecord(ballot, d.slot, surface, kept.stop, kept.text, finalText ? 'kept-edited' : 'kept', d.note, finalText))
    for (const id of d.cuts) {
      const c = card(id, d.line)
      out.push(mkRecord(ballot, d.slot, surface, c.stop, c.text, 'cut', ''))
    }
  }
  if (redrawRest) {
    // every candidate of a slot nobody picked from is redrawn (round 1 of enemies, "everything else" in voice)
    for (const c of page.cards) {
      const slot = c.id.slice(0, -1)
      if (seen.has(slot)) continue
      out.push(mkRecord(ballot, slot, surfaceFor(slot, roleOf(slot)), c.stop, c.text, 'redrawn', redrawRest.note ?? ''))
    }
  }
  void kind
  return out
}

/** Pairs: one per cut where the slot also has a keep. */
export function buildPairs(records) {
  const pairs = []
  for (const k of records) {
    if (k.verdict !== 'kept' && k.verdict !== 'kept-edited') continue
    for (const c of records) {
      if (c.verdict !== 'cut' || c.ballot !== k.ballot || c.slot !== k.slot) continue
      pairs.push({ ballot: k.ballot, slot: k.slot, kept: k.text, keptFinal: k.finalText, cut: c.text, note: k.note })
    }
  }
  return pairs
}

// ------------------------------------------------------------- enemies

function approvedByRound(text) {
  const approved = {}
  const re = /^## Approved([^\n]*)\n([\s\S]*?)(?=^## )/gm
  for (const m of text.matchAll(re)) {
    const round = Number(/round (\d+)/.exec(m[1])?.[1] ?? 2) // "## Approved (T, ...)" with no round is round 2
    approved[round] ??= {}
    for (const b of m[2].matchAll(/^- \*\*([A-Z]-\d{2})\b[^*]*\*\*[^:\n]*: (.+)$/gm)) {
      if (b[2].startsWith('the E-01 journal')) continue // J-01 points at another ledger
      approved[round][b[1]] = norm(b[2])
    }
  }
  return approved
}

export function parseEnemiesLedger(text, pages, file = 'plan/ballots/narrator-enemies.md') {
  const at = text.indexOf('\n## Verdicts')
  if (at < 0) fail(file, 0, 'no ## Verdicts section')
  const body = text.slice(at)
  const approved = approvedByRound(text)
  const starts = [...body.matchAll(/^- \*\*/gm)].map((m) => m.index)
  const records = []
  for (let i = 0; i < starts.length; i++) {
    const chunk = body.slice(starts[i], starts[i + 1] ?? body.length)
    const lineNo = lineOf(text, at + starts[i])
    const h = /^- \*\*([0-9-]+), T, [^*]*?round (\d+) \(`([^`]+)`\):\*\*/.exec(chunk)
    if (!h) fail(file, lineNo, `cannot read verdict bullet: ${JSON.stringify(chunk.slice(0, 60))}`)
    const [, , round, ballot] = h
    const page = pages.get(ballot)
    if (!page) fail(file, lineNo, `no ballot page has BALLOT_ID ${ballot}`)
    const fence = /```\n([\s\S]*?)```/.exec(chunk)
    if (fence) {
      const first = lineOf(text, at + starts[i] + fence.index) + 1
      const decisions = parsePaste(fence[1], ballot, file, first).map((e) => ({
        slot: e.slot, keep: e.keep, cuts: e.cuts, note: e.note, redraw: e.verdict === 'REDRAW', line: e.line,
      }))
      records.push(...buildRound({ file, ballot, page, decisions, approved: approved[round] ?? {} }))
    } else if (/no\s+slot kept; all redrawn/.test(norm(chunk))) {
      const notes = [...norm(chunk).matchAll(/"([^"]+)"/g)].map((m) => m[1])
      records.push(...buildRound({ file, ballot, page, decisions: [], redrawRest: { note: notes.join(' / ') } }))
    } else fail(file, lineNo, `round ${round} has no paste and is not "no slot kept; all redrawn"`)
  }
  return records
}

// --------------------------------------------------------------- voice

export function parseVoiceLedger(text, pages, file = 'plan/ballots/narrator-voice.md') {
  const at = text.indexOf('\n## Verdicts')
  if (at < 0) fail(file, 0, 'no ## Verdicts section')
  const body = text.slice(at)
  const starts = [...body.matchAll(/^### Round \d+/gm)].map((m) => m.index)
  const records = []
  for (let i = 0; i < starts.length; i++) {
    const chunk = body.slice(starts[i], starts[i + 1] ?? body.length)
    const lineNo = lineOf(text, at + starts[i])
    const head = /^### Round (\d+)(?: \(T, ([0-9-]+)\))?/.exec(chunk)
    const locked = [...chunk.matchAll(/^\*\*([A-Z]-\d{2})\b[^*]*\*\* \(([a-z]),[^)]*\):\n\n((?:>.*\n?)+)/gm)]
    if (/^Locked/m.test(chunk)) {
      if (!locked.length || !head[2]) fail(file, lineNo, `round ${head[1]} locks slots but none can be read`)
      const ballot = `narrator-voice-${head[2]}` // the ledger names no ballot id: round date -> page BALLOT_ID
      const page = pages.get(ballot)
      if (!page) fail(file, lineNo, `no ballot page has BALLOT_ID ${ballot}`)
      const decisions = locked.map((m) => {
        const slot = m[1]
        const keep = `${slot}${m[2]}`
        const cuts = page.cards.map((c) => c.id).filter((id) => id.startsWith(slot) && id.length === slot.length + 1 && id !== keep)
        const finalText = norm(m[3].replace(/^>\s?/gm, ' '))
        const drafted = page.cards.find((c) => c.id === keep)
        if (!drafted) fail(file, lineNo, `${keep} has no text in ballot ${ballot}`)
        return {
          slot, keep, cuts, note: '', redraw: false, line: lineNo,
          finalText: norm(drafted.text) === finalText ? null : finalText,
        }
      })
      records.push(...buildRound({ file, ballot, page, decisions, redrawRest: { note: 'everything else is redrawn' } }))
    } else if (!/^(Closed|Round \d+ is|Closed by)/m.test(chunk.split('\n').slice(1).join('\n').trim()) && !/closed/i.test(chunk)) {
      fail(file, lineNo, `cannot read round ${head[1]} verdict`)
    }
  }
  return records
}

// ------------------------------------------------------------- chapter 1

export function parseChapter1Ledger(text, file = 'plan/ballots/narrator-chapter1.md') {
  const vAt = text.indexOf('\n## Verdicts')
  if (vAt < 0) fail(file, 0, 'no ## Verdicts section')
  const first = /^- \*\*([0-9-]+), T, attended:\*\* every line under Scenes, Quest chain, Refusals\s+and Gate lines is approved as written/m.exec(text.slice(vAt))
  if (!first) fail(file, lineOf(text, vAt), 'cannot read the approval verdict line')
  const ballot = `narrator-chapter1-${first[1]}`
  const records = []
  const section = (name) => {
    const m = new RegExp(`^## ${name}\\n([\\s\\S]*?)(?=^## )`, 'm').exec(text)
    if (!m) fail(file, 0, `no ## ${name} section`)
    return m[1]
  }
  for (const m of section('Scenes').matchAll(/^### (S-\d{2}) · [^\n]*?stop (\d)[^\n]*\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)) {
    const panels = [...m[3].matchAll(/^\d+\. (.+)$/gm)].map((p) => p[1])
    if (!panels.length) fail(file, 0, `${m[1]} has no panels`)
    records.push(mkRecord(ballot, m[1], 'scene', Number(m[2]), panels.join(' '), 'kept', ''))
  }
  for (const m of section('Quest chain').matchAll(/^### (C-\d{2}) [^\n]*\n([\s\S]*?)(?=^### |^Step 4|$(?![\s\S]))/gm)) {
    const log = /^- \*\*Quest log:\*\* (.+)$/m.exec(m[2])
    if (!log) fail(file, 0, `${m[1]} has no quest log line`)
    records.push(mkRecord(ballot, m[1], 'quest log', null, log[1], 'kept', ''))
  }
  for (const [name, surface] of [['Refusals', 'refusal'], ['Gate lines', 'gate line']]) {
    for (const m of section(name).matchAll(/^- \*\*([RG]-\d{2})\*\* · [^:\n]+: (.+)$/gm)) {
      records.push(mkRecord(ballot, m[1], surface, null, m[2], 'kept', ''))
    }
  }
  return records
}

export function parseChapter15Ledger(text, file = 'plan/ballots/narrator-chapter1-5.md') {
  const at = text.indexOf('\n## Verdicts')
  if (at < 0) fail(file, 0, 'no ## Verdicts section')
  const body = text.slice(at + '\n## Verdicts'.length).trim()
  if (body === 'None yet.') return []
  return fail(file, lineOf(text, at), `Verdicts has text this reader does not know: ${JSON.stringify(body.slice(0, 60))}`)
}

// ------------------------------------------------------------------ all

/** Everything: { ledgers: [{ file, records, pairs }], records, pairs }, split side on each pair. */
export function loadAll(root = ROOT) {
  const pages = loadBallotPages(root)
  const read = (f) => readFileSync(join(root, BALLOTS, f), 'utf8')
  const parsers = {
    'narrator-enemies.md': (t, f) => parseEnemiesLedger(t, pages, f),
    'narrator-voice.md': (t, f) => parseVoiceLedger(t, pages, f),
    'narrator-chapter1.md': (t, f) => parseChapter1Ledger(t, f),
    'narrator-chapter1-5.md': (t, f) => parseChapter15Ledger(t, f),
  }
  const ledgers = LEDGER_FILES.map((f) => {
    const rel = `${BALLOTS}/${f}`
    const records = parsers[f](read(f), rel)
    const pairs = buildPairs(records).map((p) => ({ ...p, side: splitSide(p.slot) }))
    return { file: f, records, pairs }
  })
  return {
    ledgers,
    records: ledgers.flatMap((l) => l.records),
    pairs: ledgers.flatMap((l) => l.pairs),
  }
}

export function summarize(all) {
  const verdicts = ['kept', 'kept-edited', 'cut', 'redrawn']
  const count = (rs, v) => rs.filter((r) => r.verdict === v).length
  const lines = []
  for (const l of all.ledgers) {
    lines.push(`${l.file}: ${l.records.length} records, ${l.pairs.length} pairs`)
    lines.push(`  ${verdicts.map((v) => `${v} ${count(l.records, v)}`).join(', ')}`)
  }
  lines.push(`total: ${all.records.length} records, ${all.pairs.length} pairs`)
  lines.push(`  ${verdicts.map((v) => `${v} ${count(all.records, v)}`).join(', ')}`)
  const held = all.pairs.filter((p) => p.side === 'heldout').length
  lines.push(`split (sha256 of slot id, ${HELD_OUT_PERCENT}% held out): train ${all.pairs.length - held} pairs, held-out ${held} pairs`)
  return lines.join('\n')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = loadAll()
  if (process.argv.includes('--json')) process.stdout.write(`${JSON.stringify(all, null, 2)}\n`)
  else console.log(summarize(all))
}
