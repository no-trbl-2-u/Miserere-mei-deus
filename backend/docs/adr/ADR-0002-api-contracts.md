# ADR-0002 — Where each wire contract lives, and how it versions

- Status: accepted (moved from code comments by `/delete-comments`)
- Date: 2026-11-30
- Code: `backend/src/contract.ts`, `backend/src/ballot.ts`

## Decision

- **Engine-owned contracts.** The puzzle-attempt and play-log contracts live in
  `axiomancer-mechanics` so the app and the Worker share one validator each.
  The Worker imports those modules **by path**, not through the `@mechanics`
  barrel, which would bundle the whole engine into the Worker.
- **Backend-owned ballot contract.** The ballot-verdict contract is spoken only
  by the ballot pages and the Worker, so it lives in `backend/src/ballot.ts`,
  not in the engine.
- **Versioning.** The API is versioned under `/v1/`; a breaking change is a new
  path, never a changed shape on an old one.
- **Ballot status.** A row's `status` is `draft` (a Save: progress only) or
  `final` (a Submit). It is optional on the wire and `final` when absent; it is
  always set on a stored row. The verdict in force for a ballot is its newest
  `final` row (`?ballot=<id>&status=final`); a draft is never a verdict. Any
  other `status=` filter is a 400.
- **Ballot caps.** The whole POST body has a byte cap (413 over it); the
  Generate text, stored verbatim, has its own cap in UTF-8 bytes.
- Ids look like: ballot `elementalist-2026-10-22`, candidate `P-01a`, slot
  `P-01` (the keys of `notes`).

## Consequences

Changing the attempt or play-log shape is an engine change and must keep the
Worker's by-path imports compiling.
