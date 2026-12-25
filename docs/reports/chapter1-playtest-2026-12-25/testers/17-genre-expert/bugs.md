# Bugs
None confirmed yet. No page errors in log.jsonl so far.

## 1. Twin Mending number differs between screens (minor)
- Steps: take Twin Mending from the fight 1 reward, later open The Deck.
- Expected: same value as the reward card (RADIANCE 7, shot 024).
- Actual: deck list reads "MERCY 4, RADIANCE 6" (shot 041). GUESS: the number depends on a stat. Once.

## 2. Console error on the combat intro
- Steps: open the Coralback intro screen.
- Actual: "AbortError: The play() request was interrupted by a call to pause()" in log.jsonl (audio). No visible effect. Once.
