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

test('JSX text that looks like a comment is left alone', () => {
  const t = 'export const a = <p>// not a comment</p>;\n'
  assert.equal(stripComments(t, 'x.tsx'), t)
})

test('a template literal keeps its blank lines and trailing spaces', () => {
  const t = 'const s = `a   \n\n\n\nb`;\n'
  assert.equal(stripComments(t), t)
  assert.equal(stripComments('// c\nconst s = `a   \n\n\nb`;\n'), 'const s = `a   \n\n\nb`;\n')
})

test('a file with no comments is returned unchanged, blank lines and all', () => {
  const t = 'const a = 1\n\n\nconst b = 2   \n'
  assert.equal(stripComments(t), t)
})

test('prose that mentions a directive word is still a comment', () => {
  assert.equal(stripComments('// see the c8 ignore rules\nconst a = 1\n'), 'const a = 1\n')
})

test('directives survive: mid-line lexicon-ok, block eslint, triple-slash, c8', () => {
  const keep = [
    'const a = 1 // RELENT stays lexicon-ok: migration names it\n',
    '/* eslint-disable no-console */\nconst a = 1\n',
    '/// <reference types="node" />\nconst a = 1\n',
    '// c8 ignore next\nconst a = 1\n',
    '// @ts-expect-error wrong on purpose\nconst a: number = "x"\n',
  ]
  for (const t of keep) assert.equal(stripComments(t), t)
})

test('a comment at the start of the file goes with the blank line after it', () => {
  assert.equal(stripComments('// head\n\nconst a = 1\n'), 'const a = 1\n')
})

test('a last-line comment with no newline after it', () => {
  assert.equal(stripComments('const a = 1\n// tail'), 'const a = 1\n')
  assert.equal(stripComments('const a = 1 // tail'), 'const a = 1')
})

test('two comments on one line go together', () => {
  assert.equal(stripComments('const a = 1\n/* x */ /* y */\nconst b = 2\n'), 'const a = 1\nconst b = 2\n')
  assert.equal(stripComments('const a = 1 /* x */ // y\n'), 'const a = 1\n')
})

test('a trailing comment followed by blank lines keeps one blank line', () => {
  assert.equal(stripComments('const a = 1 // x\n\n\nconst b = 2\n'), 'const a = 1\n\n\nconst b = 2\n')
})

test('CRLF: an own-line comment goes whole and blank runs collapse', () => {
  assert.equal(stripComments('x\r\n// c\r\ny\r\n'), 'x\r\ny\r\n')
  assert.equal(stripComments('x\r\n\r\n// c\r\n\r\ny\r\n'), 'x\r\n\r\ny\r\n')
  assert.equal(stripComments('x // c\r\ny\r\n'), 'x\r\ny\r\n')
})
