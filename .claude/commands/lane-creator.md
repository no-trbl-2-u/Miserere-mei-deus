---
description: Run the lane-creator v1 flow with T for one card family (a new lane) — find the step the family is on from its ledger, run that step (Session 0, slot pitches, the ballot, the verdicts, the sims, the revisions, the trial-set /plot), land it as a plan PR and stop at T's next turn. Attended only; never fired by the loop.
---

You are running the lane-creator flow with T. Read `docs/lane-creator.md` end
to end first: it is the single source of truth for the eleven steps, the rules a
lane meets and how colours are split after T picks (D102, D110). Then read the newest
family's ledger as a worked example (`plan/ballots/rehearsal-elementalist.md`,
and `rehearsal-blood-price.md` when a step's shape is unclear) and
`plan/ballots/README.md` for the ballot kit. This command is attended
only; no loop verb, cron or workflow fires it.

Argument handling:
- no argument → list every family ledger in `plan/ballots/` with the step
  it is on (below, "Where a family is"), then ask T which to work on or
  whether to start a new one.
- `new` → step 1 for a new family.
- `<family>` → resume that family (`plan/ballots/rehearsal-<family>.md`)
  at the step it is on.
- `<family> <step number>` → run that step for that family, after checking
  the steps before it are done; if one is not, say which and stop.

## Where a family is

Read from the ledger and the ballot index, never from memory:

