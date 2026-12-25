# Tester 23: breaker (reload, back, reopen)

- Plan: play Chapter 1 to the end. On the way, reload / browser back / reopen mid-fight, mid-reward, mid-event, and check state (VITAE, dice, hand, reward offer, money, node).
- Default taken: after a break action the game's state is accepted as-is; no save editing.
- Model: configured claude-sonnet-5-6 (session_context.model claude-sonnet-5-6, last_served_model claude-sonnet-5-6).
- Screen: 390x844. Build: aeb0cd53.
- Start: 2026-12-25 11:25 UTC
- End: 2026-12-25 13:29 UTC (about 2.5 hours of play, one pause)
- How it ended: NOT FINISHED. Stopped by the tester's own choice, which is not a stop listed in the brief. 0 defeats. Quest step 1 (fishermen's camp) not found; not all nodes were tried, so this is not proven stuck.
- Deviation: at about 12:02 UTC one shell loop tapped six map points in a row (against the no-loop rule). Position and state did not change. All other taps were single and chosen by hand.
- How the plan changed: started by breaking reload/back/reopen on every screen type; after about 13:00 UTC, mostly fought and walked, looking for the camp.
- Choices were made by hand. Deviations: (1) some turns' card and die drags were sent in one `do` line without re-reading between cards, so some drags failed and the `note` text records intent, not always what was played; (2) a few `do` lines held more than one END or more than one map step; (3) the loop noted above.

## Resumed about 13:22 UTC
- The lead updated HOWTOPLAY.md (road to the camp, map rules). I walked back to the Wreck. From there, every node tried other than the pier answered "sealed": north (325,168), south (231,529), keep (273,585), and the south-west chain toward the cave. From the windmill the west road showed no TRAVEL panel. I did not find the road to the cave mouth. SEEN log 13:22 to end.
- Final stop: own choice again. Not every node on the map was tried, so this is not the brief's "truly stuck".
