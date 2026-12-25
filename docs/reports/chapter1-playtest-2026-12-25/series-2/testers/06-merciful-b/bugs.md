# Bugs

## B1 APPLY button faded and overlapped
- Steps: in Coralback fight, stage Word or Blow (no SCRAP used yet), drag a die onto it.
- Expected: solid APPLY button under the card.
- Actual: APPLY drawn faded, partly behind the card art and the hint text "drag a card onto SCRAP for Conviction". Tap at the spot still works.
- How often: 2 of 2 this fight. shots/020, 021. Page error: none seen.

## B2 "previous session crashed" banner after back+reload
- Steps: on the map, browser back (went to character select), then reload.
- Expected: clean load. Actual: yellow banner "previous session crashed"; report: unhandled-rejection "The play() request was interrupted by a call to pause()". Save intact (Continue worked). Once. shots/078, 079.

## B3 save rolled back after the browser process was killed
- Steps: win a fight, travel to a rest node; session worker restarts (browser killed, not closed); start again, Continue.
- Actual: save is from before the last fight (Cliff Crossroads prelude shown again). One fight and one move lost. Once, 13:23 UTC. SEEN log.jsonl.
- GUESS: harness kill before web storage flushed; not necessarily a game bug.
