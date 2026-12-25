# Bugs

1. Placeholder text on Barnacle card ("utility", "This effect — minor for now."). Steps: fight Quay-Crab, turn 4, tap Barnacle. Seen once. shots/036. No page error.
2. Card numbers differ between Deck screen (Blow "Deal 5 VITAE.") and combat card ("DEAL 3"). Steps: new game, open Deck; then open the card in first fight. shots/012, 024. No page error.

# Text notes (quoted)
- Title: "Your road begins on the coast, at a windmill above the breakwater, where a woman waits in the door."
- Intro page 8: "Ann Greave says, You are going down. Am I wrong. I am not." No quote marks, no question mark; took two reads to see who is speaking.
- Intro page 9: "No one. So it is you." Good.
- Gallows page 3: "thirty one" should be "thirty-one". "those yet upon the heath" reads oddly after "Their shadows did not lie down with them."
- Character select: "Fumbling Squire trying to hold the line". Missing full stop; comic tone clashes with the psalm and the intro. The same hero is called "The Chosen".
- Leech tooltip: "...the other side heals it, so race a LEECH on you." Unclear.
- Tone: Draw the Fever art is bright anime; every other card and scene is dark engraving. shots/026.
- Victory 2 text: "A small blow is enough. It spent its life climbing toward a fire, and carried one on its back the whole way, and that one never warmed it either." Very good.
- Field cutscene: "Between the grey fields lie the old who walked out..." "Between the fields lie the old" is hard to parse (the old people, dead?).
- Quay cutscene: "One man on the quay goes on mending as you pass, and the rest will not look at him. They split his share the week he drowned. He has not noticed." Excellent. Net-Mender victory: "It takes very little. Most of him went the night the water reached the third stair..." Good.
- Level-up screen: the list scrolls only in the top half; COMMIT is hidden below the fold while the lower half is empty. No scroll hint. shots/061, shots of bug ascend-clipped. Sev 3 (I could not see how to confirm).
- Bridge dialogue has no quotation marks: "Sit, sit. You want across." ... "He says, While he sits in that house the chain stays drawn, and I would not cross if I were you, and I am not, thank God." Hard to tell where speech ends.
- Delight: "I cannot be bought. I have been bought already and the man was prompt."
- Hazard back lanes text: "no lamp hangs at any corner, for a lamp is owed for." and "The shutters stay closed whatever you call out." Good. "Your stats unlock nothing here." reads as a debug message.
- Lighthouse Path cutscene: "Holds the road to Lighthouse" (broken sentence). shots/108.
- Good: "The charts inland still show a light on this head, and strange ships steer for it onto the reef." / "It is no darker tonight than any night since the lamp came down the stair."
- False crash report. Steps: play (audio), then reload. Banner "previous session crashed — view / copy report"; report "THE PREVIOUS CHRONICLE'S TEAR" shows only "The play() request was interrupted by a call to pause()". Seen once after reload; the AbortError itself is logged several times (log 10:15, 10:16, 10:17). shots/137, 138.
- Crash-report "close" lands on New Game "Who walks" (/character-select), and its X does nothing. Only closing and reopening the app escaped; save was intact. Sev 4 risk (player may think the run is lost or overwrite it). shots/139.
- Wrong victory text. Quay-Crab at The South Fork shows "...for the gallows has stood idle longer than anyone remembers..." (the Gallows Crossroads text, same as fight 1). shots: fight12 victory. Seen 2 of 2 Quay-Crab kills. Sev 2.
- Scar not cleared by rest. Steps: fail Clifftop Chapel hazard ("SCARRED: -5 MAX VITAE UNTIL YOU REST"; max 206 -> 201), later REST at Walled Manor (6 shillings). Expected: max 206. Actual: "VITAE is full", 201/201 (map shows 201/201). Seen once. shots/180, 181. Sev 3.
