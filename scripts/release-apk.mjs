#!/usr/bin/env node
// scripts/release-apk.mjs — attach the Android production APK to a release.
//
// USAGE
//   node scripts/release-apk.mjs <tag> [--dry-run]
//
// Needs EXPO_TOKEN (or a logged-in eas-cli), a logged-in `gh`, and the tag
// fetched locally. It resolves the tag to its full commit, asks EAS for the
// finished Android `production` builds, and refuses unless one was built from
// exactly that commit (the tester-token APK; a preview build is T's and is never
// attached). Then it downloads the APK and runs `gh release upload`. The
// release keeps its EAS build link and gains the asset. --dry-run stops before
// the upload. Pure parts: scripts/release-apk-lib.mjs.

import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { assetName, parseBuildList, pickBuildForCommit } from './release-apk-lib.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const MOBILE = join(ROOT, 'axiomancer-mobile')

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const tag = args.find((a) => !a.startsWith('--'))
if (!tag) {
    console.error('usage: node scripts/release-apk.mjs <tag> [--dry-run]')
    process.exit(2)
}

const commit = execFileSync('git', ['rev-parse', `${tag}^{commit}`], { cwd: ROOT, encoding: 'utf8' }).trim()

const builds = parseBuildList(execFileSync(
    'npx',
    ['eas-cli', 'build:list', '--platform', 'android', '--build-profile', 'production',
        '--status', 'finished', '--limit', '50', '--json', '--non-interactive'],
    { cwd: MOBILE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
))

const picked = pickBuildForCommit(builds, commit)
if (!picked) {
    console.error(`release-apk: no finished Android production build for ${tag} (${commit}). Dispatch preview-build with platform android, profile production on that commit first.`)
    process.exit(1)
}

const name = assetName(tag)
console.log(`release-apk: ${tag} -> build ${picked.build.id} (commit ${commit.slice(0, 7)}) -> ${name}`)
if (dryRun) process.exit(0)

const res = await fetch(picked.apkUrl, { redirect: 'follow' })
if (!res.ok) {
    console.error(`release-apk: the APK download failed (HTTP ${res.status})`)
    process.exit(1)
}
const file = join(mkdtempSync(join(tmpdir(), 'release-apk-')), name)
writeFileSync(file, Buffer.from(await res.arrayBuffer()))
execFileSync('gh', ['release', 'upload', tag, file], { cwd: ROOT, stdio: 'inherit' })
console.log(`release-apk: attached ${name} to ${tag}`)
