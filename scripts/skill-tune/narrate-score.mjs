// scripts/skill-tune/narrate-score.mjs — the Narrator's score and its judge (spec 190.2).
//
// TWO PARTS. lintPass is the machine part, no model. The judge is the model part:
// shown two lines, A and B, it says which one T would keep. The judge is measured
// against T's own verdicts on held-out pairs before anyone trusts it.
//
// lintPass applies these Narrator rules to a line (the lintable ones, from check-prose.mjs):
//   narrator-long-sentence (no sentence over 40 words), narrator-quote (no quotation
//   marks), narrator-archaic (thee/thou/hath...), and the house VOICE_RULES (exclamation
//   marks, scriptural-weather and prestige-dark phrases). It adds two the Narrator's
//   voice section names that check-prose has no rule for: no semicolons, no dashes
//   (em or en dash, or a spaced or doubled hyphen). The line-cap and panel rules need a
//   surface and are not applied.

import { NARRATOR_RULES, VOICE_RULES } from '../check-prose.mjs'

const SURFACELESS = new Set(['narrator-long-sentence', 'narrator-quote', 'narrator-archaic'])
const EXTRA = [/;/, /[–—]|\s-\s|--/]

export function lintPass(text) {
  for (const r of NARRATOR_RULES) if (SURFACELESS.has(r.id) && r.test(text, { surface: {} })) return false
  for (const r of VOICE_RULES) if (r.re.test(text)) return false
  return !EXTRA.some((re) => re.test(text))
}

/** The voice section of the narrate skill, headings 1 up to 2. */
export function voiceSection(skillText) {
  const m = /^## 1\. The voice\n([\s\S]*?)(?=^## 2\.)/m.exec(skillText)
  if (!m) throw new Error('narrate SKILL.md has no "## 1. The voice" section')
  return m[1].trim()
}

/** The judge prompt. No note, no verdict, no hint of which line was kept. */
export function judgePrompt({ voice, surface, a, b }) {
  return [
    "You judge game narration against one editor's taste. Here is the voice they asked for.",
    '',
    voice,
    '',
    `The line is for: ${surface || 'game narration'}.`,
    '',
    'Two candidate lines follow. The editor will keep one and cut the other.',
    '',
    `A: ${a}`,
    '',
    `B: ${b}`,
    '',
    'Which line would the editor keep? Answer with a single letter, A or B, and nothing else.',
  ].join('\n')
}

/** 'A' | 'B' | null from the model's reply. */
export function parseLetter(reply) {
  const m = /^\W*([AB])\b/i.exec(String(reply).trim())
  return m ? m[1].toUpperCase() : null
}

/**
 * judge(pair, order) => 'kept' | 'cut' | null, for order 'kept-first' or 'cut-first'.
 * Builds the usual judge from a model function and the voice text.
 */
export function modelJudge(model, voice, surfaceOf = () => '') {
  return (pair, order) => {
    const keptFirst = order === 'kept-first'
    const [a, b] = keptFirst ? [pair.kept, pair.cut] : [pair.cut, pair.kept]
    const letter = parseLetter(model(judgePrompt({ voice, surface: surfaceOf(pair), a, b })))
    if (!letter) return null
    return (letter === 'A') === keptFirst ? 'kept' : 'cut'
  }
}

/** Each pair judged in both orders; agreed only when T's keep wins both. */
export function agreement(pairs, judge) {
  let agreed = 0
  let inconsistent = 0
  for (const p of pairs) {
    const x = judge(p, 'kept-first')
    const y = judge(p, 'cut-first')
    if (x === 'kept' && y === 'kept') agreed += 1
    else if ((x === 'kept' && y === 'cut') || (x === 'cut' && y === 'kept')) inconsistent += 1 // it followed position, not the line
  }
  const total = pairs.length
  return { agreed, total, percent: total ? (100 * agreed) / total : 0, inconsistent }
}

export const FLOOR = { percent: 70, minPairs: 20 }

export function measurable({ percent, total }, floor = FLOOR) {
  return total >= floor.minPairs && percent >= floor.percent
}
