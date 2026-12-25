# UX
1. [sev 2] Map: tapping a node you cannot reach seems to do nothing; the reason shows only briefly inside the quest bar at the bottom. Expected: message at the node or a lasting toast. SEEN shots/015-node-west-instant.webp. Fix: show the reason next to the node.
2. [sev 2] Map: a road line appears to join the windmill to the green node to the west, but no road reaches it. SEEN shots/010-map-centred.webp, 015. Fix: draw only usable roads from the current node differently. (Cause is a GUESS.)
3. [sev 3] Combat: releasing a card high on the board spends a die and plays the PAID line without APPLY. Expected: stage only. SEEN shots/024-fight1-t4b.webp (Word landed as 35% for 2 turns after one drag; log.jsonl). Fix: always stage; play only on APPLY.

## Delights
- Victory line with its own story text (shots/030).
- "No die matches your hand" prompt is clear (shots/022).
4. [sev 2] Combat, Blood for Blood: the SACRIFICE stepper defaults to 1 and sits small under the card; APPLY spent the card at X=1 (DEAL 3). Expected: default to max, or a clear prompt. SEEN shots/125-fight7-b4b.webp. Fix: default to max affordable or highlight the stepper.
5. [sev 3] Blacksmith (web): the browser Back button silently discards every upgrade and hone and refunds; the keep button "TAKE THEM AND GO" is below the fold under the fold and "LET THE COALS DIE" sits next to it. SEEN shots/144, log 17:35-17:38 (shillings 91 then 117). Fix: keep button pinned; confirm on leave.
6. [delight] The potion confirm shows VITAE before and after.
7. [sev 2] Hazard: APPLY locks a card even if the die drag missed (no die on it). Expected: warn or allow undo. SEEN log 18:06 (River meadow), Unbroken Oath locked at 0/0. Fix: undo until CONFIRM.
8. [sev 3] Hazard: dragging a die onto a staged card often fails silently (driver), and APPLY then locks the card unpowered. SEEN River meadow and Manor road, log 18:06-18:14. Touch behaviour not judged.
9. [sev 4] Map: the western road (to the keep) is drawn starting at the windmill but is reachable only from the Gallows Crossroads. From the windmill every west node answers "No road reaches this". Cost this run a long detour through town (about 25 minutes, GUESS). SEEN shots 014, 015, 038, 148; log 18:05-18:20. Fix: draw the road from the Gallows, clear of the windmill.
