# Miserere Mei, Deus roadmap

> What is still to build, one spec per initiative, each ending
> in chunks sized to one session. Read by every shipping skill
> (`/next`, `/ship-a-chunk`, `/plan-a-spec`, `/march`,
> `/iterate`, `/oversight`) to pick the next chunk. The plan only shrinks:
> a finished chunk leaves as one line in
> [`ARCHIVE.md`](ARCHIVE.md).

Miserere moved onto this shape at the nexus v2 cut-over (phase
NX1d, 2026-11-01; `plan/nexus.lock`). The v1 build plan's open rows
are the specs below, each chunk keeping its old row id as its
`alias:` (so `SM1d`, `B2` or `NX1e` still names it); every shipped
v1 row is an `ARCHIVE.md` line carrying its alias. The whole v1
build plan and its briefs are in git: `git show
fd21d04ab:plan/steps/01_build_plan.md`.

---

## Lanes

**Asap** (built before the table, in this order, once their
needs are done):








































**Held** (waits on a person's word; never picked until the
line goes; each line is a lock that times out:
`- **<NN.k>** · <reason> · since: <date> · until: <date or
condition> · max_age: 14d`, an optional `· fallback: release`).
Every chunk only T can do is here: the attended ones and the
owner-led sessions (D88). An `until:` date is the chunk's
deadline; past it, or past
`max_age`, the loop asks T once (an issue), never releases it:


- **119.3** · attended: T does this one (BV1c) · since: 2026-11-01 · until: T's word · max_age: 91d
- **123.1** · attended: T does this one (PF2) · since: 2026-11-01 · until: T's word · max_age: 91d
- **134.4** · owner-led: T's session 2026-09-28 (B6) · since: 2026-11-01 · until: T's word · max_age: 91d
- **134.9** · owner-led: T's session 2026-09-28 (B9) · since: 2026-11-01 · until: T's word · max_age: 91d
- **321.13** · held: T tunes the Creditor once, after all four card families' voted lines are in (EN4m) · since: 2026-12-23 · until: the Merciful's and the Elementalist's voted lines ship (323.6, 323.7 and their builds) · max_age: 60d
- **322.1** · owner-led: T holds the labyrinth until Act 2 is written (LB1a) · since: 2026-12-21 · until: T's word · max_age: 60d

- **166.2** · attended: T does this one (CK1b) · since: 2026-11-09 · until: T's word · max_age: 60d
- **166.3** · attended: T does this one (CK1c) · since: 2026-11-09 · until: T's word · max_age: 60d
- **166.4** · attended: T does this one (CK1d) · since: 2026-11-09 · until: 2027-01-31 · max_age: 83d
- **166.5** · attended: T does this one (CK1e) · since: 2026-11-09 · until: T's word · max_age: 60d
- **166.6** · attended: T does this one (CK1f) · since: 2026-11-09 · until: T's word · max_age: 60d
- **191.12** · attended: T votes the two card A/B ballots and rules on the guidance (DT1k) · since: 2026-12-08 · until: T's word · max_age: 45d

- **190.8** · held: T holds the /narrate tuning to focus on card drafting (T via `/oversight`) · since: 2026-12-07 · until: T's word · max_age: 30d
- **190.7** · attended: T rules on the first /narrate tuning proposal (NT1g) · since: 2026-11-30 · until: T's word · max_age: 30d

- **323.8** · attended: T's first pair-bridge ballot, the Defender and Blood Price (LS1h) · since: 2026-12-21 · until: T's word · max_age: 60d
- **323.9** · held: T pitches a fresh fifth family once Chapter 1 is complete (T, 2026-12-21) · since: 2026-12-21 · until: T's word · max_age: 60d
- **336.7** · attended: T tries the new satchel on a phone (SW1g) · since: 2026-12-24 · until: T's word · max_age: 60d

- **342.10** · attended: T tries the five picked designs on a phone (PK1j) · since: 2026-12-26 · until: T's word · max_age: 60d

- **344.14** · attended: T tries the ten picked designs on a phone (PT1n) · since: 2026-12-26 · until: T's word · max_age: 60d

- **346.15** · attended: T plays a run with the new rules on a phone (VN2o) · since: 2026-12-28 · until: T's word · max_age: 60d

- **347.8** · attended: T tries the boots on a phone (BT1h) · since: 2026-12-29 · until: T's word · max_age: 60d

