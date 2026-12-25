Title: Make the map say where the quest is and which roads are open
Summary: The first tester ended the run lost: the quest line is cut off, nothing marks where it leads, and open and shut nodes look alike. Mark the quest's next node on the map, mark the nodes one step away, and give every shut node a reason like the Far Bank already has.
Kind: UX
Effort: medium
Confidence: 95
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/239-map-stuck-keep-road.webp

Series: S1. Findings: F16, F10.

## Evidence

- [shot 239](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/c467e8e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/239-map-stuck-keep-road.webp) and [shot 235](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/c467e8e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/235-map-after-wreck.webp): tracker text cut off ("Ann Greave's brot..."), no pointer, no difference between reachable and unreachable nodes.
- [log.jsonl](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/c467e8e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/log.jsonl) 08:39:30 to 08:45:07 UTC: about 60 map taps, then `note "stop: stuck, no road to the keep opens"`.
- [verdict.md](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/c467e8e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/verdict.md): clarity 4/10; "where I would have quit"; top change 1.
- [shot 238](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/c467e8e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/238-map-far-bank-shut.webp): the model to copy. A shut road that names its reason and its quest.
- One tester so far. Pitched because the run ended on it.

- Update (b715c81): tester 19 confirms the cut-off tracker and 28 px node targets ([19 shot 015](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/19-small-phone/shots/015-map-zoomed-out.webp), [19 ux.md 1, 3](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/19-small-phone/ux.md)). The same picture shows adjacent nodes already have a thin gold ring: item 2 below becomes "make the existing ring readable", not "add one".

- Update (097f0a8): now 10 testers on the map's silence (F10): a tap on a far node does nothing (05, 09, 11, 14), no legend (11, 15, 18, 20, 21), and the navigation specialist asks for exactly item 1: "no marker, no direction, no place name" (21).

- Update (d5502c6): F16 corrected: the road past the Wreck is open (04 and 10 reached the camp), so tester 01 missed it. That makes the case for marking the quest node stronger, not weaker. Add two small things: a visited neighbour should not travel on one tap without at least an undo (F40, 9 testers), and the "The Saint Beneath" card should say why it offers only LEAVE (F39).

- Update (7d625a3): the refusal cards ("The Saint Beneath", "The Paid Key") offer only LEAVE in story voice; four testers could not tell their state. One plain line would do: "You need the keep key. The lighthouse keeper has it."

- Update (e3080e8): six testers were turned away at the lighthouse or the keep gate for a key and none knows where to get what the keeper wants. The quest card needs one plain line naming the next place.

- Update (39c81b0): now the most important pitch for finishing the chapter: nobody has the key after 4.5 hours. Three concrete fixes from the leaks in F16: (1) when the Wreck is cleared, change the errand line to point at the sea cave ("Her men went in by the sea door"); (2) call the place by one name: the quest says "dark tower", the node says "The Lighthouse"; (3) a card for a later step says where the earlier one is ("The fishermen at the camp know who was paid it").

- Update (f153c51): one tester now has the key (04, level 8, 15 fights); 19 of 24 are still on step 1.

- Update (2b15864): five runs ended stuck on step 1 and four verdicts put "show where to go" first (07, 12, 16, 18). The chain itself works: 04 reached the boss door.

- Update (4dd810e): final S1: 19 of 24 verdicts name this in their top three; 18 of 24 never left step 1. Adjustment A3 for series 2 tests the cheapest part (two quest lines).

- Update (8bb90a7): S2 early: two plain clauses in the quest text put 5 of 12 past step 1 in 50 minutes against 2 of 12.

- Update (2965330): S2, 1 h 45 min: the gap between halves closed (6 of 12 against 7 of 12 past step 1). The two text lines help early; the sealed-road message and the missing marker still lose testers in both halves.

- Update (75b64d9): S3: with the route in the quest line and the turn-in place named, 22 of 24 finish, yet 23 of 24 still put finding the way in their top three. Words are not enough; the map has to show the target and the roads.

## The change

1. Quest node glows or carries a pennant; if off screen, an arrow at the screen edge points to it.
2. Nodes one step from the pilgrim get a bright ring; all others are dimmed.
3. Tapping any other node opens the same small panel as the Far Bank: "Not yet: reach X first" or "Held by: <fight or hazard>".
4. The tracker wraps to two lines instead of cutting the sentence.

```
+----------------------------------+
|  o----(O)====[*]        <- [*] quest node, glowing
|        ^ you   |                 ( )     <- ringed: one step away
|   .  .  .               <- dim: not reachable yet
|                    =>   <- edge arrow when the quest node is off screen
+----------------------------------+
| The Boat on the Rocks            |
| Find the men of the boat that    |
| did not come in.                 |
+----------------------------------+
```

## Risk

A pointer can flatten exploration into following an arrow. Keep it to the main chain and let side roads stay unmarked. The map plate art is busy; a ring must read against it.

## Measure

Per tester: dead map taps (taps on /exploration that change nothing) and minutes between map stops, from log.jsonl; how many testers end "stuck". Tester 01: about 60 dead taps at the end, 1 of 1 stuck.

## What would prove it wrong

Testers 02 to 24 (who have zoom) reach the camp and the keep without wandering, and none names the map in their top three changes.