| The ledger has | The family is on |
|---|---|
| no file | step 1 |
| `## Session 0`, no `## Sub-lane pitches` | step 2 |
| pitches T approved, no `rehearsal-<family>.ballot.html` | step 3 |
| a ballot whose `BALLOTS` entry (`plan/ballots/index.html`) is `open` | step 4, or step 5 once D1 holds a `final` row for it |
| `## Verdicts` complete, the entry `closed`, no sims section | step 6 |
| sims numbers, no `## Revisions` (or T's revisions still open) | step 7 |
| revisions settled, no trial-set `plot` PR | step 8 |
| a merged trial-set plot | step 9 is the loop's; nothing to run |

Say the step back to T in one line before doing anything.

## The steps

1. **Session 0 (with T).** Check the gate first: the previous family is
   measured (`docs/reports/measured/latest.md` carries its columns); if not,
   say so and ask whether to go on anyway. Then ask, in batches of at most
   four (`AskUserQuestion`, `docs/asking-well.md`): the one-line fantasy, the
   sub-lane shape (Payoff / Engine / Misc, about ten each, unless T rules
   otherwise), the mechanics or elements and their roles, the keywords the
   family needs and T's rulings on how they work, and how the family pairs
   with the lanes that exist. If T says anything about the lane's relics, weapon, armor or icon, record it for
   step 3; do not ask for it. Record T's answers in T's words in a new ledger,
   `## Session 0 — rulings (T, <date>)`, with an `### Open` list for what T
   left unsettled. Never invent a ruling; a gap is an Open line.
2. **Slot pitches (session drafts, T approves).** Ten slot roles per
   sub-lane, plain text, one job each, under `## Sub-lane pitches`; two slots per
   sub-lane are typed Spell (`docs/lane-creator.md` "Spells"). Show T
   the thirty and ask for approval or edits; record "approved (T, <date>)".
3. **The ballot (session).** Three candidates per slot, ninety in all, on
   the ballot shell per `plan/ballots/README.md` "Adding the next
   ballot": the data file (no `job` or colour on any candidate, D110), the
   kit tag and the `BALLOTS` entry. Every
   line clears the scrap floor, every Global opens on a trigger from the
   closed set (`docs/card-spec.md` §15), and no line prints a cap ("max n",
   "max +n", "capped"): T calls out a cap when one is wanted (T, 2026-10-26). Each sub-lane
   carries two Spell candidates, each FREE as-is and PAID a huge impact (a bigger kind of
   effect, about three times the numbers, or both, never "for the rest of combat") ending "EXILE." on the line
   (`docs/lane-creator.md` "Spells", T, 2026-10-29). Run `node --test
   scripts/ballot-kit.test.mjs`; it must pass. Land it as the plan PR (below)
   and send T the branch preview link for the ballot.
   The ballot turns on the second box (`LIKED_BOX = true` in the shell, `plan/ballots/README.md`
   "Adding the next ballot" 4): "liked, not chosen" on each candidate and a short why beside a keep.
   The drafting also reads `docs/lane-creator-drafting.md`, after the rules above, and
   `plan/ballots/card-reserve.md` (generated, never edited): where a reserved card fits a slot's job it may stand
   as one of the slot's candidates, as it is or reworked to this family's rulings, under a fresh id like any
   candidate; it is ballot material only and reaches the game as a keep on this ballot (D88, D99).
   **The rest of the lane is on the same ballot, every time** (`docs/lane-creator.md` "The whole lane on one ballot",
   T, 2026-12-26: "All of this should be included every time I ask for a card lane ballot"): the Relics tab (3 relics,
   5 signature effects each), the Weapon + armor tab (5 of each), the Icon tab (5 drawn signs), the art the repo
   already holds that could fit each piece, and the image prompt box. Fill the shell's `LANE_*` and `PICTURES` data;
   the kit test fails an open lane ballot that lacks any of it. Look at every picture and every icon you offer before
   you land it.
4. **The vote (T, on the phone).** Nothing to run. Tell T the ballot id and
   link, and stop.
5. **The verdicts (session).** Read the newest `final` row for the ballot id
   (the D1 query tool on `miserere`, table `ballot_verdicts`, or `GET
   /v1/ballot-verdicts?ballot=<id>&status=final`); a `draft` row is never a
   verdict. Never ask T to paste. Write `## Verdicts` (keepers per slot, T's
   slot notes and general note; the relics, weapon, armor, icon and picture lines
   too, as T sent them), then set the `BALLOTS` entry
   `closed`. Then regenerate the reserve, `node scripts/skill-tune/card-reserve.mjs`, and commit
   `plan/ballots/card-reserve.md` with the ledger. If no `final` row exists yet, say so and stop.
   **The image prompt.** When the `G-00` line says yes, write it now, in this sitting: the prompt that makes 30 images,
   6 of each kept relic, weapon and armor, into `art-department/masters/items/prompts/<family>.md` from the template
   in `docs/lane-image-prompt.md`, and paste it to T in the reply. When it says no, write none.
   A relic, weapon, armor or icon slot T cut is redrawn before step 8: five fresh pitches, put to T at step 7.
   Then run `node scripts/skill-tune/status.mjs`: when the card target shows new slots, run a card tuning round
   (spec 191) and have T rule on it before the next family's step 3. The ruling is the `## Ruling` section of the
   round's `plan/ballots/tuning/card-*-<date>.md` file, and it carries one `- Ballots seen: <ids>` line naming every
   voted card ballot the round read, A/B ballots included: `status.mjs` stops on a ruling without it, and a ballot
   left off the line counts as new in every later round.
6. **The sims (session).** Simulate the kept cards against the Act 1 fights
   on a `sandbox/<family>-sims` branch, as `sandbox/elementalist-sims` did,
   and write the numbers and what they suggest into the ledger. A
   measurement, not a gate; the sandbox is never merged.
7. **The revisions (with T).** Put the sims' findings and every Open line
   to T in batches: cuts, additions and number changes, the open keyword
   math, names (content T approves, D99; the three relics, their skills, the weapon and the armor get theirs here too),
   the test deck, and any relic, weapon, armor or icon still without a keep.
   Propose each kept lane card's colour, split evenly within each
   sub-lane (`docs/lane-creator.md` "Colours after the picks"), and let T
   edit it. Record each ruling under `## Revisions` in T's words.
8. **The trial set.** Run `/plot` (`skills/plot.md`) for the removable trial
   set: its own library file, one `TRIAL_SETS` line, its lane and test deck,
   and any engine work its keywords need. The same plot carries the kept relics, weapon, armor and icon, or the lane
   ships half a set: the relics and their signatures (`Items/relic.library.ts`, `Combat/combat.signature.ts`), the gear
   and its lane (`Items/equipment.library.ts`, `EQUIPMENT_LANE`), the icon (`components/icons/lane-signs.ts`), and
   the pictures: the ones T ticked, or T's sheets from the image prompt. The plot opens its own `plot` PR;
   T merges it and the loop builds it.
9. **Measured.** The loop's (the trial set joins the measured-truth report).
   Nothing to run here.
10. **The health pass (with T), for a live family** (`/lane-creator <family> 10`).
    Read the FREE-line floor report (spec 323's 323.2 builds it; regenerate it
    with `npm run free-lines -w axiomancer-mechanics` if it is older than the
    family's file; until it exists, read the family's FREE lines by hand), the family's
    measured columns, and the `card-usage` report (`npm run api`) when it has
    rows. Show T the family's flagged cards and ask which to rework. For each
    picked card draft three different ideas for its FREE line only, under step
    3's rules; PAID, name and colour stay. Put them on a small ballot as in
    step 3, then run steps 4 and 5 for it, writing `## Health pass (<date>)`
    in the family's ledger. End in T's `/plot` of the build.
11. **A pair bridge (with T)** (`/lane-creator bridge <a> <b>`). Steps 1 to 8
    for a pair of live families, in a ledger
    `plan/ballots/rehearsal-bridge-<a>-<b>.md`: Session 0 asks which keywords
    meet and what a card that wants both families does; ten slot pitches,
    thirty candidates. The trial set lists each kept card in both lanes.

## Landing

Steps 1-3, 5, 6 and 7 write only the ledger, the ballot files and, when T asked for it, the image prompt. Each sitting
lands as one plan PR from a fresh branch off `origin/main`,
`plan/<family>-<step slug>` (for example `plan/elementalist-ballot`), titled
`plan: <Family> — <what this sitting did>`, labelled `area:cards`,
`review:plan-only`, `risk:low`. It is not a `plot` PR, so it does not wait on
T (D101). Step 8's PR is `/plot`'s. Each plan PR's body ends with the
`Retro:` line, as `/plot`'s does: run the Retro first (`skills/march.lanes.md`,
the "Retro" note) and say how it went there.

Close every sitting in two or three lines: the step done, the PR, and what is
waiting on T next (the vote, a ruling, a merge).

Hard rules:
- Never builds: no code, no tests, no library card. Cards enter the game only
  through step 8's plot.
- T's rulings are recorded in T's words; the session never fills a gap with
  its own ruling.
- One family per run. A family's ledger is the only record of where it is.
- No emojis, no attribution trailers in commits (AGENTS.md rule 2).

Argument: $ARGUMENTS
