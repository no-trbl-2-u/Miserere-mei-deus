// scripts/check-close-spec-diff.mjs
//
// Guards the footgun `spec-replot-mid-build`: a plot of the same spec merged while its first chunk was being
// built, moving an acceptance ID and changing the saved fields. The landing step (skills/next/land.md) must tell
// the lead to fetch main and diff the spec against the copy the build started from before writing the close.
//
//   node scripts/check-close-spec-diff.mjs

import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const FILE = 'skills/next/land.md'
const RULE = [/spec-replot-mid-build/, /Before writing the close, diff the spec against main/, /git diff\s+<base sha> origin\/main -- plan\//]

export function missing(text) {
    return RULE.filter(re => !re.test(text)).map(String)
}

export function run(root) {
    return missing(readFileSync(join(root, FILE), 'utf8')).map(m => `${FILE} does not tell the lead to diff the spec against main before the close (${m} not found)`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const failures = run(join(dirname(fileURLToPath(import.meta.url)), '..'))
    if (failures.length) {
        console.error(failures.join('\n'))
        process.exit(1)
    }
    console.log('check-close-spec-diff: ok')
}
