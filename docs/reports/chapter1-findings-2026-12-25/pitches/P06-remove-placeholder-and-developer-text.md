Title: Replace placeholder and developer text the player can read
Summary: The Barnacle card in every first fight reads "This effect - minor for now." and reward cards end with "Defender trial card, Engine sub-lane." Write the Barnacle's real line and hide the design notes.
Kind: bug
Effort: small
Confidence: 95
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/09-cautious/shots/025-bug-barnacle-placeholder-text.webp

Series: S1. Finding: F23.

## Evidence

- Barnacle: 8 of 24 testers (03, 06, 09, 14, 15, 18, 20, 22). [09 shot 025](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/09-cautious/shots/025-bug-barnacle-placeholder-text.webp).
- "trial card, ... sub-lane": 5 testers (07, 11, 14, 20, 22), 3 of 3 cards for tester 22.
- "(experimental)" in the glossary (24); "intensity 10 · 0 turns left" in a status popup (20).

- Update (3100a6d): Barnacle 12 testers, design note 8.

- Update (d5502c6): new strings: raw card id "df-e-09c" in a shop refusal; "progress lives in player.quests" in a journal tooltip; "Your stats unlock nothing here."

- Update (f153c51): cause of the Barnacle line found: a presenter default for cards with no effect clause; the real description exists and is unused.

## The change

1. Barnacle: one true line in the game's voice. If it does nothing but clog the hand, say so, and say how it leaves.
2. Reward card detail: do not render the design note field.
3. Glossary and status popup: drop "(experimental)" and the raw intensity line.

## Risk

None to play. The Barnacle line is game writing: the owner's to word.

## Measure

Count of testers quoting either string: 8 and 5 before, 0 after.

## What would prove it wrong

Nothing short of the strings being intended.
