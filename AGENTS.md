# Miserere Mei, Deus monorepo — agent guide

<!-- lexicon-ok: pressure-tracks -->

**Miserere Mei, Deus** is a turn-based, single-player dark fantasy
deckbuilding RPG for mobile: a deterministic TypeScript rules engine where
what the player owes, and to whom, is a mechanical input, not flavour.
**Read [`docs/game-model.md`](docs/game-model.md) first:** it is the game
as the code stands, every number with its constant, and what the game
does not have. Then the product spec, `spec.md`.

**Reading order:** everyone → `docs/game-model.md`; loop/plan work →
`plan/bearings.md`; package work → that package's `AGENTS.md`;
design/balance/content work → `axiomancer-mechanics/VISION.md` (T's wants)
+ `spec.md`; visual design and UI work (screens, type, colour, the kit) →
[`docs/design-direction.md`](docs/design-direction.md) first.

npm-workspaces monorepo. Three packages, flat at the root:

| Package | Role |
|---|---|
| `axiomancer-mechanics` | TypeScript game engine + CLI. Owns rules, state transitions, deterministic RNG, content libraries, balance/tuning, hermetic engine tests. |
| `axiomancer-mobile` | Expo / React Native app. Consumes mechanics as **local source** via the `@mechanics` alias (`→ ../axiomancer-mechanics/src`). Owns screens, navigation, theming, presenters. |
| `backend` | The `miserere-api` Cloudflare Worker and its D1 schema (numbered migrations): dev puzzle solve times, `POST`/`GET /v1/puzzle-attempts` behind a bearer token, the play log (fights and deck changes, `/v1/fights` and `/v1/deck-events`, and whole runs, the `play_runs` and `run_events` tables behind `/v1/play-runs` and `/v1/run-events`, every row stamped `human`, `harness` or `sim`, with the switch on by default only while T is the only player, read by `npm run api` from the eight fixed `/v1/reports/`: `card-usage`, `card-gaps`, `signature-usage`, `card-vs-bot`, `run-summary`, `run-ends`, `run-pacing` and `coverage`), and the ballot verdicts the ballots (`plan/ballots/`) submit, `POST`/`GET /v1/ballot-verdicts` (with CORS for the `axiomancer-ballots` Pages site). Imports the engine's attempt contract by path; tests run in workerd against a local D1 (`npm test -w backend`). |

A fourth top-level tree, `art-department/`, is **not** a workspace and is
reached by path, never `npm --workspace` — see "The art department" below.

## Hard rules

- The pre-monorepo per-package **nexus** harness (old loop verbs + accumulated
  `plan/` memory + nexus CI) formerly lived in `/archive`. It was mined for its
  durable findings and **removed at the 2026-07-03 re-onboard**; its live
  successor is the unified root harness (see "Nexus — the autonomous loop"
  below). Do not resurrect its stale pre-monorepo assumptions (npm-publish /
  engine-pin model, Pressure Tracks) from git history.
- Mobile consumes mechanics via `@mechanics` — a mechanics rename/removal can
  break it. When changing mechanics' public surface, verify mobile. (The card
  editor, the other consumer, was deleted in revamp phase R1, D56.)
- Rules/state/RNG belong in `axiomancer-mechanics`, never duplicated in mobile
  presenters.
- **Asking the user questions.** In attended sessions, every question
  to the user goes through the `AskUserQuestion` tool — never bare
  prose — shaped per [`docs/asking-well.md`](docs/asking-well.md)
  (the canonical question-writing doctrine; `skills/oversight.md` §5
  is its worked example). The six rules in short: 1-4 questions per
  batch; recommended option first and marked; descriptions name the
  trade-off; lead with prose; every question states its defer path;
  answers are policy — file them durably and never re-ask. Autonomous
  loop skills never ask at all — `AskUserQuestion` is reserved for
  `/oversight` there, and for `/plot`, `/messy`, `/vault`, `/lane-creator`, `/pilot` and `/heads-down` with T
  present (standing rule 6 below); they decide, document
  the call, and file load-bearing calls as `[loop-call]` residue for T to
  audit afterwards (THE OPEN GATE retired `[needs-user-call]`).

### Cross-package impact checklist

Any diff touching one of these mechanics paths can break `axiomancer-mobile`
(consumed via `@mechanics` as local source, not a published package) and must
be verified against it before a PR lands:

