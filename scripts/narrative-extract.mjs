#!/usr/bin/env node
/**
 * Pulls every player-facing narrative string out of the shipping source with
 * the TypeScript compiler API, so the story document is built from the code
 * and not from anyone's copy of it.
 *
 *   node scripts/narrative-extract.mjs                  write the JSON (default path below)
 *   node scripts/narrative-extract.mjs --out <file>     write it somewhere else
 *   node scripts/narrative-extract.mjs --check <md>     exit 1 if any extracted string is missing from <md>
 *
 * A string counts when it sits in one of the narrative files below and reads as
 * prose (three or more words) or fills a naming field (name, title, label, ...).
 * Ids, asset keys, error messages and log text are skipped. A template literal
 * keeps its holes as `{expression}` so a generated line is still one entry.
 */
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { join, relative, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const ts = require('typescript')

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DEFAULT_OUT = 'docs/reports/narrative/narrative-extract.json'

const MECH = 'axiomancer-mechanics/src'
const MOB = 'axiomancer-mobile'

/** The narrative files, by the census of 2026-12-20 (its in-scope rows) plus the copy files 316.10 added. */
const FILES = [
  `${MECH}/World/MapEvents/content.ts`,
  `${MECH}/World/MapEvents/arrival-lines.ts`,
  `${MECH}/World/Continents/Coastal-Village/breakwater-chapter.ts`,
  `${MECH}/World/Continents/Coastal-Village/charcoal-wood.ts`,
  `${MECH}/World/Continents/Northern-Continent/beacon-crags.ts`,
  `${MECH}/World/Continents/Northern-Continent/lantern-deep.ts`,
  `${MECH}/World/breakwater-chapter.questline.ts`,
  `${MECH}/World/chapter-story.ts`,
  `${MECH}/World/chapter1-content.ts`,
  `${MECH}/World/starting-world.ts`,
  `${MECH}/World/quest.library.ts`,
  `${MECH}/World/Hazard/hazard.content.ts`,
  `${MECH}/World/RestChoice/restchoice.content.ts`,
  `${MECH}/World/Blacksmith/blacksmith.content.ts`,
  `${MECH}/World/Village/village.engine.ts`,
  `${MECH}/Enemy/enemy.library.ts`,
  `${MECH}/Combat/combat.signature.ts`,
  `${MECH}/Story/story-beats.ts`,
  `${MECH}/Story/story-so-far.ts`,
  `${MECH}/Items/relic.library.ts`,
  `${MOB}/state/presenters/story.engine.ts`,
  `${MOB}/state/presenters/title.engine.ts`,
  `${MOB}/state/presenters/foes.engine.ts`,
  `${MOB}/app/(tabs)/exploration/index.tsx`,
]

/** Whole folders of copy files. */
const COPY_DIRS = [
  { dir: `${MOB}/state/presenters`, test: (f) => f.endsWith('.copy.ts') },
  { dir: `${MOB}/components/combat/encounter`, test: (f) => f.endsWith('.copy.ts') },
  { dir: `${MOB}/state/exploration-maps`, test: (f) => f.endsWith('.layout.ts') },
]

/** Fields whose value is player-facing even when it is one or two words. */
const NAME_KEYS = new Set(['name', 'title', 'label', 'eyebrow', 'stageName', 'heading', 'subtitle', 'prompt', 'kicker', 'place', 'mapName', 'giver'])
/** Fields that never carry player text. */
const SKIP_KEYS = new Set(['id', 'portraitAsset', 'asset', 'icon', 'key', 'testID', 'accessibilityRole', 'kind', 'tier', 'logic', 'tags', 'addedIn', 'route', 'href', 'pathname', 'image', 'sprite', 'tone', 'variant', 'color', 'colour', 'type', 'nodeId', 'mapId', 'enemyId', 'flag', 'flags'])

/**
 * Rules text and UI labels the census puts out of scope: foe moves (named and
 * described like cards), the old hazard minigame's routes and board notes, and
 * the dev sandbag foe.
 */
const SKIP_SYMBOLS = [
  /(^|\.)moves(\.|$)/,
  /(^|\.)danger(\.|$)/,
  /^(engulf|pickOver|assess|garnish|[a-z][A-Za-z]*Move)\./,
  /^HAZARD_LIBRARY\.(safe|risk)(RouteName|RouteDesc|BoardNote)$/,
  /^Sandbag_01\./,
]

const NODE_ID =/^(bw|cw|bc|ld)-[a-z]*\d+$/
const MAP_OF = { bw: 'breakwater', cw: 'charcoal-wood', bc: 'beacon-crags', ld: 'lantern-deep' }

export function narrativeFiles(root = ROOT) {
  const out = FILES.filter((f) => existsSync(join(root, f)))
  for (const { dir, test } of COPY_DIRS) {
    const abs = join(root, dir)
    if (!existsSync(abs)) continue
    for (const f of readdirSync(abs).sort()) if (test(f)) out.push(`${dir}/${f}`)
  }
  return [...new Set(out)]
}

const propName = (n) => {
  if (!n) return undefined
  if (ts.isIdentifier(n) || ts.isPrivateIdentifier(n)) return n.text
  if (ts.isStringLiteral(n) || ts.isNumericLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text
  if (ts.isComputedPropertyName(n)) return n.expression.getText()
  return undefined
}

const textOf = (node, sf) => {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
  if (ts.isTemplateExpression(node)) {
    let s = node.head.text
    for (const span of node.templateSpans) s += `{${span.expression.getText(sf)}}` + span.literal.text
    return s
  }
  return undefined
}

/** A `'a' + 'b' + x` chain: one authored line split across source lines. */
const isPlusChain = (n) => !!n && ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken

/** The whole chain as one string, holes as `{expr}`; undefined when no part of it is a string. */
function concatText(node, sf) {
  let hasLiteral = false
  const walk = (n) => {
    if (ts.isParenthesizedExpression(n)) return walk(n.expression)
    if (isPlusChain(n)) return walk(n.left) + walk(n.right)
    const t = textOf(n, sf)
    if (t !== undefined) { hasLiteral = true; return t }
    return `{${n.getText(sf)}}`
  }
  const s = walk(node)
  return hasLiteral ? s : undefined
}

const isProse = (s) => /[A-Za-z]/.test(s) && s.trim().split(/\s+/).length >= 3
const looksLikeId = (s) => /^[A-Za-z0-9_\-./:@#{}]+$/.test(s) && !/\s/.test(s) && !/^[A-Z][a-z]/.test(s)

/** Walk up from a string: collect the key path, and skip it when it is not player text. */
function context(node, sf) {
  const keys = []
  let enemySlug
  let nodeId
  let skip = false
  let cur = node
  let parent = node.parent
  // the immediate key decides naming fields
  let ownKey
  while (parent) {
    if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isImportTypeNode?.(parent) || ts.isLiteralTypeNode(parent) || ts.isExternalModuleReference(parent)) { skip = true; break }
    if (ts.isThrowStatement(parent)) { skip = true; break }
    if (ts.isNewExpression(parent) && /Error$/.test(parent.expression.getText(sf))) { skip = true; break }
    if (ts.isCallExpression(parent)) {
      const callee = parent.expression.getText(sf)
      if (/^(console\.|require$|describe$|it$|test$|expect$|logger\.|log$)/.test(callee)) { skip = true; break }
      if (/createEnemy$/.test(callee) && parent.arguments[0] && ts.isObjectLiteralExpression(parent.arguments[0])) {
        for (const p of parent.arguments[0].properties) if (ts.isPropertyAssignment(p) && propName(p.name) === 'id' && ts.isStringLiteral(p.initializer)) enemySlug = p.initializer.text
      }
    }
    if (ts.isElementAccessExpression(parent) && parent.argumentExpression === cur) { skip = true; break }
    if (ts.isBinaryExpression(parent) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken].includes(parent.operatorToken.kind)) { skip = true; break }
    if (ts.isCaseClause(parent) && parent.expression === cur) { skip = true; break }
    if (ts.isPropertyAssignment(parent)) {
      if (parent.name === cur) { skip = true; break }
      const k = propName(parent.name)
      if (k !== undefined) {
        keys.unshift(k)
        if (ownKey === undefined) ownKey = k
        if (!nodeId && NODE_ID.test(k)) nodeId = k
      }
    }
    if (ts.isObjectLiteralExpression(parent) && !nodeId) {
      for (const p of parent.properties) {
        if (ts.isPropertyAssignment(p) && ['id', 'nodeId'].includes(propName(p.name)) && ts.isStringLiteral(p.initializer) && NODE_ID.test(p.initializer.text)) nodeId = p.initializer.text
      }
    }
    if (ts.isJsxAttribute(parent)) { const k = parent.name.getText(sf); keys.unshift(k); if (ownKey === undefined) ownKey = k }
    if (ts.isVariableDeclaration(parent) || ts.isFunctionDeclaration(parent) || ts.isMethodDeclaration(parent) || ts.isPropertyDeclaration(parent)) {
      const k = parent.name ? parent.name.getText(sf) : '(anonymous)'
      keys.unshift(k)
      if (ts.isVariableDeclaration(parent) || ts.isPropertyDeclaration(parent)) break
    }
    cur = parent
    parent = parent.parent
  }
  if (ownKey !== undefined && SKIP_KEYS.has(ownKey)) skip = true
  return { skip, keys, ownKey, enemySlug, nodeId }
}

export function extractFile(rel, root = ROOT) {
  const src = readFileSync(join(root, rel), 'utf8')
  const sf = ts.createSourceFile(rel, src, ts.ScriptTarget.Latest, true, rel.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const out = []
  const visit = (node) => {
    const joined = isPlusChain(node) && !isPlusChain(node.parent) ? concatText(node, sf) : undefined
    if (joined !== undefined || ts.isTemplateExpression(node) || ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const text = joined ?? textOf(node, sf)
      if (text !== undefined && text.trim()) {
        const c = context(node, sf)
        const naming = c.ownKey !== undefined && NAME_KEYS.has(c.ownKey)
        const symbol = c.keys.join('.')
        if (!c.skip && !SKIP_SYMBOLS.some((re) => re.test(symbol)) && (isProse(text) || (naming && /[A-Za-z]/.test(text) && !looksLikeId(text)))) {
          const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
          const nodeId = c.nodeId
          out.push({
            file: rel,
            line: line + 1,
            symbol,
            surface: c.ownKey ?? c.keys[0] ?? '',
            ...(nodeId ? { mapId: MAP_OF[nodeId.split('-')[0]], nodeId } : {}),
            ...(c.enemySlug ? { enemySlug: c.enemySlug } : {}),
            text,
          })
        }
      }
      if (joined !== undefined || !ts.isTemplateExpression(node)) return
    }
    if (ts.isJsxText(node)) {
      const text = node.text.replace(/\s+/g, ' ').trim()
      if (isProse(text)) {
        const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
        out.push({ file: rel, line: line + 1, symbol: 'jsx', surface: 'jsx', text })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

export function extractAll(root = ROOT) {
  return narrativeFiles(root).flatMap((f) => extractFile(f, root))
}

/** Collapse what Markdown and line wrapping change, so a verbatim copy still matches. */
export const normalise = (s) => s.replace(/\\([\\`*_{}\[\]()#+\-.!|>])/g, '$1').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim()

export function missingFrom(md, strings) {
  const hay = normalise(md)
  return strings.filter((s) => !hay.includes(normalise(s.text)))
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2)
  const strings = extractAll()
  const checkAt = args.indexOf('--check')
  if (checkAt >= 0) {
    const md = readFileSync(join(ROOT, args[checkAt + 1]), 'utf8')
    const missing = missingFrom(md, strings)
    for (const m of missing) console.log(`missing  ${m.file}:${m.line}  ${m.symbol}  ${m.text.slice(0, 90)}`)
    console.log(`${strings.length - missing.length} of ${strings.length} strings present, ${missing.length} missing`)
    process.exit(missing.length ? 1 : 0)
  }
  const outAt = args.indexOf('--out')
  const out = outAt >= 0 ? args[outAt + 1] : DEFAULT_OUT
  writeFileSync(join(ROOT, out), JSON.stringify(strings, null, 1) + '\n')
  const byFile = {}
  for (const s of strings) byFile[s.file] = (byFile[s.file] ?? 0) + 1
  for (const [f, n] of Object.entries(byFile)) console.log(String(n).padStart(5), relative('.', f))
  console.log(`${strings.length} strings from ${Object.keys(byFile).length} files -> ${out}`)
}
