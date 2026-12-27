// scripts/check-brief-claims.mjs
//
// Guards the footgun `brief-claim-unverified`: a brief called a code comment stale, and the builder rewrote
// it unchecked, though the value it read was authored at a different level. The builder's brief step
// (skills/next/build.md) must tell the builder to check a brief's claim about the code against the code that
// reads the value before acting on it.
//
//   node scripts/check-brief-claims.mjs

import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const FILE = 'skills/next/build.md'
const RULE = [/brief-claim-unverified/, /Check the brief's claims/, /against the code/]

export function missing(text) {
    return RULE.filter(re => !re.test(text)).map(String)
}

export function run(root) {
    return missing(readFileSync(join(root, FILE), 'utf8')).map(m => `${FILE} does not tell a builder to check a brief's claims against the code (${m} not found)`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const failures = run(join(dirname(fileURLToPath(import.meta.url)), '..'))
    if (failures.length) {
        console.error(failures.join('\n'))
        process.exit(1)
    }
    console.log('check-brief-claims: ok')
}
