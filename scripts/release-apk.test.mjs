import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, rmSync } from 'node:fs'
import { dirname } from 'node:path'

import { apkUrlOf, assetName, buildListArgs, BUILD_LIST_LIMIT, main, parseArgs, pickBuildForCommit } from './release-apk.mjs'

const C1 = 'a'.repeat(40)
const C2 = 'b'.repeat(40)
const build = (over = {}) => ({
    id: 'b1', status: 'FINISHED', platform: 'ANDROID', gitCommitHash: C1,
    artifacts: { buildUrl: 'https://x.test/app.apk' }, ...over,
})

test('parseArgs takes exactly one tag', () => {
    assert.deepEqual(parseArgs(['v0.7.0']), { tag: 'v0.7.0' })
    assert.ok('error' in parseArgs([]))
    assert.ok('error' in parseArgs(['a', 'b']))
    assert.ok('error' in parseArgs(['--force']))
})

test('pickBuildForCommit matches the full commit only', () => {
    const mine = build({ id: 'mine' })
    assert.equal(pickBuildForCommit([build({ id: 'other', gitCommitHash: C2 }), mine], C1)?.id, 'mine')
    assert.equal(pickBuildForCommit([build({ gitCommitHash: C2 })], C1), undefined)
    assert.equal(pickBuildForCommit([build({ gitCommitHash: C1.slice(0, 7) })], C1), undefined)
})

test('pickBuildForCommit skips unfinished, non-android and APK-less builds', () => {
    assert.equal(pickBuildForCommit([build({ status: 'ERRORED' })], C1), undefined)
    assert.equal(pickBuildForCommit([build({ platform: 'IOS' })], C1), undefined)
    assert.equal(pickBuildForCommit([build({ artifacts: {} })], C1), undefined)
    assert.equal(pickBuildForCommit(null, C1), undefined)
})

test('asset name and url', () => {
    assert.equal(assetName('v0.7.0'), 'miserere-mei-deus-v0.7.0.apk')
    assert.equal(apkUrlOf(build()), 'https://x.test/app.apk')
})

test('the build list asks for the most builds eas allows, so an older release is found', () => {
    const args = buildListArgs()
    assert.equal(BUILD_LIST_LIMIT, 100)
    assert.equal(args[args.indexOf('--limit') + 1], '100')
    assert.ok(args.includes('--json') && args.includes('--non-interactive'))
})

/** main() with git, eas, gh and the download stubbed; every call and line is recorded. */
const run = async (argv, { builds = [build()], response = { ok: true, arrayBuffer: async () => new TextEncoder().encode('APK').buffer } } = {}) => {
    const calls = []
    const fetched = []
    const errors = []
    let uploaded
    const code = await main(argv, {
        exec: (cmd, args) => {
            calls.push([cmd, ...args])
            if (cmd === 'git') return `${C1}\n`
            if (cmd === 'npx') return JSON.stringify(builds)
            uploaded = { path: args[3], body: readFileSync(args[3], 'utf8') }
            rmSync(dirname(args[3]), { recursive: true, force: true })
            return ''
        },
        fetch: async (url) => {
            fetched.push(url)
            return response
        },
        log: () => {},
        error: (line) => errors.push(line),
    })
    return { code, calls, fetched, errors, uploaded }
}
const commands = (r) => r.calls.map((c) => c[0])

test('main refuses, exit 1, when no build is of the tag\'s commit', async () => {
    const r = await run(['v0.7.0'], { builds: [build({ gitCommitHash: C2 })] })
    assert.equal(r.code, 1)
    assert.match(r.errors[0], /Refusing to attach/)
    assert.deepEqual(commands(r), ['git', 'npx'])
    assert.deepEqual(r.fetched, [])
})

test('main downloads the tag\'s own build and uploads it to the release', async () => {
    const r = await run(['v0.7.0'])
    assert.equal(r.code, 0)
    assert.deepEqual(r.calls[0], ['git', 'rev-list', '-n1', 'v0.7.0'])
    assert.deepEqual(r.fetched, ['https://x.test/app.apk'])
    assert.deepEqual(r.calls[2].slice(0, 4), ['gh', 'release', 'upload', 'v0.7.0'])
    assert.ok(r.uploaded.path.endsWith('miserere-mei-deus-v0.7.0.apk'))
    assert.equal(r.uploaded.body, 'APK')
})

test('main uploads nothing on a failed download or a bad argument list', async () => {
    const failed = await run(['v0.7.0'], { response: { ok: false, status: 404 } })
    assert.equal(failed.code, 1)
    assert.match(failed.errors[0], /download failed \(404\)/)
    assert.deepEqual(commands(failed), ['git', 'npx'])
    const bad = await run([])
    assert.equal(bad.code, 1)
    assert.deepEqual(bad.calls, [])
})
