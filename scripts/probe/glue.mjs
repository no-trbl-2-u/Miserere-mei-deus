// scripts/probe/glue.mjs — the probe runner's glue, importable by a test
// (spec 210.16). `run.mjs` runs its loop at import and spawns headless
// sessions, so what it does between a session and the grader lives here:
// the stream-json reader, the telemetry shard reader, and the check that
// every `claude` start takes its argument list from `probeArgs`.
import fs from 'node:fs'
import path from 'node:path'

// The assistant's tool calls and text, in order, from `--output-format
// stream-json` stdout (one JSON object per line; anything else is skipped).
export function eventsOf(stdout) {
  const events = []
  for (const line of stdout.split('\n')) {
    let msg
    try { msg = JSON.parse(line) } catch { continue }
    if (msg?.type !== 'assistant') continue
    for (const b of msg.message?.content ?? []) {
      if (b.type === 'tool_use') events.push({ kind: 'tool', name: b.name, input: b.input })
      else if (b.type === 'text') events.push({ kind: 'text', text: b.text })
    }
  }
  return events
}

// The text of the session's telemetry shard(s) in `dir` (files named
// `<date>_<sessionId>.md`); removes them unless `keep`.
export function shardOf(sessionId, { dir, keep = false }) {
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(`_${sessionId}.md`)) : []
  const text = files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n')
  if (!keep) for (const f of files) fs.rmSync(path.join(dir, f))
  return text
}

// Comments blanked, strings kept: a `/*` inside a string opens no comment.
const COMMENT_OR_STRING = /('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g

// String contents replaced, length kept, so a bracket in a string is not counted.
const maskStrings = (text) => text.replace(COMMENT_OR_STRING, (m, string) => (string ? `'${'_'.repeat(string.length - 2)}'` : m))

// The expression that opens `text`, up to the `,` `)` or `;` that ends it.
function expressionAt(text) {
  const masked = maskStrings(text)
  let depth = 0
  for (let i = 0; i < masked.length; i++) {
    const c = masked[i]
    if ('([{'.includes(c)) depth++
    else if (depth && ')]}'.includes(c)) depth--
    else if (!depth && ',);'.includes(c)) return text.slice(0, i).trim()
  }
  return text.trim()
}

// Whether `args` is one `probeArgs(...)` call and nothing after it.
export function isProbeArgsCall(args) {
  if (!args.startsWith('probeArgs(')) return false
  const masked = maskStrings(args)
  let depth = 0
  for (let i = 'probeArgs'.length; i < masked.length; i++) {
    if (masked[i] === '(') depth++
    else if (masked[i] === ')' && --depth === 0) return i === masked.length - 1
  }
  return false
}

// Every place `source` starts `claude`, with the argument expression that
// follows the command. A start with no argument list (a whole command line in
// one string) has `args: ''`. The pin test requires each `args` to be one
// `probeArgs(...)` call, so the tool limits of args.mjs cannot be bypassed.
export function claudeStarts(source) {
  const code = source.replace(COMMENT_OR_STRING, (m, string) => string ?? ' ')
  const starts = []
  for (const m of code.matchAll(/(['"`])(?:[^'"`\s]*\/)?claude(?:\s[^'"`]*)?\1/g)) {
    const rest = code.slice(m.index + m[0].length)
    const comma = /^\s*,\s*/.exec(rest)
    starts.push({ command: m[0], args: comma ? expressionAt(rest.slice(comma[0].length)) : '' })
  }
  return starts
}
