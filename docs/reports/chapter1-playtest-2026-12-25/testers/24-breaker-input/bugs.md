# Bugs
## 1. Sideways swipe drops the opening cutscene
- Steps: new game, on the first cutscene (panel 2 of 9) drag from 30,400 to 360,420.
- Expected: nothing, or next panel. Actual: cutscene gone, map shown, panels 3-9 unseen. Same swipe on the title screen left a white page (browser back); forward restored it.
- How often: 1/1 cutscene, 1/1 title. GUESS: browser history back, a web-build artifact; Android back gesture may do the same.
- Screenshot: shots/*world-first* (before), *map-first* (after). Page errors: none seen.