- `src/Combat/**`
- `src/Cards/**`
- `src/Effects/**`
- `src/Enemy/**` (mobile renders `portraitAsset` in the event + combat
  presenters and imports `EnemiesByMap`)
- `src/NPCs/**` (dialogue trees drive mobile's dialogue route)
- `src/World/**` — ALL of it, including `MapEvents/`, `Continents/`
  (mobile's `layout-engine-parity` test breaks on any engine map-node
  change), `Labyrinth/`, `Blacksmith/`, `RestChoice/` (the successor of
  the retired `Rest/`), and the world core modules (`map.registry.ts`,
  `map.library.ts`, `encounter.ts`, `quest.*.ts`, `dialogue.runtime.ts`)
- `src/index.ts`

If a diff matches any of the above, run
`npm run verify -w axiomancer-mobile` and block the PR on failure.

This checklist is also mechanized in CI: the owning job in
`.github/workflows/verify-mechanics.yml` diffs the pushed range against
the impact paths above and runs the mobile verify in the same installed
environment. Browser evidence is routed by subsystem:
Combat/Cards/Effects → Combat; Enemy → Combat + Encounter; Hazard →
Hazard; every other `World/**` path and
`NPCs/**` → Encounter routing. Shared, lockfile, workflow,
classifier, or unknown-history changes fail closed to every journey. Run the
consumer gates locally anyway — CI catching a break means it already reached
`main`.

`rest-tuning` was
retired in Phase 52e, `quest-board-tuning` in Phase 61,
`gathering-tuning` in Phase 76, and `loot-cache-tuning` in Phase 63,
each along with the minigame it tuned. `deck-tuning`, `hazard-tuning`,
`world-tuning`, `combat-ux-tuning`, `critic-loop`, `deep-playtest`,
`hermes-playtest` and `dep-upgrades` were retired in trim T5 (2026-09-25,
decision D10) with zero invocations in six weeks; they are to be rebuilt
once the mechanics settle (after the D4 stat hooks and the card rework).
The `/combat-playtest` command was archived in R0 (2026-09-28); Phase R12
writes a new one. The playtest matrix stays as
`npm run combat-playtest -w axiomancer-mechanics`.

## Root `.claude/`

Live, at the repo root:
- `.claude/commands/` — the loop verbs' doorways, plus T's attended `/vault`
  session (`docs/vault.md`, phase OV1b) and `/lane-creator`, which runs the
  lane-creator v1 flow with T for one card family (`docs/lane-creator.md`, D102), and `/pilot`,
  T's orchestrated parallel shipping (`skills/pilot.md`), beside the kit's stock `/heads-down`. No domain command is live: `combat-tuning`, `legacy-combat-tuning`, `playtest`,
  `resolve-playtest` and `bump-engine` were trimmed earlier, the eight
  tuning/playtest commands above went in trim T5 (D10), and `combat-playtest`
  was archived in R0 (Phase R12 rebuilds it).
- `.claude/agents/` — `scout` (web research with citations) and
  `playtester` (plays seeded encounters via Playwright, report only).

The content stewards (`adjust-*`, `forge`), the `card-expert`,
`mechanics-expert`, `reader` and `content-curator` agents, and the design
skills (`brainstorm-mechanics`, `character-spec`, `story-spec`, `world-spec`,
`kb-query`) were archived in R0 of THE REVAMP (2026-09-28, D58); since R10b2
they live only under the `archive-pre-revamp` tag (D66). The loop creates no content during the
revamp; cards and keywords, like all content, are built only from a brief T
wrote or approved (D88; D99 lifted D37's card hold). The `kb-query` MCP
tools stay callable directly. The keyword wiring checklist now lives in
`axiomancer-mechanics/docs/keyword-atlas.md`; the map wiring contract in
`axiomancer-mechanics/docs/world.md`.

Commands write their reports to `<package>/docs/reports/` (created on
demand). Each domain command is self-contained — it does not read
`plan/` loop state (the loop verbs in root `skills/` do; see "Nexus"
below).

## Truth sources

**`docs/game-model.md` is the first read for any rules question**; where
it and the code disagree, the code wins and the page is a bug.

Three kinds of truth answer game questions. For any non-deterministic
question or open-ended task, reach for the two MCP servers below —
any agent may use them, not just the design sub-agents. `axio-query`
is an accelerator, never a dependency — it reads this repo's own files,
so the Grep/Read path always works. `kb-query` is the ONLY route to the
external corpus: if it is down, prior-art grounding is unavailable that
run and any claim from memory is marked UNGROUNDED.

| Source | Answers | Freshness |
|---|---|---|
| **`axio-query` MCP** (`axio_overview` / `axio_cards` / `axio_effects` / `axio_keywords`) | The engine's OWN card/enemy/effect/keyword facts, generated from the live libraries | As current as the working tree — never stale |
| **`kb-query` MCP** (`kb_overview` / `kb_find_games` / `kb_search` / `kb_read_doc` / `kb_cards` / `kb_keyword`) | External prior art: board-game rules + reception, Dawncaster corpus (1,692 cards / 141 keywords) — cite `kb:<game-slug>/<doc> (src-NNN)` | Live — served over HTTP by the KB's deployed Worker, current as of that repo's last deploy |
| **Measured truth** (`docs/reports/measured/latest.md`) | Win rates and how close each Act 1 fight gets, per measured deck | As of the commit stamped at its top, re-run on every merge that touches `axiomancer-mechanics/src/`: name that stamp; a measurement, not a gate (D57); a question it does not cover is "not measured". The retired pre-revamp deck-matrix numbers (under the `archive-pre-revamp` tag) are never cited |

Measuring is not tuning: a measurement is briefing. During the
revamp, card and deck changes ship only from a brief T approved (D88, D99);
engine constants move only inside a ratified revamp phase (D58).
Full protocols (consumption surfaces, wishlist, measured truth): [`docs/truth-sources.md`](docs/truth-sources.md). The complete
external-system register (ownership, credentials, recovery):
[`docs/external-architecture.md`](docs/external-architecture.md) —
update it whenever the product gains a hosted service, sibling repo,
MCP server, or external datastore.

## Pull requests

(Applies repo-wide.) The loop lands every code change as a PR labelled
`loop:pr` onto `main` (D84; `skills/march.md` §3 "Landing a change");
plus one `size:*`, at least one `area:*` and any applying `review:*`
label (`skills/march.md` §3 "Area and review labels");
the plan changes that record the work ride in the same PR as
`plan/pending/` files, which the merge job settles on `main` after the
merge (D119, phase NX1e), and `/plot`'s spec and rows open a PR labelled
`plot` (never `loop:pr`; D93) so T approves the phase split by merging
it. Open PRs ready for
review, not drafts. **The loop never merges, closes or force-pushes a
PR** (D86). Since D95 the `pr-review.yml` `merge` job merges every
non-plot PR whose adversarial review is complete and green; T merges
`plot` PRs (the `plot` label or a `plot:` title; D101), every PR
labelled `review:rules-change` (reviewed, never merged by the job; D119),
every PR labelled `content` or changing a `CONTENT_PATHS` file in
`scripts/pr-policy.mjs` (game writing, reviewed, approved only by T's
merge; T, 2026-11-08) and anything the review holds, and every PR that changes the review pipeline
itself. **Repository settings are T's alone** (rulesets, auto-merge,
secrets, variables, labels' meaning): a session never changes them, even
at T's word in the moment; it writes the exact command as a
`plan/NEEDS_T.md` row and T runs it (the 2026-10-20 ruleset, created
in session without a bypass list, blocked every push to `main`).
Before it requests a merge the job checks the tree GitHub would merge
(`refs/pull/<n>/merge`) with main's `check-lessons`, `check-plan-queues` and
`check-deadlines`; GitHub's server-side merge never runs the merge drivers, so
a red tree gets one update of the PR branch from `main` (`updateBranchIsolated` in `pr-resolve.mjs`, called in-process; main's
drivers and scripts by absolute path; no PR-branch code runs), then
a hold naming the lint. The check is point-in-time (`--auto` merges later) and
sits after the kill switch and the plot and pipeline holds.
`pr-autofix` (Haiku, two runs per PR) keeps
a red `loop:pr` PR green and `pr-resolve` keeps it mergeable (D87); there is no cap on open PRs (T, 2026-12-07).

**A `pass` verdict is final for its PR** (T, 2026-11-24; spec 189). Its
MED and LOW findings are never fixed on the passed PR: no agent pushes to
it for them, not a loop tick, not a session watching the PR, not
`review-fix`. The MEDs are filed to `plan/AUDIT.md` after the merge, one
row per real finding, for `/iterate` to fix in its own PR (spec 189's
189.2 files them from the merge job; until it ships, the agent that
watched the PR files them by hand). A HIGH makes the verdict `not-pass`
and the fixer runs as before. An owner who wants a finding fixed before
the merge holds the PR with a hold label.

## Per-package guides

Each package keeps its own `AGENTS.md` / `CLAUDE.md` with domain specifics
(engine doctrine, mobile presenter boundaries). Read the relevant one before
working in a package.

## The art department

`art-department/` is a top-level tree for tooling that makes art, and the
masters it makes. **A tool in it may use any language or toolchain** (T,
attended, 2026-10-21) — the npm workspaces do not get a vote on what batch
image work is written in. Two constraints bound that freedom, and they are what
make it safe to grant: **nothing in the tree is imported by the app**, and
**nothing in it ships** (the EAS archive excludes it). What ships is whatever a
tool produces and a phase deliberately copies into
`axiomancer-mobile/assets/`, with a provenance record.

It is **not an npm workspace**, deliberately, and the absence is load-bearing:
`.easignore`'s keep-list records that `npm ci` resolves every declared
workspace, so a declared one must be uploaded to EAS — and this tree exists
partly to hold large build-time masters that must never reach a build. It is
reached by path (`npm run art:doctor` / `art:test` / `art:rig`), never
`npm --workspace`. `art-department/README.md` is the full contract, including
what a non-Python tool must satisfy to land there.

## Testing at a known state

`docs/state-fixtures.md` — one declarative **state fixture** (preset, map,
node, flags, seed) boots the mechanics CLI (`--fixture <id>`), seeds a Jest
store, and deep-links the web build (`?fixture=<id>` /
`__AXM_FIXTURE__`). Registry: `axiomancer-mechanics/src/Game/fixtures`.

## Building a phase

These rules bind every build and every spec, whatever verb runs it
(nexus v2's `/next`, `/ship-a-chunk`, `/plan-a-spec` and `/plot` since the
cut-over, phase NX1d). They were carried here word for word from the v1
`skills/ship-a-phase.md` and `skills/plan-a-phase.md` (phase NX1c), which
the cut-over retired. A "brief" below is a spec (`plan/<NN>-<slug>.md`). The game's canon (the title, VITAE the one bar, the cut
terms; D47, D63) is `identity/principles.md` P1 to P3: a hard constraint
on code, copy and briefs.

- **Truth sources first.** A design or balance decision is made inline by
  the main agent and consults the truth-source MCPs first (§ Truth
  sources): `axio-query` for the engine's live card/effect/keyword facts
  and `kb-query` for external prior art, cited
  `kb:<game-slug>/<doc> (src-NNN)`. A Decisions bullet with a receipt
  beats one argued from model memory. When the phase moves balance numbers
  or re-points or deletes game data (cards, keywords, enemies, maps,
  events, dialogue), also pull the truth sources first: `axio_overview` /
  `axio_cards` / `axio_effects` / `axio_keywords` for the engine's own
  current facts, and `kb_search` / `kb_find_games` / `kb_cards` /
  `kb_keyword` for external prior art worth citing in the brief or commit
  body. `axio-query` is an accelerator, not a dependency — grep the
  libraries directly when it is absent or erroring. `kb-query` is the only
  route to the external corpus: when it is absent, the prior art is
  UNGROUNDED and must be labeled so.
- **Order of authority.** The part plan and its decisions are the design.
  Specs marked HISTORICAL and `braindump/` are background, never
  authority; where they disagree with a ruling, `docs/truth-sources.md` §
  hierarchy decides (T's latest explicit decision first — for the revamp,
  the D-numbers and the ratified part plans). Phase-specific calls come
  last and never contradict a ruling. If two sources disagree, follow that
  file's procedure: surface the drift and reconcile it (a separate prior
  commit) rather than silently pick one.
