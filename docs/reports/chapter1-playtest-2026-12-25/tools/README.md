# Driver

## Build (once per machine, from the repo root)

```bash
npm ci --no-audit --no-fund
(cd axiomancer-mobile && env -u EXPO_PUBLIC_PUZZLE_API_URL -u EXPO_PUBLIC_PUZZLE_API_TOKEN \
  EXPO_PUBLIC_SENTRY_DSN="" BUILD_PROFILE=production CI=1 \
  npx expo export --platform web --output-dir /tmp/axm-web)
```

## Play (NN-name is your folder)

```bash
D=docs/reports/chapter1-playtest-2026-12-25
node $D/tools/driver.cjs start --web /tmp/axm-web --out $D/testers/NN-name --size 390x844
node $D/tools/driver.cjs see
node $D/tools/driver.cjs do 'tap "Begin"; wait 1000; shot map first-look; see'
```

One command per call, or several after `do`, split by `;`. Quote the whole `do` line in single quotes, and text with spaces in double quotes.

| command | does |
|---|---|
| `see` | visible text with positions, tappable areas, scrollable areas |
| `look` | saves a half-size PNG and prints its path; open it with Read to see art, colour, layout |
| `shot <screen> <what>` | saves `shots/NNN-screen-what.webp` |
| `tap "text" [nth]` / `tap x y` | touch tap |
| `doubletap`, `hold x y [ms]` | double tap; long press (prints the screen while held) |
| `drag x1 y1 x2 y2 [ms]` | touch drag; also how to scroll |
| `pinch x y scale` | two-finger zoom; 0.5 zooms out, 2 zooms in |
| `type text`, `key Enter` | keyboard |
| `wait ms`, `reload`, `back`, `forward`, `reopen` | reopen closes the browser and opens it again, save kept |
| `note "text"` | writes your reason into `log.jsonl` |
| `stop` | end the daemon |

Every action goes to `log.jsonl` with time and screen path; page and console errors too. All requests except to the local build are blocked. `DRIVER_PORT` (default 4700) changes ports.
