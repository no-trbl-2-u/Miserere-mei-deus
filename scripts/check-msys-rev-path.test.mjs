import test from 'node:test'
import assert from 'node:assert/strict'
import { findUnguarded, run } from './check-msys-rev-path.mjs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

test('a fenced git show <ref>:<path> with no guard is flagged', () => {
    assert.deepEqual(findUnguarded('```bash\ngit show origin/main:plan/README.md\n```\n'), [2])
    assert.deepEqual(findUnguarded('```\ngit fetch origin && git show origin/<base>:plan/README.md\n```\n'), [2])
    assert.deepEqual(findUnguarded('```\ngit cat-file -p HEAD:scripts/a.mjs\n```\n'), [2])
})

test('MSYS_NO_PATHCONV=1 on the line passes', () => {
    assert.deepEqual(findUnguarded('```\nMSYS_NO_PATHCONV=1 git show origin/main:plan/README.md\n```\n'), [])
})

test('naming the lesson on the line passes', () => {
    assert.deepEqual(findUnguarded('```\ngit show origin/main:a.md # msys-rev-path\n```\n'), [])
})

test('prose outside a fence and a plain git show are not flagged', () => {
    assert.deepEqual(findUnguarded('run `git show origin/main:a.md` now\n'), [])
    assert.deepEqual(findUnguarded('```\ngit show HEAD~1 --stat\n```\n'), [])
})

test('relative, quoted and `-C` forms are flagged', () => {
    for (const cmd of ['git show HEAD~1:a.md', 'git show HEAD^:a.md', 'git show HEAD@{1}:a.md', 'git show "origin/main:a.md"', "git show 'origin/main:a.md'", 'git -C ../x show origin/main:a.md', 'git show --stat HEAD:a.md']) {
        assert.deepEqual(findUnguarded(`\`\`\`\n${cmd}\n\`\`\`\n`), [2], cmd)
    }
})

test('a fence closes only on its own marker, and prose after it is not flagged', () => {
    const bad = 'git show HEAD:a.md'
    assert.deepEqual(findUnguarded(`~~~\n${bad}\n~~~\n${bad}\n`), [2])
    assert.deepEqual(findUnguarded(`\`\`\`\`md\n\`\`\`bash\n${bad}\n\`\`\`\n${bad}\n\`\`\`\`\n${bad}\n`), [3, 5])
    assert.deepEqual(findUnguarded(`~~~\n\`\`\`\n${bad}\n~~~\n${bad}\n`), [3])
})

test('the repo is clean', () => {
    assert.deepEqual(run(join(dirname(fileURLToPath(import.meta.url)), '..')), [])
})
