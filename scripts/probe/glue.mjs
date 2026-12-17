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

// Every place `source` starts `claude`, with the argument text that follows
// the command. A start with no argument list (a whole command line in one
// string) has `args: ''`. The pin test requires each `args` to open with
// `probeArgs(`, so the tool limits of args.mjs cannot be bypassed.
export function claudeStarts(source) {
  const code = source.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n')
  const starts = []
  for (const m of code.matchAll(/(['"`])claude(?:\s[^'"`]*)?\1(\s*,\s*)?([^\n]*)/g)) {
    starts.push({ command: m[0].slice(0, m[0].indexOf(m[1], 1) + 1), args: m[2] ? m[3].trim() : '' })
  }
  return starts
}
