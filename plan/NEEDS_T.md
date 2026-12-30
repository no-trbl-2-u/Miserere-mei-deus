# Needs T

> Things only T can fix, found by the loop (D94). Written by the
> **Retro** step (`skills/march.lanes.md`, the "Retro" note) when a trap's fix is
> T's move, not the loop's: rotate or renew a token or secret, finish
> an OAuth, a console click, a tool on T's machine. These are never
> footguns: they don't climb the `identity/footguns.md` ladder, never
> become an automation chunk, and the loop ships no code to work around
> them. Plan-only: a tick pushes its row to `main` (or it
> rides the tick's PR).
>
> Every `/march` tick lists the open rows in its output beside
> "waiting on T"; `/oversight` asks about them first. A tick that hits
> one bumps its `seen` and `last`, uses the row's workaround if there
> is one, and says so in its report. **T clears a row by deleting it**
> once it's done (git history keeps it).
>
> **Format.** One bullet per item, one line, ≤500 bytes; slugs are
> lowercase-kebab, unique, and never also a slug in
> `identity/footguns.md` (linted by `scripts/check-lessons.mjs`):
>
> `- **<slug>** · <what T does> · blocks: <what it stops> · workaround: <how ticks get by, or none> · seen <N>× · last <YYYY-MM-DD>`

## Open

- **release-apk-run** · run `npm run release:apk -- v0.7.0` with `EXPO_TOKEN` set and `gh` signed in · blocks: the tester APK is not attached to release v0.7.0 (spec 163 A7 never run) · workaround: none · seen 1× · last 2026-12-29
- **content-label-description** · run `gh label edit content --description "On a PR: generated game writing, T merges. On an issue: triage category."` · blocks: nothing, the hold works without it; the label's list entry just doesn't say so · workaround: none needed · seen 1× · last 2026-11-08
- **foil-android-check** · on an Android phone, open a fight with several cards upgraded three times in hand and say whether the foil runs smoothly · blocks: nothing; #2198 shipped on web numbers only (48 fps with six foil cards at 4x CPU throttle, 60 with none) · workaround: none needed · seen 1× · last 2026-12-24
- **ruleset-bypass-for-t** · put T on the bypass list of ruleset 25469169 with the `gh api -X PUT .../rulesets/25469169` call in `.github/workflows/README.md` ("The `verify-gate` ruleset") · blocks: every direct push to `main` on T's token (plan-only ticks, telemetry, `fix-ci`, the `measured-truth` report commit) · workaround: open a PR from a throwaway branch instead of pushing `main`, and let `verify-gate` pass it · seen 14× · last 2026-10-31
- **saint-played-verdict** · play the Saint Beneath at level 9 (the "Fight the Saint Beneath at level 9" link in #2266's body, then `/combat-playtest`, row bw-k2) and say whether he is winnable and dangerous · blocks: spec 335's last acceptance step, which the merge of #2266 archived unplayed · workaround: none · seen 1× · last 2026-12-24
- **smiths-iron-drafts** · supply the six pictures, the Hook, Rake, Irons, Hammer, Harness and Habit (in progress: PR #2196); the names, item texts and keeper lines are approved as shipped (T, 2026-12-23) · blocks: nothing; the pieces wear a stand-in glyph · workaround: none needed · seen 1× · last 2026-12-23
- **act1-art-phone-look** · on an Android phone, look at a hand with several foil cards (does it stay smooth?) and at the Barnacle card (is it plainly a curse?) · blocks: nothing; both are live · workaround: a slowed web build gave about 48 frames per second with six foil cards, and the Barnacle was only checked as an image · seen 1× · last 2026-12-24
- **boots-painted-icons** · paint a map icon for Dead Men's Boots (one for a worn or standing pair, or one per pair; spec 347) and hand the files over · blocks: nothing; the map draws them with the winged-foot glyph on a small disc · workaround: none needed · seen 1× · last 2026-12-30
