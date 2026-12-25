# Bugs
1. Page error: "AbortError: The play() request was interrupted by a call to pause()" (unhandled rejection). SEEN 17 times in log.jsonl (page-error / console-error). Steps: normal play. Expected: none. No visible effect.
2. Level mismatch after the boss: victory card read LEVEL 12, map header then read 15. Steps: beat the Saint, TAKE NOTHING. Expected: same level. Once. SEEN screen read at 13:10 UTC (not saved as shot: shots/088 taken at that screen) and shots/089. GUESS that the card shows only the first level-up stage.
3. Map header VITAE read 158/158 right after a fight whose combat bar showed 145. SEEN shots/016. GUESS: undocumented heal or stale bar.
