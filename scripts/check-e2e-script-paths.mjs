// scripts/check-e2e-script-paths.mjs
//
// Guards the footgun `brief-e2e-script-paths`: a brief's verify gate named `node scripts/<x>-e2e.mjs`
// from the root, but the journeys live in axiomancer-mobile/scripts/. Any `node scripts/<file>` in a
// repo-level markdown file whose `-e2e.mjs` file is not under the root scripts/ but is under
// axiomancer-mobile/scripts/ fails, unless its line names axiomancer-mobile (a cd, a path or `-w`).
// Run a journey as `npm run e2e:<name> -w axiomancer-mobile`.
//
//   node scripts/check-e2e-script-paths.mjs

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const APP = 'axiomancer-mobile'
const SKIP = new Set(['node_modules', '.git', APP, 'vault', 'telemetry'])
const CALL = /(?<![\w./-])node\s+scripts\/([\w./-]*-e2e\.mjs)/g

export function findStrayCalls(text, { rootHas, appHas }) {
    const bad = []
    text.split(/\r?\n/).forEach((line, i) => {
        if (line.includes(APP)) return
        for (const m of line.matchAll(CALL)) {
            if (!rootHas(m[1]) && appHas(m[1])) bad.push({ line: i + 1, file: m[1] })
        }
    })
    return bad
}

function markdown(dir, out = []) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (SKIP.has(e.name)) continue
        const p = join(dir, e.name)
        if (e.isDirectory()) markdown(p, out)
        else if (e.name.endsWith('.md')) out.push(p)
    }
    return out
}

export function run(root) {
    const rootHas = f => existsSync(join(root, 'scripts', f))
    const appHas = f => existsSync(join(root, APP, 'scripts', f))
    const failures = []
    for (const p of markdown(root)) {
        for (const b of findStrayCalls(readFileSync(p, 'utf8'), { rootHas, appHas })) {
            failures.push(`${p.slice(root.length + 1)}:${b.line} runs \`node scripts/${b.file}\` from the root, but it lives in ${APP}/scripts/ (use \`npm run e2e:<name> -w ${APP}\`)`)
        }
    }
    return failures
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const failures = run(join(dirname(fileURLToPath(import.meta.url)), '..'))
    if (failures.length) {
        console.error(failures.join('\n'))
        process.exit(1)
    }
    console.log('check-e2e-script-paths: ok')
}
