# UX

1. (sev 2) Combat: card detail popup close X sits on top of END button (bottom right). A second tap on the same spot ends the turn. SEEN log 11:26:07-11:26:17. Fix: move X or block taps for a moment.
2. (sev 2) Combat: overlapping hand cards: a drag picks up a neighbouring card (staged Draw the Fever / Barnacle instead of Siphon). SEEN shots none, log 11:26-11:30. Fix: wider hit separation or raise touched card.
3. (sev 2) Combat: X-like circle on staged card does not unstage; dragging the card down does. SEEN log ~11:29. Fix: make it unstage.
4. (sev 1) Reward screen: TAKE CARD / TAKE NOTHING below the fold (64px scroll) after a card is tapped. SEEN log 11:35:43. Fix: keep buttons pinned.
5. (sev 2) Map header showed VITAE 158/158 right after a fight that ended at 145 (Quay-Crab, Crane Quay); combat bar had shown 145. Either full heal after fights (undocumented) or stale bar. SEEN shots/016. Fix: state the heal if intended.
6. (sev 3) Hazard puzzle: 60s clock, rules card first. Cards in the fanned hand overlap, so a drag often stages the neighbour (Turn the Stones instead of Iron Grip); unstaging takes a tap on the staged card. SEEN log ~11:57. Fix: less overlap or bigger drag target.
7. (sev 1) Upgrade screen: button reads HOLD; a tap does nothing and no hint appears. SEEN log ~12:00. Fix: show a fill ring or "press and hold".
8. (sev 3) Hazard: die must be dropped on a staged card; APPLY button also sits there, and the die tray label area (y437) is not the draggable die. Staging, die attach and APPLY take three actions inside a 60s clock. SEEN shots/hazard-backlanes. Fix: auto-apply on die drop, or pause clock while dragging.