- **350.1** · held: the road wears the slate themes, so it waits for all five (HR2a) · since: 2027-01-01 · until: the other four slate themes ship (BS1m, PR #2593) · max_age: 45d

- **350.4** · attended: T tries the painted hazard road on a phone (HR2d) · since: 2027-01-01 · until: T's word · max_age: 90d

- **349.15** · attended: T tries the five themes on a phone (BS1o) · since: 2026-12-31 · until: T's word · max_age: 60d

- **348.9** · attended: T meets a night visitor on a phone (NV1i) · since: 2026-12-29 · until: T's word · max_age: 60d

- **341.10** · attended: T tries two hazards on a phone (HS1j) · since: 2026-12-27 · until: T's word · max_age: 60d

## Specs

| # | Initiative | Spec | Status | Progress |
|---|---|---|---|---|
| 166 | T's checks, in one place | [166-ck1-ts-checks.md](166-ck1-ts-checks.md) | planned | 5 left |
| 119 | Ballots on the phone, verdicts in D1 | [119-bv1-ballot-verdicts.md](119-bv1-ballot-verdicts.md) | planned | 1 left |
| 123 | Combat SVG rasterisation | [123-pf2-combat-svg-raster.md](123-pf2-combat-svg-raster.md) | planned | 1 left |
| 134 | The owner-led rebuild sessions (B-track) | [134-owner-led-rebuild-sessions.md](134-owner-led-rebuild-sessions.md) | planned | 2 left |
| 191 | Card drafting learns from T's ballot picks | [191-dt1-card-draft-tuning.md](191-dt1-card-draft-tuning.md) | planned | 1 left |
| 190 | /narrate learns from T's ballot verdicts | [190-nt1-narrate-tuning.md](190-nt1-narrate-tuning.md) | planned (held: T, 2026-12-07) | 2 left |
| 323 | Card sessions: the four live families made whole, then the first pair bridge, then a fifth family | [323-ls1-card-sessions.md](323-ls1-card-sessions.md) | planned (T's stand-in, 2026-12-21; T merges) | 2 left |
| 321 | Enemies for Chapters 2 to 4, three lords, and the Act Boss | [321-en4-enemies-ch2-4-act-boss.md](321-en4-enemies-ch2-4-act-boss.md) | planned (T answered 2026-12-21; T's merge approves) | 1 left |
| 322 | The labyrinth becomes the vault: the maze behind the sealed door, re-themed | [322-lb1-labyrinth-vault.md](322-lb1-labyrinth-vault.md) | planned (held: T's 2026-12-09 hold until Act 2) | 5 left |
| 336 | The satchel window: five panes of worn gear over a lightly ruled grid | [336-sw1-satchel-window.md](336-sw1-satchel-window.md) | planned (T, 2026-12-24; T's merge approves) | 1 left |
| 341 | The hazard screen: steps, lamps, and every card in the hand | [341-hs1-hazard-screen.md](341-hs1-hazard-screen.md) | planned (T, 2026-12-25; T's merge approves) | 1 left |
| 342 | Five picked designs: the lamps, the altarpiece, the triptych, the standing card, the dice shelf | [342-pk1-five-picks.md](342-pk1-five-picks.md) | planned (T, 2026-12-25 and 2026-12-26; T's merge approves) | 1 left |
| 344 | Ten picked designs: the fight's five, the smith's bench, true card numbers, and what mercy gave | [344-pt1-ten-picks.md](344-pt1-ten-picks.md) | planned (T, 2026-12-26; T's merge approves) | 1 left |
| 346 | One rule for effects, the same words for both sides, and an EXILE pile | [346-vn2-status-rules-and-words.md](346-vn2-status-rules-and-words.md) | planned (T, 2026-12-28; T's merge approves) | 2 left |
| 347 | Dead Men's Boots: nine pairs that each bend one rule of the road | [347-bt1-dead-mens-boots.md](347-bt1-dead-mens-boots.md) | planned (T, 2026-12-29; T's merge approves) | 1 left |
| 350 | The painted hazard road: real ground, boot prints and stone lamps | [350-hr2-painted-hazard-road.md](350-hr2-painted-hazard-road.md) | planned (T, 2027-01-01; T's merge approves) | 4 left |
| 348 | Night visitors: someone comes while you sleep, and you answer | [348-nv1-night-visitors.md](348-nv1-night-visitors.md) | planned (T, 2026-12-29; T's merge approves) | 1 left |
| 349 | Broken slate: one look for the whole game, in five themes the player picks | [349-bs1-broken-slate-themes.md](349-bs1-broken-slate-themes.md) | planned (T, 2026-12-31; T's merge approves) | 15 left |

## How the loop reads this folder

1. **Pick.** An explicit argument wins (`/next 110.1`, or an
   alias). Otherwise the first ready chunk in the Asap lane, then
   in priority rows (a Status of `planned · priority N`,
   `priority 1` first), then in table order. Within a spec,
   the first chunk whose `needs` are done. A need is done when
   its line is gone from every spec. Held chunks are never
   picked. A chunk with a `pr:` sub-bullet is in flight: its
   open `loop:pr` PR is its claim.
2. **Spec.** Read the spec end to end: Design and Contracts
   are decided upfront, and Acceptance says what done means.
   The rules every build carries (truth sources, order of
   authority, D-numbers, save compatibility, the per-workspace
   verify) are AGENTS.md § Building a phase.
3. **Land.** Every change lands by PR (D119): code as a
   `loop:pr` PR that the review merges, and `plot`,
   `review:rules-change` and `nexus-sync` PRs that T merges.
   Plan changes ride in the PR as `plan/pending/` files, and the
   merge job settles them here once it merges (phase NX1e,
   `skills/next/land.md`'s local block). The loop is on:
   `march` and `night` are enabled on GitHub.
4. **Bearings.** `bearings.md` holds stack pins, contracts,
   visual defaults, the sub-agent registry and standing
   decisions. Read once per session, with `docs/game-model.md`
   (the game as the code stands).
5. **Arrive.** New work enters only through T: `/plot` (one
   task, researched and chunked into a spec, opened as a `plot`
   PR T merges, D93) and `/messy` (a dump, filed as `[owner]`
   candidates in `CANDIDATES.md` T promotes). The loop never
   writes a spec (`Promote: owner`, ruling R3).

## Layout

```
plan/
├── README.md        # this roadmap: lanes + one row per spec
├── NNN-<slug>.md    # one spec per initiative (chunks, acceptance IDs)
├── ARCHIVE.md       # one line per finished chunk; append-only
├── nexus.lock       # the nexus kit version this plan follows
├── bearings.md      # standing context; its ## Loop knobs block is v2's
├── AUDIT.md · CRITIQUE.md · CANDIDATES.md   # the queues
├── NEEDS_T.md       # fixes only T can make (D94)
├── reflexes.md      # the short always-read list (the Retro's memory is identity/footguns.md)
├── revamp/          # THE REVAMP part plans, kept as the record
└── messy/           # gitignored: /messy dumps, never committed
```

## Where design lands

No `design/` export layer is adopted in this project (see
`bearings.md`). Design lands through T: `/plot` (a spec here),
`/messy` (a part plan in `plan/<topic>.md` or
`plan/revamp/<area>.md`), and attended sessions; the owner-led
sessions (spec 134) write their own outputs in `plan/revamp/`, the
record THE REVAMP left. The design skills that used to write
`axiomancer-mechanics/specs/` and `braindump/` were archived in R0
(2026-09-28). There is no `plan/archive/` (D66, R10b2): rotated history is
deleted and git keeps it; the pre-revamp archive is read with
`git show archive-pre-revamp:plan/archive/<path>`, only when T asks.

## How the audit works

`/iterate` writes findings to `plan/AUDIT.md` with this format:

```markdown
# Site audit — <ISO date>

## Top 5 findings (scored)

### [8.1] <one-line description>
- category: <contract | divergence | debt | gap | content | docs | tests | a11y | perf | external-critique>
- impact: <0-10>
- ease: <0-10>
- next: <action — invocation, sub-agent, or follow-up>
```

Entries are flipped `[ ]` → `[x]` (with commit hash) as
addressed.

A line `> Bias: <category> (set via oversight <date>)` at the
top of `AUDIT.md` weights that category 1.5x in `/iterate`'s
scoring. Set / cleared via `/oversight reset`.

## Reflexes and the one memory (D212)

What the Retro step that closes every verb learns is a line of
`identity/footguns.md`, filed through a pending file and written by
settle (`skills/march.lanes.md`, the "Retro" note); there is no other
lessons list. `reflexes.md` is the short list read in full; a rule
enters it only at `/oversight`, with T. `scripts/check-lessons.mjs`
lints `reflexes.md` and `NEEDS_T.md`.

## Related skills

- `skills/next.md` — build the next ready chunk (claim, build,
  gate, close); `skills/ship-a-chunk.md` is its unattended form.
- `skills/plan-a-spec.md` — refine a spec without shipping code.
- `skills/iterate.md` — audit + ship one improvement.
- `skills/critique.md` — external-observer pass; writes to
  `CRITIQUE.md`.
- `skills/triage.md` — issue review; routes open issues into
  `AUDIT.md` or a spec.
- `skills/expand.md` — reads signals, proposes candidates to
  `CANDIDATES.md`.
- `skills/march.md` — outer dispatcher (used with `/loop`), with
  Miserere's own steps in `skills/march.lanes.md`.
- `skills/oversight.md` — user-in-the-loop adjustment. Promotes
  candidates.
- `skills/plot.md`, `skills/messy.md` — T's intake. Never fired by
  the loop (rule 8).
- `skills/pilot.md` — T's attended parallel orchestrator (ours,
  nexus's heads-down frame around our waves); `skills/heads-down.md`
  is the kit's, stock. Never fired by the loop.

## Queue change log

Every queue mutation T asks for through another brain (Hermes; `plan/bearings.md`)
adds a line here in the same commit. The v1 build plan's log, through
2026-10-31, is in git: `git show fd21d04ab:plan/steps/01_build_plan.md`.

- **2026-12-23** — actor: **T, in session** (`/oversight`). Action: **closed 131.1, 133.9, 134.2 and 134.5**, and
  **extended the Held locks** of 119.3, 123.1, 134.4, 134.9, 146.7 and 166.4 to 2027-01-31. Confirmed T's request: T
  ticked all four rows in `AskUserQuestion`, whose text said the rest of the expiring locks would be extended. Reason:
  not stated. Commit: this one.

- **2026-11-29** — actor: **T, in session** (`/oversight`). Action: **dropped spec 129 (iPhone beta builds), chunks
  129.2 (IO1b) and 129.4 (IO1d)**; spec file deleted, two ARCHIVE lines. **Held locks extended**: every Held line
  since 2026-11-01 with a 30d max_age now runs 55d, and 146.7 runs 52d, so all expire 2026-12-26 (the Act 1
  milestone) instead of 2026-12-01. Confirmed T's request: T picked "drop 129.2, 129.4" and "extend the rest" in
  `AskUserQuestion`. Reason: not stated. Commit: this one.

- **2026-11-01** — actor: **T, in session** (`/plot asap`, run unattended on T's word, branch
  `loop/plot-SM2-sim-followups-v2`). Action: **added spec 135 and chunks 135.1-135.7 (SM2a-SM2g)**, all seven on the
  Asap lane in that order. Confirmed T's request: the follow-up to SM1, redirected by T in the same session ("I would
  much rather have sims where they play the actual game instead of testing the decks"): four player personas as the
  main bots, breaks filed as issues, a nightly report of run health, pacing, difficulty and coverage, the lane bots by
  hand only; kept from the first draft: 14-day retention of `sim` and `harness` rows by a cron on the Worker and a
  fight's quest XP logged as `quest`; the first draft's Merciful kill-to-grow chunk dropped. T's answers are recorded
  in the spec as "Confirmed by T (2026-11-01)". Reason (T): sims that play the game, not test the decks. Spec
  `plan/135-sm2-sim-follow-ups.md`.

- **2026-11-01** — actor: **T, in session** (`/heads-down`, phase NX1d, T's ruling of
  2026-10-31: "cut over now"). Action: **the v1 build plan carried to nexus v2**: every
  open row is a chunk of specs 110-134 with its old id as its `alias:`; every row only T
  does is a Held line; every shipped, skipped and pre-revamp partial row is an
  `ARCHIVE.md` line carrying its alias. Nothing reordered: the spec table follows the v1
  queue's order.
- **2026-11-22** — actor: **T, via `/oversight`**. Action: **extended Held 134.5's lock** (`until:` 2026-11-23 to 2026-12-05, `max_age` 21d to 33d, matching 134.2). Confirmed T's request (answered "Extend"). Reason: not stated. No commit hash yet (this commit).
- **2026-12-07** — actor: **T, via `/oversight`**. Actions: (1) **closed 190.5** (NT1e): T picked the Node engine ("Node"), so 191.4 (DT1d) is ready on the Asap lane; (2) **moved 190.6 and 190.8 off the Asap lane to Held** (T: "hold /narrate and focus exclusively on the card-drafting ballot creator"); (3) **extended Held 134.2 and 134.5** (`until:` 2026-12-05 to 2026-12-26, the Act 1 milestone; answered "Until Dec 26"). Confirmed T's requests in session. Reason for (2): focus on card drafting. No commit hash yet (this commit).
