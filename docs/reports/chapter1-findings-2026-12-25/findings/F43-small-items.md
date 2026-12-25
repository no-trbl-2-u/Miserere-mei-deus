# F43: Small items seen once or twice

- Series: S1
- Confidence: 20 to 60 each; none pitched.
- Severity: 1 to 2 (one rated 3)
- Testers and items:
  - Shop carousels ignore a swipe; only a tap on the side item moves them (03, 12, 18, 19). May be the web driver. 55.
  - Shop card removal is one tap, no confirm (20). 50.
  - Blood for Blood: the X picker starts at 1 and needs 11 taps to reach 12; once dealt less than its text (17). 60 / 20.
  - "DISCARD 2" on Cracking Swing discards without a choice (11). 40; may be design.
  - River Bridge dialogue has no quotation marks (18).
  - Fight summary with "Best card" shows only on the mercy screen (18); praised where seen (22).
- Proof: ux.md and bugs.md of [11](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/11-completionist/bugs.md), [17](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/17-genre-expert/bugs.md), [18](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/18-reads-everything/bugs.md), [20](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/20-readability/bugs.md).
- Update (7d625a3): shop removal is one tap: 22 lost Draw the Fever and 5 shillings ([22 shot 118](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/7d625a3/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/shots/118-shop-remove-list.webp): "Tap the card to remove it."). Blood for Blood: 03 paid X=1 by default and "dealt about 4 where 36 was possible". Upgrade picker: unlabelled circles; 18 upgraded the wrong card. Shop cards have no detail view and gear no comparison with what is worn (11, 15, 17, 22). Inn rest repeats by stepping out and back (13: three rests, +40 each). A die drop that fails leaves the card on APPLY FREE (07 three times, 24).
- Update (e3080e8): more: REST acts on a tap that fell through a cutscene (09); the X picker buttons are 18 px (19); writing slips: "Holds the road to Lighthouse" (18), The Glass-Boy drawn as an old woman in a red hood (18); forge spend apparently undone by browser Back (16, suspected).
- Update (39c81b0): Blood for Blood under its text, third sighting (17: X=15, foe 104 to 75 where 45 is implied; confidence 35). Dove dead at 8 Conviction (24, a still; confidence 30).
- Update (f153c51): the lighthouse step pays a Siphoning Blade to a player already wearing one (04; the reward is fixed, confidence 95). Wrong victory text: a Quay-Crab at the South Fork shows the Gallows Crossroads lines (18, 2 of 2). A beaten elite node offers ELITE BATTLE again on the way back (20, confidence 40). Weight of Grace+ shows no changed number (17).
- Update (2b15864): a map drag went browser-back to New Game (11, once, web); a rest may not clear a scar (18; 03 and 19 say it does); Word to Word+ is VULNERABLE 25% to 26% (08).
- Update (4dd810e): two more say a rest left a scar in place (14, 18).
- Against it: single sightings.
