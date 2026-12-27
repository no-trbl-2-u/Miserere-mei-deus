# The lane image prompt

One prompt that makes a new lane's 30 item pictures: 6 variations of each of its 5 worn pieces (three relics, the
weapon, the armor). T asks for it with the "Write me an image prompt" box on the lane's ballot, and step 5 of
`/lane-creator` fills this template into `art-department/masters/items/prompts/<family>.md`
(`docs/lane-creator.md` "The image prompt").

## How to fill it

1. Copy everything under "The template" into the family's file. Leave no `<...>` behind.
2. The five pieces come from the pitches T kept: the slot's kind of thing, the "Looks like" line, and what the piece
   does, in a few plain words. T's notes on a slot, and the note on the prompt box, win over the pitch.
3. A piece whose slot T cut waits for its redraw: leave its sheet out, change the counts, say so
   above the prompt, and add the sheet after the redraw.
4. The six variations are six different shapes or builds of the same object, not six colours of one shape.
5. Read it once as the picture maker would: no game words (VITAE, GUARD, Conviction), no lane name to write on a
   sheet, no artist's name.

## The template

````md
# <Family>: the item picture prompt

Attach `sheet-a-cool-silver.png` and `sheet-d-ivory-lavender.png` from `art-department/masters/items/`, then paste:

```
Make item pictures for a dark fantasy game. The two attached sheets show the look to match: fine dark ink outlines,
hand-painted metal, stone, wood and cloth, soft shading, light from the top left. Match their drawing and finish. Do not
copy any item on them.

Make 5 images, one after another, 30 pictures in all. If you can only make one image at a time, make image 1, then
wait for me to say "next".

Every image is one sheet, 1536 x 1024, with 6 variations of ONE item in an even grid, 3 across and 2 down:
- one whole item in the middle of each cell, filling no more than three quarters of it, with clear empty space all round
- 6 truly different designs: change the outline and the build, not only the colour
- a fully transparent background, with no floor, shadow, glow, frame, grid line, label, letter or number
- each item must still read at 20 pixels on a near-black panel: a bold outline, and a light edge on anything dark
- no people, no hands

The five items belong together, as one set: <the lane's fantasy in one plain sentence>. They share <two or three
materials or motifs>, with <one accent colour> used sparingly.

Image 1: <a ring>. <What it looks like.> It suggests <what it does, in plain words>.
Image 2: <a brooch>. <...>
Image 3: <a belt>. <...>
Image 4: <the weapon>. <...>
Image 5: <the armor>. <...>
```

Save them as `<family>-relic-1.png`, `<family>-relic-2.png`, `<family>-relic-3.png`, `<family>-weapon.png` and
`<family>-armor.png` in `art-department/masters/items/`, and say which of the six you want on each, counting from the
top left.
````

The pictures that ship are cut from the sheets, resized to 256 px and recorded in
`axiomancer-mobile/assets/images/items/provenance.json` by the build, never by this step.
