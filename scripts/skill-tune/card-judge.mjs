// scripts/skill-tune/card-judge.mjs — how often the card judge names T's keep (spec 191.3, A4).
//
//   node scripts/skill-tune/card-judge.mjs [--dry-run] [--cap N]
//
// Writes docs/reports/skill-tune/card-judge.md. A measurement, not a gated baseline (D57).
// --dry-run uses a fake judge, makes no model call and writes nothing.

import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { loadAll, summarize } from './card-data.mjs'
import { FLOOR, LETTERS, measurable, modelJudge, planSlots, topPickAgreement } from './card-score.mjs'
import { DEFAULT_CAP, MODEL, makeModel } from './model.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const REPORT = 'docs/reports/skill-tune/card-judge.md'
const pct = (x) => `${x.toFixed(1)}%`

const positions = (p) => {
  const n = Object.values(p).reduce((a, b) => a + b, 0)
  return LETTERS.slice(0, 4).split('').map((l) => `${l} ${p[l] ?? 0}${n ? ` (${pct((100 * (p[l] ?? 0)) / n)})` : ''}`).join(', ')
}

export function renderReport({ sha, date, cap, calls, dry, result, summary, failure, floor = FLOOR }) {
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
    out.push(
      '## Top-pick agreement per held-out family',
      '',
      "Each judged slot shows the slot pitch, the family's Session 0 rulings and the candidates' text under neutral labels in a stable shuffled order. The judge names the card T would keep. A MERGE slot counts either kept card. Chance is the share of candidates T kept.",
      '',
      '| family | judged | judgeable | agreed | agreement | chance | skipped (off page / cut) |',
      '|---|---|---|---|---|---|---|',
    )
    for (const [f, r] of Object.entries(families)) {
      out.push(`| ${f} | ${r.judged} | ${r.judgeable} | ${r.agreed} | ${pct(r.percent)} | ${pct(r.chance)} | ${r.skipped.offpage} / ${r.skipped.cut} |`)
    }
    out.push(
      `| **overall** | ${overall.judged} | ${Object.values(families).reduce((a, r) => a + r.judgeable, 0)} | ${overall.agreed} | ${pct(overall.percent)} | ${pct(overall.chance)} | |`,
      '',
      `- Floor: the judge names T's keep in at least ${floor.percent}% of judged slots across the rotation`,
      `- Overall: ${pct(overall.percent)} of ${overall.judged} slots, beside chance ${pct(overall.chance)}`,
      `- Verdict: ${ok ? 'measurable' : 'not measurable'}`,
      '',
      '## Picked position (position bias)',
      '',
      `- Overall: ${positions(overall.positions)}`,
    )
    for (const [f, r] of Object.entries(families)) out.push(`- ${f}: ${positions(r.positions)}${r.unanswered ? ` (${r.unanswered} unanswered)` : ''}`)
    out.push('', 'Even picks (about a third each) mean no position bias.', '')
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
  if (!Number.isInteger(cap) || cap < 1) throw new Error('--cap needs a positive integer')

  const all = loadAll(ROOT)
  const records = all.flatMap((f) => f.records)
  const rulings = Object.fromEntries(all.map((f) => [f.family, f.rulings]))
  const plan = planSlots(records, cap)
  console.error(`plan (cap ${cap}): ${plan.map((p) => `${p.family} ${p.chosen.length} of ${p.judgeable} judgeable (skip ${p.skipped.offpage} off page, ${p.skipped.cut} cut)`).join('; ')}`)

  const model = dry ? null : makeModel({ cap })
  const judge = dry ? () => 0 : modelJudge(model)
  let result = null
  let failure = null
  try {
    result = topPickAgreement(records, judge, { rulingsOf: (f) => rulings[f], cap })
  } catch (e) {
    failure = e.message
  }
  const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim()
  const date = new Date().toISOString().slice(0, 10)
  const text = renderReport({ sha, date, cap, calls: model?.calls ?? 0, dry, result, summary: summarize(all), failure })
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
