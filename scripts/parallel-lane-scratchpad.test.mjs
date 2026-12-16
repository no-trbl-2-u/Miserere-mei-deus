// scripts/parallel-lane-scratchpad.test.mjs
//
// Guards the footgun `parallel-lane-scratchpad`: sibling lanes share one session scratchpad, and a
// sibling rewrote another lane's `g.sh` and `issue.md` at its root. The lane docs must tell each lane
// to keep temp files in its own `scratchpad/<lane>/` subfolder; this fails when either rule is dropped.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const read = (rel) => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n')

export function hasLaneRule(src) {
    return /Each lane keeps every temp file in its own\s+`scratchpad\/<lane>\/` subfolder/.test(src)
}

export function pilotDigestInSubfolder(src) {
    return /digest in the session's scratchpad, in `scratchpad\/pilot\/`/.test(src)
}

test('the matchers reject text without the rule', () => {
    assert.equal(hasLaneRule('Each lane keeps temp files in the scratchpad.'), false)
    assert.equal(pilotDigestInSubfolder("Keep a running digest in the session's scratchpad: one block"), false)
})

test('skills/march.lanes.md tells each lane to use its own scratchpad subfolder', () => {
    assert.ok(hasLaneRule(read('skills/march.lanes.md')), 'march.lanes.md lost the "Parallel lanes share one scratchpad" rule')
})

test('skills/pilot.md keeps its digest in scratchpad/pilot/, not the shared root', () => {
    assert.ok(pilotDigestInSubfolder(read('skills/pilot.md')), 'pilot.md digest is back at the scratchpad root')
})
