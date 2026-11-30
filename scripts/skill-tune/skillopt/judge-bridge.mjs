#!/usr/bin/env node
// scripts/skill-tune/skillopt/judge-bridge.mjs — the narrate judge, for the SkillOpt adapter (spec 190.4).
//
//   echo '{"surface":"...","kept":"T kept line","draft":"fresh draft"}' | node scripts/skill-tune/skillopt/judge-bridge.mjs
//
// Scores one fresh draft against T's kept line for the same slot, with the same two parts
// the Node engine uses (narrate-score.mjs): the lint pass, and the judge shown both lines in
// both A/B orders. Prints one JSON line:
//
//   {"lint":true,"keptFirst":"kept","cutFirst":"cut","judge":1,"hard":1,"soft":1,"calls":2}
//
// judge is 1 when the judge cannot tell the draft from T's keep (it follows position) or
// prefers the draft; 0 when it picks T's keep in both orders or a reply cannot be read.
// hard = lint and judge; soft = their mean. Two model calls, through `claude -p --model sonnet`
// (model.mjs). A failed call exits 3 with the error on stderr: there is never a made-up score.

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { makeModel } from '../model.mjs'
import { lintPass, modelJudge, voiceSection } from '../narrate-score.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')

export function scoreDraft({ surface = '', kept, draft }, judge) {
  const lint = lintPass(draft)
  const pair = { kept, cut: draft }
  const keptFirst = judge(pair, 'kept-first')
  const cutFirst = judge(pair, 'cut-first')
  const judgeScore = keptFirst === 'cut' || cutFirst === 'cut' ? 1 : 0
  return { lint, keptFirst, cutFirst, judge: judgeScore, hard: lint && judgeScore ? 1 : 0, soft: ((lint ? 1 : 0) + judgeScore) / 2 }
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'))
  if (typeof input.kept !== 'string' || typeof input.draft !== 'string') throw new Error('judge-bridge needs {kept, draft} strings on stdin')
  const voice = voiceSection(readFileSync(join(ROOT, '.claude/skills/narrate/SKILL.md'), 'utf8'))
  const model = makeModel({ cap: 2 })
  const judge = modelJudge(model, voice, () => input.surface || '')
  const out = scoreDraft(input, judge)
  process.stdout.write(`${JSON.stringify({ ...out, calls: model.calls })}\n`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    main()
  } catch (e) {
    process.stderr.write(`${e.message}\n`)
    process.exit(3)
  }
}
