// Tests for scripts/check-skill-anchors.mjs (spec 209, A10 and A11).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync, cpSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { ALLOWLIST, ignoredBy, loadAllowlist, parseRoot, pathOf, refsInLine, resolveRepoPath, run, scanText, scannedFiles } from './check-skill-anchors.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SCRIPT = join(ROOT, 'scripts', 'check-skill-anchors.mjs')

const TOPS = new Set(['plan', 'scripts', 'docs', 'skills'])

// A real-tree mirror: the verb files are copied, every other entry is a
// symlink to the real one, and `scripts/` holds only the allowlist as a copy,
// so a test can edit the allowlist without touching the repository.
function mirror() {
    const dir = mkdtempSync(join(tmpdir(), 'skill-anchors-'))
    for (const name of readdirSync(ROOT)) {
        if (name === 'node_modules' || name === '.git') continue
        if (name === 'skills' || name === '.gitignore') cpSync(join(ROOT, name), join(dir, name), { recursive: true })
        else if (name === 'scripts') {
            mkdirSync(join(dir, 'scripts'))
            for (const f of readdirSync(join(ROOT, 'scripts'))) {
                if (f === 'check-skill-anchors.allow.json') cpSync(join(ROOT, 'scripts', f), join(dir, 'scripts', f))
                else symlinkSync(join(ROOT, 'scripts', f), join(dir, 'scripts', f))
            }
        } else if (name === '.claude') {
            mkdirSync(join(dir, '.claude'))
            for (const f of readdirSync(join(ROOT, '.claude'))) {
                if (f === 'commands' || f === 'agents') cpSync(join(ROOT, '.claude', f), join(dir, '.claude', f), { recursive: true })
                else symlinkSync(join(ROOT, '.claude', f), join(dir, '.claude', f))
            }
        } else symlinkSync(join(ROOT, name), join(dir, name))
    }
    return dir
}

// A tiny tree: one real file, one verb file, an allowlist, a .gitignore.
function fixture(verb, { allow = [], gitignore = '', agents = [] } = {}) {
    const dir = mkdtempSync(join(tmpdir(), 'skill-anchors-fx-'))
    for (const d of ['skills', 'plan', 'scripts', '.claude/agents']) mkdirSync(join(dir, d), { recursive: true })
    writeFileSync(join(dir, 'plan', 'real.md'), 'x\n')
    writeFileSync(join(dir, 'skills', 'v.md'), verb)
    writeFileSync(join(dir, '.gitignore'), gitignore)
    for (const a of agents) writeFileSync(join(dir, '.claude', 'agents', `${a}.md`), 'a\n')
    writeFileSync(join(dir, ALLOWLIST), JSON.stringify({ entries: allow }))
    return dir
}

function lines(dir) { return run(dir) }

test('the repository is green', () => {
    assert.deepEqual(run(ROOT), [])
})

test('every allowlist entry in the repository carries a reason, and the list is the kit-owned set', () => {
    const { entries, failures } = loadAllowlist(ROOT)
    assert.deepEqual(failures, [])
    assert.ok(entries.size > 0)
    for (const [ref, e] of entries) {
        assert.ok(e.reason.trim().length > 20, `${ref}: reason too thin`)
        assert.match(e.reason, /^Kit-owned/, `${ref}: not a kit-owned entry`)
    }
    for (const must of ['brander', '<content-curator>', 'data/BACKLOG.md', 'plan/MOD_AUDIT.md']) assert.ok(entries.has(must), must)
    assert.ok([...entries.keys()].some(k => k.startsWith('nexus/')))
})

