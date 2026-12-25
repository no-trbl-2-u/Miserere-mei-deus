# UX (severity 1-4)

## Delights
- Map move needs TRAVEL HERE confirm: a stray tap does not move (SEEN).
- Load Game greys out with no save (SEEN shots/003).

## Problems
1. Hazard: CONFIRM disc covers part of the right-hand card (Iron Grip). Expected: card fully visible. Sev 3. SEEN shots/*hazard-board*. Fix: move CONFIRM above or beside the fan.
2. Hazard: after dropping a die, APPLY buttons appear; tapping APPLY changed nothing visible (the X die stayed X). Expected: a visible effect or a message. Sev 3. SEEN (screens 0:34 and 0:24; note line 09:0x). GUESS on whether it is a bug.
3. Hazard: a die that matches no card just snaps back, no message. Sev 2. SEEN. Fix: say "no card takes this colour".
4. Hazard: 60 s timer starts with the first rules; no time to learn dice and APPLY. Sev 2. SEEN.
5. Settings TEXT SIZE LARGER: inventory slot cards overlap and clip ("WEAPON" label cut, "Suppliant's Ri..."), map title reads "The Breakwa...". Sev 3. SEEN shots/*menu-bar4*, *map-first*. Fix: wrap, let rows grow.
6. Map panel and quest card cut long text with "..." even at DEFAULT text ("Ann Greave's brot..."). Sev 2. SEEN shots/*map-default-size*.
7. Map: nodes labelled BATTLE (Gallows Crossroads, Field Road, Quay End, Harbour Steps, Bridge Approach, Town Gate) started no fight on arrival, and nothing said why. Sev 2. SEEN log /exploration 08:52-08:58. GUESS: fights are chance-based.
8. Rules glossary ends an entry with "(experimental)": developer wording. Sev 1. SEEN shots/*glossary-first*.
