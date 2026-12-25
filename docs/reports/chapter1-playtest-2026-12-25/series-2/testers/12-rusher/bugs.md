# Bugs
## HOLD on the upgrade screen clicks through to the quest log (severity 2)
Steps: after an elite win, UPGRADE INSTEAD, press and hold HOLD (about 2 s), release. Expected: back on the map. Actual: the memoir (/memoir) opens; the release lands on the quest tracker under the button. 2 of 2 elite upgrades. Log ~12:05 and ~12:55 UTC. Screenshot shots/091-reward-upgrade2.webp. No page error seen.
## Village shop purse shows the pre-smith total after smith work is discarded
See ux.md (blacksmith). Not a bug if LET THE COALS DIE means discard.
## Audio AbortError on the map (severity 1)
"The play() request was interrupted by a call to pause()" as page-error and unhandled rejection, 18 pairs in log.jsonl (first 11:38:10 UTC). Steps: move on the map. Expected: no error. No visible effect seen. No screenshot (nothing on screen). Headless browser may contribute (GUESS).
## Road drawn through an unrelated node
See ux.md, Map severity 4. shots/107-map-windmill-close.webp.
