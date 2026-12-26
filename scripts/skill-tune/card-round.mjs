// scripts/skill-tune/card-round.mjs — one tuning round on card drafting, staged (spec 191.4, A5, A6).
//
//   node scripts/skill-tune/card-round.mjs [--dry-run] [--cap N] [--held <family>]
//
// Runs the Node engine's pieces (round.mjs: edits, plan) over the card data. The guidance under
// tuning is the bullets of docs/lane-creator-drafting.md, "## Guidance". The round writes ONE file,
// plan/ballots/tuning/card-drafting-<date>.md (the diff, the scores per held-out family, the judge's
// agreement, three before-and-after drafts). It never edits the guidance file, a ballot, a ledger or
// a game package (A6, checkChangeSet). Drafts live in memory; only the three samples reach the file.
// A judge below its floor makes no model call and proposes nothing. --dry-run uses a fake model and
// writes nothing.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { loadAll } from './card-data.mjs'
import { FLOOR, cardJudgePrompt, hash, keepIds, parseChoice, pickExamples, skipReason, slotKey } from './card-score.mjs'
import { DEFAULT_CAP, MODEL, makeModel } from './model.mjs'
import { MAX_EDITS, applyEdit, parseEdits, planBudget, showEdit } from './round.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const GUIDANCE = 'docs/lane-creator-drafting.md'
const JUDGE_REPORT = 'docs/reports/skill-tune/card-judge.md'
export const TUNING_DIR = 'plan/ballots/tuning'
export const DRAFT_START = 'You draft one candidate card'
export const PROPOSE_START = 'You tune the drafting guidance'
const TRAIN_SLOTS = 6
const HELD_SLOTS = 6
const SAMPLES = 3

// ------------------------------------------------------------ A6: what a round may touch

/**
 * Violations for a round's change set (repo-relative paths): [] when clean. The guidance file
 * only inside an attended adoption; never a ballot, a ledger, the frozen flow files or a game package.
 */
