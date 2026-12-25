# Bugs

(Earlier entries about unresponsive map nodes are withdrawn or under recheck: a "No road reaches this from where you stand" toast appears at the bottom and is short; my driver waits were too long to read it.)

1. Audio play() rejection reported as a crash on reload.
   - Steps: play several screens with cutscenes, then reload the page.
   - Expected: normal map. Actual: red banner "previous session crashed"; report: "The play() request was interrupted by a call to pause()" (unhandled-rejection).
   - How often: rejection logged 3 times (17:03, 17:07, 17:11 UTC; log.jsonl ~696, 826, 961); banner after next reload.
   - Shots: 076, 077. Page error: AbortError.

2. Same opening hand and dice across fights (Brine-Widow, Quay-Crab, Coralback: shots 114, 129, 135). Expected a fresh shuffle. GUESS: rng state restored after page reload (log shows rng-state-restored); I reloaded often to recentre the map.
