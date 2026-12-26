// scripts/skill-tune/narrate-tune.mjs — one tuning round on /narrate, staged (spec 190.6, A7, A8).
//
//   node scripts/skill-tune/narrate-tune.mjs [--dry-run] [--cap N] [--save <file>]
//
// Runs round.mjs over the narrator pairs and writes two files: the proposal
// plan/ballots/tuning/narrate-<date>.md (the diff, the scores, the judge's agreement,
// three before-and-after drafts) and docs/reports/skill-tune/narrate-round.md (the cost
// and the rejected edits, which a later round is told not to propose again). It never
// edits SKILL.md or a game package (checkChangeSet). --save keeps the raw result,
// drafts included, outside the repo. --dry-run uses a fake model and writes nothing.
// A measurement, not a gated baseline.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { DEFAULT_CAP, MODEL, makeModel } from './model.mjs'
import { fakeRun, judgeVerdict, roundContext } from './narrate-round.mjs'
import { FLOOR } from './narrate-score.mjs'
import { LEARNED_HEADING, frozenPart, learnedLines, runRound, showEdit, slotsOf } from './round.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const SKILL = '.claude/skills/narrate/SKILL.md'
export const TUNING_DIR = 'plan/ballots/tuning'
export const REPORT = 'docs/reports/skill-tune/narrate-round.md'
const JUDGE_REPORT = 'docs/reports/skill-tune/narrate-judge.md'
export const PROPOSAL = /^plan\/ballots\/tuning\/narrate-\d{4}-\d{2}-\d{2}\.md$/

// ------------------------------------------------------------ A8: what a round may touch

/**
 * Violations for a round's change set (repo-relative paths): [] when clean. SKILL.md may
 * change in two ways only: the learned heading is added, empty, to a skill that had none;
 * or an attended adoption edits the learned section and nothing above it.
 */
