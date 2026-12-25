#!/usr/bin/env node
// scripts/check-baked-token.mjs — refuse a build that would bake the owner token.
//
// The preview-build workflow passes the token baked into the app
// (EXPO_PUBLIC_PUZZLE_API_TOKEN) and the owner token (PUZZLE_API_TOKEN) in the
// environment. A baked token equal to the owner token would ship the owner's
// key inside an APK, so the workflow fails before it spends a build.
// Neither value is ever printed.

import { pathToFileURL } from 'node:url'

/**
 * @param {string | undefined} baked
 * @param {string | undefined} owner
 * @returns {boolean} true when both are set and equal
 */
export const bakedIsOwner = (baked, owner) => {
    const b = (baked ?? '').trim()
    const o = (owner ?? '').trim()
    return b !== '' && o !== '' && b === o
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    if (bakedIsOwner(process.env.BAKED_TOKEN, process.env.OWNER_TOKEN)) {
        console.error('::error::the baked puzzle API token (EXPO_PUBLIC_PUZZLE_API_TOKEN) equals the owner token (PUZZLE_API_TOKEN): set a separate tester token before building')
        process.exit(1)
    }
    console.log('check-baked-token: baked token is not the owner token (or one is unset).')
}
