# UX (severity 1-4)

1. **Character select** | Expected: long-press or tap the relic (Suppliant's Ring) to read it. Happened: nothing. Sev 2. shots/005. Fix: relic text on tap/hold. SEEN.
2. **Fight board, no usable die** | Expected: releasing a dragged card stages it (as with a die), so I can read APPLY / SCRAP. Happened: card plays at once on release; my drag of Rose Wrap (a Global that costs 3 VITAE per turn) was played unintentionally. Sev 3. log.jsonl 2026-12-25 ~16:5x, fight 1. Fix: always stage first, or require APPLY for cards with a cost. SEEN.

## Delights
- Prologue and place text are strong; every node reads like a story.
- Tapping a keyword (LEECH, THORNS) opens a gloss in the deck screen.
3. **Fight board, SCRAP** | The hint says "drag a card onto SCRAP for Conviction" but no SCRAP target is visible on the board while no card is held; my drags to the discard pile (no effect) and to the Conviction pill (played the card) failed. Sev 3. shots/018 area, log.jsonl fight 1 turn 2. Fix: draw a labelled SCRAP zone. SEEN.
4. **Momentum wheel** | After mind (Word), heart (Siphon on gold die), body (Fever on red die) the wheel showed two lit nodes and no surge. The icons alone do not say which colours counted. Sev 2. Fix: name the colours, say why it reset. SEEN (cause GUESS).
5. **Card detail after reward** | Reward screen says "Merciful set", but Brimming's long-press detail footer says "Blood Price trial card, Misc sub-lane". Sev 2. shots/025. Fix: footer should name the set the screen names. SEEN.

## More delights
- Long-press a reward card shows FREE and PAID lines and keyword glosses; excellent for a reader. Not discoverable: nothing says long-press. (Sev 2.)
6. **Cards overlap in hand** | Dragging from a card's listed middle often picked up its neighbour (Blow instead of Word, Rose Wrap instead of Draw the Fever). Sev 2 (web/driver; touch may differ). log.jsonl fights 1-2. Fix: fan less, or raise the pressed card before drag. SEEN.
7. **Momentum** (more) | Grey `any` cards seem not to advance the wheel; nothing on screen says so. Sev 2. GUESS on cause, SEEN effect (Word on blue die, no surge).
8. **VULNERABLE stacks** | Words stack (35% then 49%, 70%) with no on-screen note that they add up. Sev 1. Fix: show "stacks" in the gloss. SEEN.

## Delight
- TANGLE message ("tangled, the next cards cannot use their FREE line, pay with a die") told me exactly what to do.
- Spare summary shows damage by card: great for a reader.
9. **Hazard, die drop** | A die dragged to the card's staged position did not attach twice when other cards shifted; no feedback, the die stays in tray. Time lost under a 60 s clock. Sev 2. shots/048. SEEN (driver drag, touch may differ).

## Delight
- Hazard: rules card before the clock; 27/27 with 16 s to spare felt great. Meter and FORCE/ESCAPE split are clear.
10. **VULNERABLE uncapped** | Reached 280% in one fight; the badge shows a bare "280" with no unit. Sev 2. Fix: show +280% and say what it applies to. SEEN.
11. **Reward below fold** | On the card reward screen TAKE NOTHING / TAKE CARD can sit below the fold after a card is tapped, with no scroll cue. Sev 2. SEEN (log).
12. **Map: quest has no marker** | No pin, arrow or path to the quest place; the quest card tap opens the memoir, not the map. I explored several dead ends before finding the Moored Ship. Sev 3. shots/054, 055. Fix: mark the next quest node or direction on the map. SEEN.
13. **Map: taps do nothing** | Tapping a node that is not adjacent gives no message in this build (brief mentions "This path is sealed"; I never saw it). Sev 2. SEEN.
14. **Upgrade needs a hold** | Button says HOLD; a tap does nothing and no progress hint. Sev 1. shots/063.
15. **Word upgrade** | VULNERABLE 25% -> 26% for an upgrade is nearly nothing; reading it felt like a trap. Sev 2.
16. **Momentum panel opens by accident** | The APPLY button's position moves as the board grows; a tap just below the staged card hits the momentum ⓘ and opens its full-screen panel. Sev 2. SEEN (log).
17. **Conviction gloss** | Says it is banked "from unspent dice and overflow"; the how-to and hints say scrap and special faces. Sev 2. SEEN.
18. **After upgrade it drops me on the Memoir** | Elite upgrade flow ends on the Book of Deeds instead of the map. Sev 1. SEEN.
19. **Treasure buttons** | Two buttons both labelled TAKE; the section headings (TAKE A CARD / TAKE THE GOODS) are what differ. I tapped the second-listed one and got the card, not the goods. Sev 2. SEEN. Fix: "TAKE CARD" / "TAKE SHILLINGS".
20. **Hazard dice** | Die dropped on Read the Wind dimmed, tapping APPLY changed no meter; die dropped on Iron Grip did nothing and gave no message (colour mismatch: GUESS). The 60s clock ran while I worked it out. Sev 3. shots/104, log 18:10. Fix: say why a die is refused; pause the clock on first use.
- Delight: dropping a wrong die on Rose Wrap printed "only a HEART ... can pay for Rose Wrap". Do the same in the hazard screen (item 20).
21. **Upgrade preview numbers** | Preview says Crack the Armour VULNERABLE 75% -> 105%, the card in combat read 240%. Base vs scaled is not labelled. Sev 2. SEEN shots/109.
22. **Hand card hides the FREE line** | Hastened Reckoning face reads "The foe's MERCY bursts"; playing it free instead healed the foe (+6, MERCY +6). I filed it as a bug before reading the MERCY tooltip. Sev 3. shots/090, shots/111. Fix: print both lines, or "FREE: MERCY 3" on the card.
23. **Spare summary has no XP line** | 1 XP short of level 6, spared the Glass-Boy, level still 5 and no XP shown. Whether mercy pays no XP is GUESS. Sev 2. SEEN screen after shots/112.
- Delight: the spare text ("late to a dark tower whose glass still wants sweeping"). Best line so far.
24. **Hazard 0% at 15/19 Force** | Escape needed only 1; Haul's powered line (-3) left it negative and the whole result read "0% OF THE GOAL". Rules screen does not say a negative second meter zeroes everything. Sev 3. SEEN shots/117.
25. **Hazard staged cards** | Dragging a staged card back down does nothing; only a tap returns it. No hint. Sev 2. SEEN log 18:39.
26. **Unusable die, no reason** | Hazard dice dropped on a non-matching card just stay; no line says which colour the card takes. Sev 3. SEEN shots/104, 121, 123.
- Delight: Read the Wind turning a blank die into a CONJURED wild die, visible as a new die.
27. **Where am I on the map** | The marker sits between roads; the west road starts at the crossroads, not at my node, and looked like it left from me. The refusal toast ("No road reaches this from where you stand") covers the errand card for a moment. Sev 2. SEEN shots/132, 133. Fix: highlight reachable nodes.
- Delight: Half-Taken death text ("the set of spoons on the shelf is one short") pays off the christening spoon on the causeway.
28. **No ending** | After the last turn-in the map returns with "walk the roads". Nothing says Chapter 1 is over or what comes next. Sev 3. SEEN shots/145, 146. Fix: chapter-complete screen.
29. **Level on the victory screen** | Boss reward showed LEVEL 12, the map right after showed 14. Possibly the counter still animating (GUESS). Sev 1. shots/140, 141.
- Delight: the Barnacle text says exactly how to remove it.
- Delight: boss arrival, six screens, "a thief come down his stair in wet boots".
