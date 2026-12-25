# Bugs
## 1. Sideways swipe drops the opening cutscene
- Steps: new game, on the first cutscene (panel 2 of 9) drag from 30,400 to 360,420.
- Expected: nothing, or next panel. Actual: cutscene gone, map shown, panels 3-9 unseen. Same swipe on the title screen left a white page (browser back); forward restored it.
- How often: 1/1 cutscene, 1/1 title. GUESS: browser history back, a web-build artifact; Android back gesture may do the same.
- Screenshot: shots/*world-first* (before), *map-first* (after). Page errors: none seen.
## 2. Double tap WITHDRAW taps through to the tab bar
- Steps: enemy intro (Coralback), double tap WITHDRAW at 195,791.
- Expected: back to map. Actual: withdrew, then the second tap hit the tab under it and opened Inventory.
- How often: 1/1. SEEN shots/*after-withdraw*, log 09:0x. Page errors: none.
## 3. Junk card "Barnacle" shows placeholder text
- Steps: Coralback fight, turn 2, tap the Barnacle card.
- Expected: a real rules line. Actual: face reads "utility"; die line reads "This effect — minor for now."
- How often: 1/1. SEEN shots/*barnacle*. Page errors: none.
## 4. Double tap ENTER COMBAT taps through into a card inspect
- Steps: enemy intro, double tap ENTER COMBAT (195,730).
- Actual: fight opens with the Word card inspector already open. SEEN shots/*doubletap-opened-card*. 1/1.
## 5. Dragging a die onto a staged card sometimes does nothing
- Steps: stage a card, drag a die (600-800 ms) onto it.
- Expected: APPLY shows the die. Actual: APPLY stays "FREE". Failed 3 of about 15 drags; a slower retry works. GUESS: may be drive timing.
- SEEN log 09:0x-09:1x (APPLY · FREE after die drag).
## 6. Ascend screen: COMMIT hidden below a short scroll area
- Steps: level 2, Pilgrim tab, ASCEND.
- Expected: COMMIT visible. Actual: content is clipped at about y 575, about 200 px of black below it, COMMIT only appears after scrolling inside the upper area. No scroll cue.
- How often: 2/2. SEEN shots/*commit-invisible*. Page errors: none.
## 7. False "previous session crashed" banner; page error on every fight start
- Steps: fight anything, later reload.
- Expected: no banner. Actual: "previous session crashed — view / copy report"; the report is an unhandled rejection "The play() request was interrupted by a call to pause()".
- Page error: AbortError same text, at each fight start seen (log 08:58:14, 08:59:25, 09:10:31). SEEN shots/*crash-banner*, *crash-report*.
