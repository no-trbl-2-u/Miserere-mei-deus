# Bugs

None confirmed yet.

## B1 Map: stale node panel keeps old selection (travelled to the wrong node)
- Steps: tap node A (panel opens), BACK/recenter, tap node B while panel A is open, tap TRAVEL HERE.
- Expected: panel switches to B, or B tap does nothing and travel is clearly A. Actual: travelled into A (Back Lanes hazard) while I aimed for Harbour Town. Frequency: once. SEEN log. GUESS on exact cause (panel not replaced by the tap).
## B2 Hazard: APPLY on a staged card gave no response
- Steps: Back Lanes hazard, stage READ THE WIND, tap APPLY (text and coordinate). Expected: convert effect. Actual: nothing, clock ran. Hand overlap may cover it (GUESS). SEEN log.
## B3 Quest pays a weapon already owned and worn (duplicate Siphoning Blade)
- Steps: beat the Wrecker (elite drops Siphoning Blade, wear it), then arrive at the Lighthouse (quest step 2).
- Expected: a different weapon. Actual: "PAYMENT FOR THE BREAKWATER: Siphoning Blade", screen says wearing it takes off Siphoning Blade. SEEN shots/149.
## B4 "previous session crashed" banner after a plain reload
- Steps: play, then reload. Expected: no banner. Actual: banner "previous session crashed"; report says unhandled-rejection "The play() request was interrupted by a call to pause()" (audio). Page errors recurred about 4 times during play (log.jsonl). Sound not judged. SEEN log.
## B5 Browser back from the crash report lands on character select; its X does nothing
- Steps: open the crash banner report, press browser back. Expected: back to map. Actual: /character-select; tapping X stays there. Fix found: close and reopen the browser, CONTINUE. Frequency: once. SEEN log. Web-only (GUESS: not reachable on phone app).
## B6 (suspected) Drawn road west from the start windmill leads to nodes that answer "No road reaches this from where you stand"
- Steps: stand at the start windmill (quest "The Paid Key" active), look west: a road line runs from the windmill to the keep gate node; tap each dot on it (zoom 0.5 and 1.0). Expected: a panel for the neighbour, or a reason it is shut. Actual: no panel on the near dots, "No road..." on others; cannot walk west. GUESS whether sealed by design. SEEN log 18:14-18:20.
