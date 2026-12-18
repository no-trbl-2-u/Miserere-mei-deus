# Skill: oversight

> **The user-in-the-loop command.** Pause autonomy. Brief the
> user on current state. Ask targeted questions. Adjust the
> plan. Push the adjustments. Return.
>
> Every other skill is autonomous; this one is the exception.
> It exists because the user sometimes walks away from the loop,
> comes back, and needs to course-correct.

## 1. Purpose

When the user types `/oversight`, three things happen:

1. **Synthesis.** Read state files, recent commits, deploy
   state. Produce a tight briefing.
2. **Questionnaire.** Based on what surfaced, ask 1–4 targeted
   questions via `AskUserQuestion`. Computed from state, not
   pre-canned.
3. **Adjustment.** Apply answers as edits to plan files. One
   commit captures the whole adjustment set.

After this, user re-invokes `/march` (or `/loop /march`) to
resume.

## 2. Invocation

```
/oversight                  # full audit + general questionnaire
/oversight phase            # bias toward phase progress / scope
/oversight content          # bias toward /iterate findings + content
/oversight deploy           # bias toward GitHub Actions CI signal
                            # (npm run deploy:check, verify-* workflows)
/oversight reset            # bias toward scope reduction
```

Every mode requires a present user; under `/loop` it is a
misconfiguration (§9).

## 3. What `oversight` reads (audit phase)

In parallel where independent:

1. `git log --oneline -20` — recent shipping velocity.
2. `git status --short` — uncommitted changes.
3. `npm run deploy:check` — current deploy state.
4. `plan/README.md` roadmap (lanes and spec table) — pending
   phases.
5. `plan/AUDIT.md` — open `/iterate` findings.
6. `plan/CRITIQUE.md` — critique pending.
7. Last 3 phase briefs — current vs. recent commits.
8. `axiomancer-mechanics/specs/` — has a new design input
   landed since the last sibling commit? (Skip HISTORICAL specs
   and `axiomancer-mechanics/braindump/`, which is HISTORICAL.)
9. **The loop-call sweep (standing).** Grep `\[loop-call\]` and
   the legacy `\[needs-user-call\]` across `plan/` (AUDIT,
   CRITIQUE, CANDIDATES). Since THE OPEN
   GATE (2026-08-28) the loop no longer parks decisions — it
   decides, ships, and files `[loop-call]` rows. This sweep is
   AFTER-THE-FACT REVIEW: present the calls the loop made since
   the last oversight so T can ratify or reverse them. A row is
   **open** (unreviewed) unless marked reviewed/resolved (`[x]`,
   "RESOLVED"/"RATIFIED", or moved to a resolved section). Any
   legacy `[needs-user-call]` still open is presented the same
   way — with the loop's recommended answer attached. Oversight
   reads legacy rows; it never writes new ones. The same sweep reads
   `plan/NEEDS_T.md` (T's own moves, D94): every row there is open
   until T deletes it.
<!-- miserere:local: a fix round runs the Retro again (spec 207, A6); docs/nexus-deviations.md § Carried -->
10. **The Retro report (standing).** `node scripts/plan/retro-report.mjs
    --since <date of the last oversight commit>` (a full clone; it exits 2
    naming the fetch when shallow). When `clean, then a fix round: N` has
    N > 0, read T the list under it. It fails nothing. Then read T each
    `unfiled` line under `NEEDS_T lines: N (M unfiled)` (a fix round's trap
    it could not file: PR, slug, trap, rule) and ask which half it is, in one
    `AskUserQuestion` batch (`docs/asking-well.md`): the loop's half (a step,
    a script or a test can fix it) is filed as a `## Footguns` line in
    `plan/pending/<slug>.md` (`date:` first), so settle counts it and plots
    the automation at 2 sightings; T's half (a token, a console click) is a
    row of `plan/NEEDS_T.md` in the format that file's header gives. File
    neither without T's answer for that line; a `filed` line is not asked.
<!-- /miserere:local -->

## 4. The briefing (~25 lines max)

```
oversight — <ISO date>

loop-calls (standing — always first)
- <count> open across plan/: <file>: "<one-liner>" (each)
- (or "none open")

shipping
- last commit: <sha> "<subject>" (<relative time>)
- phases shipped since last oversight: <list with hashes>
- velocity: ~<N> commits/hour over last 24h

state
- pending phases: <count>; next is phase <N> (<topic>)
- open audit findings: <count>; top score <X>: "<one-liner>"
- pending critique findings: <count>; pass count <N>; last pass <when>
- working tree: <clean | N modified | N untracked>
- last deploy: <state> (<sha>) — <admin URL or "ready">

flags
- <unusual patterns: stuck phase, repeated fix commits,
  divergent local/CI state, specs newer than sibling
  commit, etc.>
```

Tight. Factual. The flags section drives the questionnaire.

## 5. The questionnaire

