// scripts/worktree-no-env.test.mjs
//
// guard-test: the entry-point fillGhEnv call already holds on main (loop-issue borrows the keyring token since before this PR); this pins it against regression
//
// Guards the footgun `worktree-no-env`: an isolated worktree has no `.env`, and the isolation guard
// refuses `export GH_TOKEN=$(gh auth token)`, so `loop-issue.mjs phase-open` could not run there.
// The script must borrow the gh keyring token itself, at its entry point, before `main` runs.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { fillGhEnv } from './loop-issue.mjs'

const src = readFileSync(fileURLToPath(new URL('./loop-issue.mjs', import.meta.url)), 'utf8').replace(/\r\n/g, '\n')

export function fillsBeforeMain(text) {
    return /if \(isMain\) \{\n\s*fillGhEnv\(process\.env\)\n\s*main\(/.test(text)
}

test('the matcher rejects an entry point that runs main without borrowing the token', () => {
    assert.equal(fillsBeforeMain('if (isMain) {\n  main(process.argv.slice(2))\n}'), false)
})

test('loop-issue.mjs borrows the keyring token before main, so a worktree with no .env still runs', () => {
    assert.ok(fillsBeforeMain(src), 'the entry point no longer calls fillGhEnv(process.env) before main')
})

test('with no .env and no GH_TOKEN, the keyring token fills in', () => {
    assert.equal(fillGhEnv({}, () => ({ status: 0, stdout: 'gho_k\n' })).GH_TOKEN, 'gho_k')
})
