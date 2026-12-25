Title: Say when a long fight is about to end, and why it ended
Summary: A fight ends in Defeat at round 60 with the player at full VITAE and no word of why. Show the round count late in a long fight and name the cause on the Defeat screen.
Kind: UX
Effort: small
Confidence: 80
Best picture: https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/13-saver/shots/130-saint-defeat-screen.webp

## The evidence

- Finding F48. S3 tester 13 lost to the Saint three times at exactly 60 rounds, twice at 188 of 188 VITAE. [13 shot 130](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/13-saver/shots/130-saint-defeat-screen.webp): Defeat, damage by card, nothing else.
- Code: `combat.engine.ts` line 118 `MAX_PHASES = 60`, line 2131.
- S2 tester 09 (F46) stalled the same boss and stopped before the limit.

## The change

From round 45, show "Round 45 of 60" by the END button. On a defeat by the limit, the Defeat screen says so in one line. No rule changes.

    +-----------------------------+
    |  THE SAINT BENEATH  110/640 |
    |                             |
    |  [hand]                     |
    |           Round 52 of 60    |
    |           [ END ]           |
    +-----------------------------+

## The risk

The fight screen is the owner's design; the words are the owner's to write. A visible clock may read as a new rule.

## Measure before and after

Slow decks at the Saint: how many reach round 60; how many know why they lost (verdict text).

## What would prove it wrong

No human player with a play-built deck reaches round 45.