Generate 1–4 questions via `AskUserQuestion`, shaped per
`docs/asking-well.md` (the canonical question-writing doctrine —
defer paths named, answers filed as policy, never re-ask). Rules:

- **Standing question 0 (mandatory):** if the §3 sweep found any
  unreviewed `[loop-call]` (or legacy `[needs-user-call]`) rows or
  any open `plan/NEEDS_T.md` row (D94),
  the FIRST question presents them for review —
  on top of (not counted against) the 1–4 computed questions.
  Skipped only when the sweep is clean.
- **Computed from observed flags**, not pre-canned.
- **Each question targets a specific observable.**
- **Multiple choice with recommended option marked first.**
- **Last question is free-form** if there's room.

### Standing question 0 — loop-call review

> <N> unreviewed `[loop-call]` (or legacy `[needs-user-call]`)
> rows are open. Top: "<one-liner>" (<file>). Review now?
>
> - (recommended) Walk through them — show each item's context;
>   I ratify or reverse one by one.
> - Review top only — resolve the highest-impact item, defer
>   the rest.
> - Defer all — leave open; they resurface next oversight.
>
> Applying a decision = edit the item in place (mark `[x]` with
> the decision + date, or promote it to a candidate/phase per
> the answer), same as any other adjustment in Step 5.
>
> Open `plan/NEEDS_T.md` rows (D94) lead this question, before the
> loop-calls, highest `seen` first: "<slug>: <what T does> (seen
> N×)". They are T's to-dos, not calls to ratify: the options are
> "done, delete the row", "still to do" and "not needed, delete the
> row". Never promote one to a candidate or phase.

### Question templates

**Stuck phase**

> Phase <N> has been pending across <K> ticks; last <L> commits
> were "fix:" against it. What now?
>
> - (recommended) Refresh the brief — design or scope drifted.
> - Abandon — mark `[skipped]`, move on.
> - Continue — the brief is right, just hard.

**Audit overload**

> `plan/AUDIT.md` has <N> findings; top 3 are <category>. Bias?
>
> - (recommended) Yes — set focus to <category>.
> - No — keep balanced.
> - Prune — drop bottom <M> findings.

**Brief out of date**

> `axiomancer-mechanics/specs/<area>/` was updated <K> commits ago, after phase
> <N> shipped. Refresh phase <N>'s brief and ship a follow-up?
>
> - (recommended) Yes — `/plan-a-spec <NN>` then add
>   follow-up phase.
> - No — note in `AUDIT.md`; let `/iterate` catch.
> - Defer.

**Deploy stuck red**

> Last <K> deploys failed with same error: "<msg>". What now?
>
> - (recommended) Investigate — open log; I'll diagnose, no
>   commit yet.
> - Roll back — revert to <last-green-sha>.
> - Continue — next next will reach the right code.

**Uncommitted changes**

> Working tree has <N> modified, <M> untracked from a tick
> that didn't finish (last verb: <X>).
>
> - (recommended) Inspect — show diff; I'll decide.
> - Roll forward — finish the tick.
> - Roll back — `git checkout` and `git clean`; restart cleanly.

**Phase candidates pending promotion**

> `plan/CANDIDATES.md` has <N> pending candidates. Top
> score [<X.Y>]: "<one-line>". Promote any?
>
> - (recommended) Review one — show me the candidate's
>   rationale + signals; I'll decide.
> - Promote top — append as a new spec through `/plot` (the loop never writes one),
>   move the candidate to `## Promoted`.
> - Reject top — move to `## Rejected` with a one-line reason.
> - Defer — leave them; next expand pass re-evaluates.

**Free-form**

> Anything else to adjust before I hand back to `/march`?

## 6. The procedure

### Step 0 — Sync

```bash
git pull --ff-only
```

### Step 1 — Audit

Run §3.

### Step 2 — Brief

Print synthesis per §4. **No questions yet.**

### Step 3 — Build questionnaire

Compute 1–4 questions per §5, with standing question 0
prepended whenever the loop-call sweep found open items.
If zero warranted (project healthy, no flags, sweep clean), say
so and exit at Step 7 with no commit.

### Step 4 — Ask

Invoke `AskUserQuestion`.

### Step 5 — Apply

For each answer:

- **"Refresh brief"** → spawn `/plan-a-spec <NN>` flow
  inline.
- **"Abandon chunk"** → remove the chunk line (and the A-IDs only it
  closes, the `Measure:` line updated) from its spec and append
  `- <date> · <NN.k> (alias: <id>) · dropped: <reason> (via oversight) · (this commit)`
  to `plan/ARCHIVE.md` (v2 has no `[skipped]` status).
- **"Bias toward category X"** → write at top of
  `plan/AUDIT.md`: `> Bias: <category> (set via oversight
  <date>)`. `/iterate` reads this and weights 1.5x.
- **"Prune findings"** → delete bottom-N rows from `AUDIT.md`.
- **"Roll back"** → DO NOT run destructive git ops without
  explicit confirmation. Print proposed plan as a follow-up
  question; only execute on explicit go.
