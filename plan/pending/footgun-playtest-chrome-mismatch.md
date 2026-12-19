---
date: 2026-12-19
---
## Footguns
- **playtest-chrome-mismatch** · in a cloud container `playtest:session start` failed: the repo's Playwright wants `chromium_headless_shell-1228`, the image ships 1243, so the playtester saw "Executable doesn't exist" and played nothing → start the session with `PLAYTEST_SESSION_CHROME=/opt/pw-browsers/chromium` (the script reads it), and run `npm install` at the root first in a fresh container · seen 1× · last 2026-12-19 · open
