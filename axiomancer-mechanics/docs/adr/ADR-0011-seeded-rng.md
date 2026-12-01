# ADR-0011 — One seeded RNG; fresh seeds are scrambled, restored state is not

- Status: accepted (moved from code comments by `/delete-comments`)
- Date: 2026-12-01
- Code: `axiomancer-mechanics/src/Utils/rng.ts`
- Related: `docs/logging.md` (the `rng` domain)

## Decision

- All engine randomness goes through the global seedable `RNG` (a Park-Miller
  LCG), never `Math.random`. Tests swap it with `setRng`.
- **A fresh seed is scrambled** (the murmur3 finalizer, `scrambleSeed`) before
  it becomes the LCG state. The raw Park-Miller step from a small seed returns
  about `seed × 2.2e-5`, so seeds 1..N all opened on a draw near 0 and every
  seeded shuffle dealt the same card last.
- **`setState` restores a saved state verbatim and never scrambles**, so a
  reload resumes the exact stream.
- The same seed always gives the same stream.
- `setSeed` logs one `rng` entry: the replay key that reproduces a session.
  Nothing logs inside `random()` or `setState()`.
- A string seed is hashed to a 32-bit integer first.
