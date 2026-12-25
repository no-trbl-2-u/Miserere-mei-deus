# Bugs
- B1 SEEN shots/022. Steps: in first fight tap a Blow card. Expected: die label on one or two whole words. Actual: "+DIE · ANY/WILD" breaks mid-word ("WIL" / "D") in the narrow left column. Every time.
- B2 SEEN shots/031. Steps: fight Quay-Crab, end turn 1. Expected: enemy status text clear of the intent icon. Actual: "BARNACLE 1 if WARD holds" runs under/over the purple intent circle; both unreadable. Seen on that turn.
- B3 SEEN shots/035. Steps: roll with no usable die. Expected: hint text clear of cards. Actual: "unusable dice are discarded · fresh roll next phase" is printed over the right-hand cards (Barnacle). Every such turn so far (1 of 1).
- B4 SEEN shots/035. "drag a card onto SCRAP for Conviction" shown but no element labelled SCRAP is visible; the sentence is thin grey italic over the enemy art (very low contrast).
- B5 SEEN shots/037. Barnacle curse card zoom reads "no effect" and "This effect — minor for now." Looks like placeholder text; does not say what the card costs you. Expected: a real description of the curse.
- B6 SEEN shots/046. Reward card zoom (Shield Bash) ends with "Defender trial card, Payoff sub-lane." Developer note visible to players.
- B7 SEEN shots/083-085. Steps: Shield Bash is the last card in hand, a gold wild die is live; drag the card up. Expected: card stages with APPLY, die can be added. Actual: it played the free line at once (Guard total 8, gold die unused). 1 of 2 tries with a live wild die (worked in fight 2, shots/053). Third time in fight 6 (mind die live, shots/123-124): pattern is that the LAST card in hand plays free the moment it is dragged up, so no die can be added. Severity 4: loses the card main effect with no undo.
- B8 (label problem, not a lost-data bug) SEEN shots/148,152-155. At the smith, "LET THE COALS DIE" cancels and refunds every purchase with no warning; "TAKE THEM AND GO" is the real exit and opens a clear reckoning. I read the first as "leave" and lost all work once. Fix: "Cancel all" wording plus confirm. Severity 3.
- B9 SEEN shots/157. Book of Deeds "ACTIVE QUEST" tooltip ends "progress lives in player.quests" (code variable name). The FELLED tooltip reads "the entry reads felled or spared, with the name of the foe" (developer description).
- B10 SEEN shots/168. With ghost and banked dice the tray wraps to two rows; the right die is cut at the screen edge and its "GHOST" label hugs the edge; banked labels crowd the cards.
- B11 SEEN shots/174. The staged card APPLY button is overlapped by the momentum icon strip; only the top of the label shows. Repeated tap misses (opened MOMENTUM help) trace to this.
- B7 update: reproduced on purpose in fight 10 (shots/207): Shield Bash+ last card, Mind die live, drag up -> Guard 5 to 11 (free line), die unused, no damage. Dropping the die on the card while still in hand does nothing.

## B12 Smith shows card numbers that differ from combat
- Steps: Walled Manor > Blacksmith > Upgrade a card. Browse Word and Draw the Fever.
- Expected: same numbers as in combat, or "base" stated.
- Actual: Word "VULNERABLE 25% → 26%" (combat card: 60%); Draw the Fever "DEAL 4 → 6" (combat: DEAL 6). Word upgrade reads as +1% for 5 shillings.
- How often: 2 of 2 cards checked. SEEN (log 10:57). Screenshot: shots/290.
