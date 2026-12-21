// scripts/skill-tune/status.mjs — how much T has voted since the last ruled tuning proposal (spec 191.6, A8).
//
// Prints, per target, how many verdicts are newer than the last proposal T (or T's stand-in) ruled on. When a
// count is not zero, a tuning round has new material: step 5 of /lane-creator runs this after it writes a card
// ballot's verdicts, and runs a round before the next family's step 3 when the card target shows new slots.
//
//   node scripts/skill-tune/status.mjs          one line per target
//   node scripts/skill-tune/status.mjs --json   the same as JSON
//
// THE CARD TARGET counts card slots.
//   - A ruled proposal is a file `plan/ballots/tuning/card-*-<YYYY-MM-DD>.md` with a `## Ruling` section that
//     holds one `- Ballots seen: <id>, <id>, ...` line: the ballot ids whose verdicts the proposal read. The last
//     ruled proposal is the one with the newest date in its name (the later name breaks a tie).
//   - A voted card ballot is an entry of `plan/ballots/index.html`'s BALLOTS array with kind `cards` and status
//     `closed` or `complete`. A family's own ballot (`rehearsal-<family>.ballot.html`) counts one slot per record
//     card-data.mjs reads from its ledger; any other card ballot (an A/B ballot) counts one slot per slot named
//     by a verdict line in its ledger's `## A/B verdicts <id>` section.
//   - New slots: the slots of every voted card ballot the last ruled proposal did not see. With no ruled proposal,
//     every voted slot is new.
//
// The narrator target is spec 190.8's to add beside this one. A measurement, never a gate.

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { FAMILIES, fences, loadFamily, section } from './card-data.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const TUNING = 'plan/ballots/tuning'
const INDEX = 'plan/ballots/index.html'

/** The BALLOTS array of the ballot index under `root`. */
export function indexBallots(root = ROOT) {
  const html = readFileSync(join(root, INDEX), 'utf8')
  const m = html.match(/const BALLOTS = (\[[\s\S]*?\n\]);/)
  if (!m) throw new Error(`${INDEX}: no BALLOTS array`)
  return JSON.parse(JSON.stringify(vm.runInNewContext(m[1])))
}

/** The newest card proposal with a ruling, as { file, date, seen: Set }, or null when none is ruled. */
export function lastRuledCardProposal(root = ROOT) {
  const dir = join(root, TUNING)
  if (!existsSync(dir)) return null
  const ruled = []
  for (const name of readdirSync(dir)) {
    const m = /^card-.+-(\d{4}-\d{2}-\d{2})\.md$/.exec(name)
    if (!m) continue
    const text = readFileSync(join(dir, name), 'utf8')
    if (!/^## Ruling\b/m.test(text)) continue
    const body = section(text, 'Ruling', `${TUNING}/${name}`).body
    const seen = /^- Ballots seen: (.+)$/m.exec(body)
    if (!seen) throw new Error(`${TUNING}/${name}: its Ruling has no "- Ballots seen:" line`)
    ruled.push({ file: `${TUNING}/${name}`, date: m[1], seen: new Set(seen[1].split(',').map((s) => s.trim()).filter(Boolean)) })
  }
  ruled.sort((a, b) => a.date.localeCompare(b.date) || a.file.localeCompare(b.file))
  return ruled.at(-1) ?? null
}

/** Slots named by verdict lines in a ledger's `## A/B verdicts <id>` section (0 when it has none). */
function abVerdictSlots(root, ledger, id) {
  const file = `plan/ballots/${ledger}`
  const text = readFileSync(join(root, file), 'utf8')
  const heading = `## A/B verdicts ${id}`
  if (!text.split('\n').some((l) => l.trim() === heading || l.startsWith(`${heading} `))) return 0
  const lines = fences(section(text, `A/B verdicts ${id}`, file)).flatMap((b) => b.lines)
  return new Set(lines.map((l) => /^([A-Z]-\d{2}):/.exec(l.text.trim())?.[1]).filter(Boolean)).size
}

/** Every voted card ballot under `root` as { id, slots }. */
export function votedCardBallots(root = ROOT) {
  const out = []
  for (const b of indexBallots(root)) {
    if (b.kind !== 'cards' || !['closed', 'complete'].includes(b.status)) continue
    const family = FAMILIES.find((f) => b.file === `rehearsal-${f}.ballot.html`)
    const slots = family ? loadFamily(family, root).records.length : abVerdictSlots(root, b.ledger, b.id)
    out.push({ id: b.id, slots })
  }
  return out
}

/** The card target: { target, newSlots, since, ballots } with the ballots that hold new slots. */
export function cardStatus(root = ROOT) {
  const last = lastRuledCardProposal(root)
  const fresh = votedCardBallots(root).filter((b) => !last?.seen.has(b.id) && b.slots > 0)
  return {
    target: 'card',
    newSlots: fresh.reduce((n, b) => n + b.slots, 0),
    since: last ? last.file : null,
    ballots: fresh,
  }
}

export function status(root = ROOT) {
  return [cardStatus(root)]
}

/** One line per target, as the script prints it. */
export function render(rows) {
  return rows.map((r) => {
    const since = r.since ? `since ${r.since}` : 'with no ruled proposal yet'
    const which = r.ballots.length ? ` (${r.ballots.map((b) => `${b.id} ${b.slots}`).join(', ')})` : ''
    return `${r.target}: ${r.newSlots} new slots ${since}${which}`
  }).join('\n')
}

function main() {
  const rows = status()
  console.log(process.argv.includes('--json') ? JSON.stringify(rows, null, 2) : render(rows))
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
