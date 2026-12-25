# Bugs

## B1 Card rules text left drawn over the map/character screens
- Steps: finish a fight where Rose Wrap was in play; return to map; open character tab.
- Expected: no card text on those screens.
- Actual: "Rose Wrap ... lose 3 VITAE, THORNS 3" line and foe names (Net-Mender, Coralback, Quay-Crab) drawn below the map and character sheet. SEEN shots 028, 032.
- Frequency: after fights 3 and 4. Page error: none seen.

## B2 Smith upgrade shown as done but not kept
- Steps: Harbour Town > BLACKSMITH > UPGRADE A CARD > Rose Wrap > hold HOLD > "UPGRADED: Rose Wrap -> Rose Wrap+" (shot village-upgraded) > GOOD > browser Back to the hub.
- Expected: deck shows Rose Wrap+ (THORNS 4), purse -5.
- Actual: deck shows Rose Wrap THORNS 3 (shot 058), purse not charged.
- Note: I left the forge with browser Back, not an in-game button; that may be the cause (GUESS). Once seen. No page error seen.
- Follow-up: the rest-site upgrade of the same card persisted (Rose Wrap+, shot rest-upgraded). Supports the Back-button cause for B2 (GUESS).

## B3 Lighthouse arrival: no weapon seen
- Steps: reach The Lighthouse with step 2 active (shot lighthouse-payout, satchel-tab).
- Expected (docs/game-model.md, HOWTOPLAY): keep key and a weapon paid on arrival.
- Actual: payout screen lists +20 XP and Mirror Brooch (reads as the next step's reward); satchel holds 3 gear (grey pair and ring), no new weapon, SEALED 0. Once seen. Cause unknown.

## B4 BLACKSMITH button does nothing on a second village visit
- Steps: second visit to Harbour Town (walk back in), rest, shop (remove a card), tap BLACKSMITH three times.
- Expected: the Anvil opens.
- Actual: hub stays; no page error logged (shot village-forge-dead). Once seen.

## B5 BLACKSMITH button does nothing (Walled Manor, first visit)
Steps: Walled Manor village > tap BLACKSMITH (also after using the shop and rest). Expected: smith screen. Actual: nothing happens, no message. How often: 3 taps, 3 failures (also B4, Harbour Town second visit). shots/088. No page error seen.

## B6 Crash report after page reload: unhandled audio rejection
Steps: play past Walled Manor, reload the page. Expected: normal load. Actual: banner "previous session crashed"; report = unhandled-rejection "The play() request was interrupted by a call to pause()". Log shows it recurring. How often: seen once (one reload). shots/092, 093. Not a map fault: my earlier taps before the reload were on a non-adjacent node (my misread).

## B7 Browser Back/close on New Game screen does not return to the game
Steps: on the crash report press browser Back > "NEW GAME / WHO WALKS" opens; tap the X. Expected: previous screen. Actual: nothing; browser Forward was needed. How often: 1. GUESS only reachable by browser history on web.

## B8 Map ignores node taps after a long session (second time); reload fixes it
Steps: after the boss, tap adjacent visited nodes on the map (tried 8+). Expected: move. Actual: nothing; only some taps moved. Reload, then the same tap moved at once. Crash banner appeared again after reload. How often: 2 (B6 case too). shots/118. GUESS the earlier "non-adjacent node" reading in B6 was wrong for part of it.

Frequency update B8: reload confirmed to fix it twice, both after the boss. The B6 occurrence may have been my tapping a non-adjacent node.
