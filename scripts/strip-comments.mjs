#!/usr/bin/env node
// Removes every comment from the given .ts/.tsx files, except tool directives.
//
//   node scripts/strip-comments.mjs <files...>          # rewrite in place
//   node scripts/strip-comments.mjs --count <dirs...>   # lines a strip would shed, no writes
//
// Used by the /delete-comments skill after each comment is classified. Kept:
// lines matching DIRECTIVE (eslint, ts, prettier, lexicon-ok, triple-slash).

import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(path.join(ROOT, 'axiomancer-mechanics', 'package.json'))
const ts = require('typescript')

// A tool directive opens its comment; `lexicon-ok` may sit anywhere on the line (check-comments' rule).
export const DIRECTIVE = /^(\/\/\/?|\/\*+)\s*(eslint-(disable|enable)|@ts-(ignore|expect-error|nocheck)|prettier-ignore|istanbul ignore|c8 ignore|<reference)|lexicon-ok/

export function commentRanges(text, fileName) {
  const kind = fileName.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  const sf = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, false, kind)
  const seen = new Map()
  const jsxText = []
  const collect = (ranges) => { for (const r of ranges ?? []) seen.set(r.pos, r) }
  const visit = (node) => {
    if (node.kind === ts.SyntaxKind.JsxText) {
      jsxText.push([node.pos, node.end])
      return
    }
    collect(ts.getLeadingCommentRanges(text, node.pos))
    collect(ts.getTrailingCommentRanges(text, node.end))
    for (const child of node.getChildren(sf)) visit(child)
  }
  visit(sf)
  // JSX text is not trivia: `<p>// x</p>` holds no comment, though a trivia scan beside it reads one.
  const inJsxText = (r) => jsxText.some(([s, e]) => r.pos >= s && r.pos < e)
  return [...seen.values()].filter((r) => !inJsxText(r)).sort((a, b) => a.pos - b.pos)
}

export function isDirective(commentText) {
  return DIRECTIVE.test(commentText.trim())
}

const WS = /^[ \t\r]*$/

const blankLineAt = (text, i) => {
  const nl = text.indexOf('\n', i)
  return nl !== -1 && WS.test(text.slice(i, nl))
}

// Comments separated only by spaces on one line act as one, so `/* a */ /* b */` alone on a line goes whole.
function mergeSameLine(text, ranges) {
  const out = []
  for (const r of ranges) {
    const last = out[out.length - 1]
    if (last && /^[ \t]*$/.test(text.slice(last.end, r.pos))) last.end = r.end
    else out.push({ pos: r.pos, end: r.end })
  }
  return out
}

// Edits only the text around each comment range, never a whole-file pass, so no string or template changes.
export function stripComments(text, fileName = 'x.ts') {
  const kept = commentRanges(text, fileName).filter((r) => !isDirective(text.slice(r.pos, r.end)))
  const ranges = mergeSameLine(text, kept)
  let out = ''
  let at = 0
  for (const r of ranges) {
    if (r.pos < at) continue
    const lineStart = text.lastIndexOf('\n', r.pos - 1) + 1
    const nl = text.indexOf('\n', r.end)
    const lineEnd = nl === -1 ? text.length : nl
    const ownLine = lineStart >= at && WS.test(text.slice(lineStart, r.pos)) && WS.test(text.slice(r.end, lineEnd))
    if (ownLine) {
      out += text.slice(at, lineStart)
      at = Math.min(lineEnd + 1, text.length)
      if ((out === '' || /\n[ \t\r]*\n$/.test(out)) && blankLineAt(text, at)) at = text.indexOf('\n', at) + 1
    } else {
      let start = r.pos
      while (start > at && (text[start - 1] === ' ' || text[start - 1] === '\t')) start--
      out += text.slice(at, start)
      at = r.end
    }
  }
  out += text.slice(at)
  if (ranges.length) out = out.replace(/(\r?\n)(?:[ \t]*\r?\n)+$/, '$1')
  return out
}

function* tsFiles(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() && ['node_modules', '.expo', 'dist', 'web-build'].includes(e.name)) continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) yield* tsFiles(p)
    else if (/\.(tsx?|mjs|js)$/.test(e.name)) yield p // the estimate covers JS too; the ratchet reads .ts/.tsx
  }
}

function main() {
  const args = process.argv.slice(2)
  if (args[0] === '--count') {
    let total = 0
    for (const d of args.slice(1)) {
      let n = 0
      for (const f of tsFiles(path.resolve(ROOT, d))) {
        const text = fs.readFileSync(f, 'utf-8')
        n += text.split('\n').length - stripComments(text, f).split('\n').length
      }
      console.log(`${d}\t${n}`)
      total += n
    }
    console.log(`total\t${total}`)
    return
  }
  for (const a of args) {
    const f = path.resolve(ROOT, a)
    fs.writeFileSync(f, stripComments(fs.readFileSync(f, 'utf-8'), f))
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
