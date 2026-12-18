// Guard for footgun `red-leg-is-infra-noise`: two worktree lanes sharing the OS temp jest cache failed a suite to load on EPERM.
// guard-test: pins the mobile jest config to a per-checkout cache; main already has it after this chunk, and removing the line turns this red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

test('mobile jest keeps its transform cache inside the checkout, not the shared OS temp dir', () => {
  const config = require(join(root, 'axiomancer-mobile', 'jest.config.js'));
  assert.equal(typeof config.cacheDirectory, 'string', 'jest.config.js sets no cacheDirectory: lanes share %TEMP%/jest');
  assert.ok(
    config.cacheDirectory.startsWith('<rootDir>/'),
    `cacheDirectory ${config.cacheDirectory} is outside the checkout`,
  );
  assert.ok(config.cacheDirectory.includes('node_modules/.cache'), 'cache should sit under node_modules/.cache (gitignored)');
});
