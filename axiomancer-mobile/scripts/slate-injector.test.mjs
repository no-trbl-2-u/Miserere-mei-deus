// The slate switch of the browser harnesses: its theme ids are the app's, a
// typo throws, and the page gets the global with dev tools forced.

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { SLATE_THEMES, injectSlate, parseSlateRequest } from './slate-injector.mjs'

const THEMES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../theme/themes.ts')

test('the harness names the same themes as the registry', () => {
  const order = /THEME_ORDER[^=]*= \[([^\]]*)\]/.exec(fs.readFileSync(THEMES, 'utf-8'))
  assert.deepEqual(SLATE_THEMES, [...order[1].matchAll(/'([^']+)'/g)].map((m) => m[1]))
})

test('unset asks for nothing, a theme or on is kept, a typo throws', () => {
  assert.equal(parseSlateRequest(undefined), null)
  assert.equal(parseSlateRequest('on'), 'on')
  assert.equal(parseSlateRequest('pale-stone'), 'pale-stone')
  assert.throws(() => parseSlateRequest('pale'), /SMOKE_SLATE must be/)
})

test('the page boots with dev tools forced and the theme asked for', async () => {
  const page = {}
  const context = { addInitScript: async (fn, arg) => { new Function('globalThis', 'arg', `(${fn})(arg)`)(page, arg) } }
  await injectSlate(context, 'night-sea')
  assert.deepEqual(page, { __AXM_FORCE_DEV_TOOLS__: true, __AXM_SLATE__: 'night-sea' })
})