- **"Investigate deploy"** → fetch latest deploy log; summarize;
  no patch yet.
- **"Promote candidate"** → move row from
  `plan/CANDIDATES.md` `## Pending` to `## Promoted` (with
  promotion date), then run `/plot` on it with T present: the
  spec, its chunks and its roadmap row land as a `plot` PR T merges
  (D93). Never a hand-written spec (`Promote: owner`).
- **"Reject candidate"** → move row from `## Pending` to
  `## Rejected` with one-line reason.
- **"Other" (free-form)** → interpret conservatively. If clear
  plan edit, apply. If ambiguous, apply nothing for it, quote it
  under "Not applied" in the commit body, and tell the user.

**Queue-mutation provenance** (adopted via /oversight 2026-07-30,
issue #129): if any applied answer changes
`plan/README.md`'s queue (abandon/promote a phase,
reorder, reprioritize, split/merge, block/unblock, or otherwise
materially change a phase row), add a row to that file's
`## Queue change log` section in the **same commit** — date,
actor (`T via Hermes` when the instruction came via Hermes,
otherwise the actual source), the action + affected phase
ID(s), confirmation this was T's request, T's stated reason (or
"reason not stated"), and the resulting commit/issue/brief.

### Step 5.5 — Retro

Run the Retro (`skills/march.lanes.md`, the "Retro" note) before the PR is opened. Its
outcome is what the PR body's `Retro:` line says in the next step. A
commit the Retro makes goes on the branch now, so the push carries it.

### Step 6 — Commit + land

<!-- miserere:local: queue-only verbs land by a review:plan-only PR (T, 2026-11-25), kept by every sync; docs/nexus-deviations.md § Carried -->
With T in the session, oversight lands on `main` at T's word by a direct push,
as before (T, 2026-12-06), with no PR. Without T's word it lands as a PR, never a
direct push. Cut `loop/oversight-<YYYY-MM-DD>-<hhmm>` (UTC) from a fresh
`origin/main` before the first edit, commit there, then open it with `node scripts/loop-land.mjs open --verb oversight`
(the command in the block below). The PR is `loop:pr` with `size:S`, `area:loop` and `review:plan-only`; the review
merges it on a pass (D95, D101). This
session's telemetry shard rides it. With no `gh`, land on `main` by a direct push, as before; there is nothing to open a PR with.
<!-- /miserere:local -->

```bash
git add <modified files>
git commit -m "$(cat <<'EOF'
oversight: <one-line summary>

- <bullet per adjustment>

User answers:
- Q: <question> → <answer>
EOF
)"
# The body's `Retro:` line is the outcome of the Retro step above (loop-land.mjs open refuses a body without one)
node scripts/loop-land.mjs open --verb oversight --slug <YYYY-MM-DD>-<hhmm> --size S --area loop --review plan-only \
  --title "oversight: <one-line summary>" --body-file <body>
```

If only adjustment was "everything looks good" with no edits,
**no empty commit**. Print "no adjustments — handing back to
the loop" and exit.

### Step 7 — Confirm deploy

```bash
npm run deploy:check
```

Skip if no commit was made.

### Step 8 — Done

```
oversight complete. <N> adjustments applied.
- ready to resume: /march (or /loop /march)
- next pending phase: <N> (<topic>)
```

## 7. Hard rules

1. **Never edit code.** Plan adjustments only.
2. **Don't run destructive git ops without explicit user
   confirmation.**
3. **Single commit captures the adjustment set.**
4. **Don't loop the questionnaire.** Ask once.
5. **No emojis. No `Co-Authored-By:`.**
6. **`AskUserQuestion` is allowed here and only here** among
   shipping skills.

## 8. When `oversight` is NOT the right tool

- **Mid-tick of `/next`** etc. Don't pre-empt.
- **For trivia.** Read state files directly.
- **As a way to ask permission mid-loop.** Decide instead.

## 9. Failure modes

1. **Invoked under `/loop`.** Misconfiguration. Stop.
2. **`git pull` divergence.**
3. **State files corrupted.**
4. **"Other" with text the skill can't interpret.** Apply
   nothing for it; tell the user it was not applied.

## 10. Quick reference

```bash
# Read (parallel where possible)
git log --oneline -20
git status --short
plan/README.md
plan/AUDIT.md
plan/CRITIQUE.md
plan/[0-9]*-*.md                       # last 3 modified
axiomancer-mechanics/specs/        # for newer-than-sibling check
grep -rnE "\[(loop-call|needs-user-call)\]" plan/   # standing question 0 sweep

# Tools
AskUserQuestion                    # only place this is allowed

# Adjustment files
plan/README.md
plan/AUDIT.md
plan/<NN>-<slug>.md   # via /plan-a-spec

# Commit
git commit -m "oversight: <one-line>"
node scripts/loop-land.mjs open --verb oversight --slug <YYYY-MM-DD>-<hhmm> --size S --area loop --review plan-only ...
npm run deploy:check
```
