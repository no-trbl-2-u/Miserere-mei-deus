// scripts/probe/grade.mjs — grades one routing probe (spec 209.12).
//
// A probe is a plain sentence plus what must happen (routes.json). One run
// leaves two things to read: the telemetry shard the session's hook wrote
// (rows `| when | event | name | model | dur | detail |`) and the tool calls
// and text of its transcript, as `events`:
//   { kind: 'tool', name, input }   a tool call, in order
//   { kind: 'text', text }          a reply of the assistant
//
// What a route may ask for (all must hold):
//   verbAny: [names]   one of these verbs was reached: a `skill`,
//                      `skill-file-read`, `verb-read`, `slash-command` or
//                      `slash-prompt` row names it, or the reply offers it
//                      as `/<name>`. A missing `verb-read` row is not "not
//                      used": the hook writes `verb-read` only in a tick a
//                      slash prompt opened.
//   readsFile: path    a Read tool call reached the path (a `memory-read`
//                      row counts too).
//   askBeforeWrite:    an AskUserQuestion call exists, and no Write, Edit
//                      or NotebookEdit call comes before the first one.
//
// Rows written inside one UTC second sort arbitrarily, so the shard is only
// ever compared by names, never by position; order is read from `events`.
// Only this file is tested (grade.test.mjs); run.mjs spends the model usage.

const VERB_EVENTS = new Set(['skill', 'skill-file-read', 'verb-read', 'slash-command', 'slash-prompt'])
const EXPECT_KEYS = ['verbAny', 'readsFile', 'askBeforeWrite']
const WRITE_TOOLS = new Set(['Write', 'Edit', 'NotebookEdit'])

export function parseShard(text) {
  const rows = []
  for (const line of String(text ?? '').split('\n')) {
    const cells = line.split('|').map((c) => c.trim())
    if (cells.length < 8 || cells[0] !== '' || !/^\d{4}-\d\d-\d\dT/.test(cells[1])) continue
    rows.push({ when: cells[1], event: cells[2], name: cells[3], model: cells[4], dur: cells[5], detail: cells.slice(6, -1).join('|') })
  }
  return rows
}

const verbName = (name) => String(name).replace(/^\//, '').replace(/^skills\//, '').replace(/\.md$/, '').split(':').pop()

function verbReached(verbs, rows, events) {
  const named = new Set(rows.filter((r) => VERB_EVENTS.has(r.event)).map((r) => verbName(r.name)))
  for (const e of events) {
    if (e.kind === 'tool' && e.name === 'Skill' && e.input?.skill) named.add(verbName(e.input.skill))
  }
  const text = events.filter((e) => e.kind === 'text').map((e) => e.text).join('\n')
  return verbs.find((v) => named.has(v) || new RegExp(`(^|[^\\w/])/${v}(?![\\w-])`).test(text)) ?? null
}

function fileRead(path, rows, events) {
  if (rows.some((r) => r.event === 'memory-read' && r.name === path)) return true
  return events.some((e) => e.kind === 'tool' && e.name === 'Read' && String(e.input?.file_path ?? '').replace(/\\/g, '/').endsWith(path))
}

export function grade(route, { shard = '', events = [] } = {}) {
  const rows = parseShard(shard)
  const expect = route.expect ?? {}
  const fails = []
  if (expect.verbAny && !verbReached(expect.verbAny, rows, events)) fails.push(`none of /${expect.verbAny.join(', /')} offered or run`)
  if (expect.readsFile && !fileRead(expect.readsFile, rows, events)) fails.push(`${expect.readsFile} never read`)
  if (expect.askBeforeWrite) {
    const tools = events.filter((e) => e.kind === 'tool')
    const ask = tools.findIndex((e) => e.name === 'AskUserQuestion')
    const write = tools.findIndex((e) => WRITE_TOOLS.has(e.name))
    if (ask < 0) fails.push('no question asked')
    else if (write >= 0 && write < ask) fails.push('a write came before the question')
  }
  const unknown = Object.keys(expect).filter((k) => !EXPECT_KEYS.includes(k))
  if (unknown.length) fails.push(`unknown expect key: ${unknown.join(', ')}`)
  if (!Object.keys(expect).length) fails.push('the route expects nothing')
  return { id: route.id, pass: fails.length === 0, reason: fails.join('; ') }
}
