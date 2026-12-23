// scripts/skill-tune/round.mjs — one tuning round on the narrate skill, the Node way (spec 190.3).
//
// ENGINE-NEUTRAL. runRound takes an injected `model` (prompt => text, counted and
// capped, see model.mjs) and an injected `measurable` verdict, and touches no disk.
//
// THE SKILL UNDER TUNING is the text of .claude/skills/narrate/SKILL.md, whose last
// section "## Learned from T's verdicts" (empty at first) is the only part an edit
// changes, in memory. SKILL.md is never written. Drafts live in memory only.
//
// THE SCORE of a draft, for one slot, is 1 when BOTH hold:
//   - the lint passes the draft (lintPass, no model), and
//   - the judge does not prefer T's kept line over the draft. The judge sees the
//     voice section only (never the learned section, never T's notes).
// The score of a skill is the share of slots where the draft scores. On a train slot
// the judge runs in one A/B order (picked by a hash of the slot, so it is the same
// every time). On a held-out slot it runs in both orders and T's line must win both
// to count against the draft (an order-inconsistent answer is "cannot tell apart").
//
// A ROUND
//   1. draft every slot with the current skill; score train slots (1 judge call each);
//   2. reflect: the train slots the draft lost, with T's notes (notes go to the
//      optimizer only);
//   3. propose: one optimizer call returns at most three edits (ADD / DELETE / REPLACE);
//   4. gate: score the current skill on the held-out slots, then each candidate
//      (the learned section with that one edit); keep a candidate only when its
//      held-out score is strictly higher than the current skill's, and only the best
//      one is kept. If the judge is "not measurable" the scores are reported and
//      nothing is kept.
//
// CALL BUDGET (one slot per pair side: the first pair of each slot)
//   train baseline  T draft + T judge            = 2T
//   held baseline   H draft + 2H judge           = 3H
//   optimizer                                    = 1
//   each candidate  H draft + 2H judge           = 3H
//   with the shipped data (T 10 slots, H 5) 2T+3H+1 is 36 and each candidate adds 15, so three candidates fit 81 of 100. The plan is computed, printed, and the
//   number of candidates is cut to fit the cap. Past the cap the model door throws;
//   the round stops there and reports what finished.

import { judgePrompt, lintPass, parseLetter, voiceSection } from './narrate-score.mjs'

export const LEARNED_HEADING = "## Learned from T's verdicts"
export const MAX_EDITS = 3

// ---------------------------------------------------------------- the skill

/** The skill text above the learned section, trailing space trimmed. */
export function frozenPart(skillText) {
  const at = skillText.search(new RegExp(`^${LEARNED_HEADING}[ \\t]*$`, 'm'))
  return (at < 0 ? skillText : skillText.slice(0, at)).replace(/\s+$/, '')
}

/** The rule lines the skill's learned section holds now ([] with no section). */
export function learnedLines(skillText) {
  const at = skillText.search(new RegExp(`^${LEARNED_HEADING}[ \\t]*$`, 'm'))
  if (at < 0) return []
  return skillText.slice(at).split('\n').slice(1).map((l) => l.trim()).filter(Boolean)
}

/** The skill text with its learned section replaced, in memory, by `learned` (an array of lines). */
export function composeSkill(skillText, learned = []) {
  const body = frozenPart(skillText)
  return `${body}\n\n${LEARNED_HEADING}\n\n${learned.length ? learned.join('\n') : '(nothing yet)'}\n`
}

// ---------------------------------------------------------------- edits

/**
 * Parse the optimizer's reply, strictly. Accepted: the single line NONE, or one to three
 * lines, each `ADD: text`, `DELETE: existing line` or `REPLACE: existing line => new text`.
 * Blank lines are ignored. Anything else, an empty text, a DELETE/REPLACE of a line the
 * learned section does not hold, or a fourth edit, throws.
 */
