# Bugs

## B1. Reload during the intro cutscene: dead screen (severity 4). SEEN
- Steps: New game, Confirm, on cutscene page "1 of 9" reload the page.
- Expected: cutscene resumes or the map shows.
- Actual: black screen "Nothing here. The road went on." with nothing to tap. Tap and wait do nothing. Back shows the map; forward returns to the dead screen; reopen + Continue gets to the map. The rest of the 9-page intro is lost.
- How often: 1/1. Shot: shots/009-bug-reload-intro-stuck.webp. log.jsonl 2026-12-25T08:50:25Z (reload). No page error.
