# Bugs

## Note: deck view after reward shows Grace Called Due as MERCY 8, its reward card said MERCY 9 (sev 2, shots/030 deck view vs shots/021). SEEN.

## Barnacle junk cards: playing one with APPLY (heart die) leaves it in hand; hand fills with them and no SCRAP target exists (sev 3). Coralback fight 8. shots/ (fight8).

## Barnacle card text is placeholder: "This effect - minor for now." and "utility" (sev 3, SEEN card detail, fight 8)

## B2 Fight cannot be won: hand fills with Barnacle cards (sev 4) SEEN
Steps: fight Coralback (Upper Town, level 3), play normally, play out or keep cards until foe adds Barnacles. Expected: a way to clear them or draw. Actual: Barnacles return to hand after APPLY (free or die), hand grows 5, 6, 7, no new cards drawn (draw pile stays 14), no SCRAP target on screen although the hint says "drag a card onto SCRAP", no flee. Only END remains.
How often: once so far. Screenshots: shots/*fight8-five-barnacles, *fight8-six-barnacles. No page error seen.
Follow-up: reload left the save intact; the same foe returned at its intro (full VITAE) with ENTER COMBAT / WITHDRAW. The softlocked fight ended at 90/170 VITAE, foe 26.

## B3 "previous session crashed" banner after a reload (sev 2) SEEN
The report is only an audio error: "The play() request was interrupted by a call to pause()". This page error also fires often during normal play (see log.jsonl). Screenshot shots/078-reload-crash-banner.webp.
