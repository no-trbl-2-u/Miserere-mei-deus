// scripts/skill-tune/card-data.mjs — T's card-family picks as one record per slot (spec 191.1).
//
// Reads the four card-family ledgers under plan/ballots/ and the ballot pages that hold
// the candidate text, and prints what T picked. It writes NOTHING to disk: the ledgers
// stay the only record, this is generated on demand.
//
//   node scripts/skill-tune/card-data.mjs          counts per family
//   node scripts/skill-tune/card-data.mjs --json   records, rulings and the rotation as JSON
//
// RECORD  one per slot:
//   { family, subLane, slot, pitch, candidates: [{ id, type, free, paid, why }],
//     kept, alsoKept, cuts, note, liked, reason, keep }
//   pitch       the slot's role as the ballot page printed it (SLOTS.role).
//   candidates  the three or four drafted cards, text only. A Global is stored as the page
//               shows it: free is "<trigger text> <body>", paid is the PAID delta or null.
//   kept        the kept id, or null when T kept nothing (REDRAW, CUT slot).
//   keptOffPage true when the kept card is one of Blood Price's eight purple "d" drafts: the
//               ledger names them, but their text was never on the ballot page (it lives in
//               the sandbox commit 7ae374fad), so `candidates` holds only the page's a, b, c
//               and the kept text is missing. A judge must skip these slots. Else false.
//   alsoKept    ids T kept in addition (a MERGE line: "I want both"), else [].
//   cuts        every other candidate id of the slot.
//   liked       ids T ticked "liked, not chosen" (`| liked: P-01b, P-01c`, after `cut:`), else [].
//               A near miss: on target, beaten by the keep. A plain cut is off target.
//   reason      T's short why on the keep (`| reason: cleanest trigger`, after `liked:` and
//               before `note:`), else ''. A reason is not an edit: it never makes a keep edited.
//   note        T's note on the slot ('' when none; a note that is only "None" is none).
//   keep        'clean'    kept, no note.
//               'edited'   kept with a note. DEFAULT: ANY note counts as edited, since T wrote
//                          it against the card; a note that leaves the card alone ("No max"
//                          does change it) is not told apart, because only T can tell.
//               'redrawn'  a REDRAW line.
//               'cut'      a CUT slot line: T kept nothing and wants no redraw (a fourth value
//                          beyond the spec's three; the Defender's M-10 and the Merciful's
//                          E-05 and M-03).
//
// NO COLOUR, NO JOB, NO NAME (A2, D110). Candidates voted before CL1 carry a colour in T's
// verdict line ("KEEP P-01a (red)"). The colour is dropped on read, and any `color`,
// `colour`, `job` or `name` field of a CARDS or SLOTS entry is dropped too, so a judge or a
// draft sees text only.
//
// HOW EACH LEDGER IS READ
//   blood-price   `## Verdicts` holds a table per sub-lane ("| Payoff | P-01a, P-02a, ... |"),
//     "**Kept: 30 cards**", and "**Cut:** every other option". Every candidate not listed is
//     cut (the eight purple "d" drafts are candidates). No per-slot notes exist. Its ballot
//     page has NO `BALLOT_ID`, so the family name stands in for it.
//   elementalist, defender, merciful   `## Verdicts` holds fenced pastes, one line per slot:
//     `P-01: KEEP P-01a (red) | cut: P-01b, P-01c | note: No max`, `X: REDRAW`,
//     `X: CUT slot [| note: ...]`, `X: MERGE a + c | cut: b | note: ...`. The Elementalist
//     voted in three sittings (one sub-lane each; the unticked slots of a sitting print as
//     "CUT slot" and are not cuts): a KEEP or MERGE or REDRAW of any sitting beats a CUT slot,
//     and among equals the later sitting wins. `general:` lines (and the lines that continue
//     one) are family-wide notes, exported as `general`, not slot notes.
//     Since 2026-12-26 a lane's paste also votes its relics (R), weapon (W), armor (A), icon (I)
//     and pictures (G, the image prompt too). They are not cards: those lines are skipped here
//     and live in the ledger alone.
//   The pitch and the sub-lane name come from the ballot page (SLOTS.role, TABS), the rulings
//   from the ledger's `## Session 0` section, verbatim.
//
// STRICT  a verdict line it cannot read, a kept or cut id with no CARDS entry, a CARDS entry
// it cannot read, a slot with no verdict, a `kept N of M` header that disagrees with the
// lines, or a slot whose kept and cut ids miss a candidate throws, naming file:line.
//
// THE SPLIT IS BY FAMILY (spec 191, Design): `splitByFamily(records, heldOut)` and
// `rotation(records)` hold one whole family out at a time, never a slice of one.

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseVerdictLine, readBallotPage } from './narrate-data.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const BALLOTS = 'plan/ballots'