export function parseEdits(reply, learned = []) {
  const lines = String(reply).split('\n').map((l) => l.trim()).filter(Boolean)
  if (lines.length === 1 && lines[0] === 'NONE') return []
  if (!lines.length) throw new Error('optimizer reply is empty (expected NONE or edits)')
  if (lines.length > MAX_EDITS) throw new Error(`optimizer proposed ${lines.length} edits, at most ${MAX_EDITS}`)
  return lines.map((l) => {
    let m = /^ADD: (.+)$/.exec(l)
    if (m) return { op: 'add', text: m[1].trim() }
    m = /^DELETE: (.+)$/.exec(l)
    if (m) {
      const old = m[1].trim()
      if (!learned.includes(old)) throw new Error(`DELETE names a line the learned section lacks: ${old}`)
      return { op: 'delete', old }
    }
    m = /^REPLACE: (.+?) => (.+)$/.exec(l)
    if (m) {
      const old = m[1].trim()
      if (!learned.includes(old)) throw new Error(`REPLACE names a line the learned section lacks: ${old}`)
      return { op: 'replace', old, text: m[2].trim() }
    }
    throw new Error(`optimizer line is not an edit: ${l.slice(0, 80)}`)
  })
}

/** One edit applied to a learned-lines array; returns a new array. */
export function applyEdit(learned, edit) {
  if (edit.op === 'add') return [...learned, edit.text]
  if (edit.op === 'delete') return learned.filter((l) => l !== edit.old)
  return learned.map((l) => (l === edit.old ? edit.text : l))
}

export const showEdit = (e) => (e.op === 'add' ? `ADD: ${e.text}` : e.op === 'delete' ? `DELETE: ${e.old}` : `REPLACE: ${e.old} => ${e.text}`)

// ---------------------------------------------------------------- prompts

export function draftPrompt({ skill, surface, brief, stop }) {
  return [
    skill,
    '',
    '---',
    'Task. Write narration for the game, following the skill above. Do not ask any question; the stop is already chosen.',
    `Surface: ${surface || 'game narration'}`,
    brief ? `Brief: ${brief}` : '',
    stop ? `Cruelty stop: ${stop}` : '',
    'Reply with the narration only: one line of prose, no title, no quotation marks around it, no comment.',
  ].filter((l) => l !== '').join('\n')
}

export function optimizerPrompt({ learned, losses, rejected = [] }) {
  return [
    "You tune a game-narration skill. Its learned section holds short rules drawn from the editor's verdicts.",
    '',
    'Current learned section:',
    learned.length ? learned.map((l) => `  ${l}`).join('\n') : '  (empty)',
    '',
    'Slots where the skill\'s draft lost to the editor\'s kept line:',
    ...losses.flatMap((x, i) => [
      '',
      `${i + 1}. ${x.surface}${x.brief ? ` (${x.brief})` : ''}`,
      `   Editor kept: ${x.kept}`,
      `   Draft: ${x.draft}`,
      x.note ? `   Editor's note: ${x.note}` : '',
    ].filter(Boolean)),
    ...(rejected.length ? ['', 'Edits an earlier round tried and rejected (do not propose them again):', ...rejected.map((l) => `  ${l}`)] : []),
    '',
    `Propose at most ${MAX_EDITS} small edits to the learned section: each one a short rule line that would make the draft more like what the editor keeps.`,
    'Reply with only edit lines, one per line, in exactly these forms:',
    'ADD: <new rule line>',
    'DELETE: <an existing learned line, verbatim>',
    'REPLACE: <an existing learned line, verbatim> => <new rule line>',
    'Or reply with the single word NONE. No other text.',
  ].join('\n')
}

// ---------------------------------------------------------------- scoring

/** One pair per slot: the first pair of each slot, in order. */
export function slotsOf(pairs) {
  const seen = new Set()
  const out = []
  for (const p of pairs) {
    if (seen.has(p.slot)) continue
    seen.add(p.slot)
    out.push(p)
  }
  return out
}

const hashBit = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) & 1

/** Calls the plan needs: { train, held, candidates, calls }, candidates cut to fit the cap. */
export function planBudget({ trainN, heldN, cap, maxCandidates = MAX_EDITS }) {
  const base = 2 * trainN + 3 * heldN + 1
  const per = 3 * heldN
  const candidates = per ? Math.max(0, Math.min(maxCandidates, Math.floor((cap - base) / per))) : 0
  return { train: trainN, held: heldN, candidates, calls: base + candidates * per, cap, fits: base <= cap }
}

/**
 * The round. Returns { before, after, proposed, kept, calls, wallMs, plan, verdict, ... }.
 * ctx: { skillText, trainPairs, heldPairs, briefOf(pair), surfaceOf(pair), stopOf(pair),
 *        model (counted), measurable (bool), rejected (edit lines), now = Date.now, log }
 * `samples` pairs the first three held-out drafts of the current skill with those of the
 * best-scored candidate (`sampleEdit`), kept or not.
 */
