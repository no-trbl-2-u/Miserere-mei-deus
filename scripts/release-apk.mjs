#!/usr/bin/env node
// scripts/release-apk.mjs — attach a release's own Android APK to its GitHub release.
//
// USAGE
//   npm run release:apk -- <tag>      (needs EXPO_TOKEN and an authenticated gh)
//
// Finds the finished Android `production` EAS build whose commit is the tag's
// own full commit (`git rev-list -n1 <tag>`), refuses any other commit, then
// downloads its APK and runs `gh release upload <tag> <file>`.

import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

/**
 * @param {string[]} argv arguments after the script name
 * @returns {{ tag: string } | { error: string }}
 */
export const parseArgs = (argv) => {
    const args = argv.filter(Boolean)
    if (args.length !== 1 || args[0].startsWith('-')) {
        return { error: 'usage: release-apk.mjs <tag>' }
    }
    return { tag: args[0] }
}

/**
 * The finished Android build for exactly this commit, newest first among ties.
 * @param {object[]} builds `eas build:list --json` elements
 * @param {string} commit full 40-character commit
 * @returns {object | undefined}
 */
export const pickBuildForCommit = (builds, commit) =>
    (Array.isArray(builds) ? builds : []).find((b) =>
        b?.status === 'FINISHED'
        && String(b.platform).toUpperCase() === 'ANDROID'
        && typeof b.gitCommitHash === 'string'
        && b.gitCommitHash.toLowerCase() === commit.toLowerCase()
        && Boolean(b.artifacts?.buildUrl))

/** @returns {string} the release asset's file name */
export const assetName = (tag) => `miserere-mei-deus-${tag}.apk`

/**
 * @param {object} build
 * @returns {string} the APK URL
 */
export const apkUrlOf = (build) => build.artifacts.buildUrl

/** `eas build:list` pages at 10 by default; 100 is its maximum, so an older release's build is still listed. */
export const BUILD_LIST_LIMIT = 100

/** @returns {string[]} the arguments `npx` runs for the production Android build list */
export const buildListArgs = () => ['eas-cli', 'build:list', '--platform', 'android', '--build-profile', 'production',
    '--status', 'finished', '--limit', String(BUILD_LIST_LIMIT), '--json', '--non-interactive']

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const main = async () => {
    const parsed = parseArgs(process.argv.slice(2))
    if ('error' in parsed) {
        console.error(`release-apk: ${parsed.error}`)
        process.exit(1)
    }
    const { tag } = parsed
    const commit = execFileSync('git', ['rev-list', '-n1', tag], { cwd: ROOT, encoding: 'utf8' }).trim()
    const builds = JSON.parse(execFileSync(
        'npx',
        buildListArgs(),
        { cwd: join(ROOT, 'axiomancer-mobile'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
    ))
    const build = pickBuildForCommit(builds, commit)
    if (!build) {
        console.error(`release-apk: no finished Android production build for ${tag} (${commit}). Refusing to attach a build from any other commit.`)
        process.exit(1)
    }
    const res = await fetch(apkUrlOf(build), { redirect: 'follow' })
    if (!res.ok) {
        console.error(`release-apk: download failed (${res.status}).`)
        process.exit(1)
    }
    const file = join(mkdtempSync(join(tmpdir(), 'release-apk-')), assetName(tag))
    writeFileSync(file, Buffer.from(await res.arrayBuffer()))
    execFileSync('gh', ['release', 'upload', tag, file], { cwd: ROOT, stdio: 'inherit' })
    console.log(`release-apk: attached ${assetName(tag)} (build ${build.id}, ${commit}) to ${tag}.`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