export function checkChangeSet(paths, { adoption = false } = {}) {
  const out = []
  for (const raw of paths) {
    const p = raw.replace(/\\/g, '/').replace(/^\.\//, '')
    if (p === GUIDANCE) {
      if (!adoption) out.push(`${p}: only an attended adoption edits the guidance file`)
    } else if (/^plan\/ballots\/(?!tuning\/)/.test(p)) out.push(`${p}: a round edits no ballot or ledger`)
    else if (/^(axiomancer-mechanics|axiomancer-mobile)\//.test(p)) out.push(`${p}: a round edits no game package file`)
    else if (['docs/lane-creator.md', 'docs/card-spec.md', 'docs/card-voice.md', '.claude/commands/lane-creator.md'].includes(p)) out.push(`${p}: frozen to the round`)
  }
  return out
}

// ------------------------------------------------------------ reading

/** The learned lines: the "- " bullets under "## Guidance". */
export function guidanceLines(text) {
  const m = /^## Guidance\s*\n([\s\S]*)$/m.exec(text)
  if (!m) return []
  return m[1].split('\n').map((l) => /^- (.+)$/.exec(l.trim())?.[1]).filter(Boolean)
}

/** { verdict, rows } from the card judge report: one row per family and the overall row. */
export function judgeAgreement(text) {
  const verdict = /^- Verdict: (not measurable|measurable)\s*$/m.exec(text)?.[1] ?? null
  const rows = []
  for (const line of text.split('\n')) {
    const c = line.split('|').map((s) => s.trim())
    if (c.length < 8 || !/%$/.test(c[5]) || rows.some((r) => r.family === c[1].replace(/\*/g, '')) || !/^\|\s*(\*\*overall\*\*|blood-price|elementalist|defender|merciful)\s*\|/.test(line)) continue
    rows.push({ family: c[1].replace(/\*/g, ''), judged: Number(c[2]), agreed: Number(c[4]), agreement: c[5], perPick: c[6], chance: c[7] })
  }
  return { verdict, rows }
}

// ------------------------------------------------------------ prompts

export function draftPrompt({ guidance, rulings, record }) {
  return [
    `${DRAFT_START} for a card game, for this slot. Follow the rulings and the learned guidance. Do not ask a question.`,
    '',
    'Rulings for this card family:',
    rulings || '(none)',
    '',
    'Learned guidance:',
    guidance.length ? guidance.map((l) => `- ${l}`).join('\n') : '(none yet)',
    '',
    `The slot: ${record.pitch}`,
    '',
    'Reply with the card only, in two lines: "FREE: <text>" and "PAID: <text or none>". No name, no colour, no comment.',
  ].join('\n')
}

export function proposePrompt({ guidance, losses }) {
  return [
    `${PROPOSE_START} of a card-drafting step. It holds short rules drawn from the designer's picks.`,
    '',
    'Current guidance:',
    guidance.length ? guidance.map((l) => `  ${l}`).join('\n') : '  (empty)',
    '',
    "Slots where the draft lost to the designer's kept card:",
    ...losses.flatMap((x, i) => ['', `${i + 1}. ${x.pitch}`, `   Designer kept FREE: ${x.kept.free}`, `   Draft: ${x.draft.free}`, x.note ? `   Designer's note: ${x.note}` : ''].filter(Boolean)),
    '',
    `Propose at most ${MAX_EDITS} small edits to the guidance: each one a short rule line that would make the draft more like what the designer keeps.`,
    'Reply with only edit lines, one per line, in exactly these forms:',
    'ADD: <new rule line>',
    'DELETE: <an existing guidance line, verbatim>',
    'REPLACE: <an existing guidance line, verbatim> => <new rule line>',
    'Or reply with the single word NONE. No other text.',
  ].join('\n')
}

// ------------------------------------------------------------ the round

const keptCard = (r) => r.candidates.find((c) => c.id === keepIds(r)[0])
const byHash = (a, b) => (hash(slotKey(a)) < hash(slotKey(b)) ? -1 : 1)

function parseDraft(reply, kept) {
  const free = /^FREE:\s*(.+)$/im.exec(reply)?.[1]?.trim()
  const paid = /^PAID:\s*(.+)$/im.exec(reply)?.[1]?.trim()
  return { id: 'draft', type: kept.type, free: free ?? String(reply).trim(), paid: paid && !/^none$/i.test(paid) ? paid : null, why: '' }
}

/**
 * The round. ctx: { records, rulingsOf(family), guidance (lines), model (counted), measurable,
 * heldOut, trainN, heldN }. Not measurable: no model call, nothing kept. Returns
 * { heldOut, before, after, proposed, kept, candidates, samples, calls, plan, stoppedAt, ... }.
 */
export function runCardRound(ctx) {
  const { records, model, heldOut, guidance } = ctx
  const usable = records.filter((r) => !skipReason(r) && (r.keep === 'clean' || r.keep === 'edited')).sort(byHash)
  const trainAll = usable.filter((r) => r.family !== heldOut)
  const heldAll = usable.filter((r) => r.family === heldOut)
  let trainN = Math.min(ctx.trainN ?? TRAIN_SLOTS, trainAll.length)
  let heldN = Math.min(ctx.heldN ?? HELD_SLOTS, heldAll.length)
  const cap = model.cap ?? Infinity
  while (heldN > 1 && !planBudget({ trainN, heldN, cap }).candidates) heldN -= 1
  while (trainN > 1 && !planBudget({ trainN, heldN, cap }).fits) trainN -= 1
  const plan = planBudget({ trainN, heldN, cap })
  const train = trainAll.slice(0, trainN)
  const held = heldAll.slice(0, heldN)
  const res = { heldOut, plan, guidance, before: null, after: null, trainScore: null, proposed: [], kept: [], candidates: [], samples: [], notMeasurable: !ctx.measurable, stoppedAt: null, calls: 0 }
  if (!ctx.measurable) return res

  const draftFor = (r, lines) => parseDraft(model(draftPrompt({ guidance: lines, rulings: ctx.rulingsOf(r.family), record: r })), keptCard(r))
  // true when the designer's kept card is preferred over the draft in this order
  const keptWins = (r, draft, keptFirst) => {
    // a draft has no why, so neither card shows one: a blank "Why:" on the draft alone would give it away
    const noWhy = (c) => ({ ...c, why: '-' })
    const order = (keptFirst ? [keptCard(r), draft] : [draft, keptCard(r)]).map(noWhy)
    // the judge the floor certified: worked examples from the other families
    const reply = model(cardJudgePrompt(r, ctx.rulingsOf(r.family), order, pickExamples(records, r.family)))
    const i = parseChoice(reply, 2)
    // an unread reply is no score: counting it either way would move the result
    if (i < 0) throw new Error(`unreadable judge reply for ${slotKey(r)}: ${JSON.stringify(String(reply).slice(0, 60))}`)
    return order[i].id !== 'draft'
  }
  const scoreTrain = (r, d) => (keptWins(r, d, hash(slotKey(r)) % 2 === 0) ? 0 : 1)
  const scoreHeld = (r, d) => (keptWins(r, d, true) && keptWins(r, d, false) ? 0 : 1)
  const heldScore = (lines, keep) => {
    let s = 0
    for (const r of held) {
      const d = draftFor(r, lines)
      s += scoreHeld(r, d)
      if (keep) keep.push({ slot: slotKey(r), pitch: r.pitch, draft: d })
    }
    return held.length ? s / held.length : 0
  }
  try {
    const losses = []
    let ts = 0
    for (const r of train) {
      const d = draftFor(r, guidance)
      const s = scoreTrain(r, d)
      ts += s
      if (!s) losses.push({ pitch: r.pitch, kept: keptCard(r), draft: d, note: r.note })
    }
    res.trainScore = train.length ? ts / train.length : 0
    if (losses.length) res.proposed = parseEdits(model(proposePrompt({ guidance, losses })), guidance)
    const base = []
    res.before = heldScore(guidance, base)
    res.after = res.before
    const drafts = new Map()
    for (const e of res.proposed.slice(0, plan.candidates)) {
      const out = []
      res.candidates.push({ edit: e, score: heldScore(applyEdit(guidance, e), out) })
      drafts.set(e, out)
    }
    const best = res.candidates.reduce((b, c) => (!b || c.score > b.score ? c : b), null)
    if (best && best.score > res.before) {
      res.kept = [best.edit]
      res.after = best.score
      const after = drafts.get(best.edit)
      res.samples = base.slice(0, SAMPLES).map((b, i) => ({ slot: b.slot, pitch: b.pitch, before: b.draft, after: after[i].draft }))
    }
  } catch (e) {
    res.stoppedAt = e.message
  }
  res.calls = model.calls ?? 0
  return res
}

// ------------------------------------------------------------ the proposal file

const pct = (x) => `${(100 * x).toFixed(1)}%`
const cardText = (c) => `FREE: ${c.free}${c.paid ? ` | PAID: ${c.paid}` : ''}`

export function renderProposal({ date, sha, res, judge, floor, current, dry = false }) {
  const kept = res.kept.length > 0
  const reason = res.notMeasurable
    ? `The judge is below its floor (${floor}%), so the round is not measurable and proposes nothing.`
    : res.stoppedAt
      ? `The round stopped early (${res.stoppedAt}); it proposes nothing.`
      : 'No candidate beat the current guidance on the held-out family, so the round proposes nothing.'
  const out = [
    `# Card drafting tuning round, ${date}`,
    '',
    'A staged proposal (spec 191, A5). Nothing here is applied: T adopts or rejects in an attended session, and only then does `docs/lane-creator-drafting.md` change. A measurement, not a gated baseline (D57).',
    '',
    `- Commit: ${sha}`,
    `- Model: ${dry ? 'none (dry run)' : res.notMeasurable ? `none called (Sonnet \`${MODEL}\` was not asked)` : `Sonnet (\`claude -p --model ${MODEL}\`)`}`,
    `- Held-out family: ${res.heldOut}`,
    `- Model calls: ${res.calls} of ${res.plan.cap}`,
    `- Result: ${kept ? 'one candidate beat the current guidance (below)' : reason}`,
    '',
    '## Diff to docs/lane-creator-drafting.md',
    '',
    kept ? ['```diff', ...res.kept.map((e) => (e.op === 'add' ? `+- ${e.text}` : e.op === 'delete' ? `-- ${e.old}` : `-- ${e.old}\n+- ${e.text}`)), '```'].join('\n') : 'No change proposed.',
    '',
    '## Scores per held-out family',
    '',
    'The score is the share of held-out slots where a fresh draft is not beaten by T\'s kept card in both orders of the judge.',
    '',
    '| held-out family | current guidance | best candidate | slots |',
    '|---|---|---|---|',
    `| ${res.heldOut} | ${res.before == null ? 'not computed' : pct(res.before)} | ${res.before == null ? 'not computed' : pct(res.after)} | ${res.notMeasurable ? 0 : res.plan.held} |`,
    '',
    'The other families were not held out in this round.',
    '',
    res.candidates.length ? res.candidates.map((c) => `- ${pct(c.score)} with \`${showEdit(c.edit)}\``).join('\n') : '- No candidate was scored.',
    '',
    res.trainScore == null ? '' : `Train score of the current guidance (information): ${pct(res.trainScore)}.\n`,
    '## The judge\'s agreement with T',
    '',
    `Verdict: ${judge.verdict ?? 'unknown'} (\`${JUDGE_REPORT}\`). Floor: ${floor}% of judged slots, all three orders naming T's keep.`,
    '',
    '| family | judged slots | agreed | agreement | per pick | chance (per pick) |',
    '|---|---|---|---|---|---|',
    ...judge.rows.map((r) => `| ${r.family} | ${r.judged} | ${r.agreed ?? '-'} | ${r.agreement} | ${r.perPick ?? '-'} | ${r.chance ?? '-'} |`),
    '',
    '## Three before-and-after drafts',
    '',
    kept
      ? res.samples.flatMap((s, i) => [`${i + 1}. ${s.pitch}`, `   - Before: ${cardText(s.before)}`, `   - After: ${cardText(s.after)}`, '']).join('\n')
      : 'None: no candidate beat the current guidance, so there is no after to show. Drafts are scoring material and stay in the scratchpad (D88, D99).',
    '',
    `## Current guidance (${current.length} lines)`,
    '',
    current.length ? current.map((l) => `- ${l}`).join('\n') : 'None adopted yet.',
    '',
  ]
  return out.join('\n').replace(/\n{3,}/g, '\n\n')
}

// ------------------------------------------------------------ main

function main() {
  const argv = process.argv.slice(2)
  const dry = argv.includes('--dry-run')
  const ci = argv.indexOf('--cap')
  const cap = ci >= 0 ? Number(argv[ci + 1]) : DEFAULT_CAP
  if (!Number.isInteger(cap) || cap < 1) throw new Error('--cap needs a positive integer')
  const hi = argv.indexOf('--held')
  const heldOut = hi >= 0 ? argv[hi + 1] : 'defender'

  const all = loadAll(ROOT)
  const records = all.flatMap((f) => f.records)
  const rulings = Object.fromEntries(all.map((f) => [f.family, f.rulings]))
  if (!rulings[heldOut]) throw new Error(`--held needs one of: ${Object.keys(rulings).join(', ')}`)
  const current = guidanceLines(readFileSync(join(ROOT, GUIDANCE), 'utf8'))
  const judge = judgeAgreement(existsSync(join(ROOT, JUDGE_REPORT)) ? readFileSync(join(ROOT, JUDGE_REPORT), 'utf8') : '')
  const floor = FLOOR.percent
  const overall = judge.rows.find((r) => r.family === 'overall')
  const ok = judge.verdict === 'measurable' && overall != null

  const fake = (p) => (p.startsWith(PROPOSE_START) ? 'ADD: Name the cost before the effect.' : p.startsWith(DRAFT_START) ? 'FREE: Deal 3.\nPAID: none' : 'A')
  const model = makeModel({ cap, run: dry ? fake : undefined })
  const res = runCardRound({ records, rulingsOf: (f) => rulings[f], guidance: current, model, measurable: dry ? true : ok, heldOut })
  const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim()
  const date = new Date().toISOString().slice(0, 10)
  const text = renderProposal({ date, sha, res, judge, floor, current, dry })
  console.log(text)
  if (dry) return
  const path = join(ROOT, TUNING_DIR, `card-drafting-${date}.md`)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
  if (res.stoppedAt) process.exitCode = 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