export function runRound(ctx) {
  const { skillText, model, measurable, now = Date.now, log = () => {} } = ctx
  const t0 = now()
  const voice = voiceSection(skillText)
  const train = slotsOf(ctx.trainPairs)
  const held = slotsOf(ctx.heldPairs)
  const cap = model.cap ?? Infinity
  const plan = planBudget({ trainN: train.length, heldN: held.length, cap })
  log(`call budget: train ${train.length} slots x2 + held ${held.length} slots x3 + optimizer 1 + ${plan.candidates} candidates x ${3 * held.length} = ${plan.calls} of cap ${cap}`)

  const draftFor = (pair, learned) =>
    model(draftPrompt({ skill: composeSkill(skillText, learned), surface: ctx.surfaceOf(pair), brief: ctx.briefOf(pair), stop: ctx.stopOf(pair) })).split('\n').find((l) => l.trim())?.trim() ?? ''
  // 'kept' = T's line preferred. Letter A is first.
  const prefers = (pair, draft, keptFirst) => {
    const [a, b] = keptFirst ? [pair.kept, draft] : [draft, pair.kept]
    const letter = parseLetter(model(judgePrompt({ voice, surface: ctx.surfaceOf(pair), a, b })))
    if (!letter) return null
    return (letter === 'A') === keptFirst ? 'kept' : 'draft'
  }
  const scoreTrain = (pair, draft) => (lintPass(draft) && prefers(pair, draft, hashBit(pair.slot) === 0) !== 'kept' ? 1 : 0)
  const scoreHeld = (pair, draft) => {
    const x = prefers(pair, draft, true)
    const y = prefers(pair, draft, false)
    return lintPass(draft) && !(x === 'kept' && y === 'kept') ? 1 : 0
  }
  const heldScore = (learned, keep) => {
    let s = 0
    for (const p of held) {
      const draft = draftFor(p, learned)
      s += scoreHeld(p, draft)
      keep?.push({ slot: p.slot, surface: ctx.surfaceOf(p), brief: ctx.briefOf(p), draft })
    }
    return held.length ? s / held.length : 0
  }

  const res = { plan, learned: learnedLines(skillText), proposed: [], kept: [], candidates: [], samples: [], sampleEdit: null, before: null, after: null, trainScore: null, stoppedAt: null, notMeasurable: !measurable, calls: 0, wallMs: 0, rawProposal: '' }
  const finish = () => {
    res.calls = model.calls ?? 0
    res.wallMs = now() - t0
    return res
  }
  try {
    // 1. draft and score the train slots with the current skill
    const losses = []
    let ts = 0
    for (const p of train) {
      const draft = draftFor(p, res.learned)
      const s = scoreTrain(p, draft)
      ts += s
      if (!s) losses.push({ surface: ctx.surfaceOf(p), brief: ctx.briefOf(p), kept: p.kept, draft, note: p.note })
    }
    res.trainScore = train.length ? ts / train.length : 0
    // 3. propose (the reflection is the losses list)
    if (losses.length) {
      res.rawProposal = model(optimizerPrompt({ learned: res.learned, losses, rejected: ctx.rejected }))
      res.proposed = parseEdits(res.rawProposal, res.learned)
    } else res.rawProposal = '(no train losses: no optimizer call)'
    // 4. gate on the held-out slots
    const base = []
    res.before = heldScore(res.learned, base)
    res.after = res.before
    const drafts = []
    for (const e of res.proposed.slice(0, plan.candidates)) {
      const out = []
      const cand = { edit: e, score: heldScore(applyEdit(res.learned, e), out) }
      res.candidates.push(cand)
      drafts.push(out)
    }
    if (res.proposed.length > plan.candidates) res.skipped = res.proposed.slice(plan.candidates)
    const best = res.candidates.reduce((b, c) => (!b || c.score > b.score ? c : b), null)
    if (best) {
      res.sampleEdit = best.edit
      const after = drafts[res.candidates.indexOf(best)]
      res.samples = base.slice(0, 3).map((b, i) => ({ slot: b.slot, surface: b.surface, brief: b.brief, before: b.draft, after: after[i].draft }))
    }
    if (best && best.score > res.before && measurable) {
      res.kept = [best.edit]
      res.after = best.score
      res.learned = applyEdit(res.learned, best.edit)
    }
  } catch (e) {
    res.stoppedAt = e.message
  }
  return finish()
}