- **Cite the D-numbers.** A brief's Sources name the part plan
  (`plan/revamp/<area>.md`, section cited) or the `/plot` request, and
  every decision number the phase rests on (e.g. D47, D88). A brief that
  cites neither is not done. Every call under "Decisions made upfront" is
  tied to a D-number, the part plan, or a truth-source receipt; a build's
  own calls go in its commit body and PR under "Decisions". Decision
  numbers stay out of code comments (the verify bullet below).
- **Calls left open at merge are accepted** (`skills/plot.md` §4).
  Rewrite each `[T to confirm #n]` still in the brief to `Accepted at
  merge (default)` and build the default it describes; the edit rides in
  this phase's PR. A `Confirmed by T (<date>): …` line is T's answer:
  build that.
- **Playtests go through the `playtester` agent** when the phase needs the
  running app driven and observed. It plays in its own browser through the
  playtest session tool (`npm run --silent playtest:session -- prepare`
  once, then hand each playtester an agent name, a seed and a screenshot
  directory; four can run at once), not the Playwright MCP. See
  `.claude/agents/` for what else exists; the archived design agents are
  not options.
- **Save compatibility.** Anything removed from a player's save ships with
  a migration in `axiomancer-mechanics/src/Game/game.migrate.ts` and a
  test (`plan/revamp/README.md` §5 rule 4).
