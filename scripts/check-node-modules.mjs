// scripts/check-node-modules.mjs
//
// Guards the footgun `worktree-no-node-modules`: an isolated worktree carries no node_modules, so root `npm test`
// legs that shell out die with a misleading TSError or "Cannot find module 'typescript'". The root test runs this
// first and fails with the real cause.
//
//   node scripts/check-node-modules.mjs

import { existsSync, realpathSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export function missing(root) {
    return existsSync(join(root, 'node_modules', 'typescript')) ? null : join(root, 'node_modules', 'typescript')
}

export const MESSAGE = 'check-node-modules: no node_modules (an isolated worktree has none; footgun worktree-no-node-modules). Run `npm ci`, or on a plan-only diff run the plan legs alone (plan-check, check-deadlines, check-plan-queues, check-prose, and `node --test scripts/check-utf8.test.mjs`).'

export function isEntry(argv1, metaUrl) {
    if (!argv1) return false
    try {
        return realpathSync(argv1) === realpathSync(fileURLToPath(metaUrl))
    } catch {
        return false
    }
}

if (isEntry(process.argv[1], import.meta.url)) {
    const root = join(dirname(fileURLToPath(import.meta.url)), '..')
    if (missing(root)) {
        console.error(MESSAGE)
        process.exit(1)
    }
    console.log('check-node-modules: ok')
}
