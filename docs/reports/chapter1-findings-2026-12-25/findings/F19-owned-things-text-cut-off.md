# F19: Inventory and deck cut off the text that says what your things do

- Series: S1
- Where: Inventory (worn slots), Deck list, map quest tracker.
- What happens: worn gear reads "First DEAL +2 - Special: +2 ...", "First GUARD: GUARD 2 - Gold die...", "grants The Open H...". The slot labels WEAPON, ARMOR, RELIC sit on the frame border. The gear grid starts at the bottom edge with only icon tops above the nav bar. The deck list shows only the with-die numbers of a card; without a die the card is much weaker and the list does not say so. Tapping an item opens "Unequip?" with no read-only view. The quest tracker cuts its sentence (also F16).
- Testers: 6 of 24 (S1: 18, 19, 20, 22, 24, and 20 again on new screens).
- Severity: 3
- Confidence: 75
- Proof: [19 shot 011](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/19-small-phone/shots/011-sheet-inventory.webp) (three cut-off gear lines, labels on the border, grid clipped by the nav bar); [19 shot 015](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/19-small-phone/shots/015-map-zoomed-out.webp) (tracker "Ann Greave..."); [19 ux.md 3-8](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/19-small-phone/ux.md); [22 ux.md 1, 4, 5, 6](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/ux.md).
- Update (097f0a8): with Settings TEXT SIZE LARGER the inventory slots overlap and clip and the map title reads "The Breakwa..." (24). "+DIE · ANY/WILD" breaks mid-word in the card detail ("WIL / D": 18, 19, 20, 22; visible in [09 shot 025](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/09-cautious/shots/025-bug-barnacle-placeholder-text.webp)).
- Update (3100a6d): tester 20 adds a tiny level and VITAE line on the encounter preview and tiny level-up captions.
- Against it: full text is one tap away in most places (deck card detail, journal). Tester 22 praised the deck's grouping and the side-by-side die versions. 360 wide is the small end of phones.