- **Verify per workspace.** Scope the gate to the workspace(s) the phase
  touches (`plan/bearings.md` § Verify gate; the commands under § Verify
  below; `npm run verify` runs both when in doubt). A change to mechanics'
  public surface also runs the mobile gate — the `@mechanics` alias
  couples them. Any change to source also runs root `npm test`: its
  `check-comments` lint rejects a decision number (`D88`) in a code
  comment, and the workspace gates never run it (lesson
  `brief-dnum-in-comments`). An R-phase additionally runs the revamp gates
  (`plan/revamp/README.md` §5): root `npm test`, `npm run lint:content`
  and `node scripts/check-lexicon.mjs`. `baseline:check` is retired (D57).
  All legs are hard.

## Verify

- `npm run verify --workspace axiomancer-mechanics` — type-check + lint + tests + build
- `npm run verify --workspace axiomancer-mobile` — lint + typecheck + jest +
  asset-provenance / art / critique-drive tests
- `npm run art:doctor && npm run art:test` — the `art-department/` tree (Python;
  by path, not a workspace, so `npm run verify` never reaches it). CI runs the
  same two in `verify-art-department`.
- **Fresh `.claude/worktrees/*` checkouts**: run `npm install` at the
  worktree root before verifying. A worktree has no per-workspace
  `node_modules`, so `tsc` resolves the hoisted root TypeScript instead
  of a package's pinned version (mismatched `module`/`moduleResolution`
  options between them can fail with e.g. `TS5095`) — installing first
  avoids the detour.

