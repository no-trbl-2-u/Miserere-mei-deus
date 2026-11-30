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

export const DIRECTIVE = /eslint-(disable|enable)|@ts-(ignore|expect-error|nocheck)|prettier-ignore|lexicon-ok|^\/\/\/\s*<reference|istanbul ignore|c8 ignore/

export function commentRanges(text, fileName) {
  const kind = fileName.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  const sf = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, false, kind)
  const seen = new Map()
  const collect = (ranges) => { for (const r of ranges ?? []) seen.set(r.pos, r) }
  const visit = (node) => {
    collect(ts.getLeadingCommentRanges(text, node.pos))
    collect(ts.getTrailingCommentRanges(text, node.end))
    if (node.kind === ts.SyntaxKind.JsxText) return
    for (const child of node.getChildren(sf)) visit(child)
  }
  visit(sf)
  return [...seen.values()].sort((a, b) => a.pos - b.pos)
}

export function isDirective(commentText) {
  return DIRECTIVE.test(commentText.trim())
}

export function stripComments(text, fileName = 'x.ts') {
  const MARK = '\u0000'
  const ranges = commentRanges(text, fileName).filter((r) => !isDirective(text.slice(r.pos, r.end)))
  let out = ''
  let at = 0
  for (const r of ranges) {
    let start = r.pos
    while (start > at && (text[start - 1] === ' ' || text[start - 1] === '\t')) start--
    out += text.slice(at, start) + MARK
    at = r.end
  }
  out += text.slice(at)
  // A line that held only comments goes; a blank line the author wrote stays, runs collapsed to one.
  const kept = []
  for (const line of out.split('\n')) {
    if (line.includes(MARK) && line.replaceAll(MARK, '').trim() === '') continue
    const clean = line.replaceAll(MARK, '').replace(/[ \t]+$/, '')
    if (clean === '' && (kept.length === 0 || kept[kept.length - 1] === '')) continue
    kept.push(clean)
  }
  while (kept.length && kept[kept.length - 1] === '') kept.pop()
  return kept.join('\n') + '\n'
}

function* tsFiles(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() && ['node_modules', '.expo', 'dist', 'web-build'].includes(e.name)) continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) yield* tsFiles(p)
    else if (/\.(tsx?|mjs|js)$/.test(e.name)) yield p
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
