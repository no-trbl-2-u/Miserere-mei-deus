# UX

| # | screen | expected | happened | sev | shot | fix |
|---|---|---|---|---|---|---|
| 1 | fight | signature asks or shows what it does | one tap on the round icon cast The Open Hand (ate 4 Conviction, healed foe 57 to 64) | 3 | 037 | show text and confirm |
| 2 | fight | unplayable Curse says so | Barnacle stages with APPLY FREE; APPLY silently returns it | 2 | 039, 040 | no APPLY; "cannot be played" line |
| 3 | prelude/victory | double tap is absorbed | taps fall through to the next screen | 3 | 021, 050 | input lock ~300ms on screen change |
| 4 | victory | TAKE CARD visible | below the fold; must scroll | 2 | 046, 049 | pin buttons |
| 5 | fight card popup | "ANY/WILD" on one line | wraps as ANY/WIL D | 1 | 021 | widen label |
| 6 | bottom nav | icons named | six icons, no labels; one (third) does nothing from character tab | 2 | 013 | labels |
| 7 | WARD gloss | duration clear | says "0 turns left" while WARD is up (SEEN log, long press) | 1 | - | hide turns for WARD |

Liked: miss die refused on a card; staged card swaps cleanly; "no die matches your hand" line.
