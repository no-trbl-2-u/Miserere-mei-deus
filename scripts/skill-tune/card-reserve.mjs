// scripts/skill-tune/card-reserve.mjs — the reserve of liked cards (spec 191.9).
//
// Writes plan/ballots/card-reserve.md from the card ledgers; the file is generated, never
// hand-edited. A card is in the reserve when
//   - T ticked it "liked, not chosen" on a card-family ballot (`| liked: <ids>` on a verdict
//     line, read by card-data.mjs), or
//   - it is a new draft T kept on an A/B ballot (spec 191, DT1j and DT1k).
// Step 3 of /lane-creator reads the file: a reserved card may stand as a candidate of a later
// slot, as it is or reworked, under a fresh id. A reserved card is ballot material only; it
// reaches the game as a keep on a later ballot (D88, D99).
//
//   node scripts/skill-tune/card-reserve.mjs          write plan/ballots/card-reserve.md
//   node scripts/skill-tune/card-reserve.mjs --check  exit 1 when the file is not what the ledgers give
//
// THE A/B KEY. An A/B ballot's page holds the family's original candidates and the new drafts
// under neutral ids. Which ids are new lives only in the family's ledger, in two sections:
//
//   ## A/B key <ballot-id>          one fenced block: `page: <file under plan/ballots>`, then one
//                                   `<id> = new` or `<id> = original` line for EVERY id on the page
//   ## A/B verdicts <ballot-id>     fenced pastes of T's verdict lines, as on any card ballot
//
// A key with no verdicts yet adds nothing. A keep (or the second half of a merge) the key calls
// `new` is reserved, and so is every liked card, new or original. STRICT: a key that misses or
// invents an id, a verdict naming an id the page lacks, or a page that cannot be read throws.

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FAMILIES, fences, loadFamily, parseCardVerdictLine, readCardPage, section } from './card-data.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const RESERVE_FILE = 'plan/ballots/card-reserve.md'

const fail = (file, msg) => {
  throw new Error(`${file}: ${msg}`)
}
const slotOf = (id) => id.slice(0, -1)

/** The `## <prefix><id>` sections of a ledger as { id, sec }, the id being the heading's first word after the prefix. */
function sectionsNamed(text, prefix, file) {
  return text
    .split('\n')
    .filter((l) => l.startsWith(`## ${prefix}`))
    .map((l) => l.slice(3 + prefix.length).trim().split(/\s+/)[0])
    .filter(Boolean)
    .map((id) => ({ id, sec: section(text, `${prefix}${id}`, file) }))
}

/** One family's A/B ballots to reserve entries (kept new drafts, and liked cards). */
function abEntries(family, root) {
  const file = `plan/ballots/rehearsal-${family}.md`
  const text = readFileSync(join(root, file), 'utf8')
  const out = []
  for (const { id: ballot, sec } of sectionsNamed(text, 'A/B key ', file)) {
    const [block] = fences(sec)
    if (!block) fail(file, `A/B key ${ballot} has no fenced block`)
    let pageFile = null
    const key = new Map()
    for (const { text: raw, line } of block.lines) {
      const t = raw.trim()
      if (!t) continue
      let m = /^page:\s*(\S+)$/.exec(t)
      if (m) {
        pageFile = m[1]
        continue
      }
      m = /^([A-Z]-\d{2}[a-z]) = (new|original)$/.exec(t)
      if (!m) fail(file, `line ${line}: cannot read A/B key line ${JSON.stringify(t)}`)
      if (key.has(m[1])) fail(file, `line ${line}: A/B key ${ballot} lists ${m[1]} twice`)
      key.set(m[1], m[2])
    }
    if (!pageFile) fail(file, `A/B key ${ballot} names no \`page:\``)
    if (!existsSync(join(root, pageFile))) fail(file, `A/B key ${ballot}: page ${pageFile} does not exist`)
    const page = readCardPage(pageFile, ballot, root)
    for (const id of page.cards.keys()) if (!key.has(id)) fail(file, `A/B key ${ballot} does not account for ${id}`)
    for (const id of key.keys()) if (!page.cards.has(id)) fail(file, `A/B key ${ballot} names ${id}, which ${pageFile} does not have`)

    const verdicts = sectionsNamed(text, 'A/B verdicts ', file).find((s) => s.id === ballot)
    if (!verdicts) continue
    const lines = fences(verdicts.sec).flatMap((b) => b.lines).filter((l) => /^[A-Z]-\d{2}:/.test(l.text.trim()))
    for (const { text: raw, line } of lines) {
      const v = parseCardVerdictLine(raw, file, line)
      const kept = [v.kept, ...v.alsoKept].filter(Boolean)
      for (const id of [...kept, ...v.liked]) {
        if (!page.cards.has(id)) fail(file, `line ${line}: ${id} is not on ${pageFile}`)
        if (slotOf(id) !== v.slot) fail(file, `line ${line}: ${id} is not a candidate of ${v.slot}`)
      }
      const subLane = page.subLanes[v.slot[0]]
      for (const id of kept.filter((k) => key.get(k) === 'new')) {
        out.push({ family, subLane, slot: v.slot, ballot: page.id, why: 'kept', card: page.cards.get(id), instead: null })
      }
      for (const id of v.liked) {
        out.push({ family, subLane, slot: v.slot, ballot: page.id, why: 'liked', card: page.cards.get(id), instead: kept.join(' + ') || null })
      }
    }
  }
  return out
}