## Deploy

- `npm run deploy:preview -w axiomancer-mobile` — the Android preview APK
  (EAS internal distribution); `preview-build.yml` dispatches the same build.
- `npm run deploy:ios-beta -w axiomancer-mobile` — the iPhone beta: one
  TestFlight build for T and friends, no ad hoc channel. Runbook
  `axiomancer-mobile/docs/ios-beta.md`.

## Nexus — the autonomous loop (live)

The unified **nexus** harness was re-onboarded onto the monorepo on
2026-07-03 (`chore: adopt nexus methodology`) and moved onto **nexus v2**
(specs and chunks) at the cut-over, phase NX1d (2026-11-01;
`plan/nexus.lock` pins the kit ref, `npx @usenexus/cli upgrade` keeps it
current). Nexus itself is never edited; what Miserere keeps of its own,
and why, is `docs/nexus-deviations.md` (its `## Carried` section names
where each kept deviation lives). It is live at the repo root:

- `skills/` — the loop verbs: the kit's `next` (one chunk, done fully;
  `skills/next/build.md`, `skills/next/land.md`), `ship-a-chunk`,
  `plan-a-spec`, `march`, `iterate`, `jot`, `tidy`, `bug` and the rest
  the kit ships, with Miserere's own steps in `skills/march.lanes.md`
  and `skills/iterate.lanes.md` (a sync never touches a lanes file);
  our own `critique`, `triage`, `expand`, `oversight`, `digest`,
  `consolidate`, `fix-ci`, `review`, `review-fix`, `lane-creator` and
  `vault`; T's intake `plot` and `messy` (the kit's, with Miserere's
  section 7 on top; never fired by the loop, rule 8); T's attended
  `pilot` (ours: nexus's heads-down frame around our parallel waves of
  `/next` workers, never fired by the loop; `skills/pilot.md` §6 says
  which part came from where); and the kit's `heads-down`, stock. (The
  `.claude/commands/<verb>.md` pointers are the doorways.) `/march` runs
  triage → critique → dispatch (the first ready chunk) → expand →
  iterate, plus our `pre` lanes, and builds only specced, unheld,
  unclaimed chunks. **Content per surface (D88, D99):** cards, keywords,
  art, enemies, relics, maps, NPCs and events are built only from a spec
  T wrote or approved, and `/expand` may propose them.
