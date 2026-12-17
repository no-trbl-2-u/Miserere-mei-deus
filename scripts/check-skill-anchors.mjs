// scripts/check-skill-anchors.mjs
//
// Fails on a repo path a verb names that does not exist (spec 209, A10 and
// A11). Every `skills/**/*.md` and `.claude/commands/*.md` is read; a path in
// an inline code span or a markdown link target must resolve in the repo, or
// be on the allowlist `scripts/check-skill-anchors.allow.json`, which holds
// what the kit owns and Miserere will not fix here, each entry with its
// reason. Every message names the file and the line.
//
// What counts as a repo path (a narrow rule, so the lint is green on main
// with only kit-owned entries on the allowlist):
//   - It sits in an inline code span or a link target, outside a fenced code
//     block. Fenced blocks are shell transcripts and templates for text the
//     verb writes; their paths are examples and are never read. A fence
//     closes on its own marker only (a four-backtick fence holding a
//     three-backtick line stays open; the helper is shared with
//     check-instruction-chain). A span is read within one line; a span opened
//     with N backticks closes on the next run of exactly N.
//   - A `<ref>:<path>` pointer (`6848a79eb^:skills/x.md`, `origin/main:plan/README.md`)
//     names a path at a git ref. When git resolves the ref, a path missing
//     there fails; when it cannot (a shallow clone, a placeholder such as
//     `pr-<n>`), the pointer is reported as skipped and is neither a pass nor
//     a failure.
//   - A span is split on whitespace, so `node scripts/x.mjs --flag` yields
//     `scripts/x.mjs`. A trailing `:12`, `#anchor` or punctuation is dropped.
//   - It is a file: a slash and a known file extension. A directory is never
//     checked (a verb often names one it creates). A bare file name is never
//     checked (no slash, no way to know where it lives).
//   - Its first directory is a top-level entry of the repo, or one of
//     KIT_ROOTS (directories the kit's verbs name that Miserere has none of).
//     A path relative to the verb's own folder (`next/build.md` in
//     skills/next.md) is read only as a link, or with a leading ./ or ../.
//   - It is no glob, placeholder (< > $ ...), URL, absolute or home path, and
//     the repo's own .gitignore does not ignore it: an ignored path is
//     generated or untracked and exists only at run time (.nexus/, vault/,
//     plan/messy/, .review-tooling/, devlog/index.html, node_modules/), and
//     so is anything under .git/.
// An agent a verb spawns (`subagent_type: "x"`, "spawn `x`") must have
// .claude/agents/x.md; the allowlist key is the name as written.
// An allowlist entry that matches nothing in the scanned files fails too (a
// stale entry), so the file shrinks when the kit link goes.
//
//   node scripts/check-skill-anchors.mjs [--root <dir>]

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, dirname, relative, resolve, posix, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { fenceStep } from './check-instruction-chain.mjs'

export const ALLOWLIST = 'scripts/check-skill-anchors.allow.json'

export const EXTENSIONS = new Set([
    'md', 'mjs', 'cjs', 'js', 'ts', 'tsx', 'jsx', 'json', 'yml', 'yaml', 'html', 'css', 'sh', 'py', 'txt', 'toml',
])

// Never read as a repo path: git's own folder holds run-time files.
export const RUNTIME_ROOTS = ['.git']

// Directories the kit's verbs name that Miserere has none of: a path under one
// is checked, and fails unless the allowlist holds it.
export const KIT_ROOTS = ['nexus', 'data']

// Schemes a `scheme:path` word can open with; never a git ref.
const URL_SCHEMES = new Set(['http', 'https', 'ftp', 'file', 'mailto', 'ssh', 'git', 'data', 'node'])

function git(root, args) {
    const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'ignore', 'ignore'] })
    return r.status === 0
}

