# Bugs

(Earlier entries about unresponsive map nodes are withdrawn or under recheck: a "No road reaches this from where you stand" toast appears at the bottom and is short; my driver waits were too long to read it.)

1. Audio play() rejection reported as a crash on reload.
   - Steps: play several screens with cutscenes, then reload the page.
   - Expected: normal map. Actual: red banner "previous session crashed"; report: "The play() request was interrupted by a call to pause()" (unhandled-rejection).
   - How often: rejection logged 3 times (17:03, 17:07, 17:11 UTC; log.jsonl ~696, 826, 961); banner after next reload.
   - Shots: 076, 077. Page error: AbortError.

2. Same opening hand and dice across fights (Brine-Widow, Quay-Crab, Coralback: shots 114, 129, 135). Expected a fresh shuffle. GUESS: rng state restored after page reload (log shows rng-state-restored); I reloaded often to recentre the map.

## The west black road looks reachable from the windmill but is only walkable from the Gallows side (map reads as broken)
- Steps: quest "The Paid Key" active, standing at the windmill, tap any node on the black road drawn leading from the windmill toward the keep. Then walk to the Gallows Crossroads and tap the same road's node.
- Expected: the road drawn from the windmill is the road you walk.
- Actual: windmill taps give "No road reaches this from where you stand"; from the Gallows the node is adjacent. The road line passes under the windmill, so it reads as starting there. Found after ~15 minutes of walking. Frequency: 6 of 6 taps. SEEN (log 18:36-18:45); GUESS that the lines overlap.

## Card drags are ignored for a few seconds after a momentum surge
- Steps: in the Half-Taken fight, after a surge / ghost die, drag a card up right away.
- Expected: card stages. Actual: nothing happens until ~3-4 s later; taps on the die in between work. Happened 3 times. SEEN (log 18:45). GUESS: animation swallows input.