- `plan/` — the loop's durable memory: `bearings.md` (standing context —
  **read this first**; its `## Loop knobs` hold v2's conservative
  values, `Promote: owner`, `Support: triage-only` and `Landing: pr`),
  `README.md` (the roadmap: the Asap and Held lanes, then one row per
  spec), the specs `NNN-<slug>.md` (each chunk keeping its v1 row id as
  its `alias:`), `ARCHIVE.md` (one line per finished chunk, shipped v1
  rows included with their aliases), `AUDIT.md` + `CRITIQUE.md` (the
  drain queues), `CANDIDATES.md`, `revamp/` (THE REVAMP part plans, kept
  as the record), `reflexes.md` (the short always-read list) and
  `NEEDS_T.md` (T's moves, D94), both linted by
  `scripts/check-lessons.mjs`. **One memory (D212):** what a Retro learns
  is a line of `identity/footguns.md`, filed through a pending file and
  written by settle; there is no other lessons list. `node
  scripts/plan-check.mjs` gates the shape in the root `npm test`. The v1
  build plan and briefs are in git (`git show
  fd21d04ab:plan/steps/01_build_plan.md`). There is no archive
  directory (D66): pre-revamp history is read with `git show
  archive-pre-revamp:plan/archive/<path>`, and only when T asks about
  history. Never read it to learn how the game works.
- **Deadlines** (T, 2026-11-10: the queue): `plan/deadlines.md` is the whole deadline plan: two milestones, a
  `## Budget` of T's hours a week, and the Items table, an ordered queue of T's acts. An act has no date of its
  own: its `Due` cell holds its milestone's date, its place in the table is its priority, its hours are in its
  name as `(N h)`. The Items table is the one list: T ticks an act there and nowhere else (the lint fails a
  dated row outside it). `LIVE_DEADLINES.md` at the root is the queue's forecast and this week's acts, generated
  from it daily by `.github/workflows/deadlines.yml` (never edit it by hand). A `/plot` of a queue act replaces
  its `needs plot` with the new chunks' aliases when they wait on T. Loop rows are not listed there and take
  their order from `plan/README.md`. An open Held chunk no Item names joins the queue by itself, marked "from the build plan", so a plot does not copy a Held chunk into the queue unless T wants it placed. The lint also fails an open Item naming a `PR #N` that `main` has merged: tick the Item or drop the number.
- `scripts/` — the kit's `plan-check.mjs`, `plan/*.mjs` (order, lanes,
  locks, settle) and `cloud/*.mjs`; ours: `deploy-check.mjs` (CI-green
  deploy gate), `notify.mjs` (pager), `loop-issue.mjs` (GitHub issue
  mirror), `pr-resolve.mjs` (keeps `loop:pr` PRs mergeable), and
  `claims-local.mjs` on top of the kit's `claims.mjs` (`--owner` /
  `CLAIM_OWNER`, row aliases claimed as their chunks, v1 entries read as
  v2; phase NX1f).
- `docs/game-model.md` — the game as the code stands; `spec.md` — the
  product spec the loop builds against.

