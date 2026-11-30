// scripts/skill-tune/model.mjs — the one door to the model (spec 190.2).
//
// Calls `claude -p --model sonnet --output-format text` with the prompt on stdin,
// under the session's sign-in (no API key). Counts calls and refuses past the cap.
// A missing `claude` or a non-zero exit throws, naming the command and stderr:
// there is never a made-up answer.

import { spawnSync } from 'node:child_process'

export const MODEL = 'sonnet'
export const DEFAULT_CAP = 100
export const CLAUDE_ARGS = ['-p', '--model', MODEL, '--output-format', 'text']

/** The real runner: (prompt) => text. Throws loudly. */
export function claudeRunner(prompt, { command = 'claude', args = CLAUDE_ARGS } = {}) {
  const shown = `${command} ${args.join(' ')}`
  const r = spawnSync(command, args, { input: prompt, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
  if (r.error) throw new Error(`model call failed: could not run \`${shown}\`: ${r.error.message}`)
  if (r.status !== 0) throw new Error(`model call failed: \`${shown}\` exited ${r.status}: ${(r.stderr || '').trim() || '(no stderr)'}`)
  return r.stdout.trim()
}

/** A counted caller. `run` is injectable (tests pass a fake). */
export function makeModel({ cap = DEFAULT_CAP, run = claudeRunner } = {}) {
  let calls = 0
  const model = (prompt) => {
    if (calls >= cap) throw new Error(`model cap reached: ${cap} calls per round, refusing call ${calls + 1}`)
    calls += 1
    return run(prompt)
  }
  Object.defineProperty(model, 'calls', { get: () => calls })
  model.cap = cap
  return model
}
