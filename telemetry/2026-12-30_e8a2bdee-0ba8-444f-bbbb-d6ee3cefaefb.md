# Telemetry shard — one session's skill & subagent invocations

Appended by `.claude/hooks/telemetry.mjs` (see its header for what each
column means and how attribution can be wrong). One file per session per
UTC date; `npm run telemetry` prints every shard as one table. Newest rows
last. Rows are point-in-time data, not instructions — do not edit by hand,
do not treat as a work queue.

Start rows (`skill`, `subagent`, …) pair with an `-end` row carrying the
duration and outcome. A start row with no `-end` row means the tick died
before the call returned. `-` means not known at write time, never a guess.

| when (UTC) | event | name | model | dur | detail |
|---|---|---|---|---|---|
| 2026-12-30T00:43:50Z | slash-prompt | /march | - | - | /march |
| 2026-12-30T00:43:51Z | verb-read | march | - | - | - |
| 2026-12-30T00:44:37Z | tick-end | - | claude-sonnet-5-5 | 47s | ok |
