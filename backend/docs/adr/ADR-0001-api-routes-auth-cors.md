# ADR-0001 — miserere-api routes, bearer auth, body caps and CORS

- Status: accepted (moved from code comments by `/delete-comments`)
- Date: 2026-11-30
- Code: `backend/src/index.ts`, `auth.ts`, `env.ts`, `http.ts`, `cors.ts`

## Context

`miserere-api` is the dev Cloudflare Worker. Preview builds of the app post
play data to it; the ballot pages post verdicts to it from another origin;
T reads it back. Production builds never post the puzzle or play-log routes.

## Decision

### Routes

| Method and path | Does | Answers |
|---|---|---|
| `POST /v1/puzzle-attempts` | store one ended attempt | 201 `{ id, receivedAt }` |
| `GET /v1/puzzle-attempts[?layout=][&source=]` | stored rows, newest first | 200 `{ attempts }` |
| `POST /v1/fights` | store one ended fight | 201 `{ id, receivedAt }` |
| `GET /v1/fights[?enemy=][&source=]` | stored fights, newest first | 200 `{ fights }` |
| `POST /v1/deck-events` | store one deck change | 201 `{ id, receivedAt }` |
| `GET /v1/deck-events[?card=][&source=]` | stored changes, newest first | 200 `{ deckEvents }` |
| `POST /v1/play-runs` | open a run, idempotent on `runId` | 201 `{ id, startedAt }`, 200 if already open |
| `POST /v1/play-runs/<runId>/end` | close it once | 200 `{ id, endedAt }`, 409 if closed, 404 if unknown |
| `GET /v1/play-runs[?source=]` | stored runs, newest first | 200 `{ playRuns }` |
| `POST /v1/run-events` | store one batch of a run's events | 201 `{ count, receivedAt }` |
| `GET /v1/run-events[?run=][&source=]` | stored events, run then `seq` | 200 `{ runEvents }` |
| `GET /v1/reports/<name>[?build=][&source=][&card=]` | a fixed report ([ADR-0004](ADR-0004-play-log-reports.md)) | 200 `{ report, ... }` |
| `POST /v1/feedback` | store one piece of player feedback | 201 `{ id, receivedAt }` |
| `GET /v1/feedback[?source=]` | stored feedback, newest first | 200 `{ feedback }` |
| `POST /v1/ballot-verdicts` | store one ballot save or verdict | 201 `{ id, receivedAt }` |
| `GET /v1/ballot-verdicts[?ballot=][&status=]` | stored rows, newest first | 200 `{ ballotVerdicts }` |

The report path and the play-run close path are matched before the route
table, token first, then the name or path, then the method. Any method but GET
on a report is a 405; an unknown report name is a 404.

### Auth

- Every route needs `Authorization: Bearer <PUZZLE_API_TOKEN>`, the owner
  token: every route, every method. Missing or wrong is a 401.
- `PUZZLE_TESTER_TOKEN` is the token a published APK carries. It opens only the
  POST of a route marked `tester: true`: the seven the app posts to (puzzle
  attempts, fights, deck events, play runs, run events, feedback, a run's end). It is a
  401 on every GET, every report and the ballot routes.
- A route is owner-only unless it opts in with `tester`.
- **Fail closed:** a Worker with no token configured refuses every request
  rather than serving an open endpoint. With the tester secret unset only the
  owner token opens anything.
- `ROUTES` is exported so the auth test walks every route: a route added there
  is checked without editing the test.

### Bodies

- A POST body over its route's cap is a 413, refused before it is parsed, and
  before it is read when the client declares its length.
- A body that is not JSON is a 400 named as the route names a rejected body; one
  the route's validator rejects is a 400 naming each problem.
- A run open or close body is capped at 64 KiB. A run-events batch holds at most
  200 events and 256 KiB.

### `?source=`

Every fight, deck event, puzzle attempt and run says who played it: `source` is
`human`, `harness` or `sim`, stored `human` when a post leaves it out; `runId`
is the save's run id or null. A list takes `?source=` (`human`, `harness`,
`sim` or `all`); absent or `all` reads every source. Any other value is a 400.
Reports default differently ([ADR-0004](ADR-0004-play-log-reports.md)).

### CORS

Only the ballot routes are called from a browser page on another origin
(`plan/ballots/ballot-kit.js`). They answer an `OPTIONS` preflight before the
token check (204, allow headers only for an allowed origin) and echo an
allowed origin on every response. Other routes send no CORS header.

`BALLOT_ORIGINS` is a comma-separated origin list. An entry may carry one `*.`
subdomain wildcard, which matches exactly one label (a Pages branch preview)
and not the bare host. An origin off the list gets no `Access-Control-Allow-*`
header, so the browser refuses the response.

### Schedule

A cron at 05:17 UTC (`[triggers]` in `wrangler.toml`, the `scheduled`
handler) runs the retention sweep ([ADR-0005](ADR-0005-retention-sweep.md)).

## Consequences

- Leaking the tester token exposes only write paths for play data, never reads.
- A misconfigured deploy with no secrets is inert, not open.
