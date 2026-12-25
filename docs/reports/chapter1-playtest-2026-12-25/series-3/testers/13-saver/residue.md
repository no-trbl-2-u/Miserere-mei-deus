# Residue (tester 13, not filed elsewhere in this folder)

- SEEN: "drag a card onto SCRAP for Conviction" is shown, but I found no SCRAP target (tried the discard pile and the hint line; each staged the card or did nothing). Conviction stayed 0, so no relic was ever pressed. log.jsonl about 18:52-18:55.
- SEEN: the satchel USE button opens a confirm dialog with the heal amount; its text is missing from the driver's `see` output (shots/131-potion-confirm.webp). Testers reading text only would think USE did nothing.
- SEEN once, cause unknown: a tap on the quest panel at (195,707) opened the Book of Deeds instead of the map location. GUESS: the panel was not on screen at that moment.
- Harness: `tap "APPLY · "` with no staged card errors and aborts the rest of the `do` command, so planned END taps were skipped. Count rounds from the END taps in log.jsonl, not from commands sent.
- Harness: after such an abort, `/tmp/look-4700.png` is stale until the next `look`.
