# Grey cards and the Barnacle: ChatGPT script

Four paintings, one sheet of six: the three grey cards every run opens with (Blow, Ward, Word), the Barnacle curse a foe puts in your hand, and two spares. Drafted by T's stand-in on 2026-12-21 for spec 325 (chunk 325.2); T runs it, picks, and saves the sheet. Rules: [art-direction.md](art-direction.md); the look of record is the `sheet-<n>-prompt.txt` files beside the four lanes' masters.

## How to run it

1. Start a new chat. Attach three of the shipped lane paintings as style references (for example `axiomancer-mobile/assets/images/cards/df-e-01c.webp`, `bp-e-01n.webp` and one `el-*.webp`) and paste the message below.
2. Save the image as `../grey/sheet-1.png`, then as `sheet-1.webp` (q95), with a `manifest.json` beside it: tiles `grey-strike`, `grey-ward`, `grey-word`, `barnacle`, `null`, `null`. If you prefer a spare, swap its id into the manifest.
3. If a tile has text, a grey background, a Barnacle that does not read at a glance as a curse, or touches a gutter, reply "Redo this sheet: <what is wrong>".

## The message

```
Create six card illustrations that look painted by THE EXACT SAME ARTIST as the three attached card paintings. They are the sole style reference: match their fine ink contours, flat cel-shaded colour planes, restrained washed colour and black ground. Do not use dense cross-hatching, glossy digital concept art or realistic 3D metal.

These are the plainest cards in the game: "no flourish, no colour, no argument". One unnamed pilgrim in a plain undyed grey wool cloak and hood, worn leather and dull iron, the same figure on every tile. The palette is ash grey, bone and dull iron; the only accent is a cold pale light, used sparingly. No lane colours (no blood red, no navy, no ember, no gold).

Layout: one 1536x1024 landscape sheet, 3 columns x 2 rows of equal square tiles separated by flat magenta #FF00FF gutters and border about 16px. Magenta nowhere else. Every tile solid pure black (#000000). Each illustration is small and fully isolated inside the central 60% of the tile, with at least 20% empty black on every side and the bottom 20% totally empty. Nothing touches a tile edge. No text, letters, numbers, runes, borders or frames. Grim, not gory. Light from the top left.

Six actions in reading order:
TOP LEFT Blow: the pilgrim throws one hard, plain punch forward with a bare wrapped fist; no weapon, no effect, just the motion.
TOP MIDDLE Ward: the pilgrim braces behind a raised forearm and a battered plain wooden buckler, feet set, taking a blow that is not shown.
TOP RIGHT Word: the pilgrim points one finger and speaks one word; a faint cold ripple leaves the mouth and finger, nothing else.
BOTTOM LEFT Barnacle: a CURSE card, a dead card that holds a hand slot. It must read at a glance as a curse, not as an ordinary action: a hand clenched and stuck fast under a thick grey crust of dried brine and barnacles, as if the sea had set around it, with a dead, spent, cursed feel (cracked, drained, ominous). Barnacles and shells are allowed here; the curse reading is what matters.
BOTTOM MIDDLE Blow, second take: the same punch seen from the side, the cloak swinging behind it.
BOTTOM RIGHT Ward, second take: the pilgrim turning a blow aside with the buckler's rim.
```
