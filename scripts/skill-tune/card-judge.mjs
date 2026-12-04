// scripts/skill-tune/card-judge.mjs — how often the card judge names T's keep (specs 191.3 and 191.7, A4, A9, A10).
//
//   node scripts/skill-tune/card-judge.mjs [--dry-run] [--cap N] [--no-examples]
//
// Each slot is judged in all three cyclic orders, so a cap of N calls judges floor(N / 3) slots.
// Writes docs/reports/skill-tune/card-judge.md. A measurement, not a gated baseline (D57).
// --dry-run uses a fake judge, makes no model call and writes nothing. --no-examples drops the worked examples.

import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { loadAll, summarize } from './card-data.mjs'
import { FLOOR, LETTERS, ORDER_COUNT, measurable, modelJudge, pickExamples, planSlots, slotKey, topPickAgreement } from './card-score.mjs'
import { DEFAULT_CAP, MODEL, makeModel } from './model.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const REPORT = 'docs/reports/skill-tune/card-judge.md'
// The first run (commit c6c25be07): one order per slot, no examples. The Before column.
export const BEFORE = {
  sha: 'c6c25be07',
  overall: { judged: 100, agreed: 46, percent: 46.0, chance: 33.7 },
  families: {
    'blood-price': { judged: 22, agreed: 10, percent: 45.5 },
    elementalist: { judged: 26, agreed: 12, percent: 46.2 },
    defender: { judged: 26, agreed: 18, percent: 69.2 },
    merciful: { judged: 26, agreed: 6, percent: 23.1 },
  },
  positionB: 50.0,
  verdict: 'not measurable',
  calls: 100,
}

const pct = (x) => `${x.toFixed(1)}%`

const positions = (p) => {
  const n = Object.values(p).reduce((a, b) => a + b, 0)
  return LETTERS.slice(0, 4).split('').map((l) => `${l} ${p[l] ?? 0}${n ? ` (${pct((100 * (p[l] ?? 0)) / n)})` : ''}`).join(', ')
}

export function renderReport({ sha, date, cap, calls, dry, result, summary, failure, examples = {}, before = BEFORE, floor = FLOOR }) {
  const out = [
    '# Card judge: agreement with T',
    '',
    'A measurement, not a gated baseline (D57). Written by `node scripts/skill-tune/card-judge.mjs`; nothing else on disk.',
    '',
    `- Commit: ${sha}`,
    `- Date: ${date}`,
    `- Model: ${dry ? 'none (dry run, a fake judge, no model call)' : `Sonnet (\`claude -p --model ${MODEL}\`)`}`,
    `- Model calls used: ${calls} (cap ${cap})`,
    '',
  ]
  if (failure) {
    out.push('## Result', '', `The run could not reach the model and stopped: ${failure}`, '', 'Verdict: not measurable (no run). Run it again in an attended session.', '')
  } else {
    const { families, overall } = result
    const ok = measurable(overall, floor)
    const withExamples = Object.keys(examples).length > 0
    out.push(
      '## Top-pick agreement per held-out family',
      '',
      `Each judged slot shows the slot pitch, the family's Session 0 rulings and the candidates' text under neutral labels, once in each of the ${ORDER_COUNT} cyclic orders of a stable shuffle. A slot counts as agreed only when all ${ORDER_COUNT} picks name T's keep (a MERGE slot: either kept card); picks are compared as the card chosen, not the letter. Chance is the share of candidates T kept, per pick, and that share cubed for all ${ORDER_COUNT}.`,
      '',
      '| family | judged | judgeable | agreed (all three) | agreement | per-pick agreement | chance (per pick) | chance (all three) | changed with order | skipped (off page / cut) |',
      '|---|---|---|---|---|---|---|---|---|---|',
    )
    for (const [f, r] of Object.entries(families)) {
      out.push(`| ${f} | ${r.judged} | ${r.judgeable} | ${r.agreed} | ${pct(r.percent)} | ${pct(r.pickPercent)} | ${pct(r.chance)} | ${pct(r.chanceAll)} | ${r.changed} | ${r.skipped.offpage} / ${r.skipped.cut} |`)
    }
    out.push(
      `| **overall** | ${overall.judged} | ${Object.values(families).reduce((a, r) => a + r.judgeable, 0)} | ${overall.agreed} | ${pct(overall.percent)} | ${pct(overall.pickPercent)} | ${pct(overall.chance)} | ${pct(overall.chanceAll)} | ${overall.changed} | |`,
      '',
      `- Floor: the judge names T's keep in all ${ORDER_COUNT} orders in at least ${floor.percent}% of judged slots across the rotation`,
      `- Overall: ${pct(overall.percent)} of ${overall.judged} slots, beside chance ${pct(overall.chanceAll)} (all three) and ${pct(overall.chance)} (per pick)`,
      `- Order sensitivity: ${overall.changed} of ${overall.judged} slots had a pick that changed with the order`,
      `- Verdict: ${ok ? 'measurable' : 'not measurable'}`,
      '',
      '## Picked position (position bias)',
      '',
      `- Overall: ${positions(overall.positions)}`,
    )
    for (const [f, r] of Object.entries(families)) out.push(`- ${f}: ${positions(r.positions)}${r.unanswered ? ` (${r.unanswered} unanswered)` : ''}`)
    out.push('', 'Share of all picks. Even picks (about a third each) mean no position bias.', '')
    if (before) {
      const pos = overall.positions
      const picked = Object.values(pos).reduce((a, b) => a + b, 0)
      const row = (label, b, a) => `| ${label} | ${b} | ${a} |`
      out.push(
        '## Before / After',
        '',
        `Before is the first run (commit ${before.sha}: one order per slot, no examples, ${before.overall.judged} slots); after is this run (commit ${sha.slice(0, 9)}: ${ORDER_COUNT} orders per slot, ${withExamples ? 'four worked examples' : 'no examples'}, ${overall.judged} slots). The two runs judge different slot subsets, so read the change as indicative.`,
        '',
        '| | Before | After |',
        '|---|---|---|',
        ...Object.entries(families).map(([f, r]) => {
          const b = before.families[f]
          return row(`${f} agreement`, b ? `${pct(b.percent)} (${b.agreed} of ${b.judged})` : '-', `${pct(r.percent)} (${r.agreed} of ${r.judged}, all three orders)`)
        }),
        row('Overall agreement', `${pct(before.overall.percent)} (${before.overall.agreed} of ${before.overall.judged})`, `${pct(overall.percent)} (${overall.agreed} of ${overall.judged}, all three orders)`),
        row('Overall per-pick agreement', `${pct(before.overall.percent)}`, pct(overall.pickPercent)),
        row('Chance', pct(before.overall.chance), `${pct(overall.chance)} per pick, ${pct(overall.chanceAll)} all three`),
        row('Position B share', pct(before.positionB), picked ? pct((100 * (pos.B ?? 0)) / picked) : '-'),
        row('Slots changed with order', 'not measured', `${overall.changed} of ${overall.judged}`),
        row('Verdict', before.verdict, ok ? 'measurable' : 'not measurable'),
        row('Model calls', before.calls, calls),
        '',
      )
    }
    if (withExamples) {
      out.push(
        '## Worked examples in the judge prompt',
        '',
        'Four examples head every prompt, each a slot pitch, its candidates, T\'s keep and T\'s note. THE RULE: only judgeable slots (kept clean or edited) of the other families, never the family being judged; slots with a note of T\'s first, then ascending sha256 of `family/slot`; at most two per family. The same four serve every slot of the judged family; no held-out text reaches its prompt.',
        '',
        ...Object.entries(examples).map(([f, es]) => `- Judging ${f}: ${es.map(slotKey).join(', ')}`),
        '',
      )
    }
  }
  out.push('## Clean keeps per family (the live number, reported never gated)', '', '| family | slots | clean | edited | redrawn | cut | clean share |', '|---|---|---|---|---|---|---|')
  for (const s of summary) out.push(`| ${s.family} | ${s.slots} | ${s.clean} | ${s.edited} | ${s.redrawn} | ${s.cut} | ${pct(100 * s.cleanShare)} |`)
  out.push('', "Skipped slots: Blood Price's purple drafts kept off the page, and cut slots (no keep). Where a family has more judgeable slots than its share of the cap, a stable subset (lowest slot-id hash) was judged.", '')
  return out.join('\n')
}

