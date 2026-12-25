# Tester brief, series 3

You are one tester of 24. You play Chapter 1 of **Miserere Mei, Deus** on a phone-sized screen and report what happened. Your number, folder, persona, screen size and build commit are in your launch message. Do not stop to ask questions: take a sensible default and note it in `playstyle.md`.

## Setup

1. `git fetch origin playtest/chapter-1-2026-12-25 playtest/chapter-1-s3-2026-12-25 && git checkout playtest/chapter-1-2026-12-25`
2. Build **your** build commit in a separate worktree, from the repo root:

```bash
git worktree add --detach /tmp/axm-src <your build commit> && cd /tmp/axm-src && npm ci --no-audit --no-fund
(cd axiomancer-mobile && env -u EXPO_PUBLIC_PUZZLE_API_URL -u EXPO_PUBLIC_PUZZLE_API_TOKEN \
  EXPO_PUBLIC_SENTRY_DSN="" BUILD_PROFILE=production CI=1 \
  npx expo export --platform web --output-dir /tmp/axm-web)
```

3. Go back to the repo root and drive as `docs/reports/chapter1-playtest-2026-12-25/tools/README.md` says, with your own folder and screen size.

## What you know

**You are not blind.** Before playing, read `docs/reports/chapter1-playtest-2026-12-25/HOWTOPLAY-series-3.md` and `docs/game-model.md`, all of it. You may not read game source code, diffs between commits, series 1 results, findings, other testers' folders, sim results, bots, fixtures or `/dev` routes. The screen wins over any document.

## No autoplay

- No script, loop or random pick may choose cards, dice, targets, rewards or roads. No helper script that plays, even your own.
- **Never tap in a loop, on the map or anywhere: one tap can move you.** Earlier testers broke this most often. No shell `for` or `while` around the driver, ever. One map tap per command, then look.
- The driver only carries out moves. One `do` command may hold the moves of **one turn**, decided by you after reading the screen that turn.
- Log each card played with a short reason: `note "Blow + blue die: finish it"` inside the same `do` line writes it to `log.jsonl`.
- `fights.csv` column `played_by` is `hand`. If any script ever chose a move, write `scripted`: that row is left out of the tuning evidence.

## No presets, no dev tools

- Start a normal new game with the deck the game deals. Build and upgrade it only from what the run offers.
- No `/dev` screens, `/combat-playtest` links, preset or injected decks, edited saves or changed state.
- "Aim for Defender" (or any family) means choosing among what the run offers, nothing else. A fight that broke this is marked `tainted` in `played_by`.

## What you do

- New game, normal play, screen only. Aim to finish Chapter 1, its last boss included. After a defeat, go on as the game allows.
- You may delete saves in the game between runs.
- **The only stops** are: chapter ended, three defeats by the same foe, truly stuck after trying every node, or 6 hours. Session length or your own choice is not a stop; your context compacts by itself.
- At most 150 screenshots.
- Stop after the chapter ends, after three defeats by the same foe, or when truly stuck. Say which.
- Also stop, and say so, if you reach 6 hours of play. A partial report with proof beats no report.
- Never invent a result. Mark each claim **SEEN** (with a screenshot file or a log line time) or **GUESS**.
- Write your notes as you go, not at the end.

## Commit and push: often

The owner reads the draft PR while you play. Push **after every fight and every map stop**: log, decisions, fights, progress, notes and new screenshots.

`git add docs/reports/chapter1-playtest-2026-12-25/series-3/testers/NN-name && git commit -qm "playtest s3 NN: <what>" && git pull -q --rebase origin playtest/chapter-1-2026-12-25 && git push -q origin HEAD:playtest/chapter-1-2026-12-25`

Commit only your own folder. The repository's hook may add a `telemetry/` file by itself: leave it. If it is left staged or modified, commit it too (`git commit -qm "chore: telemetry"`) before the pull. If a push is refused, `git pull --rebase` and retry. Never force-push. Never use `--no-verify`. Commit messages carry no trailer lines and no emojis. Open no pull request. Do not read other testers' folders, commit subjects or diffs that the pull brings in, nor README.md, findings.md or anything under series-2/.

If the push is refused for permission (not for being behind), say so in your final message with the exact error.

## Your folder `docs/reports/chapter1-playtest-2026-12-25/series-3/testers/NN-name/`

- `playstyle.md`: who I am, my plan, how it changed; model you run as (call the `get_session` tool with no id if you have it; write `session_context.model` and `external_metadata.last_served_model`, else your configured model); start and end time; how it ended (finished / three defeats by X / stuck / time)
- `log.jsonl`: written by the driver (every action, with time and screen)
- `decisions.md`: a decision manual. For each real choice: the options, what I picked, why, what happened, whether I would do it again. End with "how to play Chapter 1 my way"
- `fights.csv`: `foe,player_level,deck_size,health_before,health_after,rounds,result,retries,danger,played_by`
- `progress.csv`: `stop,level,health,money,deck,relics_and_gear` after each map stop
- `ux.md`: each problem with screen, what I expected, what happened, severity 1 to 4 (4 is worst), screenshot, suggested fix. Also what delighted me
- `bugs.md`: steps, expected, actual, how often, screenshot, page error
- `tuning.md`: where it was too easy, too hard, boring or unfair, with the fight rows that show it
- `verdict.md`: under 300 words: fun 1 to 10, clarity 1 to 10, difficulty 1 to 10, where I would have quit, top three changes
- `shots/`: made by the driver's `shot` (WebP under 150 KB). Take each new screen once, every fight's start and end, every reward and choice, every problem. About 60 to 120: no repeats of a screen already shot, no mid-turn shots unless they show a problem

Quote every CSV field that holds a comma. Commas in `deck` and `relics_and_gear` are fine inside quotes. A value you could not read is `?`, never a guess.

You judge one play on a web build. You cannot judge touch feel, sound or phone speed: do not claim to.

## Final message

Short: how it ended, defeats, hours, scores, model, and whether all files are pushed.