test('deleting the allowlist entry of a nexus/ link turns the real tree red and names file and line', () => {
    const dir = mirror()
    try {
        assert.deepEqual(run(dir), [], 'positive control: the untouched mirror is green')
        const p = join(dir, ALLOWLIST)
        const data = JSON.parse(readFileSync(p, 'utf8'))
        const gone = 'nexus/concepts/plan-shape.md'
        assert.ok(data.entries.some(e => e.ref === gone))
        data.entries = data.entries.filter(e => e.ref !== gone)
        writeFileSync(p, JSON.stringify(data))
        const failures = run(dir)
        assert.ok(failures.length >= 2, failures.join('; '))
        for (const f of failures) assert.match(f, /^skills\/[\w./-]+\.md:\d+: names nexus\/concepts\/plan-shape\.md, which does not exist/)
        assert.ok(failures.some(f => f.startsWith('skills/plot.md:')))
    } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('a dead path planted in prose of a real verb file fails with its file and line', () => {
    const dir = mirror()
    try {
        const p = join(dir, 'skills', 'jot.md')
        const before = readFileSync(p, 'utf8')
        writeFileSync(p, before + '\nSee `plan/not-a-real-file.md` for the rest.\n')
        const failures = run(dir)
        const line = before.split('\n').length + 1
        assert.deepEqual(failures.length, 1, failures.join('; '))
        assert.match(failures[0], new RegExp(`^skills/jot\\.md:${line}: names plan/not-a-real-file\\.md, which does not exist`))
    } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('a dead path in prose fails; the same string in a fence, a placeholder, a glob or an ignored path passes', () => {
    const dead = 'plan/gone/never.md'
    const dir = fixture(`# v\n\nRead \`${dead}\` first.\n`)
    try {
        assert.deepEqual(lines(dir), [`skills/v.md:3: names ${dead}, which does not exist (fix the pointer, or allowlist it in ${ALLOWLIST} with a reason)`])
    } finally { rmSync(dir, { recursive: true, force: true }) }
    const fenced = fixture(`# v\n\n\`\`\`sh\ncat ${dead}\n\`\`\`\n\n~~~\n\`${dead}\`\n~~~\n\nRead \`plan/real.md\`.\n`)
    try { assert.deepEqual(lines(fenced), []) } finally { rmSync(fenced, { recursive: true, force: true }) }
    const exempt = fixture([
        '`plan/<slug>/never.md`', '`plan/*/never.md`', '`plan/{a,b}.md`', '`plan/gone/...md`',
        '`.nexus/sessions/x.json`', '`/tmp/never/x.md`', '`~/never/x.md`', '`https://example.com/never.md`',
        '`plan/messy/never.md`', '`plan/gone/dir/`', '`never.md`', '`.git/never.txt`',
    ].join('\n') + '\n', { gitignore: 'plan/messy/\n' })
    try { assert.deepEqual(lines(exempt), []) } finally { rmSync(exempt, { recursive: true, force: true }) }
})

test('a markdown link resolves from the verb file folder, then from the root', () => {
    const dir = fixture('[a](./w.md) [b](../plan/real.md) [c](plan/real.md#top) [d](./nope.md) [e](https://x.org/a.md)\n')
    writeFileSync(join(dir, 'skills', 'w.md'), 'w\n')
    try {
        const f = lines(dir)
        assert.equal(f.length, 1, f.join('; '))
        assert.match(f[0], /^skills\/v\.md:1: names \.\/nope\.md, which does not exist/)
    } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('an agent a verb spawns needs .claude/agents/<name>.md', () => {
    const text = 'Spawn `ghost` to render.\nAgent({ subagent_type: "scout" })\n'
    const dir = fixture(text, { agents: ['scout'] })
    try {
        const f = lines(dir)
        assert.equal(f.length, 1, f.join('; '))
        assert.match(f[0], /^skills\/v\.md:1: names the agent ghost, which has no \.claude\/agents\/ghost\.md/)
    } finally { rmSync(dir, { recursive: true, force: true }) }
    const ok = fixture(text, { agents: ['scout', 'ghost'] })
    try { assert.deepEqual(lines(ok), []) } finally { rmSync(ok, { recursive: true, force: true }) }
    const listed = fixture(text, { agents: ['scout'], allow: [{ ref: 'ghost', reason: 'kit agent we do not have' }] })
    try { assert.deepEqual(lines(listed), []) } finally { rmSync(listed, { recursive: true, force: true }) }
})

test('an allowlisted dead path passes; an entry with no reason fails; a stale entry fails', () => {
    const text = 'Read `nexus/a/b.md`.\n'
    const ok = fixture(text, { allow: [{ ref: 'nexus/a/b.md', reason: 'kit-owned' }] })
    try { assert.deepEqual(lines(ok), []) } finally { rmSync(ok, { recursive: true, force: true }) }
    const noReason = fixture(text, { allow: [{ ref: 'nexus/a/b.md' }] })
    try {
        const f = lines(noReason)
        assert.equal(f.length, 1, f.join('; '))
        assert.match(f[0], /entry "nexus\/a\/b\.md" has no reason/)
    } finally { rmSync(noReason, { recursive: true, force: true }) }
    const blank = fixture(text, { allow: [{ ref: 'nexus/a/b.md', reason: '   ' }] })
    try { assert.match(lines(blank)[0], /has no reason/) } finally { rmSync(blank, { recursive: true, force: true }) }
    const stale = fixture('nothing here\n', { allow: [{ ref: 'nexus/a/b.md', reason: 'kit-owned' }] })
    try {
        const f = lines(stale)
        assert.equal(f.length, 1, f.join('; '))
        assert.match(f[0], /entry "nexus\/a\/b\.md" matches no dead path in the scanned files \(stale/)
    } finally { rmSync(stale, { recursive: true, force: true }) }
    const dup = fixture(text, { allow: [{ ref: 'nexus/a/b.md', reason: 'x' }, { ref: 'nexus/a/b.md', reason: 'y' }] })
    try { assert.match(lines(dup).join(';'), /listed twice/) } finally { rmSync(dup, { recursive: true, force: true }) }
})

test('a missing or broken allowlist fails', () => {
    const dir = fixture('x\n')
    try {
        writeFileSync(join(dir, ALLOWLIST), '{not json')
        assert.match(lines(dir)[0], /not valid JSON/)
        rmSync(join(dir, ALLOWLIST))
        assert.match(lines(dir)[0], /missing/)
    } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('what counts as a path: slash, known extension, a repo top-level or kit root', () => {
    assert.equal(pathOf('scripts/x.mjs', TOPS), 'scripts/x.mjs')
    assert.equal(pathOf('scripts/x.mjs:12-30', TOPS), 'scripts/x.mjs')
    assert.equal(pathOf('plan/a.md#sec).', TOPS), 'plan/a.md')
    assert.equal(pathOf('nexus/c/p.md', TOPS), 'nexus/c/p.md')
    assert.equal(pathOf('data/BACKLOG.md', TOPS), 'data/BACKLOG.md')
    assert.equal(pathOf('./w.md', TOPS), './w.md')
    assert.equal(pathOf('next/build.md', TOPS), null, 'a folder-relative name is read only as a link')
    assert.equal(pathOf('next/build.md', TOPS, true), 'next/build.md')
    assert.equal(pathOf('plan/dir/', TOPS), null)
    assert.equal(pathOf('plan/dir', TOPS), null)
    assert.equal(pathOf('AGENTS.md', TOPS), null)
    assert.equal(pathOf('owner/repo', TOPS), null)
    assert.equal(pathOf('and/or.md', TOPS), null)
    assert.deepEqual(refsInLine('run `node scripts/x.mjs --a plan/y.md` now', TOPS).map(r => r.ref), ['scripts/x.mjs', 'plan/y.md'])
    assert.deepEqual(refsInLine('[`plan/y.md`](plan/y.md)', TOPS).map(r => r.ref), ['plan/y.md'])
    assert.deepEqual(refsInLine('```\\`plan/escaped.md\\` ```', TOPS), [])
})

test('fences open and close on the same marker, and only outside them is read', () => {
    const text = ['`plan/a.md`', '```', '`plan/b.md`', '~~~', '`plan/c.md`', '```', '`plan/d.md`'].join('\n')
    assert.deepEqual(scanText(text, TOPS).map(h => [h.ref, h.line]), [['plan/a.md', 1], ['plan/d.md', 7]])
})

test('.gitignore matching: names, anchored paths, folders and globs', () => {
    const g = '# c\nnode_modules/\n/vault/\n.nexus/\ndevlog/index.html\ndevlog/entries/*.html\n*.log\n'
    for (const yes of ['node_modules/a/b.js', 'a/node_modules/b.js', 'vault/Inbox.md', '.nexus/s/x.json', 'devlog/index.html', 'devlog/entries/x.html', 'a/b.log']) assert.ok(ignoredBy(g, yes), yes)
    for (const no of ['a/vault/Inbox.md', 'devlog/entries/x.md', 'devlog/other.html', 'plan/x.md', 'myvault/x.md']) assert.ok(!ignoredBy(g, no), no)
    assert.ok(!ignoredBy('!a.md\n', 'a.md'))
})

test('resolveRepoPath: root first, a link also from its folder, never above the root', () => {
    const dir = fixture('x\n')
    writeFileSync(join(dir, 'skills', 'w.md'), 'w\n')
    try {
        assert.ok(resolveRepoPath(dir, 'skills/v.md', 'plan/real.md'))
        assert.ok(resolveRepoPath(dir, 'skills/v.md', 'w.md', { link: true }))
        assert.ok(!resolveRepoPath(dir, 'skills/v.md', 'w.md'))
        assert.ok(resolveRepoPath(dir, 'skills/v.md', './w.md'))
        assert.ok(resolveRepoPath(dir, 'skills/v.md', '../plan/real.md'))
        assert.ok(!resolveRepoPath(dir, 'skills/v.md', '../../plan/real.md'))
    } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('the scan reads skills/ and .claude/commands/ and nothing else', () => {
    const dir = fixture('x\n')
    mkdirSync(join(dir, '.claude', 'commands'), { recursive: true })
    mkdirSync(join(dir, 'skills', 'sub'), { recursive: true })
    writeFileSync(join(dir, '.claude', 'commands', 'c.md'), 'x\n')
    writeFileSync(join(dir, 'skills', 'sub', 's.md'), 'x\n')
    writeFileSync(join(dir, 'skills', 'notes.txt'), 'x\n')
    writeFileSync(join(dir, 'plan', 'other.md'), 'x\n')
    try {
        assert.deepEqual(scannedFiles(dir).sort(), ['.claude/commands/c.md', 'skills/sub/s.md', 'skills/v.md'])
    } finally { rmSync(dir, { recursive: true, force: true }) }
    const real = scannedFiles(ROOT)
    assert.ok(real.includes('skills/next/build.md') && real.includes('.claude/commands/next.md'))
})

// A11: the retired v1 files are named as a git ref, never as a file to read.
const RETIRED = /(?<![\w:^])(?:plan\/phases\/phase_\w+\.md|skills\/plan-a-phase\.md|plan\/steps\/01_build_plan\.md)/
test('A11: the three Miserere files name no retired v1 file as a path to read', () => {
    assert.ok(RETIRED.test('read `plan/phases/phase_X.md`'), 'positive control')
    assert.ok(RETIRED.test('read `skills/plan-a-phase.md` §4'), 'positive control')
    assert.ok(!RETIRED.test('git `6848a79eb^:plan/phases/phase_X.md`'), 'a git ref is not a path')
    for (const rel of ['skills/march.lanes.md', 'plan/bearings.md', 'skills/review.md']) {
        const hits = readFileSync(join(ROOT, rel), 'utf8').split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => RETIRED.test(l))
        assert.deepEqual(hits, [], rel)
    }
})

test('the command line: exit 0 on the repo, 1 with a dead path, 2 on a bad --root', () => {
    const ok = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8' })
    assert.equal(ok.status, 0, ok.stderr)
    assert.match(ok.stdout, /every named path resolves or is allowlisted/)
    const dir = fixture('Read `plan/gone/never.md`.\n')
    try {
        const bad = spawnSync(process.execPath, [SCRIPT, '--root', dir], { encoding: 'utf8' })
        assert.equal(bad.status, 1)
        assert.match(bad.stderr, /skills\/v\.md:1: names plan\/gone\/never\.md/)
    } finally { rmSync(dir, { recursive: true, force: true }) }
    const none = spawnSync(process.execPath, [SCRIPT, '--root', join(tmpdir(), 'no-such-dir-anchors')], { encoding: 'utf8' })
    assert.equal(none.status, 2)
    assert.deepEqual(parseRoot(['--root'], 'x'), { error: '--root needs a directory' })
    assert.deepEqual(parseRoot([], 'x'), { root: 'x' })
})
