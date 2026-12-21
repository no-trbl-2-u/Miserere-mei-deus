// scripts/release-apk-lib.mjs — the pure parts of scripts/release-apk.mjs
// (spec 163, chunk TK1c): parse `eas build:list --json`, pick the Android
// production build made from a tag's own commit, and name the release asset.
// No I/O here, so node --test covers it.

const FULL_SHA = /^[0-9a-f]{40}$/

/**
 * Parse the CLI's JSON output into a list of builds.
 * @param {string} text
 * @returns {object[]}
 */
export const parseBuildList = (text) => {
    let doc
    try {
        doc = JSON.parse(text)
    } catch {
        throw new Error('eas build:list did not print JSON')
    }
    if (!Array.isArray(doc)) throw new Error('eas build:list JSON is not a list')
    return doc
}

/**
 * The APK url of a finished Android production build, else ''.
 * @param {object} build
 * @returns {string}
 */
export const apkUrlOf = (build) => {
    const url = build?.artifacts?.buildUrl ?? build?.artifacts?.applicationArchiveUrl ?? ''
    const ok =
        build?.status === 'FINISHED' &&
        build?.platform === 'ANDROID' &&
        build?.buildProfile === 'production' &&
        typeof url === 'string' &&
        url.startsWith('https://') &&
        url.endsWith('.apk')
    return ok ? url : ''
}

/**
 * The newest finished Android production build whose commit is exactly the
 * tag's full commit. A different commit, or an abbreviated hash on either
 * side, never matches: a release carries only its own code.
 * @param {object[]} builds
 * @param {string} commit 40-hex commit the tag points at
 * @returns {{ build: object, apkUrl: string } | null}
 */
export const pickBuildForCommit = (builds, commit) => {
    const want = String(commit ?? '').toLowerCase()
    if (!FULL_SHA.test(want)) return null
    const hits = builds
        .filter((b) => String(b?.gitCommitHash ?? '').toLowerCase() === want && apkUrlOf(b))
        .sort((a, b) => String(b.completedAt ?? '').localeCompare(String(a.completedAt ?? '')))
    return hits.length ? { build: hits[0], apkUrl: apkUrlOf(hits[0]) } : null
}

/**
 * The asset's file name on the release.
 * @param {string} tag
 * @returns {string}
 */
export const assetName = (tag) => `miserere-${tag.replace(/[^A-Za-z0-9._-]/g, '-')}.apk`
