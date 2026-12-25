# Residue (not filed elsewhere in this folder)

- SEEN: the repo's Bash guard hook refused two commands that only wrote text mentioning a commit next to a short "n" flag, reporting a skipped verify gate. Neither command skipped a hook. False positive.
- SEEN: the elite "The Half-Taken" (Keep Causeway, level 8, 264 VITAE) is not named in `docs/game-model.md` on the playtest branch. GUESS: the doc lags build c7e3b65b.
- SEEN: pushes to the shared playtest branch were rejected several times ("cannot lock ref") with many testers pushing; a pull and push retry cleared each one.
