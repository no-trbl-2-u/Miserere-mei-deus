# Bugs
| steps | expected | actual | how often | shot | page error |
|---|---|---|---|---|---|
| Fight where the foe adds Barnacle | rules text on card face | face reads ": utility" | every time | 030-card-barnacle | none |
| Net-Mender TANGLE, open the chip | correct duration | "0 turns left" while active | 1 seen | 051-fight-tangle-0-turns | none |
| Enter an elite node, page to last intro page | clean prose | raw "Holds the road to X" with no period appended | 3 of 3 elite scenes (Sea Cave, Lighthouse Path, Keep Causeway) | 132, 152 | none |
| Tap END right after a card resolves | turn ends | tap ignored | 3+ times | 052-fight-end-tap-ignored | none |
| Memoir > STORY with new entries | a visible way out | opens scrolled down, BACK off screen, no nav bar | 2 of 2 | none | none |
| Enter Lighthouse Path (audio starting) | no error | "AbortError: The play() request was interrupted by a call to pause()" in console | seen at 12:33, log.jsonl | 133 | AbortError |

Withdrawn: VITAE jump after fight 1 is most likely the killing LEECH tick healing (GUESS).