export function checkChangeSet(paths, { adoption = false, skillBefore = '', skillAfter = '' } = {}) {
  const out = []
  for (const raw of paths) {
    const p = raw.replace(/\\/g, '/').replace(/^\.\//, '')
    if (/^(axiomancer-mechanics|axiomancer-mobile)\//.test(p)) out.push(`${p}: a round edits no game package file`)
    if (p !== SKILL) continue
    const seeded = frozenPart(skillBefore) === skillBefore.replace(/\s+$/, '') && skillAfter.replace(/\s+$/, '') === `${frozenPart(skillBefore)}\n\n${LEARNED_HEADING}`
    if (seeded) continue
    if (!adoption) out.push(`${p}: only an attended adoption edits the skill`)
    else if (frozenPart(skillBefore) !== frozenPart(skillAfter)) out.push(`${p}: an adoption edits only the learned section`)
  }
  return out
}

// ------------------------------------------------------------ reading

/** The edit lines an earlier report lists under "## Rejected edits". */
export function rejectedOf(text) {
  const m = /^## Rejected edits\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(text)
  return m ? [...m[1].matchAll(/^- `(.+)`$/gm)].map((x) => x[1]) : []
}

/** The judge report's held-out figures: with its worked examples, and without them (how the round judges). */
export function judgeFigures(text) {
  const sha = /^- Commit: (\w+)/m.exec(text)?.[1]?.slice(0, 9) ?? 'unknown'
  const withExamples = /## Held-out pairs[^\n]*\n\n- Agreement: (.+)$/m.exec(text)?.[1] ?? 'unknown'
  const without = /^\| Held-out agreement \| ([^|]+?) \|/m.exec(text)?.[1] ?? 'unknown'
  return { verdict: judgeVerdict(text) ?? 'unknown', sha, withExamples, without }
}

// ------------------------------------------------------------ rendering

const pct = (x) => (x == null ? 'not computed' : `${(100 * x).toFixed(1)}%`)

const diffOf = (kept) => ['```diff', ` ${LEARNED_HEADING}`, ...kept.flatMap((e) => (e.op === 'add' ? [`+${e.text}`] : e.op === 'delete' ? [`-${e.old}`] : [`-${e.old}`, `+${e.text}`])), '```'].join('\n')

export function renderProposal({ date, sha, res, judge, heldPairs, dry = false }) {
  const kept = res.kept.length > 0
  const reason = res.stoppedAt
    ? `The round stopped early (${res.stoppedAt}); it proposes nothing.`
    : res.notMeasurable
      ? 'The judge is below its floor, so the round is not measurable and proposes nothing.'
      : 'No candidate beat the current skill on the held-out slots, so the round proposes nothing.'
  return [
    `# /narrate tuning round, ${date}`,
    '',
    'A staged proposal (spec 190, A7). Nothing here is applied: T adopts, adopts in part or rejects in an attended session (190.7), and only then does the learned section of `.claude/skills/narrate/SKILL.md` change. A measurement, not a gated baseline (D57).',
    '',
    `- Commit: ${sha}`,
    `- Model: ${dry ? 'none (dry run)' : `Sonnet (\`claude -p --model ${MODEL}\`), drafts, judge and optimizer`}`,
    `- Model calls: ${res.calls} of ${res.plan.cap}`,
    `- Result: ${kept ? 'one candidate beat the current skill (below)' : reason}`,
    '',
    '## Diff to the learned section',
    '',
    kept ? diffOf(res.kept) : 'No change proposed.',
    '',
    '## Scores',
    '',
    `The score is the share of ${res.plan.held} held-out slots where a fresh draft passes the lint and T's kept line does not win both orders of the judge. One slot is ${res.plan.held ? (100 / res.plan.held).toFixed(0) : 0} points.`,
    '',
    `- Current skill, held-out: ${pct(res.before)}`,
    `- Current skill, train (information): ${pct(res.trainScore)}`,
    ...res.candidates.map((c) => `- ${pct(c.score)} held-out with \`${showEdit(c.edit)}\``),
    res.candidates.length ? '' : '- No candidate was scored.',
    '',
    "## The judge's agreement with T",
    '',
    `Verdict: ${judge.verdict}. Floor: ${FLOOR.percent}% agreement on at least ${FLOOR.minPairs} held-out pairs; the ledgers hold ${heldPairs}.`,
    '',
    `Measured at commit ${judge.sha} (\`${JUDGE_REPORT}\`), not again in this round.`,
    '',
    `- As this round judges (no worked examples): ${judge.without}`,
    `- With four worked examples: ${judge.withExamples}`,
    '',
    '## Three before-and-after drafts',
    '',
    'Scoring material, not game content: no line here is offered for the game (D88, D99).',
    '',
    res.samples.length
      ? `"Before" is the current skill. "After" is the best-scored candidate, \`${showEdit(res.sampleEdit)}\`${kept ? '' : ', which is NOT proposed'}.`
      : 'None: no candidate was scored, so there is no after to show.',
    '',
    ...res.samples.flatMap((s, i) => [`${i + 1}. ${s.slot}, ${s.surface}${s.brief ? ` (${s.brief})` : ''}`, `   - Before: ${s.before}`, `   - After: ${s.after}`, '']),
  ].join('\n').replace(/\n{3,}/g, '\n\n').replace(/\n*$/, '\n')
}

export function renderReport({ date, sha, res, rejected, proposal }) {
  return [
    '# /narrate tuning round: cost and rejected edits',
    '',
    'A measurement, not a gated baseline (D57). Written by `node scripts/skill-tune/narrate-tune.mjs`.',
    '',
    `- Commit: ${sha}`,
    `- Date: ${date}`,
    `- Proposal: \`${proposal}\``,
    `- Model calls: ${res.calls} of ${res.plan.cap} (plan: ${res.plan.calls}; ${res.plan.train} train slots, ${res.plan.held} held-out slots, ${res.plan.candidates} candidates)`,
    `- Wall time: ${(res.wallMs / 1000).toFixed(0)} s`,
    `- Edits proposed: ${res.proposed.length}; kept: ${res.kept.length}`,
    res.stoppedAt ? `- The round stopped early: ${res.stoppedAt}` : '',
    '',
    '## Rejected edits',
    '',
    'Candidates that did not score strictly higher than the skill they edited. A later round is told not to propose them again.',
    '',
    rejected.length ? rejected.map((l) => `- \`${l}\``).join('\n') : 'None.',
    '',
    '## Proposed and not rejected',
    '',
    'Edits that scored higher but were not kept (the judge was not measurable, or another candidate won), or were not scored.',
    '',
    res.proposed.map(showEdit).filter((l) => !rejected.includes(l) && !res.kept.map(showEdit).includes(l)).map((l) => `- \`${l}\``).join('\n') || 'None.',
    '',
  ].join('\n').replace(/\n{3,}/g, '\n\n').replace(/\n*$/, '\n')
}

/** Earlier rejections plus this round's: candidates not strictly above the current skill. */
export function rejectedAfter(prior, res) {
  const now = res.stoppedAt ? [] : res.candidates.filter((c) => c.score <= res.before).map((c) => showEdit(c.edit))
  return [...new Set([...prior, ...now])]
}

// ------------------------------------------------------------ main

/**
 * Writes a finished round under `root`: the proposal and the round report, nothing else.
 * Refused, with nothing written, when the skill is no longer the text the round scored.
 */
export function writeRound(root, { date, sha, res, prior, text, skillText }) {
  if (readFileSync(join(root, SKILL), 'utf8') !== skillText) throw new Error(`${SKILL} changed during the round`)
  const proposal = `${TUNING_DIR}/narrate-${date}.md`
  const files = [[proposal, text], [REPORT, renderReport({ date, sha, res, rejected: rejectedAfter(prior, res), proposal })]]
  const bad = checkChangeSet(files.map(([p]) => p))
  if (bad.length) throw new Error(bad.join('\n'))
  for (const [p, body] of files) {
    mkdirSync(join(root, dirname(p)), { recursive: true })
    writeFileSync(join(root, p), body)
  }
  return proposal
}

function main() {
  const argv = process.argv.slice(2)
  const dry = argv.includes('--dry-run')
  const arg = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : undefined)
  const cap = argv.includes('--cap') ? Number(arg('--cap')) : DEFAULT_CAP
  if (!Number.isInteger(cap) || cap < 1) throw new Error('--cap needs a positive integer')

  const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), 'utf8') : '')
  const judge = judgeFigures(read(JUDGE_REPORT))
  const prior = rejectedOf(read(REPORT))
  const ctx = roundContext(ROOT)
  const model = makeModel({ cap, run: dry ? fakeRun : undefined })
  const res = runRound({ ...ctx, model, measurable: judge.verdict === 'measurable', rejected: prior, log: (l) => console.error(l) })
  if (arg('--save')) writeFileSync(arg('--save'), `${JSON.stringify(res, null, 2)}\n`)
  // a round that never reached the model has nothing to report: say so loud, write nothing
  if (res.before == null) throw new Error(`the round scored nothing: ${res.stoppedAt}`)

  const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim()
  const date = new Date().toISOString().slice(0, 10)
  const text = renderProposal({ date, sha, res, judge, heldPairs: ctx.heldPairs.length, dry })
  console.log(text)
  if (dry) return
  writeRound(ROOT, { date, sha, res, prior, text, skillText: ctx.skillText })
  if (res.stoppedAt) process.exitCode = 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
