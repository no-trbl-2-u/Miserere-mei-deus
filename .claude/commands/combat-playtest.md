---
description: T plays the Act 1 survivors fight by fight and gives two verdicts each (winnable? dangerous?); the command preps the fixture links and the measured numbers per fight on a one-screen sheet, then writes T's verdicts to a report. Attended only; never fired by the loop. Report-only.
---

# /combat-playtest

Two questions only T's play can answer, per fight: **is it winnable**, and
**is it dangerous**. Nothing else is asked here. How hard Chapter 1 is in
numbers (win rates, run length, where runs end) is the sim report's
(`docs/reports/sim/latest.md`) and the measured-truth report's
(`docs/reports/measured/latest.md`). This command reads them and never
recomputes them. The engine matrix stays as it is
(`npm run combat-playtest -w axiomancer-mechanics`); this command does not run it.

Attended only: T is at the keyboard and plays. No loop verb, cron or workflow
fires it. It changes no game data, constant or test.

Argument: `$ARGUMENTS` (optional: a base URL for the links, such as
`http://192.168.1.20:8081` to play on the phone's browser; default
`http://localhost:8081`).

## 1. The sheet

1. If no web build is running, start one for T in the background:
   `npx expo start --web` in `axiomancer-mobile` (a dev build, so fixture links
   work; a static export only honours them with dev tools forced on). For the
   phone, T opens the same links in the phone's browser on the same network,
   with the machine's LAN address as the base URL.
2. Print the sheet:
   `node scripts/combat-playtest.mjs sheet --base-url=<url>`.
   Show it to T as it is. It lists, for each foe in the Act 1 ledger, the
   fight where the new-run deck (grey, stats even, grey pair worn) gets
   closest to death, plus every door. Each row carries the level, the
   new-run cell and the measured cell closest to death (win rate /
   lowest-VITAE p10, with the report's commit), and an `open` link that
   stands T on the node at the level a full clear brings and opens the fight.
3. Say the two stamps (measured truth, sim) in one line. If either report is
   missing, say "not measured" for it and go on.

## 2. T plays

T plays as many fights as T wants, in any order, and replies with one line
per fight: `<#> <winnable y/n/?> <dangerous y/n/?> [note]`. Take the lines
as T gives them; do not ask follow-ups. A fight with no line is "not played".

## 3. The report

1. Write T's lines verbatim to a scratch file and run
   `node scripts/combat-playtest.mjs record --verdicts=<file>`. It reads the
   rows the last `sheet` run saved, so do not print a new sheet between T's
   play and this step.
   A bad line (no such fight, a verdict that is not y, n or ?) is refused
   with its line number: show T the error and the line, take the corrected
   line, run it again.
2. It writes `axiomancer-mechanics/docs/reports/combat-playtest/<date>.md`
   (a second sitting the same day gets `-2`): the sheet's fights with T's two
   verdicts beside the numbers.
3. Land the report on a fresh branch off `origin/main`
   (`chore/combat-playtest-<date>`) as one PR titled
   `chore: combat playtest <date>`, labelled `loop:pr`, `size:S`, `area:loop`
   and `review:plan-only` (as `/critique` lands its report); its body is the
   report's summary line and the `Retro:` line.
4. Close in two lines: how many fights were played, and any fight T called
   not winnable or not dangerous. If T wants something done about one,
   offer `/plot` (AGENTS.md rule 8); never tune here.
