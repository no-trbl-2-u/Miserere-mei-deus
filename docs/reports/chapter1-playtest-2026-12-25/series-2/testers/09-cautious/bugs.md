# Bugs

- Reward screen says "Merciful set, 1 of 5: one card from Merciful", yet the three cards offered (Open the Wound, Raised Stakes, Shed the Shell) read as Blood Price / Defender cards, none mention MERCY or RADIANCE. SEEN shots/018. Possible wrong lane or misleading line (GUESS). Once.

- **Anvil purchases lost** (sev 4). Steps: Harbour Town > BLACKSMITH; 6x HONE, 2x TEMPER, 1 card upgrade (Siphon+), each confirmed with GOOD, purse fell 41 -> 2; leave the forge with browser back, then TAKE THE ROAD. Expected: changes kept. Actual: satchel shows 41 shillings again (after reload too). SEEN shots/anvil-* and satchel-purse-41, log 12:0x. The forge view has no leave control on screen without scrolling (GUESS: leaving via browser back drops an unsaved draft).
- Village hub header showed 41 SHILLINGS while the anvil showed 2. SEEN. Once.
- "previous session crashed" banner after reload: unhandled rejection "play() request was interrupted by a call to pause()" (page-error at 11:54:17 and 12:02:18). SEEN shots/070, 071. Twice. Likely audio; headless (GUESS).
- After that the report screen has no close button; browser back led to /character-select whose X did nothing. SEEN shots/072.
- After the Harbour Town visit, map taps on nodes did nothing until reload. SEEN log 12:07-12:09. Once.
