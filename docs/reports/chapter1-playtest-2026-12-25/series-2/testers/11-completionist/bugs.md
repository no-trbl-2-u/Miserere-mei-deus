# Bugs
## 1. Blood for Blood X stepper "+" overlaps APPLY (severity 3)
- Steps: stage Blood for Blood with a die; tap "+" (center 243,418 at 390x844).
- Expected: X goes up. Actual: the card applied at X=1 (DEAL 3) and was spent. APPLY's box (139-251 x 418-445) touches the "+" box (234-252 x 409-427).
- How often: 1/1. SEEN shots/081, log 12:31. No page error.

## 2. Curse card accepts a die (severity 2)
- Steps: stage Barnacle, drag a wild die onto it. Expected: refused. Actual: "APPLY - WILD DIE" offered. 1/1 tried early; a mind die was also accepted in the boss fight. SEEN shots/023. No page error.
