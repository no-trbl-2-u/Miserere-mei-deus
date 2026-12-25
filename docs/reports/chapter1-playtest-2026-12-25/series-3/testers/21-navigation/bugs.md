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
