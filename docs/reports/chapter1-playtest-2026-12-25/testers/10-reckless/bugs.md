# Bugs

## B1 "previous session crashed" banner from an audio error [sev 2]
- Steps: play normally (maps with cutscene/victory transitions), reload the page.
- Expected: no crash notice; nothing visibly broke.
- Actual: banner "previous session crashed - view / copy report". Report: unhandled-rejection "The play() request was interrupted by a call to pause()". SEEN shots/071, 072.
- How often: the console error fired 3+ times in ~25 min (log.jsonl 09:01:12, 09:05:58, 09:09:15).
- Page error: AbortError: The play() request was interrupted by a call to pause().

## B2 Map: avatar fades out and nodes stop responding [sev 2, cause GUESS]
- Steps: zoom (pinch 0.4), drag, tap several nodes, recentre.
- Actual: avatar faint, taps on neighbours do nothing until reload. SEEN shots/070. How often: once.

## B3 Crash report screen has no close button; browser Back lands on New Game "Who Walks" [sev 2]
- Steps: tap the crash banner, then Back.
- Actual: character creation screen over a running game. SEEN after shots/072.

## B4 Elite The Half-Taken gives no XP [sev 3, or GUESS: intentional]
- Steps: note XP on South Fork victory ("62 XP to level 5"), then beat The Half-Taken.
- Expected: XP rises. Actual: victory screen lists Shillings +24 only, still "62 XP to level 5". SEEN shots/122, shots/reward half-taken-xp.

## Correction to B2
Probably not a bug (GUESS): later tests showed taps on non-adjacent nodes do nothing silently. Treat as ux #11.
