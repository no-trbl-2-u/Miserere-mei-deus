# Bugs

- B1 (check) reward offer "Crack the Armour" shows VULNERABLE 105% at level 1, heart 7; other vulnerability on screen is 35%. SEEN shots/023-reward1-offers.webp. May be scaling, may be a defect: GUESS.
- B2 (GUESS) hazard: powered Turn the Stones says two rerolls; after APPLY nothing changed on the dice tray (both dice already spent). If rerolls need an unspent die the card does not say so. SEEN shots/065, log ~12:05.
- B3 (sev 2) "previous session crashed — view / copy report" banner on the map after a page reload. Report: `unhandled-rejection: The play() request was interrupted by a call to pause()`. Page errors in log at 12:02:00 and 12:03:16. Steps: play, reload on the map. Expected: no crash banner for an audio race. Seen once as banner; SEEN shots/069.
- B4 (sev 3) reload while the URL is /blacksmith shows only "The forge is cold. Nothing keeps you here." and no button; same for /village after one Back ("No settlement here. Only the road."). Steps: village > Anvil, hone, reload. Expected: a way out. Escaped with browser Back twice (a phone app has no URL, so web only: GUESS). SEEN shots/115, log 12:34.
