// scripts/deploy-check-grace.test.mjs
//
// Guards the footgun `deploy-check-grace`: on a plan-only HEAD deploy:check waits out its
// ingest grace before exiting 0, so a caller under a short tool timeout read it as a hang.
// The script must announce that wait before it polls, and the announcement must be computed
// from the grace constant, so changing the grace cannot leave the notice stale.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const SRC = readFileSync(fileURLToPath(new URL('./deploy-check.mjs', import.meta.url)), 'utf8')

export function graceNotice(src) {
    const m = src.match(/^console\.log\(`(deploy:check may wait \$\{INGEST_GRACE_MS \/ 1000\}s[^`]*timeout above \$\{INGEST_GRACE_MS \/ 1000 \+ (\d+)\}s[^`]*)`\)/m)
    return m ? { text: m[1], margin: Number(m[2]) } : null
}

test('the matcher finds the notice and rejects a script without it', () => {
    assert.equal(graceNotice('console.log(`Checking deploy`)'), null)
    assert.ok(graceNotice(SRC))
})

test('deploy-check announces its ingest grace, with a margin, before it polls', () => {
    const n = graceNotice(SRC)
    assert.ok(n, 'deploy-check.mjs must print the grace wait at start')
    assert.ok(n.margin >= 30, 'the timeout advice must leave at least 30s over the grace')
    const noticeAt = SRC.search(/deploy:check may wait/)
    assert.ok(noticeAt > 0 && noticeAt < SRC.indexOf("if (PROVIDER === 'netlify')"), 'the notice comes before any provider polling')
})

test('the grace default is still the 120s the footgun names, or the footgun line is stale', () => {
    assert.match(SRC, /CI_INGEST_GRACE_MS \?\? 120 \* 1000/)
})
