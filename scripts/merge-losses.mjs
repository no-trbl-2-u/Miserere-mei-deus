// scripts/merge-losses.mjs
//
// What a resolved merge conflict threw away. `pr-resolve`'s agent step settles
// a conflict with Read and Edit only, and on 2026-12-29 it kept main's side of
// whole files on three PRs, so the PR's own change went missing with no marker
// left to show it. This compares each conflict hunk's two sides with the
// resolved file. Pure but for the scratch files git's own merge reads.
//
// A side is lost in a hunk when none of the lines it added are in the resolved
// file, and the lines the resolver wrote itself hold less than half of that
// side's new words (a one-line edit on both sides is rightly settled by one new
// line that carries both). Lines both sides added, lines the base already had,
// and an edit that adds no new word say nothing either way and are not judged.
// Replayed over the 71 conflicted bot merges on main from 2026-12-10 to
// 2026-12-30, it names the PR's side as lost in 12, the bad ones on #2493, #2495 and #2501 among them.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

/** The share of a side's new words the resolver's own lines must hold for the side to count as kept. */
export const KEPT_WORDS = 0.5

const trimmed = (text) => text.split('\n').map((l) => l.trim())
const words = (text) => text.match(/[A-Za-z0-9_]+/g) ?? []

/**
 * The conflict hunks of a `--diff3` merge, in file order.
 * @param {string} text the merged text with markers.
 * @returns {{ ours: string[], base: string[], theirs: string[] }[]}
 */
export function conflictHunks(text) {
  const hunks = []
  let hunk = null
  let side = null
  for (const line of text.split('\n')) {
    if (/^<{7}( |$)/.test(line)) {
      hunk = { ours: [], base: [], theirs: [] }
      side = 'ours'
    } else if (hunk && /^\|{7}( |$)/.test(line)) side = 'base'
    else if (hunk && /^={7}$/.test(line)) side = 'theirs'
    else if (hunk && /^>{7}( |$)/.test(line)) {
      hunks.push(hunk)
      hunk = null
    } else if (hunk) hunk[side].push(line)
  }
  return hunks
}

/** `git merge-file -p --diff3`, whose exit code is the conflict count. */
function diff3(base, ours, theirs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'merge-losses-'))
  try {
    for (const [name, text] of Object.entries({ base, ours, theirs })) fs.writeFileSync(path.join(dir, name), text)
    try {
      return execFileSync('git', ['merge-file', '-p', '--diff3', 'ours', 'base', 'theirs'], { cwd: dir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })
    } catch (err) {
      if (typeof err.status === 'number' && err.status > 0 && err.status < 128 && typeof err.stdout === 'string') return err.stdout
      throw err
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

/**
 * The sides a resolved file lost, per conflict hunk.
 * @param {{ base: string, ours: string, theirs: string, resolved: string }} file the three merge stages and the file as resolved.
 * @returns {{ hunk: number, side: 'ours' | 'theirs', lines: string[] }[]} one entry per lost side; `lines` are the added lines that are gone.
 * @example mergeLosses({ base: 'a\n', ours: 'mine\n', theirs: 'main\n', resolved: 'main\n' }) // [{ hunk: 1, side: 'ours', lines: ['mine'] }]
 */
export function mergeLosses({ base, ours, theirs, resolved }) {
  const has = { base: new Set(trimmed(base)), ours: new Set(trimmed(ours)), theirs: new Set(trimmed(theirs)), resolved: new Set(trimmed(resolved)) }
  const written = [...has.resolved].filter((l) => !has.base.has(l) && !has.ours.has(l) && !has.theirs.has(l))
  const writtenWords = new Set(words(written.join('\n')))
  const lost = []
  conflictHunks(diff3(base, ours, theirs)).forEach((hunk, i) => {
    const baseWords = new Set(words(hunk.base.join('\n')))
    for (const [side, other] of [['ours', 'theirs'], ['theirs', 'ours']]) {
      const added = [...new Set(hunk[side].map((l) => l.trim()))].filter((l) => /[A-Za-z0-9]/.test(l) && !has.base.has(l) && !has[other].has(l))
      if (added.length === 0 || added.some((l) => has.resolved.has(l))) continue
      const fresh = [...new Set(words(added.join('\n')))].filter((w) => !baseWords.has(w))
      if (fresh.length === 0) continue
      const kept = fresh.filter((w) => writtenWords.has(w)).length / fresh.length
      if (kept < KEPT_WORDS) lost.push({ hunk: i + 1, side, lines: added })
    }
  })
  return lost
}
