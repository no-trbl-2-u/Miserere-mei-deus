# 333 — Fights make sound: seven placeholder effects and a slider that works

> A card, a die, a hit, a block, a fall, a win and a reward each make a sound, and the effects slider in Settings sets how loud.

## Why

### Sources

- **T's calls, 2026-12-24** (attended session on the "Chapter 1 gap map" of 2026-12-23, gap 1):
  - **Which sounds:** seven (card, die, hit, block, fall, win, reward). No new music.
  - **Where from**, T's words: "Free public donation packs, but Mark them as ACT 1 placeholders". Read as free public-domain (CC0) packs, each file recorded as an Act 1 placeholder to be replaced.
  - T asked for a prompt for a new fight track and chose "Prompt only, plan unchanged": no chunk wires a track.
- **Candidate promoted:** "Sound past one track" (`plan/CANDIDATES.md`, 2026-11-14), its effects half. Fight and hazard music stay there.
- **Rule 9 (D96):** an asset is used only from the tree, with its licence record beside it.

### What exists (read in code, 2026-12-24, at d20315b)

- **One sound file:** `axiomancer-mobile/assets/audio/miserere-theme.mp3`, looped by `components/BackgroundMusic.tsx` through `lib/platform/audio.ts` (`expo-audio`).
- **`lib/platform/audio.ts`** makes a looping player only. There is no way to play a short sound once.
- **The effects slider** in Settings writes `sfxVolume` (`state/settings.ts`); nothing reads it.
- **`state/presenters/music.engine.ts`** names a track per screen kind; fight and hazard are `null` (silence).
- **`jest.setup.ts`** mocks the audio module for tests.

## Design

### The player (333.1)

- `lib/platform/audio.ts` gains `playEffect(id)`: plays one short sound once, at `sfxVolume`, without stopping the music. Sounds are loaded once and reused; a second call while one plays restarts or overlaps it, whichever `expo-audio` does without a new player per call.
- A new `state/presenters/sound.engine.ts` holds the effect table: the seven ids (`card`, `die`, `hit`, `block`, `fall`, `win`, `reward`) and the asset each maps to. An id with no asset is silent, so 333.1 ships before the files exist.
- `sfxVolume` 0 plays nothing. The Settings screen is not edited: the slider already writes the value this reads.
- On web the first sound waits for the first tap, as the music does. A failed load is silent and never throws.
- Tests call through the mocked module and assert which id was asked for.

### The files (333.2)

- Seven short files, CC0 only, from public packs (Kenney's audio packs, Freesound's CC0 filter). Each under 100 KB, mono, in the format the theme uses.
- Each gets a line in `assets/audio/provenance.json`: source page, pack, author, licence, the date fetched, and `"placeholder": "Act 1"`. A copy of the licence text goes in `docs/licences/`.
- The asset test (`assets:check`) reads the new provenance entries; the credits generator (331.2) picks them up.
- If this session's network cannot reach the pack hosts, the builder files a `plan/NEEDS_T.md` row naming the seven files to fetch and ships nothing false.

### The hooks (333.3)

| Effect | Plays when |
|---|---|
| `card` | a card is played (staged and committed) |
| `die` | a die is spent to pay for a card or a hazard goal |
| `hit` | VITAE is lost, the player's or the foe's |
| `block` | a hit is fully absorbed |
| `fall` | the player falls (dying or run over) |
| `win` | a fight is won or a hazard solved |
| `reward` | the reward screen opens |

- One hook, `useCombatSounds`, watches the fight's event list and calls `playEffect`; the hazard board calls the same three it needs (`die`, `win`, `fall`). No sound logic in the engine.
- At most one of each effect per rendered step, so a multi-hit card does not stack ten sounds.
- Respects the existing reduce-motion setting only where a sound is tied to an animation that is skipped: the sound still plays.

### Decisions made upfront (do not ask)

- No new music, no per-foe sounds, no haptics.
- Placeholders are named as such in provenance, not in the file names, so replacing one is a file swap.

## Acceptance

- **A1** `playEffect` plays a sound once at `sfxVolume` without stopping the music; at volume 0 it plays nothing; an unknown or assetless id is silent.
- **A2** Seven files are in `assets/audio/`, each with a provenance line naming a CC0 source and marked an Act 1 placeholder, and the licence text is in the tree.
- **A3** In a played fight each of the seven effects is asked for at its moment in the table, and a multi-hit step asks for `hit` once.
- **A4** A solved and a failed hazard ask for `win` and `fall`.

## Open questions

None. T answered every call on 2026-12-24.

## Follow-ups (out of scope)

- Fight and hazard music (the rest of the "Sound past one track" candidate), and T's own fight track if T makes one.
- Final effects to replace the seven placeholders.

## Chunks

Measure: 4 open · 0 closed · next A5

- [ ] **333.1** A one-shot player and an effect table, at the level the slider sets · M · closes A1 · needs — · alias: SN1a
  - Owns: mobile `lib/platform/audio.ts`, new `state/presenters/sound.engine.ts` and its test, `jest.setup.ts`. Not `SettingsBody.tsx` (spec 331's).
  - Look up `expo-audio`'s current API (Context7) before writing the player.
- [ ] **333.2** Seven public-domain placeholder sounds, each with its record · S · closes A2 · needs 333.1 · alias: SN1b
  - Owns: `axiomancer-mobile/assets/audio/` (seven files, `provenance.json`), `docs/licences/`, `sound.engine.ts` (the asset column).
  - If 331.2 has landed, regenerate its credits data in this PR so the seven files are credited.
- [ ] **333.3** Fights and hazards play them · M · closes A3, A4 · needs 333.2, 334.1 · alias: SN1c
  - Owns: new mobile `state/combat/useCombatSounds.ts` and its test, `components/combat/encounter/CombatEncounterPanel.tsx`, `components/combat/encounter/CombatBoard.tsx`, `components/hazard/HazardBoard.tsx`, one e2e test.
  - Needs 334.1 only because both edit `CombatEncounterPanel.tsx`.
