// Witness for the comment stripper used by /delete-comments.
//
//   node --test scripts/strip-comments.test.mjs

import assert from 'node:assert/strict'
import test from 'node:test'

import { stripComments } from './strip-comments.mjs'

test('drops comment-only lines and trailing comments, keeps code', () => {
  const t = "/**\n * head\n */\nimport x from 'y'\n\n// a\nconst a = 1 // trailing\n"
  assert.equal(stripComments(t), "import x from 'y'\n\nconst a = 1\n")
})

test('a // inside a string or template is not touched', () => {
  const t = "const u = 'http://x'\nconst t = `a // b`\n"
  assert.equal(stripComments(t), t)
})

test('tool directives stay', () => {
  const t = 'function f() {\n  // eslint-disable-next-line no-x\n  return 1\n}\n'
  assert.equal(stripComments(t), t)
})

test('blank runs left behind collapse to one', () => {
  assert.equal(stripComments('const a = 1\n\n// x\n\nconst b = 2\n'), 'const a = 1\n\nconst b = 2\n')
})

test('JSX comments go too', () => {
  assert.equal(stripComments('const a = <View>{/* x */}</View>\n', 'x.tsx'), 'const a = <View>{}</View>\n')
})
