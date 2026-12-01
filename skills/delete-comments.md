# Skill: delete-comments

> **Drain the comments out of one tree.** Classify every comment, delete the
> tautologies and stale lines, plot the excuses as cleanup work, move the
> decisions into the package's `docs/adr/`, then lock the tree under the comment ratchet so
> it never refills. Attended; never fired by the loop.

## 1. Invocation

```
/delete-comments <dir>        # e.g. axiomancer-mechanics/src/World
/delete-comments estimate     # lines a full strip would shed, per tree; no writes
```

Pick small trees (≤ ~400 comments) so one PR stays reviewable. Test files are drained too (T, 2026-12-01).
A tree goes under the ratchet only once it is drained (T, 2026-12-01: freeze per slice).

## 2. Classify

List every comment: `commentRanges` in `scripts/strip-comments.mjs` (the
TypeScript parser, so `//` in a string is not a comment). Put each in one bucket:

| Bucket | Test | Action |
|---|---|---|
| Tautology | Restates what the name, type or line already says. | Delete. |
| Stale | Names history (phase, chunk, spec, D-number, "used to", "before X existed") or code that is gone or changed. | Delete. |
| Excuse | Explains why the code is wrong, partial or special-cased ("counts as … to the end", "older builds", "else fall back to"). | Delete; record it as cleanup (§4). |
| Decision Record | A non-obvious *why* a reader cannot get from the code: a limit (D1's 100 bound parameters), a security stance (fail closed), a contract rule, a formula. | Move to an ADR (§3). |

Tool directives (`eslint-disable`, `@ts-expect-error`, `prettier-ignore`,
`lexicon-ok`, `/// <reference`) are not comments here and stay.

When a comment is both, the stricter bucket wins: Excuse over Decision Record.

## 3. Decision Records

Add or extend a record in the owning package's `docs/adr/` (`backend/`, `axiomancer-mechanics/`,
`axiomancer-mobile/`; `ADR-NNNN-<slug>.md`, the package's next free number, one decision per
file; extend an existing record when the tree is already covered). Use the header lines the
folder's existing records use; the sections are in `backend/docs/adr/README.md` → Format.
Add a bullet for it to the folder's `README.md` Records list. Drop history and
phase ids as you move the text. A game-design rule is not an ADR: cite its
D-number in `identity/decisions/`.

## 4. Excuses

Write them into the audit file (§5) as a table: where, what it excused, the
fix. Then run `/plot` once with the whole table as the task, so the loop
builds the cleanup (AGENTS.md rule 8). Never file them as loose issues.

## 5. Strip, ratchet, verify

1. `node scripts/strip-comments.mjs <files...>` removes every non-directive
   comment. In TSX it leaves `{}` where a JSX comment stood: delete those.
2. Read the diff: the stripper only edits around comments (JSX text and strings are never touched), but check it anyway.
   A comment that was a block's only content (`catch { /* never throw */ }`) leaves an empty block that ESLint
   `no-empty` fails: say it in code (`catch { return; }`, `catch { continue; }`), never with a comment.
3. `node scripts/check-comments.mjs --ratchet-add <dir>` puts a new tree under
   the ratchet; for a tree already under it, `--ratchet` locks the lower count.
   A comment you keep (rare: say why in the PR) stays inside the budget.
4. Write `docs/comment-audit/<slug>.md`: counts per bucket, the ADR map, the
   stale list, the excuse table.
5. Gate: the tree's workspace verify (`AGENTS.md` § Verify) and root
   `npm test` (runs `check-comments`, which now runs the ratchet).
6. Land as a pull request.

`--count` covers .ts, .tsx, .mjs and .js; the ratchet reads .ts and .tsx only.

## 6. Rules

- Delete, never reword. A comment worth rewording is an ADR or an excuse.
- The ratchet only goes down. `--ratchet` refuses to raise a budget; never
  hand-edit `scripts/comment-ratchet.json` upward.
- One tree per run.
