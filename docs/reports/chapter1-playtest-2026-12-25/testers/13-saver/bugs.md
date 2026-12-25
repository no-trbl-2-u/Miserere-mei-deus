# Bugs
1. Rose Wrap enters play when dragging a neighbouring card or the empty area near it. Steps: combat hand with Rose Wrap fanned, drag from x~190 upward. Expected: the card under the finger (or nothing). Actual: Rose Wrap played, "IN PLAY". Seen in fights 1, 2, 4, 6, 9 (log.jsonl). No page error. GUESS: hit box larger than the visible card.
