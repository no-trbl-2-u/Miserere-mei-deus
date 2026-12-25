# Bugs

- Reward screen says "Merciful set, 1 of 5: one card from Merciful", yet the three cards offered (Open the Wound, Raised Stakes, Shed the Shell) read as Blood Price / Defender cards, none mention MERCY or RADIANCE. SEEN shots/018. Possible wrong lane or misleading line (GUESS). Once.

- **Anvil purchases silently dropped** (sev 3). Forge changes are a draft until TAKE THEM AND GO at the bottom of the scroll; each purchase already shows a GOOD dialog and lowers the purse. Leaving with browser back discards all (6 HONE, 2 TEMPER, 1 upgrade, 39 shillings shown spent then restored). SEEN log 12:0x, shots anvil-*. Fix: commit on each purchase, or pin the exit buttons and warn on back.
- Village hub header showed 41 SHILLINGS while the anvil showed 2. SEEN. Once.
- "previous session crashed" banner after reload: unhandled rejection "play() request was interrupted by a call to pause()" (page-error at 11:54:17 and 12:02:18). SEEN shots/070, 071. Twice. Likely audio; headless (GUESS).
- After that the report screen has no close button; browser back led to /character-select whose X did nothing. SEEN shots/072.
- After leaving Harbour Town the map ignores taps on every node until a reload (sev 3). SEEN log 12:07 and 12:12. Twice.
