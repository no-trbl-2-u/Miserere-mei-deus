// scripts/plan-sources.mjs — read the plan's specs as plan-check reads them.
//
// SPEC_FILE and parseSpecChunks name a v2 spec and its chunk lines; readPlanSources
// returns every spec, the roadmap and the archive as they read once plan/pending/ settles.

import fs from 'node:fs'
import path from 'node:path'
import { pendingCloses, pendingFiles } from './plan/pending.mjs'
import { settledView } from './plan/settled.mjs'

/** A v2 spec's file name: `NN-<slug>.md` (nexus scripts/plan-check.mjs SPEC_FILE). */
export const SPEC_FILE = /^(\d{2,})-[a-z0-9][a-z0-9-]*\.md$/
const CHUNK_HEAD = /^- \[([ x])\] \*\*(\d{2,}\.\w+)\*\* (.*)$/

/** The ids an `alias:` field lists (comma separated, backticks allowed). */
const aliasIds = (text) => {
  const m = text.match(/(?:^|·)\s*alias(?:es)?:\s*([^·)]+)/)
  return m ? m[1].replace(/`/g, '').split(',').map((s) => s.trim()).filter(Boolean) : []
}

/**
 * A spec's chunk lines, each with its wrapped header joined (continuation lines
 * indented two spaces that are not sub-bullets, as v2's plan-check joins them).
 * @returns {{chunk: string, title: string, ticked: boolean, aliases: string[], needs: string[], attended: boolean}[]}
 */
export const parseSpecChunks = (md) => {
  const lines = md.split('\n')
  const out = []
  let fenced = false
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(```|~~~)/.test(lines[i])) fenced = !fenced
    const m = !fenced && lines[i].match(CHUNK_HEAD)
    if (!m) continue
    let text = m[3]
    while (i + 1 < lines.length && /^ {2}\S/.test(lines[i + 1]) && !/^ {2}- /.test(lines[i + 1])) text += ` ${lines[++i].trim()}`
    const fields = text.split(' · ').map((f) => f.trim())
    const needsField = fields.find((f) => f.startsWith('needs '))?.slice(6).trim() ?? ''
    out.push({
      chunk: m[2],
      title: fields[0],
      ticked: m[1] === 'x',
      aliases: aliasIds(text),
      needs: needsField === '—' || needsField === '-' ? [] : needsField.split(',').map((s) => s.trim()).filter(Boolean),
      attended: /\(attended\)/.test(text),
    })
  }
  return out
}

/**
 * Every v2 spec `plan/NN-<slug>.md`, the roadmap and the archive, read from a repo root
 * as the plan reads once plan/pending/ settles: a branch's pending `## Edit` / `## Add`
 * apply in memory, and a pending close counts its chunk as closed (`pending`).
 * @returns {{specs: {file: string, md: string}[], readme: string | null, archive: string | null, pending: Set<string>}}
 */
export const readPlanSources = (root) => {
  const files = pendingFiles(root)
  const view = files.length ? settledView(root, { only: (p) => p.startsWith('plan/') }) : null
  const readOrNull = (rel) => (view ? view.read(rel) : fs.existsSync(path.join(root, rel)) ? fs.readFileSync(path.join(root, rel), 'utf8') : null)
  const specs = fs.readdirSync(path.join(root, 'plan'))
    .filter((name) => SPEC_FILE.test(name))
    .sort()
    .map((name) => ({ file: `plan/${name}`, md: readOrNull(`plan/${name}`) }))
    .filter((s) => s.md !== null)
  return { specs, readme: readOrNull('plan/README.md'), archive: readOrNull('plan/ARCHIVE.md'), pending: pendingCloses(files) }
}