/** Every reserved card of the ledgers under `root`, in family order, liked marks first, then A/B keeps. */
export function reserveEntries(root = ROOT) {
  const out = []
  for (const family of FAMILIES) {
    const { records, ballot } = loadFamily(family, root)
    for (const r of records) {
      for (const id of r.liked) {
        const card = r.candidates.find((c) => c.id === id)
        out.push({ family, subLane: r.subLane, slot: r.slot, ballot, why: 'liked', card, instead: [r.kept, ...r.alsoKept].filter(Boolean).join(' + ') || null })
      }
    }
    out.push(...abEntries(family, root))
  }
  return out
}

const HEADER = `# Card reserve

GENERATED by \`node scripts/skill-tune/card-reserve.mjs\` from the four card ledgers; never edit it by hand
(a test regenerates it and fails when it differs). It lists every card T ticked "liked, not chosen" and every
new draft T kept on an A/B ballot (spec 191).

How to use it: step 3 of \`/lane-creator\` reads this file. Where a reserved card fits a new slot's job, it may
stand as one of that slot's candidates, as it is or reworked to the new family's rulings, under a fresh id like
any candidate. A reserved card is ballot material only; it reaches the game only as a keep on a later ballot
(D88, D99).
`

const WHY = {
  liked: (e) => `liked, not chosen${e.instead ? ` (T kept ${e.instead})` : ''}`,
  kept: () => 'new draft kept on an A/B ballot',
}

/** The reserve file's text for a list of entries. */
export function renderReserve(entries) {
  if (!entries.length) return `${HEADER}\nNo card is in the reserve yet: no ballot has a liked mark and no A/B ballot has a kept draft.\n`
  const body = entries.map((e) => {
    const c = e.card
    return [
      `### ${e.family} ${c.id} (${WHY[e.why](e)})`,
      '',
      `- Family: ${e.family}, ${e.subLane}, slot ${e.slot}`,
      `- Ballot: ${e.ballot}`,
      `- Why it is here: ${WHY[e.why](e)}`,
      `- Type: ${c.type}`,
      `- FREE: ${c.free}`,
      `- PAID: ${c.paid ?? 'as FREE'}`,
      `- The drafter's why: ${c.why}`,
    ].join('\n')
  })
  return `${HEADER}\n${entries.length} card${entries.length === 1 ? '' : 's'}.\n\n${body.join('\n\n')}\n`
}

export function buildReserve(root = ROOT) {
  return renderReserve(reserveEntries(root))
}

function main() {
  const text = buildReserve()
  const file = join(ROOT, RESERVE_FILE)
  if (process.argv.includes('--check')) {
    if (!existsSync(file) || readFileSync(file, 'utf8') !== text) {
      console.error(`${RESERVE_FILE} is not what the ledgers give: run node scripts/skill-tune/card-reserve.mjs`)
      process.exit(1)
    }
    return
  }
  writeFileSync(file, text)
  console.log(`${RESERVE_FILE}: ${reserveEntries().length} reserved cards`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