// Can git here resolve `ref` to a commit? False for a placeholder, a ref a
// shallow clone does not hold, or a root that is no repository.
export function refResolves(root, ref) {
    if (/[<>]/.test(ref) || ref.startsWith('-')) return false
    return git(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`])
}

export function pathAtRef(root, ref, path) {
    return git(root, ['cat-file', '-e', `${ref}:${path}`])
}

function exists(p) {
    try { statSync(p); return true } catch { return false }
}

// One path-resolving helper: does `ref` name something in the repo? A ref is
// tried from the repo root, then (for a link) from the directory of the file
// that names it. 99.19 (the brief-anchor guard) should reuse this when it
// lands, or this should be moved under it: one resolver, never two.
export function resolveRepoPath(root, fromFile, ref, { link = false } = {}) {
    const rel = ref.replace(/\/+$/, '')
    if (!ref.startsWith('./') && !ref.startsWith('../') && exists(join(root, rel))) return true
    if (link || ref.startsWith('./') || ref.startsWith('../')) {
        const from = posix.normalize(posix.join(posix.dirname(fromFile), rel))
        if (!from.startsWith('../') && exists(join(root, from))) return true
    }
    return false
}

// Does the repo's own .gitignore say `rel` is generated or untracked? Such a
// path exists only at run time. Handles plain names, a leading or trailing
// slash and `*` / `**`; a `!` line is not honoured (none is needed here).
export function ignoredBy(gitignore, rel) {
    for (const raw of gitignore.split(/\r?\n/)) {
        let pat = raw.trim()
        if (!pat || pat.startsWith('#') || pat.startsWith('!')) continue
        const anchored = pat.startsWith('/') || pat.replace(/\/$/, '').includes('/')
        pat = pat.replace(/^\//, '').replace(/\/$/, '')
        const re = pat.split('**').map(part => part.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]')).join('.*')
        if (new RegExp(`^${anchored ? '' : '(?:.*/)?'}${re}(?:/.*)?$`).test(rel)) return true
    }
    return false
}

function listMarkdown(dir, out = [], recurse = true) {
    let names
    try { names = readdirSync(dir, { withFileTypes: true }) } catch { return out }
    for (const e of names.sort((a, b) => a.name.localeCompare(b.name))) {
        const p = join(dir, e.name)
        if (e.isDirectory()) { if (recurse) listMarkdown(p, out) }
        else if (e.name.endsWith('.md')) out.push(p)
    }
    return out
}

export function scannedFiles(root) {
    const files = listMarkdown(join(root, 'skills'))
    for (const f of listMarkdown(join(root, '.claude', 'skills'))) files.push(f)
    for (const f of listMarkdown(join(root, '.claude', 'agents'), [], false)) files.push(f)
    let cmds = []
    try { cmds = readdirSync(join(root, '.claude', 'commands')).filter(n => n.endsWith('.md')) } catch { /* none */ }
    for (const n of cmds) files.push(join(root, '.claude', 'commands', n))
    return files.map(f => relative(root, f).split(sep).join('/'))
}

function topLevel(root) {
    try { return new Set(readdirSync(root)) } catch { return new Set() }
}

// The refs a line names, outside fences: { ref, kind } with kind 'path'
// (root-relative), 'link' (also tried from the file's folder) or 'agent'.
// `tops` is the set of top-level entries of the repo.
export function refsInLine(line, tops) {
    const out = []
    const seen = new Set()
    const add = (ref, kind, extra) => {
        const key = kind === 'agent' ? 'agent ' + ref : ref
        if (!seen.has(key)) { seen.add(key); out.push({ ref, kind, ...extra }) }
    }
    for (const m of line.matchAll(/(?<![`\\])(`+)(?!`)(.+?)(?<!`)\1(?!`)/g)) {
        for (const word of m[2].split(/\s+/)) {
            const rp = refPointerOf(word, tops)
            if (rp) { add(`${rp.gitRef}:${rp.gitPath}`, 'gitref', rp); continue }
            const ref = pathOf(word, tops)
            if (ref) add(ref, 'path')
        }
    }
    for (const m of line.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        const ref = pathOf(m[1], tops, true)
        if (ref) add(ref, 'link')
    }
    for (const m of line.matchAll(/subagent_type: *"([^"]+)"/g)) add(m[1], 'agent')
    for (const m of line.matchAll(/\b[Ss]pawn `([^`\s/]+)`/g)) add(m[1], 'agent')
    return out
}

// `<ref>:<path>` in one word: a git ref, a colon, then a file path (a slash
// and a known extension). Returns { gitRef, gitPath } or null.
export function refPointerOf(word, tops) {
    const t = word.replace(/^[("'*_]+/, '').replace(/[)"'*_,;.!?]+$/, '')
    const m = /^(\w[\w.\/^~<>@{}-]*):(\w[^:\s]*)$/.exec(t)
    if (!m || URL_SCHEMES.has(m[1].toLowerCase())) return null
    const gitPath = pathOf(m[2], tops, true)
    if (!gitPath || gitPath.startsWith('.')) return null
    return { gitRef: m[1], gitPath }
}

export function pathOf(word, tops, link = false) {
    let t = word.replace(/^[("'*_]+/, '').replace(/[)"'*_,;.!?]+$/, '')
    t = t.replace(/#.*$/, '').replace(/:\d+(?:-\d+)?$/, '').replace(/[.:]+$/, '')
    if (!t || !t.includes('/') || t.endsWith('/')) return null
    if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return null
    if (/^[/~]/.test(t)) return null
    if (/[*?[\]{}<>$|\\=,]|\.\.\./.test(t)) return null
    if (!/^[\w.@-]+(?:\/[\w.@-]+)*$/.test(t)) return null
    const last = t.split('/').pop()
    if (!last.includes('.') || !EXTENSIONS.has(last.split('.').pop().toLowerCase())) return null
    if (RUNTIME_ROOTS.includes(t.split('/')[0])) return null
    const dotted = t.startsWith('./') || t.startsWith('../')
    if (!link && !dotted) {
        const first = t.split('/')[0]
        if (!tops.has(first) && !KIT_ROOTS.includes(first)) return null
    }
    return t
}

export function scanText(text, tops) {
    const hits = []
    let fence = null
    text.split(/\r?\n/).forEach((line, i) => {
        const step = fenceStep(line, fence, Infinity)
        fence = step.fence
        if (step.marker || fence) return
        for (const r of refsInLine(line, tops)) hits.push({ ...r, line: i + 1 })
    })
    return hits
}

export function loadAllowlist(root) {
    const p = join(root, ALLOWLIST)
    const failures = []
    let data
    try { data = JSON.parse(readFileSync(p, 'utf8')) } catch (e) {
        return { entries: new Map(), failures: [`${ALLOWLIST}: ${existsSync(p) ? 'not valid JSON (' + e.message + ')' : 'missing'}`] }
    }
    const entries = new Map()
    const list = Array.isArray(data.entries) ? data.entries : null
    if (!list) failures.push(`${ALLOWLIST}: needs an "entries" array`)
    for (const e of list ?? []) {
        if (!e || typeof e.ref !== 'string' || !e.ref) { failures.push(`${ALLOWLIST}: an entry has no "ref"`); continue }
        if (typeof e.reason !== 'string' || !e.reason.trim()) failures.push(`${ALLOWLIST}: entry "${e.ref}" has no reason`)
        if (entries.has(e.ref)) failures.push(`${ALLOWLIST}: entry "${e.ref}" is listed twice`)
        entries.set(e.ref, e)
    }
    return { entries, failures }
}

export function normalizeFrom(fromFile, ref) {
    if (!ref.startsWith('./') && !ref.startsWith('../')) return ref
    return posix.normalize(posix.join(posix.dirname(fromFile), ref))
}

export function run(root) {
    return check(root).failures
}

// Failures plus the ref pointers that could not be checked (a skip is neither).
export function check(root) {
    const { entries, failures } = loadAllowlist(root)
    const skips = []
    const resolved = new Map()
    const resolves = ref => {
        if (!resolved.has(ref)) resolved.set(ref, refResolves(root, ref))
        return resolved.get(ref)
    }
    const tops = topLevel(root)
    let gitignore = ''
    try { gitignore = readFileSync(join(root, '.gitignore'), 'utf8') } catch { /* none */ }
    const used = new Set()
    for (const rel of scannedFiles(root)) {
        let text
        try { text = readFileSync(join(root, rel), 'utf8') } catch { continue }
        for (const h of scanText(text, tops)) {
            if (h.kind === 'gitref') {
                if (!resolves(h.gitRef)) {
                    if (entries.has(h.ref)) used.add(h.ref)
                    skips.push(`${rel}:${h.line}: ${h.ref}: ref ${h.gitRef} does not resolve here, not checked`)
                } else if (!pathAtRef(root, h.gitRef, h.gitPath)) {
                    if (entries.has(h.ref)) { used.add(h.ref); continue }
                    failures.push(`${rel}:${h.line}: names ${h.gitPath} at ${h.gitRef}, which has no such path (fix the pointer, or allowlist ${h.ref} in ${ALLOWLIST} with a reason)`)
                }
                continue
            }
            const ok = h.kind === 'agent'
                ? existsSync(join(root, '.claude', 'agents', `${h.ref}.md`))
                : resolveRepoPath(root, rel, h.ref, { link: h.kind === 'link' })
            if (ok) continue
            if (h.kind !== 'agent' && ignoredBy(gitignore, normalizeFrom(rel, h.ref))) continue
            if (entries.has(h.ref)) { used.add(h.ref); continue }
            const what = h.kind === 'agent' ? `names the agent ${h.ref}, which has no .claude/agents/${h.ref}.md` : `names ${h.ref}, which does not exist`
            failures.push(`${rel}:${h.line}: ${what} (fix the pointer, or allowlist it in ${ALLOWLIST} with a reason)`)
        }
    }
    for (const ref of entries.keys()) {
        if (!used.has(ref)) failures.push(`${ALLOWLIST}: entry "${ref}" matches no dead path in the scanned files (stale: remove it)`)
    }
    return { failures, skips }
}

export function parseRoot(argv, fallback) {
    const i = argv.indexOf('--root')
    if (i === -1) return { root: fallback }
    const root = argv[i + 1]
    if (!root || root.startsWith('--')) return { error: '--root needs a directory' }
    let dir = false
    try { dir = statSync(root).isDirectory() } catch { /* not there */ }
    if (!dir) return { error: `--root ${root}: not a directory` }
    return { root: resolve(root) }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const parsed = parseRoot(process.argv, join(dirname(fileURLToPath(import.meta.url)), '..'))
    if (parsed.error) {
        console.error(`check-skill-anchors: ${parsed.error}\nusage: node scripts/check-skill-anchors.mjs [--root <dir>]`)
        process.exit(2)
    }
    const { failures, skips } = check(parsed.root)
    if (failures.length) {
        console.error('check-skill-anchors: a verb names a path that is not there:')
        for (const f of failures) console.error(`  ${f}`)
        process.exit(1)
    }
    console.log(`check-skill-anchors: ${scannedFiles(parsed.root).length} files scanned, every named path resolves or is allowlisted`)
    if (skips.length) {
        console.log(`check-skill-anchors: ${skips.length} ref pointer(s) skipped, not checked (the ref does not resolve here):`)
        for (const k of skips) console.log(`  skip: ${k}`)
    }
}
