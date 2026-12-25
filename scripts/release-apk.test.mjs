import test from 'node:test'
import assert from 'node:assert/strict'

import { apkUrlOf, assetName, buildListArgs, BUILD_LIST_LIMIT, parseArgs, pickBuildForCommit } from './release-apk.mjs'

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