function main() {
  const argv = process.argv.slice(2)
  const dry = argv.includes('--dry-run')
  const ci = argv.indexOf('--cap')
  const cap = ci >= 0 ? Number(argv[ci + 1]) : DEFAULT_CAP
  if (!Number.isInteger(cap) || cap < ORDER_COUNT) throw new Error(`--cap needs an integer of at least ${ORDER_COUNT}`)
  const noExamples = argv.includes('--no-examples')

  const all = loadAll(ROOT)
  const records = all.flatMap((f) => f.records)
  const rulings = Object.fromEntries(all.map((f) => [f.family, f.rulings]))
  const plan = planSlots(records, Math.floor(cap / ORDER_COUNT))
  const slotCount = plan.reduce((a, p) => a + p.chosen.length, 0)
  console.error(`plan (cap ${cap}): ${slotCount} slots x ${ORDER_COUNT} orders = ${slotCount * ORDER_COUNT} calls; ${plan.map((p) => `${p.family} ${p.chosen.length} of ${p.judgeable} judgeable (skip ${p.skipped.offpage} off page, ${p.skipped.cut} cut)`).join('; ')}`)

  const model = dry ? null : makeModel({ cap })
  const examples = noExamples ? {} : Object.fromEntries(all.map((f) => [f.family, pickExamples(records, f.family)]))
  const judge = dry ? () => 0 : modelJudge(model, (f) => examples[f] ?? [])
  let result = null
  let failure = null
  try {
    result = topPickAgreement(records, judge, { rulingsOf: (f) => rulings[f], cap })
  } catch (e) {
    failure = e.message
  }
  const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim()
  const date = new Date().toISOString().slice(0, 10)
  const text = renderReport({ sha, date, cap, calls: model?.calls ?? 0, dry, result, summary: summarize(all), failure, examples, before: noExamples ? null : BEFORE })
  if (dry) {
    console.log(text)
    return
  }
  mkdirSync(join(ROOT, dirname(REPORT)), { recursive: true })
  writeFileSync(join(ROOT, REPORT), text)
  console.log(text)
  if (failure) process.exitCode = 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
