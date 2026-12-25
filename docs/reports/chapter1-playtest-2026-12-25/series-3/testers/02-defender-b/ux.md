# UX
- Fight, turn 1: dragging a card up with no usable die plays its FREE line on release, no confirm. Expected a stage step first (dice present stage it, so behaviour differs by state). Severity 2. Seen log 16:45. Fix: always stage, or make the release threshold visible.
- Reward screen: "Merciful set, 1 of 5: one card from Merciful." shown though my relic is not Merciful; unclear what the set is. Severity 1. shots/016. Fix: explain on tap.
- Fight card faces show one number (e.g. Blow "DEAL 3") that is the PAID value; the FREE line did 1 damage (Coralback 62 to 61). Expected both numbers on the face. Severity 3. shots/020. Fix: print FREE value on card.
- Fight: fanned hand overlaps; a drag near a card's centre picked its neighbour (meant Siphon, played Blow). Severity 2. Fix: lift the touched card before commit.
- Reward screen with long kill text pushes TAKE CARD below the fold, no scroll cue. Severity 2. shots/022. Fix: pin the buttons.
