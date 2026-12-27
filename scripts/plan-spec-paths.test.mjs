// Guard for footgun `brief-pointer-drift`: a plan spec names a repo file that does not exist.
// guard-test: pins the current spec paths; main has no drift, so this passes on the base by design, and the planted-drift check in the PR body shows it fails on drift.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOP = ['docs', 'scripts', 'plan', 'skills', 'identity', 'axiomancer-mobile', 'backend', '.claude'];
const EXT = ['md', 'mjs', 'ts', 'tsx', 'json'];
const CODE = /`([^`\s]+)`/g;
const TO_BE_MADE = /\b(new|create|creates|created|add|adds|write|writes|lands?|does not exist yet)\b/i;

// "spec:path" -> why it is not drift. Found when the guard landed; none are edited here.
const RETIRED = 'retired plan/phases or PHASE_CANDIDATES, cited as history';
const PLANNED = 'a file this spec (or a later chunk) is to build';
export const ALLOW = {
  'plan/119-bv1-ballot-verdicts.md:plan/phases/phase_BE1_solve_time_backend.md': RETIRED,
  'plan/119-bv1-ballot-verdicts.md:plan/phases/phase_BE2_card_combat_logging.md': RETIRED,
  'plan/131-sb1-set-bonuses.md:plan/phases/phase_EQ2_equipment_slots.md': RETIRED,
  'plan/131-sb1-set-bonuses.md:plan/PHASE_CANDIDATES.md': RETIRED,
  'plan/133-nx1-nexus-v2.md:plan/phases/phase_HW1_heads_down_gates_and_claims.md': RETIRED,
  'plan/123-pf2-combat-svg-raster.md:scripts/shrink-art.mjs': PLANNED,
  'plan/123-pf2-combat-svg-raster.md:scripts/combat-drag-perf.mjs': PLANNED,
  'plan/123-pf2-combat-svg-raster.md:scripts/build-combat-chrome.mjs': PLANNED,
  'plan/146-ap1-arena-plates.md:scripts/acquire-art.mjs': PLANNED,
  'plan/146-ap1-arena-plates.md:scripts/art-sources.json': PLANNED,
  'plan/146-ap1-arena-plates.md:scripts/ingest-art.mjs': PLANNED,
  'plan/146-ap1-arena-plates.md:scripts/asset-provenance.test.mjs': PLANNED,
  'plan/146-ap1-arena-plates.md:scripts/bake-backings.mjs': PLANNED,
  'plan/341-hs1-hazard-screen.md:axiomancer-mobile/state/presenters/hazard-hand.engine.ts': PLANNED,
  'plan/341-hs1-hazard-screen.md:scripts/hazard-e2e.mjs': PLANNED,
  'plan/341-hs1-hazard-screen.md:scripts/smoke-screens.mjs': PLANNED,
  'plan/341-hs1-hazard-screen.md:docs/playtest-guides/hazard.md': PLANNED,
  'plan/163-tk1-tester-api-token.md:scripts/release-apk.mjs': PLANNED,
  'plan/190-nt1-narrate-tuning.md:scripts/skill-tune/status.mjs': PLANNED,
  'plan/210-ha2-harness-audit-follow-ups.md:.claude/hooks/.telemetry-state.json': 'a runtime state file the telemetry hook writes, not tracked',
};

export function findMissingPaths(text, exists) {
  const out = [];
  text.split('\n').forEach((line, i) => {
    if (TO_BE_MADE.test(line)) return;
    for (const m of line.matchAll(CODE)) {
      const p = m[1].replace(/[.,;:)]+$/, '');
      if (/[*<{]/.test(p)) continue;
      if (p.startsWith('plan/pending/')) continue;
      if (!TOP.some((d) => p.startsWith(d + '/'))) continue;
      if (!new RegExp(`\\.(${EXT.join('|')})$`).test(p)) continue;
      if (!exists(p)) out.push({ line: i + 1, path: p });
    }
  });
  return out;
}

test('hit: a missing path is reported with its line', () => {
  const r = findMissingPaths('a\nsee `docs/nope-never-existed.md` here', () => false);
  assert.deepEqual(r, [{ line: 2, path: 'docs/nope-never-existed.md' }]);
});
test('existing path is fine', () => {
  assert.deepEqual(findMissingPaths('`docs/x.md`', () => true), []);
});
test('created-skip: a line saying the file is new is skipped', () => {
  assert.deepEqual(findMissingPaths('creates `docs/new-thing.md`', () => false), []);
});
test('glob/placeholder and pending paths are skipped', () => {
  const t = '`docs/*.md` `docs/<x>.md` `docs/{a,b}.md` `plan/pending/x.md` `other/x.md` `docs/x.txt`';
  assert.deepEqual(findMissingPaths(t, () => false), []);
});

test('open plan specs name only files that exist', () => {
  const bad = [];
  for (const f of readdirSync(join(root, 'plan')).filter((n) => /^[0-9]{1,3}-[a-z].*\.md$/.test(n))) {
    const rel = `plan/${f}`;
    const text = readFileSync(join(root, rel), 'utf8');
    for (const h of findMissingPaths(text, (p) => existsSync(join(root, p)))) {
      if (ALLOW[`${rel}:${h.path}`]) continue;
      bad.push(`${rel}:${h.line} names ${h.path}, which does not exist`);
    }
  }
  assert.deepEqual(bad, []);
});
