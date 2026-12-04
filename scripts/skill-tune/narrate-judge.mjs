// scripts/skill-tune/narrate-judge.mjs — how often the judge agrees with T (spec 190.2, A3).
//
//   node scripts/skill-tune/narrate-judge.mjs [--dry-run] [--cap N] [--no-examples]
//
// Writes docs/reports/skill-tune/narrate-judge.md. A measurement, not a gated baseline (D57).
// --dry-run uses a fake judge and makes no model call. --no-examples is the old judge (no worked examples).

import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { DEFAULT_CAP, MODEL, makeModel } from './model.mjs'
import { loadAll } from './narrate-data.mjs'
import { FLOOR, agreement, lintPass, measurable, modelJudge, pairKey, pickExamples, voiceSection } from './narrate-score.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const REPORT = 'docs/reports/skill-tune/narrate-judge.md'

// The first run (commit 93cdf28ce), the judge with no examples: the Before column.
export const BEFORE = {
  sha: '93cdf28ce',
  held: { agreed: 2, total: 6, percent: 33.3, inconsistent: 3 },
  all: { agreed: 6, total: 19, percent: 31.6, inconsistent: 11 },
  verdict: 'not measurable',
  calls: 38,
}

const pct = (x) => `${x.toFixed(1)}%`
const line = (r) => `${pct(r.percent)} (${r.agreed} of ${r.total} pairs agreed, ${r.inconsistent} order-inconsistent)`

export function renderReport({ sha, date, model, held, all, floor, calls, lint, failure, dry, examples = [], excluded = 0, before = BEFORE }) {
  const out = [
    '# Narrate judge: agreement with T',
    '',
    'A measurement, not a gated baseline (D57). Written by `node scripts/skill-tune/narrate-judge.mjs`; nothing else on disk.',
    '',
    `- Commit: ${sha}`,
    `- Date: ${date}`,
    `- Model: ${dry ? 'none (dry run, a fake judge, no model call)' : `Sonnet (\`claude -p --model ${model}\`)`}`,
    `- Model calls used: ${calls}`,
    '',
  ]
  if (failure) {
    out.push('## Result', '', `The run could not reach the model and stopped: ${failure}`, '', 'Verdict: not measurable (no run). Run it again in an attended session.', '')
  } else {
    out.push(
      '## Held-out pairs (the gate)',
      '',
      `- Agreement: ${line(held)}`,
      `- Floor: ${floor.percent}% agreement on at least ${floor.minPairs} held-out pairs`,
      `- Verdict: ${measurable(held, floor) ? 'measurable' : 'not measurable'}`,
      '',
      '## All pairs (information only; the judge is never tuned, so no leak)',
      '',
      `- Agreement: ${line(all)}`,
      '',
    )
    if (before) {
      const row = (label, b, a) => `| ${label} | ${b} | ${a} |`
      out.push(
        '## Before / After',
        '',
        `Before is the first run (commit ${before.sha}, no examples); after is this run (commit ${sha.slice(0, 9)}${examples.length ? ', four worked examples' : ', no examples'}).`,
        '',
        '| | Before | After |',
        '|---|---|---|',
        row('Held-out agreement', line(before.held), line(held)),
        row('All-pairs agreement', line(before.all), line(all)),
        row('Verdict', before.verdict, measurable(held, floor) ? 'measurable' : 'not measurable'),
        row('Model calls', before.calls, calls),
        '',
        `Verdict: ${measurable(held, floor) ? 'measurable' : 'not measurable'} (floor ${floor.percent}% on at least ${floor.minPairs} held-out pairs).`,
        '',
      )
    }
  }
  if (examples.length) {
    out.push(
      '## Worked examples in the judge prompt',
      '',
      `The same ${examples.length} train pairs head every prompt (rule: train side only; pairs with a note first; then ascending sha256 of ballot|slot|cut). Slots: ${examples.map((e) => e.slot).join(', ')}.`,
      `${excluded} example pair${excluded === 1 ? ' is' : 's are'} left out of the all-pairs figure, so the judge is never asked about a pair it was shown. No held-out text reaches any prompt.`,
      '',
    )
  }
  out.push(
    '## Lint pass on T\'s verdicts (no model call)',
    '',
    `- T's kept lines that pass the lint: ${lint.kept.pass} of ${lint.kept.n}`,
    `- T's cut lines that pass the lint: ${lint.cut.pass} of ${lint.cut.n}`,
    '',
    'A judged pair counts as agreed only when the judge picks T\'s keep in both A/B orders.',
    '',
  )
  return out.join('\n')
}

export function lintShare(pairs) {
  const share = (texts) => ({ n: texts.length, pass: texts.filter(lintPass).length })
  return { kept: share(pairs.map((p) => p.kept)), cut: share(pairs.map((p) => p.cut)) }
}

function main() {
  const argv = process.argv.slice(2)
  const dry = argv.includes('--dry-run')
  const ci = argv.indexOf('--cap')
  const cap = ci >= 0 ? Number(argv[ci + 1]) : DEFAULT_CAP
  if (!Number.isInteger(cap) || cap < 1) throw new Error('--cap needs a positive integer')

  const data = loadAll(ROOT)
  const pairs = data.pairs
  const heldPairs = pairs.filter((p) => p.side === 'heldout')
  const surfaces = new Map(data.records.map((r) => [`${r.ballot}|${r.slot}`, r.surface]))
  const surfaceOf = (p) => surfaces.get(`${p.ballot}|${p.slot}`) ?? ''
  const voice = voiceSection(readFileSync(join(ROOT, '.claude/skills/narrate/SKILL.md'), 'utf8'))

  const noExamples = argv.includes('--no-examples')
  const examples = noExamples ? [] : pickExamples(pairs)
  const shownSlots = new Set(examples.map((e) => `${e.ballot}|${e.slot}`)) // a slot's kept line was shown: leave every pair of it out
  const allPairs = pairs.filter((p) => !shownSlots.has(`${p.ballot}|${p.slot}`))

  const model = dry ? null : makeModel({ cap })
  const raw = dry ? () => 'kept' : modelJudge(model, voice, surfaceOf, examples)
  const memo = new Map() // held-out pairs are among all pairs: one model call per pair and order
  const judge = (p, order) => {
    const k = `${p.ballot}|${p.slot}|${p.cut}|${order}`
    if (!memo.has(k)) memo.set(k, raw(p, order))
    return memo.get(k)
  }

  let held = null
  let all = null
  let failure = null
  try {
    held = agreement(heldPairs, judge)
    all = agreement(allPairs, judge)
  } catch (e) {
    failure = e.message
  }
  const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim()
  const date = new Date().toISOString().slice(0, 10)
  const text = renderReport({ sha, date, model: MODEL, held, all, floor: FLOOR, calls: model?.calls ?? 0, lint: lintShare(pairs), failure, dry, examples, excluded: pairs.length - allPairs.length, before: noExamples ? null : BEFORE })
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
