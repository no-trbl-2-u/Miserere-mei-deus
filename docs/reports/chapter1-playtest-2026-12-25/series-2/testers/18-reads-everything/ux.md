# UX
| sev | screen | expected | happened | shot | fix |
|---|---|---|---|---|---|
| 3 | combat vs deck list | one number per card | deck list says Blow "Deal 5 VITAE", combat face says "DEAL 3" (stat scaling unexplained) | 011, 019 | show scaled value in both |
| 2 | combat card | face shows real damage | FREE Blow face "Deal 1", dealt 3 (Opening Blade first DEAL +2); VULNERABLE not shown either | 020 | preview effective damage |
| 3 | Barnacle curse | plain rules text | card face reads ": utility" (placeholder); detail shows "COMMON"; rules sit in the "+DIE - ANY/WILD" row though it cannot be played | barnacle | write face text, hide rarity and die rows |
| 2 | combat | APPLY and info button apart | the momentum (i) button moves to where APPLY was (y~381-396); mis-tap opens popup (happened twice) | momentum-info | fix positions |
| 2 | combat | one clear hint | "drag a card onto SCRAP for Conviction" and "no die matches your hand" overlap the foe art and each other | momentum-broken | one hint at a time |
| 2 | map | node purpose readable | far node tap says "This path is sealed. I will not say for how long." (sounds like a story lock, it only means not adjacent) | 015 | "Too far. Walk closer." |
| 1 | title | labelled button | "Embark" is image only, no text for readers | 001 | add label |
| 1 | settings | hold does nothing destructive | a long-press on empty satchel position while on settings switched the theme | 012 | tester error, noted only |
## Delight
- Opening narration and foe epitaph are excellent prose, voice is consistent.
- Long-press glosses (WARD, UNBROKEN, LEECH, CONVICTION) are clear.
