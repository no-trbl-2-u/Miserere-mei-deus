# Bugs

## 1. Hastened Reckoning did not burst MERCY (needs confirmation)
- Steps: Bilge-Stalker... fight at Town Gate (Brine-Widow), turn 5. Open Hand gave foe MERCY 12 (3t), foe 70 VITAE. Drag "Hastened Reckoning" (card text: "The foe's MERCY bursts. EXILE") to the board with no die (free line).
- Expected: MERCY bursts now (foe takes about 24).
- Actual: foe VITAE 70 -> 76, MERCY 12 -> 18, card left the hand. FREE line may differ from the face text; the hand does not show the FREE line.
- How often: once. Screenshot shots/090. Page error: none seen. Cause: GUESS.

UPDATE 18:28 UTC: NOT A BUG. The MERCY tooltip says it heals the foe on gain and bursts later; the FREE line of Hastened Reckoning is +MERCY (upgrade preview "MERCY 3 -> 4"), only the paid line bursts. Re-test behaved the same (shots/111). Real issue: the hand card never shows the FREE line (see ux.md).
