// scripts/check-pr-shots-cloud.mjs
//
// Guards the footgun `pr-shots-upload-refused`: in a cloud session the `pr-shots` release upload fails with
// HTTP 415 (the GitHub proxy takes only JSON bodies), so a worker that retries it burns the tick. Any skill
// that tells a worker to `gh release upload pr-shots` must also say the 415 case: do not retry, write
// "Screenshots not attached: <why>" in the PR body.
//
//   node scripts/check-pr-shots-cloud.mjs

import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const UPLOAD = /gh release upload pr-shots/
const FALLBACKS = [/\b415\b/, /do not retry/i, /Screenshots not attached/]

export function missing(text) {
    if (!UPLOAD.test(text)) return []
    return FALLBACKS.filter(re => !re.test(text)).map(String)
}

export function run(root) {
    const dir = join(root, 'skills')
    return readdirSync(dir)
        .filter(f => f.endsWith('.md'))
        .flatMap(f => missing(readFileSync(join(dir, f), 'utf8')).map(m => `skills/${f} uploads to the pr-shots release with no cloud fallback (${m}); a cloud upload fails with HTTP 415`))
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const failures = run(join(dirname(fileURLToPath(import.meta.url)), '..'))
    if (failures.length) {
        console.error(failures.join('\n'))
        process.exit(1)
    }
    console.log('check-pr-shots-cloud: ok')
}
