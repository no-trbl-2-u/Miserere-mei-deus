# Bugs

1. Map: the node left of the starting windmill does nothing on tap, double tap or hold.
   - Steps: new run, from the windmill (start node) tap the left neighbour (screen 83,421 at first view; 17,404 after reload, partly off screen).
   - Expected: a node panel, a move, or the "No road reaches this" line (other far nodes show it).
   - Actual: nothing at all.
   - How often: every try (about 8, before and after reload, at three zoom levels).
   - Shot: shots/030-map-coast-west.webp. Page error: none seen.
   - GUESS: could be the current node drawn twice or a hit area covered by another.
