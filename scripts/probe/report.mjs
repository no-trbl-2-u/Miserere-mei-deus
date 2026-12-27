// scripts/probe/report.mjs — the probe run's report (spec 210.17). A full run
// of `npm run probe` leaves docs/reports/probe/latest.md: its date, the commit
// it ran at and one line per route. Importable by a test; run.mjs only calls it.
import fs from 'node:fs'
import path from 'node:path'

export const REPORT_PATH = 'docs/reports/probe/latest.md'

// results: [{ id, pass, reason }] in route order.
export function reportText({ date, commit, results }) {
  const passed = results.filter((r) => r.pass).length
  const lines = results.map((r) => `- ${r.pass ? 'PASS' : 'FAIL'} \`${r.id}\`${r.reason ? `: ${r.reason}` : ''}`)
  return [
    '# Routing probe',
    '',
    `<!-- Written by scripts/probe/run.mjs; do not edit. -->`,
    '',
    `> run ${date} at ${commit}, ${passed}/${results.length} passed`,
    '',
    ...lines,
    '',
  ].join('\n')
}

export function writeReport(root, input) {
  const file = path.join(root, REPORT_PATH)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, reportText(input))
  return file
}

// Writes the report only for a run of every sentence (`only` holds the chosen
// ids): the file's path, or null when nothing was written.
export function finishRun(root, only, input) {
  return only.length ? null : writeReport(root, input)
}