Two gates wrap every shipping tick: the **verify gate**
(the per-workspace verify and root `npm test`, pre-commit) and the **CI
gate** on the PR (`gh pr checks --watch`; `npm run deploy:check` for
`main`). **Every change lands by PR** (D119): code as a `loop:pr` PR the
review merges; `plot`, `review:rules-change` and `nexus-sync` PRs wait
for T. Plan changes ride in the PR as `plan/pending/` files and settle on
`main` once it merges (phase NX1e; `skills/next/land.md`'s local block). From the cut-over until
NX1i, `march` and `night` stay disabled and nobody runs `/next`,
`/heads-down` or `/pilot` unattended, so v2's land step never meets a
landing it does not know yet. From 2026-12-16 every same-repo PR that
closes no chunk ends its body with a `Retro:` line, an attended session's
included (`scripts/pr-retro.mjs`; telemetry-only and `nexus-sync` PRs are
exempt). Every closing verb ends with a **Retro**
(`skills/march.md` §3, the notes in `skills/march.lanes.md`). Full
context lives in `plan/bearings.md` and the nexus kit (`../nexus/`,
read-only).

**GitHub Actions layer.** Every zero-input skill/command also runs in CI
via `.github/workflows/` (scheduled `/march` ticks, `/digest` every other
night, monthly `/consolidate`, weekly drift and lint checks, `/fix-ci` on red
main, `pr-autofix` on a red `loop:pr` PR, `pr-resolve` on every push to
main, `@claude` mentions). See `.github/workflows/README.md` for the full map, cadences,
and required secrets (`CLAUDE_CODE_OAUTH_TOKEN`, recommended `GH_PAT`).

**Enforcement layer (always on).** `.claude/settings.json` is committed
and active in every session, attended or not: permission allowlist (so
unattended `/loop` ticks never stall on a prompt), deny walls for
force-push / `--no-verify` / destructive resets / `.env` reads, and the
`.claude/hooks/guard.mjs` hooks that block forbidden commands at the
harness and warn on unclean turn-ends. Personal overrides go in
`.claude/settings.local.json` (gitignored), never in the shared file.
Self-test the guard any time with
`node .claude/hooks/guard.mjs self-test`.

Domain commands (none live until R12's new combat-playtest) are a separate
layer from the loop verbs. Do not merge the two.

## Nexus standing rules (canonical)

These apply to every loop skill and session. `plan/bearings.md` echoes
them; update here first.

1. **Commit and push as a single atomic act.** Code goes to a
   `loop/<verb>-<slug>` branch (`loop/next-<chunk id>` for `/next`) and a
   `loop:pr` PR the review merges (D95); `/plot` opens a `plot` PR for T to
   merge (D93). Every change lands by PR (D119): the plan changes a PR
   makes ride in it as `plan/pending/` files, and the merge job settles
   them on `main` (`scripts/pr-settle.mjs`, phase NX1e), so two PRs never
   meet in `plan/README.md` or a spec. `fix-ci` on red `main` still pushes
   `main` directly. The queue-only verbs (critique, triage, expand,
   oversight, consolidate, digest, `/iterate`'s plan-only fix) land
   their bookkeeping commits (`plan/`, `telemetry/`, `docs/reports/`,
   `devlog/entries/`) as a `review:plan-only` PR
   (D84, T 2026-11-25); with no `gh` they fall back to pushing `main`, and `/oversight` with T in the session pushes at his word (T, 2026-12-06). Attended sessions
   may push `main` at T's word. No unpushed commits between ticks; no
   dirty tree left behind. The session's
   `telemetry/` shard is part of every commit that changes it: the tracked
   `.githooks/pre-commit` auto-stages `telemetry/`, and `.githooks/pre-push`
   blocks if newer rows remain uncommitted. One shard per session, so the
   log never conflicts on merge. Session startup installs the hooks through `core.hooksPath`.
   `plan/NEEDS_T.md` holds edited rows, not appended ones, so it keeps one
   shared file and merges **by slug** through `scripts/lessons-merge.mjs`
   (`.gitattributes`; session startup registers `merge.lessons.driver`
   beside the hooks): one row per slug, higher `seen`, later `last`. It
   refuses with conflict markers where the result would break the byte cap
   or the two sides rewrote the same text; a human resolves those.
   The build plan's own driver (`merge.buildplan`) retired with the build
   plan at the nexus v2 cut-over (phase NX1d); `scripts/build-plan-merge.mjs`
   stays only as the clash-settling core `deadlines-merge.mjs` imports. Two
   plots that both add a roadmap row never meet in `plan/README.md`: each
   adds it through its own `plan/pending/` file (phase NX1e).
   `plan/deadlines.md` merges through `scripts/deadlines-merge.mjs`
   (`merge.deadlines.driver`, same registration, and `MERGE_DRIVERS` in
   `scripts/pr-resolve.mjs` for the runner): same-spot Items and Change log lines are all kept (new
   acts stay grouped by milestone, in the order the merge met them), a row
   both sides edited merges cell by cell, a cell changed two ways keeps its
   markers, and a merge that would double an Items row is refused. (The
   driver still handles `## Unscheduled` lines for a file of the dated
   model; the queue has none.)
2. **No `Co-Authored-By:` trailers, no emojis** — in commits, code, or
   content.
3. **The verify gate is non-negotiable.** No `--no-verify`, no
   force-push, no destructive resets. Run the gate **foreground**,
   never backgrounded.
4. **Tests alongside code** — hermetic e2e at the highest public entry
   point; never "add tests later".
5. **The CI gate runs after every push.** A red `verify-*` run on the
   tick's PR: read the log, patch on the branch, push again (≤3
   same-root-cause iterations, then leave it to `pr-autofix`). Red on
   `main` is `ci-autofix`'s.
6. **`AskUserQuestion` only in `/oversight`, and in `/plot`, `/messy`,
   `/vault`, `/lane-creator`, `/pilot`, `/heads-down` or `/pitch` when T is present.**
   `/pilot` and `/heads-down` ask only at their two gates (every question
   before the first launch, the parked ones at the end); their workers
   never ask, they take the default and park it. Every other skill decides, documents the call in
   the commit body or PR, and ships. Since
   THE OPEN GATE (T direct, 2026-08-28 — see `plan/bearings.md`)
   there are no owner-blocked decisions: the loop answers every open
   question itself and files owner-flavored calls to `plan/AUDIT.md`
   as `[loop-call]` residue for after-the-fact review. The retired
   `[needs-user-call]` tag survives only in historical rows.
7. **File the residue.** Any session or tick tasked with substantial
   work that produces direction beyond what it ships — decisions made,
   work discovered, design conclusions, side-findings — files that
   residue into the loop's queues before ending: buildable ideas to
   `plan/CANDIDATES.md`, findings and `[loop-call]`
   decisions to `plan/AUDIT.md`, committed work as spec chunks
   (through `/plot`), observable defects to `plan/CRITIQUE.md` (jot-row format).
   Direction that lives only in a conversation is invisible to the
   loop. File only unshipped direction — not routine work the tick
   already committed, and not chit-chat. When T is present, buildable
   ideas go through `/plot` or `/messy` (rule 8), not a hand-written
   `CANDIDATES` row.
8. **T's buildable direction goes through `/plot` or `/messy`.** When T,
   speaking plainly to any agent (an attended session, `@claude` on
   GitHub, a brainstorm), says they want work the loop should pick up
   ("let's add…", "the loop should build…", "make a phase for…", "queue
   this"), route it through `/plot` (one known task) or `/messy` (a
   loose or many-themed dump) instead of writing a spec, chunk
   or candidate by hand. A direct request runs the skill; an ambiguous
   one is asked first. At the end of a brainstorm or design conversation
   that produced buildable direction, offer it in one question ("Want to
   use `/plot` to turn this into a phase?" or "Want to use `/messy` to
   file this dump?", `AskUserQuestion` per `docs/asking-well.md`) and run
   the one T picks; a no files nothing beyond rule 7's residue. No
   `/march` step, cron, workflow or loop verb ever fires them
   (`scripts/loop-pr.test.mjs`), nor `/pilot` or `/heads-down`, T's
   attended orchestrators.
9. **`Potential Assets/` is a store, never a source (T, 2026-10-19,
   D96).** It holds candidate art, licensed packs and extracted
   reference material. An agent may read it to FIND something and may
   take a copy out of it. Nothing is ever USED from there.
   - **To use an asset, move it out.** Copy it to where it belongs in the
     project — `axiomancer-mobile/assets/images/<surface>/` and so on —
     record it in that directory's `provenance.json`, and let the build
     include it from its new home. An asset still sitting in the trove is
     a candidate, not a shipped asset.
   - **Nothing in the repository may resolve a path into it.** No
     `require`, `import`, `readFileSync`, `join` or glob, in app code,
     mechanics, scripts, config or CI. A tool that genuinely needs the
     library takes its root as an argument (see
     `axiomancer-mobile/scripts/extract-game-icons.mjs`, which takes
     `argv[2]` or `GAME_ICONS_LIBRARY` and has no default) so the repo
     never knows where T keeps it.
   - **It exists only on T's machine.** It is gitignored (`/Potential
     Assets/`) and excluded from the build context (`.easignore`), so a
     clone, a CI runner and a cloud container all have no such
     directory. Code that reads it does not merely violate doctrine — it
     breaks everywhere but T's box.
   - **Licence proof travels with the asset, not the trove.** When art is
     copied out, its licence record is copied into the tree too
     (`docs/licences/`, or beside the asset), because a `provenance.json`
     citing a trove path proves nothing to anyone else.
   - Enforced by `axiomancer-mobile/scripts/potential-assets-sealed.test.mjs`
     (in `assets:check`, so in `verify`): no module resolves a trove path,
     nothing under it is tracked by git, the ignore and build-context
     exclusions are intact, and the build-time tooling allowlist is empty.
