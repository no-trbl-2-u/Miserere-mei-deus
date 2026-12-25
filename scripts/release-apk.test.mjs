import assert from 'node:assert/strict'
import { test } from 'node:test'

import { apkUrlOf, assetName, parseBuildList, pickBuildForCommit } from './release-apk-lib.mjs'

const SHA = 'a'.repeat(40)
const build = (over = {}) => ({
    id: 'b1',
    status: 'FINISHED',
    platform: 'ANDROID',
    buildProfile: 'production',
    gitCommitHash: SHA,
    completedAt: '2026-12-20T10:00:00.000Z',
    artifacts: { buildUrl: 'https://expo.example/x.apk' },
    ...over,
})

test('parseBuildList reads a list and rejects anything else', () => {
    assert.equal(parseBuildList('[{"id":"a"}]').length, 1)
    assert.throws(() => parseBuildList('nope'))
    assert.throws(() => parseBuildList('{}'))
})

test('apkUrlOf takes only finished android production apks over https', () => {
    assert.equal(apkUrlOf(build()), 'https://expo.example/x.apk')
    assert.equal(apkUrlOf(build({ buildProfile: 'preview' })), '')
    assert.equal(apkUrlOf(build({ status: 'ERRORED' })), '')
    assert.equal(apkUrlOf(build({ platform: 'IOS' })), '')
    assert.equal(apkUrlOf(build({ artifacts: { buildUrl: 'https://e/x.aab' } })), '')
    assert.equal(apkUrlOf(build({ artifacts: { buildUrl: 'http://e/x.apk' } })), '')
})

test('pickBuildForCommit matches the full commit only and prefers the newest', () => {
    const older = build({ id: 'old', completedAt: '2026-12-19T00:00:00.000Z' })
    const newer = build({ id: 'new' })
    assert.equal(pickBuildForCommit([older, newer], SHA).build.id, 'new')
    assert.equal(pickBuildForCommit([build({ gitCommitHash: 'b'.repeat(40) })], SHA), null)
    assert.equal(pickBuildForCommit([build({ gitCommitHash: SHA.slice(0, 7) })], SHA), null)
    assert.equal(pickBuildForCommit([build()], SHA.slice(0, 7)), null)
    assert.equal(pickBuildForCommit([build({ buildProfile: 'preview' })], SHA), null)
})

test('assetName is a safe file name', () => {
    assert.equal(assetName('v0.7.0'), 'miserere-v0.7.0.apk')
    assert.equal(assetName('v1/x y'), 'miserere-v1-x-y.apk')
})