export const FAMILIES = ['blood-price', 'elementalist', 'defender', 'merciful']

/** Fields that never leave this reader (A2). */
const DROPPED = ['color', 'colour', 'job', 'name']

const fail = (file, line, msg) => {
  throw new Error(`${file}${line ? `:${line}` : ''}: ${msg}`)
}
const lineOf = (text, index) => text.slice(0, index).split('\n').length
const slotOf = (id) => id.slice(0, -1)

// ------------------------------------------------------------ ballot page

const strip = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !DROPPED.includes(k)))

/** The page's trigger table ("turn: { icon, text }") as { key: text }. */
function readTriggers(html, file) {
  const at = html.indexOf('const TRIGGERS = {')
  const triggers = {}
  if (at < 0) return triggers
  const end = html.indexOf('};', at)
  for (const m of html.slice(at, end).matchAll(/(\w+):\s*\{\s*icon:\s*'[^']*',\s*text:\s*'([^']+)'\s*\}/g)) {
    triggers[m[1]] = m[2]
  }
  if (!Object.keys(triggers).length) fail(file, lineOf(html, at), 'cannot read TRIGGERS')
  return triggers
}

/** One CARDS entry to { id, type, free, paid, why }; throws when it cannot be read. */
function readCard(raw, html, triggers, file) {
  const at = html.indexOf(`id: '${raw?.id}'`)
  const line = at < 0 ? 0 : lineOf(html, at)
  const c = strip(raw ?? {})
  const text = (v) => typeof v === 'string' && v.trim() !== ''
  if (!text(c.id) || !/^[A-Z]-\d{2}[a-z]$/.test(c.id)) fail(file, line, `CARDS entry has no readable id: ${JSON.stringify(raw)}`)
  if (!text(c.type)) fail(file, line, `CARDS entry ${c.id} has no type`)
  if (!text(c.why)) fail(file, line, `CARDS entry ${c.id} has no why`)
  if (text(c.free) && text(c.paid)) return { id: c.id, type: c.type, free: c.free, paid: c.paid, why: c.why }
  if (text(c.trig) && text(c.body)) {
    if (!triggers[c.trig]) fail(file, line, `CARDS entry ${c.id} has trigger "${c.trig}" the page does not define`)
    return {
      id: c.id,
      type: c.type,
      free: `${triggers[c.trig]} ${c.body}`,
      paid: text(c.paidDelta) ? c.paidDelta : null,
      why: c.why,
    }
  }
  return fail(file, line, `CARDS entry ${c.id} has neither free and paid nor trig and body`)
}

/** A family's page to { id, subLanes: { P: 'Payoff' }, slots: [{ slot, pitch }], cards: Map id -> card }. */
export function readFamilyPage(family, root = ROOT) {
  return readCardPage(`${BALLOTS}/rehearsal-${family}.ballot.html`, family, root)
}

/** Any card ballot page under `root` (a family's, or an A/B ballot's) in the shape readFamilyPage returns. */
export function readCardPage(file, fallbackId, root = ROOT) {
  const html = readFileSync(join(root, file), 'utf8')
  const page = readBallotPage(html, file, { fallbackId, tabs: true })
  const triggers = readTriggers(html, file)
  const cards = new Map()
  for (const raw of page.cards) {
    const card = readCard(raw, html, triggers, file)
    if (cards.has(card.id)) fail(file, 0, `CARDS lists ${card.id} twice`)
    cards.set(card.id, card)
  }
  const subLanes = {}
  for (const t of page.tabs) {
    if (typeof t?.key !== 'string' || typeof t?.name !== 'string') fail(file, 0, `cannot read TABS entry ${JSON.stringify(t)}`)
    subLanes[t.key] = t.name
  }
  const slots = page.slots.map((raw) => {
    const s = strip(raw)
    if (typeof s.slot !== 'string' || typeof s.role !== 'string') fail(file, 0, `cannot read SLOTS entry ${JSON.stringify(raw)}`)
    if (!subLanes[s.slot[0]]) fail(file, 0, `slot ${s.slot} is on no tab`)
    return { slot: s.slot, pitch: s.role }
  })
  for (const id of cards.keys()) {
    if (!slots.some((s) => s.slot === slotOf(id))) fail(file, 0, `CARDS entry ${id} belongs to no slot`)
  }
  return { id: page.id, file, subLanes, slots, cards }
}

// ----------------------------------------------------------------- ledger

/** The text of the `## <prefix>` section (heading line excluded) and the file line it starts on. */
export function section(text, prefix, file) {
  const lines = text.split('\n')
  const start = lines.findIndex((l) => l.startsWith(`## ${prefix}`))
  if (start < 0) fail(file, 0, `no \`## ${prefix}\` section`)
  let end = lines.findIndex((l, i) => i > start && /^## /.test(l))
  if (end < 0) end = lines.length
  return { body: lines.slice(start + 1, end).join('\n'), firstLine: start + 2 }
}

/** The fenced blocks of a section as { lines: [{ text, line }] }. */
export function fences(sec) {
  const blocks = []
  let cur = null
  sec.body.split('\n').forEach((raw, i) => {
    const line = sec.firstLine + i
    if (raw.startsWith('```')) {
      if (cur) {
        blocks.push(cur)
        cur = null
      } else cur = { lines: [], line }
    } else if (cur) cur.lines.push({ text: raw, line })
  })
  if (cur) fail('(ledger)', cur.line, 'unterminated fenced block')
  return blocks
}

const COLOUR = /^(\S+: KEEP [A-Z]-\d{2}[a-z]) \([a-z]+\)(?= \||$)/
const MERGE = /^([A-Z]-\d{2}): MERGE ([A-Z]-\d{2}[a-z]) \+ ([A-Z]-\d{2}[a-z]) \| cut: (-|[A-Z]-\d{2}[a-z](?:, [A-Z]-\d{2}[a-z])*)(?: \| note: (.+))?$/
const CUT_SLOT = /^([A-Z]-\d{2}): CUT slot(?: \| note: (.+))?$/

const cleanNote = (n) => (n && !/^none\.?$/i.test(n.trim()) ? n.trim() : '')

const LIKED_SEG = /^ \| liked: ([A-Z]-\d{2}[a-z](?:, [A-Z]-\d{2}[a-z])*)(?= \| |$)/
const REASON_SEG = /^ \| reason: ([^|]+?)(?= \| |$)/

/**
 * Takes the optional `| liked: <ids>` and `| reason: <text>` segments (191.8) out of a
 * line, in that order and only ahead of its note, so a line from before them reads as
 * it always did. Returns the line without them and what they said.
 */
function splitLikedReason(text, file, lineNo) {
  const at = text.indexOf(' | liked: ')
  const reasonAt = text.indexOf(' | reason: ')
  const first = [at, reasonAt].filter((i) => i >= 0).sort((a, b) => a - b)[0]
  if (first === undefined) return { text, liked: [], reason: '' }
  const noteAt = text.indexOf(' | note: ')
  if (noteAt >= 0 && noteAt < first) return { text, liked: [], reason: '' }
  const head = text.slice(0, first)
  let rest = text.slice(first)
  let liked = []
  let reason = ''
  let m = LIKED_SEG.exec(rest)
  if (m) {
    liked = m[1].split(', ')
    rest = rest.slice(m[0].length)
  }
  m = REASON_SEG.exec(rest)
  if (m) {
    reason = m[1].trim()
    rest = rest.slice(m[0].length)
  }
  if (rest && !rest.startsWith(' | note: ')) fail(file, lineNo, `cannot read verdict line: ${JSON.stringify(text)}`)
  return { text: head + rest, liked, reason }
}

/** One paste line to { slot, kind, kept, alsoKept, cuts, note, liked, reason, line }. Throws on anything else. */
export function parseCardVerdictLine(raw, file = '(line)', lineNo = 0) {
  const split = splitLikedReason(raw.trim().replace(COLOUR, '$1'), file, lineNo)
  const { text, liked, reason } = split
  let m = CUT_SLOT.exec(text)
  if (m) return { slot: m[1], kind: 'CUT', kept: null, alsoKept: [], cuts: null, note: cleanNote(m[2]), liked, reason, line: lineNo }
  m = MERGE.exec(text)
  if (m) {
    const [, slot, a, b, cut, note] = m
    if (!a.startsWith(slot) || !b.startsWith(slot)) fail(file, lineNo, `MERGE ${a} + ${b} is not of ${slot}`)
    return { slot, kind: 'MERGE', kept: a, alsoKept: [b], cuts: cut === '-' ? [] : cut.split(', '), note: cleanNote(note), liked, reason, line: lineNo }
  }
  const v = parseVerdictLine(text, file, lineNo)
  return {
    slot: v.slot,
    kind: v.verdict === 'KEEP' ? 'KEEP' : 'REDRAW',
    kept: v.keep,
    alsoKept: [],
    cuts: v.verdict === 'KEEP' ? v.cuts : null,
    note: cleanNote(v.note),
    liked,
    reason,
    line: lineNo,
  }
}

/** A paste line about the rest of the lane (relics, weapon, armor, icon, pictures), never a card. */
const LANE_LINE = /^[RWAIG]-\d{2}: /

/** The fenced pastes of the Verdicts section to { entries, general }. */
function readPastes(text, file) {
  const entries = []
  const general = []
  for (const block of fences(section(text, 'Verdicts', file))) {
    const blockEntries = []
    let claimed = null
    let inGeneral = false
    for (const { text: raw, line } of block.lines) {
      const t = raw.trim()
      if (!t) continue
      if (/^general:/.test(t)) {
        general.push({ line, text: t.replace(/^general:\s*/, '') })
        inGeneral = true
        continue
      }
      const isVerdict = /^[A-Z]-\d{2}:/.test(t)
      if (inGeneral && !isVerdict) {
        general[general.length - 1].text += `\n${t}`
        continue
      }
      inGeneral = false
      if (/^-- .+ --$/.test(t) || /^(REHEARSAL )?BALLOT\b/.test(t) || LANE_LINE.test(t)) continue
      const k = /^kept (\d+) of \d+(?::.*)?$/.exec(t)
      if (k) {
        claimed = Number(k[1])
        continue
      }
      blockEntries.push(parseCardVerdictLine(t, file, line))
    }
    if (claimed !== null) {
      const cards = blockEntries.reduce((n, e) => n + (e.kind === 'KEEP' ? 1 : e.kind === 'MERGE' ? 2 : 0), 0)
      if (cards !== claimed) fail(file, block.line, `paste says kept ${claimed} but its lines keep ${cards}`)
    }
    entries.push(...blockEntries)
  }
  return { entries, general }
}

const WEIGHT = { KEEP: 2, MERGE: 2, REDRAW: 2, CUT: 1 }

/** Several sittings to one entry per slot: a keep beats an unticked CUT, the later sitting wins. */
function mergeSittings(entries) {
  const by = new Map()
  for (const e of entries) {
    const old = by.get(e.slot)
    if (!old || WEIGHT[e.kind] >= WEIGHT[old.kind]) by.set(e.slot, e)
  }
  return by
}

/** Blood Price's tables to one KEEP entry per kept id. */
function readBloodPriceTables(text, page, file) {
  const sec = section(text, 'Verdicts', file)
  const claim = /\*\*Kept: (\d+) cards/.exec(sec.body)
  if (!claim) fail(file, sec.firstLine, 'no "**Kept: N cards" line')
  if (!/\*\*Cut:\*\* every other option/.test(sec.body)) fail(file, sec.firstLine, 'no "**Cut:** every other option" line')
  const entries = []
  sec.body.split('\n').forEach((raw, i) => {
    const line = sec.firstLine + i
    const t = raw.trim()
    if (!t.startsWith('|') || /^\|\s*-/.test(t) || /^\|\s*Sub-lane\s*\|/.test(t)) return
    const m = /^\|\s*(Payoff|Engine|Misc)\s*\|\s*(.+?)\s*\|$/.exec(t)
    if (!m) return
    for (const id of m[2].split(/,\s*/)) {
      if (!/^[A-Z]-\d{2}[a-z]$/.test(id)) fail(file, line, `cannot read kept id ${JSON.stringify(id)}`)
      if (page.subLanes[id[0]] !== m[1]) fail(file, line, `${id} is not a ${m[1]} card`)
      entries.push({ slot: slotOf(id), kind: 'KEEP', kept: id, alsoKept: [], cuts: null, note: '', liked: [], reason: '', line })
    }
  })
  if (entries.length !== Number(claim[1])) fail(file, sec.firstLine, `says kept ${claim[1]} but its tables list ${entries.length}`)
  return entries
}

/** Ids the ledger's `## Ballot` section names as drafts that are not on the page ("P-06d, ..."). */
function draftIds(text, file) {
  const ids = section(text, 'Ballot', file).body.match(/\b[A-Z]-\d{2}d\b/g) ?? []
  if (!ids.length) fail(file, 0, 'no purple "d" drafts named in `## Ballot`')
  return new Set(ids)
}

// ----------------------------------------------------------------- family

/** One family to { family, ballot, rulings, general, records }. */
export function loadFamily(family, root = ROOT) {
  const file = `${BALLOTS}/rehearsal-${family}.md`
  const text = readFileSync(join(root, file), 'utf8')
  const page = readFamilyPage(family, root)
  const rulings = section(text, 'Session 0', file).body.trim()
  let entries
  let general = []
  if (family === 'blood-price') entries = readBloodPriceTables(text, page, file)
  else ({ entries, general } = readPastes(text, file))
  const offPage = family === 'blood-price' ? draftIds(text, file) : new Set()
  const bySlot = mergeSittings(entries)
  for (const slot of bySlot.keys()) {
    if (!page.slots.some((s) => s.slot === slot)) fail(file, bySlot.get(slot).line, `verdict for ${slot}, which the ballot page does not have`)
  }
  const records = page.slots.map(({ slot, pitch }) => {
    const e = bySlot.get(slot)
    if (!e) return fail(file, 0, `no verdict for slot ${slot}`)
    const candidates = [...page.cards.values()].filter((c) => slotOf(c.id) === slot)
    const ids = new Set(candidates.map((c) => c.id))
    const kept = [e.kept, ...e.alsoKept].filter(Boolean)
    for (const id of [...kept, ...(e.cuts ?? [])]) {
      if (!page.cards.has(id) && !offPage.has(id)) fail(file, e.line, `${id} has no CARDS entry in ${page.file}`)
      if (slotOf(id) !== slot) fail(file, e.line, `${id} is not a candidate of ${slot}`)
    }
    if (e.cuts) {
      const named = new Set([...kept, ...e.cuts])
      const missed = [...ids].filter((id) => !named.has(id))
      if (missed.length) fail(file, e.line, `${slot}: ${missed.join(', ')} is neither kept nor cut`)
    }
    for (const id of e.liked) {
      if (!ids.has(id)) fail(file, e.line, `liked ${id} is not a candidate of ${slot}`)
      if (kept.includes(id)) fail(file, e.line, `${id} is both kept and liked`)
    }
    const keep = e.kind === 'REDRAW' ? 'redrawn' : e.kind === 'CUT' ? 'cut' : e.note ? 'edited' : 'clean'
    return {
      family,
      subLane: page.subLanes[slot[0]],
      slot,
      pitch,
      candidates,
      kept: e.kept,
      keptOffPage: kept.some((id) => offPage.has(id)),
      alsoKept: e.alsoKept,
      cuts: [...ids].filter((id) => !kept.includes(id)),
      note: e.note,
      liked: e.liked,
      reason: e.reason,
      keep,
    }
  })
  return { family, ballot: page.id, rulings, general, records }
}

/** All four families, in the rotation's order. */
export function loadAll(root = ROOT) {
  return FAMILIES.map((f) => loadFamily(f, root))
}

// ------------------------------------------------------------------ split

/** Records of every family but `heldOut` (train) and of `heldOut` alone (heldOut). */
export function splitByFamily(records, heldOut) {
  if (!records.some((r) => r.family === heldOut)) throw new Error(`no records for family ${heldOut}`)
  return {
    heldOut,
    train: records.filter((r) => r.family !== heldOut),
    test: records.filter((r) => r.family === heldOut),
  }
}

/** Each family in turn as the held-out one. */
export function* rotation(records) {
  const families = [...new Set(records.map((r) => r.family))]
  for (const f of families) yield splitByFamily(records, f)
}

// ----------------------------------------------------------------- report

/** Counts per family: slots, clean, edited, redrawn, cut, candidates per slot, clean share. */
export function summarize(all) {
  return all.map(({ family, records }) => {
    const n = (k) => records.filter((r) => r.keep === k).length
    const per = records.map((r) => r.candidates.length)
    const lo = Math.min(...per)
    const hi = Math.max(...per)
    return {
      family,
      slots: records.length,
      clean: n('clean'),
      edited: n('edited'),
      redrawn: n('redrawn'),
      cut: n('cut'),
      candidates: per.reduce((a, b) => a + b, 0),
      perSlot: lo === hi ? String(lo) : `${lo}-${hi}`,
      cleanShare: records.length ? n('clean') / records.length : 0,
    }
  })
}

function main() {
  const all = loadAll()
  if (process.argv.includes('--json')) {
    const records = all.flatMap((f) => f.records)
    console.log(JSON.stringify({ families: all, summary: summarize(all), rotation: [...rotation(records)].map((s) => s.heldOut) }, null, 2))
    return
  }
  const rows = summarize(all)
  const pad = (s, n) => String(s).padEnd(n)
  console.log(`${pad('family', 14)}${pad('slots', 7)}${pad('clean', 7)}${pad('edited', 8)}${pad('redrawn', 9)}${pad('cut', 5)}${pad('cands', 7)}${pad('per slot', 10)}clean share`)
  for (const r of rows) {
    console.log(
      `${pad(r.family, 14)}${pad(r.slots, 7)}${pad(r.clean, 7)}${pad(r.edited, 8)}${pad(r.redrawn, 9)}${pad(r.cut, 5)}${pad(r.candidates, 7)}${pad(r.perSlot, 10)}${(r.cleanShare * 100).toFixed(0)}%`,
    )
  }
  console.log(`\n${rows.reduce((a, r) => a + r.slots, 0)} records, one per slot`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
