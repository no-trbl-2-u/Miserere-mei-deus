# Bugs
None confirmed yet.

1. Staged-card drop zone stops working when the dice tray wraps to two rows (6 dice). Steps: fight with banked dice, 6 dice shown in two rows, drag a hand card up to mid-screen. Expected: it stages. Actual: nothing until dragged much higher (above y 200 at 390x844). Seen once, fight 10. SEEN shots "fight10-cards-stuck". Driver drag; GUESS for a finger. No page error.

2. Audio "play() was interrupted by pause()" unhandled rejection is reported as a session crash. Steps: play normally (fights and map), then reload. Expected: no banner. Actual: "previous session crashed - view / copy report" on the map; the report is the AbortError. How often: 24 page-error log lines this session; banner after the one reload. SEEN shots/159-160, log.jsonl page-error lines. Sev 2.
3. Exploration and inventory keep stray card text in the page under the bottom nav ("Crimson Pact ...", "Spells 3 Raised Stakes"). SEEN see output; not visible in shots. Sev 1.
4. The crash report page has no close or back control; browser Back went to the New Game "Who walks" screen, where the X does nothing. Steps: tap the crash banner, press Back, reload. Expected: return to map. Actual: New Game screen; only closing the browser and Load Game got me back (save intact). Once. SEEN shots/160-162. GUESS: phone users have no browser Back.

## 5. A claimed hazard was offered again after closing the app (seen once)
- Steps: finish Manor Road hazard, CLAIM AND LEAVE (10:37:50), walk the map, app/browser process killed (10:38), reopen, LOAD GAME, JOURNEY ON.
- Expected: map at the manor road, hazard done. Actual: the hazard intro again; played twice.
- How often: once of 1 forced kill. GUESS: the save was not written or flushed after the claim. Evidence: log.jsonl 10:37:50 to 10:39:12, shots/186-187 and hazard4 replay shot.
