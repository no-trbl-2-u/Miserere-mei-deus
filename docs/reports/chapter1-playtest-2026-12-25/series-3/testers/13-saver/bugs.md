# Bugs


## Saint Beneath kills at full or high VITAE on round 60 (SEEN twice)
- Steps: fight the Saint Beneath; end turn 60 with the boss alive.
- Expected: a visible round limit or countdown, or no death at 188/188.
- Actual: "Defeat". Attempt 1: player 188/188, boss 45 (shots/130-saint-defeat-screen.webp). Attempt 2: player 152/188, boss 274 (shots/134-saint-defeat2.webp).
- How often: 2 of 2. Both fights: exactly 60 END taps (log.jsonl). The limit itself is a GUESS; nothing on screen states it.
- Page error: none seen.
- Attempt 3 (shots/137-saint-defeat3.webp): same death on the 60th END with player 188/188, boss 110 on the last screen read. Now 3 of 3.
