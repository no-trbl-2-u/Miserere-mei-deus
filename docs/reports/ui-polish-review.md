# Mobile UI polish review

The title screen sets a clear visual hierarchy with an engraved landscape, the game title and one prominent action. That hierarchy weakens in play. Combat separates related information into competing badges, the character sheet gives decorative frames more space than the figure, and travel gives two different choices equal visual weight.

## Findings from three Terra reviews

| Area | What the baseline shows | What to compare |
| --- | --- | --- |
| Combat | The Quay-Crab is small against the arena. VITAE, intent, Conviction and momentum are spread across separate treatments. The fanned hand truncates card names and hides part of the rules. | Give the foe more of the arena, group its status near its name and test a straight hand with a full-width readout for the selected card. |
| Character and inventory | The character portrait sits inside a heavy frame while three equal gilt stat boxes compete for attention. Inventory repeats the same ornate treatment around five empty slots. | Enlarge the figure, set attributes in one aligned row and use quieter rows for equipment. Reserve elaborate framing for a focal element. |
| Travel and village | The travel fixture opens with a large placeholder figure and gives Move and Stay matching vellum buttons. Village piles small text, bordered rows, miniature cards and a large pinned exit into one scroll. | Give the destination plate the upper screen and make Move visually dominant. In village, improve the readability of counter rows and card details before adding ornament. |
| Navigation and memoir | The parchment dock establishes continuity but carries the same visual weight on nearly every page. Memoir repeats bright section ribbons over much quieter body copy. | Try a flatter dock with one clear selected mark, then compare section labels and body copy at phone scale. |

The three reviewers used repository screenshot fixtures and spot-checked source. The review used checkout `552b5ef7e` and did not include a live playtest. The deck baseline showed the empty state, and the exploration baseline showed an omen, so the review makes no claim about populated deck or map layouts.

## A. The Living Engraving

![Dark engraved combat, character and travel concept screens](ui-polish/living-engraving.png)

This sheet carries the title screen's black-and-silver engraving into play. The enlarged crab and pilgrim hold the eye, and the bridge illustration establishes a destination before the player reaches the decision. The combat fan still clips labels, and bright hatching near type could compromise legibility at phone scale.

## B. The Illuminated Folio

![Light woodcut combat, character and travel concept screens](ui-polish/illuminated-folio.png)

Bone paper, black woodcuts and a vermilion accent carry through all three screens. The straight hand and selected-card readout are easier to parse. The bookmark gives navigation one clear selected state. Repeating the red sun and marginal ornament on every screen would give players fewer quiet moments.

## Direction to test

Use A's engraved environments and larger figures with B's straight hand, readable selected-card text and restrained selection marks. Keep the light folio treatment as an option for the memoir, deck or inventory, where opening a page is part of the interaction. Compare those choices at 390 × 844 using a populated hand, the character sheet and a travel decision before settling on a shared style.

Both images are generated concept studies from the game's screenshot references. The art, rendered text, card details, die faces and gauges are illustrative. This report records the comparison for review.
