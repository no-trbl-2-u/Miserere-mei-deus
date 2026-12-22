// scripts/skill-tune/narrate-round.mjs — run one tuning round with the Node engine (spec 190.3).
//
//   node scripts/skill-tune/narrate-round.mjs [--dry-run] [--cap N]
//
// Writes the "## Node engine" section of docs/reports/skill-tune/engine-trial.md (the
// "## SkillOpt package" section is kept as found). A measurement, not a gated baseline
// (D57). --dry-run uses a fake model, makes no model call and writes nothing.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { DEFAULT_CAP, MODEL, makeModel } from './model.mjs'
import { loadAll, loadBallotPages } from './narrate-data.mjs'
import { runRound, showEdit } from './round.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const REPORT = 'docs/reports/skill-tune/engine-trial.md'
const JUDGE_REPORT = 'docs/reports/skill-tune/narrate-judge.md'
const SKILLOPT_STUB = 'Filled by 190.4.'

/** 'measurable' | 'not measurable' | null, from the judge report's verdict line. */
export function judgeVerdict(text) {
  const m = /^- Verdict: (not measurable|measurable)\s*$/m.exec(text) ?? /^Verdict: (not measurable|measurable)/m.exec(text)
  return m ? m[1] : null
}

/** The SkillOpt package section of an earlier report (kept across reruns), else the stub. */
export function skillOptBodyOf(text) {
  const m = /^## SkillOpt package\n\n([\s\S]*?)\n*(?![\s\S])/m.exec(text)
  return m && m[1].trim() ? m[1].trim() : SKILLOPT_STUB
}

/** The no-model stand-in of a dry run. */
export const fakeRun = (prompt) => (/^Which line would the editor keep/m.test(prompt) || /Answer with a single letter/.test(prompt) ? 'A' : /^Propose at most|Reply with only edit lines/m.test(prompt) ? 'ADD: Name the place, not the feeling.' : 'The tide takes the lamp and keeps it.')

/** What runRound reads from the repo: the skill, the split pairs and how to describe a slot. */
export function roundContext(root = ROOT) {
  const data = loadAll(root)
  const rec = new Map(data.records.map((r) => [`${r.ballot}|${r.slot}`, r]))
  const briefs = new Map()
  for (const pg of loadBallotPages(root).values()) for (const s of pg.slots) briefs.set(`${pg.id}|${s.slot}`, [s.foe ?? s.name, s.role].filter(Boolean).join(': '))
  const key = (p) => `${p.ballot}|${p.slot}`
  return {
    skillText: readFileSync(join(root, '.claude/skills/narrate/SKILL.md'), 'utf8'),
    trainPairs: data.pairs.filter((p) => p.side === 'train'),
    heldPairs: data.pairs.filter((p) => p.side === 'heldout'),
    surfaceOf: (p) => rec.get(key(p))?.surface ?? '',
    stopOf: (p) => rec.get(key(p))?.stop ?? null,
    briefOf: (p) => briefs.get(key(p)) ?? '',
  }
}

const pct = (x) => `${(100 * x).toFixed(1)}%`
const secs = (ms) => `${(ms / 1000).toFixed(1)} s`

export function renderReport({ sha, date, dry, res, verdict, skillOptBody }) {
  const out = [
    '# Engine trial: one tuning round, two engines',
    '',
    'A measurement, not a gated baseline (D57). The same data, split and judge for both engines: the 19 narrator pairs from `scripts/skill-tune/narrate-data.mjs` (13 train, 6 held out; the round uses the first pair of each slot: 10 train slots, 5 held-out slots), the judge of `scripts/skill-tune/narrate-score.mjs` (voice section only, never T\'s notes), Sonnet for drafts, judge and optimizer, a cap of 100 model calls per round. Nothing is applied to the skill.',
    '',
    `- Commit: ${sha}`,
    `- Date: ${date}`,
    `- Model: ${dry ? 'none (dry run)' : `Sonnet (\`claude -p --model ${MODEL}\`)`}`,
    '',
    '## Node engine',
    '',
    'Written by `node scripts/skill-tune/narrate-round.mjs` (`scripts/skill-tune/round.mjs`). The score of a skill is the share of held-out slots where its draft passes the lint and the judge does not prefer T\'s kept line (T\'s line must win both A/B orders to count against the draft).',
    '',
    `- Judge verdict the round ran under: ${verdict ?? 'unknown'} (\`${JUDGE_REPORT}\`)`,
    `- Held-out score before: ${res.before == null ? 'not computed' : pct(res.before)}`,
    `- Held-out score after: ${res.after == null ? 'not computed' : pct(res.after)}`,
    `- Edits proposed: ${res.proposed.length}`,
    `- Edits kept: ${res.kept.length}${res.notMeasurable ? ' (not measurable: nothing kept)' : ''}`,
    `- Model calls: ${res.calls} of ${res.plan.cap} (plan: ${res.plan.calls}; ${res.plan.train} train slots, ${res.plan.held} held-out slots, ${res.plan.candidates} candidates scored)`,
    `- Wall time: ${secs(res.wallMs)}`,
    res.trainScore == null ? '' : `- Train score of the current skill (information): ${pct(res.trainScore)}`,
    res.stoppedAt ? `- The round stopped early: ${res.stoppedAt}` : '',
    '',
    '### Edits proposed (verbatim; suggestions for the learned section, not content)',
    '',
    res.proposed.length ? res.proposed.map((e) => `- \`${showEdit(e)}\``).join('\n') : '- none',
    '',
    '### Candidate held-out scores',
    '',
    res.candidates.length ? res.candidates.map((c) => `- ${pct(c.score)} with \`${showEdit(c.edit)}\``).join('\n') : '- none scored',
    '',
    '## SkillOpt package',
    '',
    skillOptBody,
    '',
  ]
  return out.filter((l) => l !== undefined && !(l === '' && false)).join('\n').replace(/\n{3,}/g, '\n\n')
}

function main() {
  const argv = process.argv.slice(2)
  const dry = argv.includes('--dry-run')
  const ci = argv.indexOf('--cap')
  const cap = ci >= 0 ? Number(argv[ci + 1]) : DEFAULT_CAP
  if (!Number.isInteger(cap) || cap < 1) throw new Error('--cap needs a positive integer')

  const judgeText = existsSync(join(ROOT, JUDGE_REPORT)) ? readFileSync(join(ROOT, JUDGE_REPORT), 'utf8') : ''
  const verdict = judgeVerdict(judgeText)
  const model = makeModel({ cap, run: dry ? fakeRun : undefined })
  const res = runRound({ ...roundContext(ROOT), model, measurable: verdict === 'measurable', log: (l) => console.error(l) })
  const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim()
  const date = new Date().toISOString().slice(0, 10)
  const path = join(ROOT, REPORT)
  const skillOptBody = existsSync(path) ? skillOptBodyOf(readFileSync(path, 'utf8')) : SKILLOPT_STUB
  const text = renderReport({ sha, date, dry, res, verdict, skillOptBody })
  console.log(text)
  if (dry) return
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
  if (res.stoppedAt) process.exitCode = 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
