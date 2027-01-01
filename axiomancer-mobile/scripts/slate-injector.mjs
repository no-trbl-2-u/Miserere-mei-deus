// scripts/slate-injector.mjs
//
// Turns the slate look on for a browser harness, before the app boots
// (`theme/slate.tsx` reads the global once). Sibling of fixture-injector.mjs.
//
//   import { injectSlate } from './slate-injector.mjs'
//   await injectSlate(context, 'pale-stone')   // a theme id, or 'on'
//
// The app honours it only with dev tools on, so this forces them too.

import { forceDevTools } from './fixture-injector.mjs'

/** The ids of `theme/themes.ts`, held to it by slate-injector.test.mjs. */
export const SLATE_THEMES = ['slate-on-paper', 'old-colors', 'night-sea', 'colored-light', 'pale-stone']

/**
 * A theme id or `on`, from an environment variable; null when unset. Anything
 * else throws, so a typo never shoots the old look and calls it slate.
 *
 * @param {string | undefined} raw the value of `SMOKE_SLATE`.
 */
export function parseSlateRequest(raw) {
    if (raw === undefined || raw === '') return null
    if (raw === 'on' || SLATE_THEMES.includes(raw)) return raw
    throw new Error(`SMOKE_SLATE must be 'on' or one of ${SLATE_THEMES.join(', ')}, got '${raw}'`)
}

/** @param {import('playwright').BrowserContext | import('playwright').Page} context before its first page load. */
export async function injectSlate(context, request = 'on') {
    await forceDevTools(context)
    await context.addInitScript((value) => { globalThis.__AXM_SLATE__ = value }, parseSlateRequest(request))
}
