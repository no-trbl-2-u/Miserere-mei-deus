// Tests for plan/ballots/ballot-kit.js (phases BV1b, BV2b): the kit's pure parts,
// loaded in a vm the way a browser loads a classic script, plus the index and
// the ballots it lists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEDGER = join(ROOT, 'plan/ballots');

function loadKit() {
  const context = vm.createContext({});
  vm.runInContext(readFileSync(join(LEDGER, 'ballot-kit.js'), 'utf8'), context);
  return context.BallotKit;
}

const kit = loadKit();
// Values made in the vm carry its prototypes; compare them as plain JSON.
const plain = (v) => JSON.parse(JSON.stringify(v));

test('loads as a classic script without a DOM and exposes BallotKit', () => {
  assert.equal(typeof kit.mount, 'function');
  assert.equal(kit.API_KEY, 'ballot:api');
  assert.equal(kit.draftKey('elementalist-2026-10-22'), 'ballot:elementalist-2026-10-22:draft');
});

test('Mark complete keeps its stamp per ballot and reads only its own', () => {
  assert.equal(kit.completeKey('village-2026-11-09'), 'ballot:village-2026-11-09:complete');
  const at = '2026-11-11T20:30:00.000Z';
  assert.equal(kit.restoreComplete(kit.serialiseComplete(at)), at);
  assert.equal(kit.restoreComplete(null), null);
  assert.equal(kit.restoreComplete('{"at":"soon"}'), null);
  assert.equal(kit.restoreComplete('not json'), null);
});

test('Mark complete says whether anything was sent', () => {
  const at = '2026-11-11T20:30:00.000Z';
  assert.match(kit.completeWords(at, null), /^Marked complete on this device at 2026-11-11 20:30 UTC\./);
  assert.match(kit.completeWords(at, null), /Nothing was sent: this device has no API token/);
  assert.match(kit.completeWords(at, { ok: true, id: 7 }), /Submitted too: verdict #7\./);
  assert.match(kit.completeWords(at, { ok: false, words: 'No answer.' }), /It was not submitted\. No answer\./);
});

test('a draft round trips, dropping blank notes', () => {
  const draft = { kept: ['P-01a', 'E-03c'], notes: { 'P-01': ' TWEAK 3 ', 'P-02': '  ' }, general: 'more frost' };
  const back = plain(kit.restoreDraft(kit.serialiseDraft(draft)));
  assert.deepEqual(back, { kept: ['P-01a', 'E-03c'], notes: { 'P-01': 'TWEAK 3' }, general: 'more frost', savedAt: null });
});

test('a draft round trips its savedAt stamp', () => {
  const draft = { kept: ['P-01a'], notes: {}, general: '', savedAt: '2026-10-23T10:00:00.000Z' };
  const stored = JSON.parse(kit.serialiseDraft(draft));
  assert.equal(stored.savedAt, '2026-10-23T10:00:00.000Z');
  assert.equal(kit.restoreDraft(JSON.stringify(stored)).savedAt, '2026-10-23T10:00:00.000Z');
});

test('a draft from before BV2b, with no savedAt, still restores', () => {
  const old = JSON.stringify({ v: 1, kept: ['P-01a'], notes: { 'P-01': 'x' }, general: 'g' });
  assert.deepEqual(plain(kit.restoreDraft(old)), { kept: ['P-01a'], notes: { 'P-01': 'x' }, general: 'g', savedAt: null });
  assert.equal(kit.restoreDraft(JSON.stringify({ v: 1, kept: [], savedAt: 'not a time' })).savedAt, null);
});

test('an absent or unreadable draft restores as null', () => {
  assert.equal(kit.restoreDraft(null), null);
  assert.equal(kit.restoreDraft(''), null);
  assert.equal(kit.restoreDraft('{not json'), null);
  assert.equal(kit.restoreDraft(JSON.stringify({ v: 2, kept: [] })), null);
});

test('a draft with wrong-typed fields restores the readable parts', () => {
  const back = plain(kit.restoreDraft(JSON.stringify({ v: 1, kept: ['P-01a', 7], notes: { 'P-01': 'x', 'P-02': 3 }, general: 5 })));
  assert.deepEqual(back, { kept: ['P-01a'], notes: { 'P-01': 'x' }, general: '', savedAt: null });
});

test('the payload has the shape the Worker validates', () => {
  const payload = plain(kit.buildPayload({
    ballotId: 'elementalist-2026-10-22',
    verdictText: 'REHEARSAL BALLOT\nP-01: KEEP P-01a',
    kept: ['P-01a'],
    notes: { 'P-01': ' merge ', 'P-02': '' },
    general: '   ',
    client: 'Mozilla/5.0',
  }));
  assert.deepEqual(Object.keys(payload).sort(), ['ballotId', 'client', 'general', 'kept', 'notes', 'status', 'verdictText']);
  assert.deepEqual(payload, {
    ballotId: 'elementalist-2026-10-22',
    verdictText: 'REHEARSAL BALLOT\nP-01: KEEP P-01a',
    kept: ['P-01a'],
    notes: { 'P-01': 'merge' },
    general: null,
    client: 'Mozilla/5.0',
    status: 'final',
  });
  assert.equal(kit.buildPayload({ ballotId: 'x-1', verdictText: 't', client: 'a'.repeat(900) }).client.length, 500);
});

test('a Save payload carries status draft, a Submit payload final', () => {
  const base = { ballotId: 'x-1', verdictText: 't', kept: [], notes: {}, general: '' };
  assert.equal(kit.buildPayload({ ...base, status: 'draft' }).status, 'draft');
  assert.equal(kit.buildPayload({ ...base, status: 'final' }).status, 'final');
  assert.equal(kit.buildPayload(base).status, 'final');
  assert.equal(kit.buildPayload({ ...base, status: 'maybe' }).status, 'final');
});

test('the API URL is normalised, and junk is refused', () => {
  assert.equal(kit.normaliseApiUrl('https://miserere-api.example.dev/'), 'https://miserere-api.example.dev');
  assert.equal(kit.normaliseApiUrl('miserere-api.example.dev'), 'https://miserere-api.example.dev');
  assert.equal(kit.normaliseApiUrl('http://localhost:8787'), 'http://localhost:8787');
  assert.equal(kit.normaliseApiUrl(''), null);
  assert.equal(kit.normaliseApiUrl('https://x.dev/?token=1'), null);
});

test('each failure reads in words and keeps the draft', () => {
  const offline = kit.errorWords({ offline: true });
  assert.match(offline, /could not reach the server/i);
  assert.match(offline, /offline/);

  const unauthorised = kit.errorWords({ status: 401, body: { error: 'unauthorized' } });
  assert.match(unauthorised, /refused the token \(401\)/);

  const rejected = kit.errorWords({ status: 400, body: { error: 'invalid', reasons: ['kept[0]: expected a candidate id like P-01a', 'notes: expected an object'] } });
  assert.match(rejected, /rejected the verdict \(400\): kept\[0\]: expected a candidate id like P-01a; notes: expected an object/);

  const tooLarge = kit.errorWords({ status: 413, body: { error: 'body too large' } });
  assert.match(tooLarge, /too large .*\(413\)/);

  for (const words of [offline, unauthorised, rejected, tooLarge, kit.errorWords({ status: 500, body: {} })]) {
    assert.match(words, /Your draft is kept on this device\./);
  }
});

test('Save and load failures name what failed', () => {
  assert.match(kit.errorWords({ status: 400, body: { reasons: ['status: x'] } }, 'save'), /rejected the save \(400\): status: x/);
  assert.match(kit.errorWords({ status: 413, body: {} }, 'save'), /The save is too large .*\(413\): shorten the notes and save again/);
  assert.match(kit.errorWords({ status: 400, body: {} }, 'load'), /rejected the request \(400\)/);
  assert.match(kit.errorWords({ status: 401, body: {} }, 'save'), /press Save or Submit to type it again/);
  assert.match(kit.errorWords({ status: 413, body: {} }), /The verdict is too large .* submit again/);
});

function fakeResponse(status, body) {
  return { status, text: async () => (body === undefined ? '' : JSON.stringify(body)) };
}

test('submit posts the payload with the bearer token and reads the 201', async () => {
  const calls = [];
  const fetchFn = async (url, init) => { calls.push({ url, init }); return fakeResponse(201, { id: 7, receivedAt: '2026-10-23T10:00:00.000Z' }); };
  const payload = kit.buildPayload({ ballotId: 'elementalist-2026-10-22', verdictText: 'v', kept: [], notes: {}, general: '' });
  const result = plain(await kit.submitVerdict(fetchFn, { url: 'https://api.example.dev', token: 'secret' }, payload));
  assert.deepEqual(result, { ok: true, id: 7, receivedAt: '2026-10-23T10:00:00.000Z' });
  assert.equal(calls[0].url, 'https://api.example.dev/v1/ballot-verdicts');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.headers.Authorization, 'Bearer secret');
  assert.equal(calls[0].init.headers['Content-Type'], 'application/json');
  assert.deepEqual(JSON.parse(calls[0].init.body), plain(payload));
  assert.ok(!calls[0].url.includes('secret'), 'the token is never in the URL');
});

test('submit turns offline, 401, 400 and 413 into words', async () => {
  const api = { url: 'https://api.example.dev', token: 't' };
  const offline = await kit.submitVerdict(async () => { throw new TypeError('Failed to fetch'); }, api, {});
  assert.equal(offline.ok, false);
  assert.equal(offline.status, 0);
  assert.match(offline.words, /could not reach the server/i);

  const thrown = await kit.submitVerdict(() => { throw new TypeError('sync'); }, api, {});
  assert.equal(thrown.status, 0);

  for (const [status, body, pattern] of [
    [401, { error: 'unauthorized' }, /401/],
    [400, { error: 'invalid ballot verdict', reasons: ['ballotId: expected 3 to 64 lowercase letters, digits or hyphens'] }, /400\): ballotId/],
    [413, { error: 'body too large' }, /413/],
  ]) {
    const result = await kit.submitVerdict(async () => fakeResponse(status, body), api, {});
    assert.equal(result.ok, false);
    assert.equal(result.status, status);
    assert.match(result.words, pattern);
  }

  const notJson = await kit.submitVerdict(async () => ({ status: 502, text: async () => '<html>' }), api, {});
  assert.match(notJson.words, /answered 502/);
});

function indexBallots() {
  const html = readFileSync(join(LEDGER, 'index.html'), 'utf8');
  const match = html.match(/const BALLOTS = (\[[\s\S]*?\n\]);/);
  assert.ok(match, 'index.html declares a BALLOTS array');
  return plain(vm.runInNewContext(match[1]));
}

test('the index lists every ballot file once, one entry per family', () => {
  const ballots = indexBallots();
  const files = readdirSync(LEDGER).filter((f) => f.endsWith('.ballot.html')).sort();
  assert.deepEqual(ballots.map((b) => b.file).sort(), files);
  assert.equal(new Set(ballots.map((b) => b.family)).size, ballots.length);
  assert.equal(new Set(ballots.map((b) => b.id)).size, ballots.length);
  for (const b of ballots) {
    assert.match(b.id, /^[a-z0-9-]{3,64}$/, `${b.id} is a valid ballotId`);
    assert.ok(['open', 'closed', 'complete'].includes(b.status), `${b.id} status`);
    assert.match(b.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(existsSync(join(LEDGER, b.ledger)), `${b.ledger} exists`);
    assert.ok(['cards', 'screens', 'look', 'voice', 'enemies'].includes(b.kind), `${b.id} kind`);
    if (b.thumb) assert.ok(existsSync(join(LEDGER, b.thumb)), `${b.thumb} exists`);
  }
});

test('an open ballot loads the kit and mounts with its index id; a closed one is untouched', () => {
  for (const b of indexBallots()) {
    const html = readFileSync(join(LEDGER, b.file), 'utf8');
    const loadsKit = html.includes('<script src="ballot-kit.js"></script>');
    if (b.status === 'open') {
      assert.ok(loadsKit, `${b.file} loads the kit`);
      assert.ok(html.includes(`const BALLOT_ID = '${b.id}';`), `${b.file} declares BALLOT_ID ${b.id}`);
      assert.match(html, /BallotKit\.mount\(\{ ballotId: BALLOT_ID/);
    } else {
      assert.ok(!loadsKit, `${b.file} is closed and does not load the kit`);
    }
  }
});

test('newest wins: the online row replaces the device draft only when it is newer', () => {
  const row = { receivedAt: '2026-10-23T12:00:00.000Z', status: 'draft' };
  assert.equal(kit.rowIsNewer(row, { savedAt: '2026-10-23T11:59:59.000Z' }), true);
  assert.equal(kit.rowIsNewer(row, { savedAt: '2026-10-23T12:00:01.000Z' }), false);
  assert.equal(kit.rowIsNewer(row, { savedAt: '2026-10-23T12:00:00.000Z' }), false, 'a tie keeps the device draft');
  assert.equal(kit.rowIsNewer(row, { savedAt: null }), true, 'a draft with no stamp counts as older');
  assert.equal(kit.rowIsNewer(row, null), true, 'no draft at all');
  assert.equal(kit.rowIsNewer(null, { savedAt: null }), false, 'no row');
  assert.equal(kit.rowIsNewer(null, null), false);
});

test('a row from the Worker applies as a draft stamped with its receivedAt', () => {
  const row = { id: 3, ballotId: 'x-1', kept: ['P-01a', 4], notes: { 'P-01': 'tweak', 'P-02': 7 }, general: null, status: 'draft', receivedAt: '2026-10-23T12:00:00.000Z' };
  assert.deepEqual(plain(kit.rowToDraft(row)), { kept: ['P-01a'], notes: { 'P-01': 'tweak' }, general: '', savedAt: '2026-10-23T12:00:00.000Z' });
});

test('the load and save words say what happened', () => {
  assert.equal(kit.formatTime('2026-10-23T12:05:09.000Z'), '2026-10-23 12:05 UTC');
  assert.equal(kit.loadedWords({ status: 'draft', receivedAt: '2026-10-23T12:05:09.000Z' }), 'Loaded your save from 2026-10-23 12:05 UTC (not submitted).');
  assert.equal(kit.loadedWords({ status: 'final', receivedAt: '2026-10-23T12:05:09.000Z' }), 'Loaded your submitted verdict from 2026-10-23 12:05 UTC.');
  assert.equal(kit.savedWords({ id: 9, receivedAt: '2026-10-23T12:05:09.000Z' }), 'Saved, not submitted: #9 at 2026-10-23 12:05 UTC.');
  assert.match(kit.loadFailedWords(true, null), /^Draft restored from this device\. The online save could not be reached: this device has no API token yet/);
  assert.match(kit.loadFailedWords(false, null), /^The online save could not be reached/);
  const offline = kit.loadFailedWords(true, { words: kit.errorWords({ offline: true }, 'load') });
  assert.match(offline, /could not be reached\. Could not reach the server/);
  assert.match(offline, /Your draft is kept on this device\./);
});

test('a Save posts status draft and reads the 201 like a Submit', async () => {
  const calls = [];
  const fetchFn = async (url, init) => { calls.push({ url, init }); return fakeResponse(201, { id: 8, receivedAt: '2026-10-23T12:00:00.000Z' }); };
  const api = { url: 'https://api.example.dev', token: 'secret' };
  const base = { ballotId: 'x-1', verdictText: 'v', kept: [], notes: {}, general: '' };
  const saved = plain(await kit.submitVerdict(fetchFn, api, kit.buildPayload({ ...base, status: 'draft' })));
  assert.deepEqual(saved, { ok: true, id: 8, receivedAt: '2026-10-23T12:00:00.000Z' });
  assert.equal(JSON.parse(calls[0].init.body).status, 'draft');
  await kit.submitVerdict(fetchFn, api, kit.buildPayload(base));
  assert.equal(JSON.parse(calls[1].init.body).status, 'final');

  const rejected = await kit.submitVerdict(async () => fakeResponse(400, { reasons: ['notes: expected an object'] }), api, kit.buildPayload({ ...base, status: 'draft' }));
  assert.match(rejected.words, /rejected the save \(400\)/);
});

test('the load fetches the newest row of either status for the ballot', async () => {
  const calls = [];
  const rows = [
    { id: 5, status: 'draft', receivedAt: '2026-10-23T12:00:00.000Z' },
    { id: 4, status: 'final', receivedAt: '2026-10-23T11:00:00.000Z' },
  ];
  const fetchFn = async (url, init) => { calls.push({ url, init }); return fakeResponse(200, { ballotVerdicts: rows }); };
  const api = { url: 'https://api.example.dev', token: 'secret' };
  const result = plain(await kit.fetchNewest(fetchFn, api, 'elementalist-2026-10-22'));
  assert.deepEqual(result, { ok: true, row: rows[0] });
  assert.equal(calls[0].url, 'https://api.example.dev/v1/ballot-verdicts?ballot=elementalist-2026-10-22');
  assert.ok(!calls[0].url.includes('status='), 'either status');
  assert.equal(calls[0].init.method, 'GET');
  assert.equal(calls[0].init.headers.Authorization, 'Bearer secret');
  assert.ok(!calls[0].url.includes('secret'), 'the token is never in the URL');

  const empty = plain(await kit.fetchNewest(async () => fakeResponse(200, { ballotVerdicts: [] }), api, 'x-1'));
  assert.deepEqual(empty, { ok: true, row: null });
});

test('a failed load turns offline, 401, 400 and 413 into words', async () => {
  const api = { url: 'https://api.example.dev', token: 't' };
  const offline = await kit.fetchNewest(async () => { throw new TypeError('Failed to fetch'); }, api, 'x-1');
  assert.equal(offline.ok, false);
  assert.equal(offline.status, 0);
  assert.match(offline.words, /could not reach the server/i);
  for (const [status, pattern] of [[401, /401/], [400, /400/], [413, /413/]]) {
    const result = await kit.fetchNewest(async () => fakeResponse(status, { error: 'x' }), api, 'x-1');
    assert.equal(result.ok, false);
    assert.equal(result.status, status);
    assert.match(result.words, pattern);
    assert.match(result.words, /Your draft is kept on this device\./);
  }
});

// Phase CL1: a ballot pitches no colour (T, 2026-10-26: "don't have it pitch a
// color for the cards. Instead, I pick the cards, then afterwards, it can split
// the colors up evenly"). Colours are proposed at the revisions step.

/** The CARDS array a ballot page declares. */
function ballotCards(html) {
  const match = html.match(/const CARDS = (\[[\s\S]*?\n\]);/);
  assert.ok(match, 'the ballot declares a CARDS array');
  return plain(vm.runInNewContext(match[1]));
}

/** Candidates that carry a colour of any kind: a `job`, `color` or `colour` field. */
function colouredCandidates(cards) {
  return cards.filter((c) => 'job' in c || 'color' in c || 'colour' in c).map((c) => c.id);
}

// Ballots opened before CL1 keep the faces T voted on (Blood Price predates
// colours; the Elementalist was voted before BV3).
const VOTED_BEFORE_CL1 = ['blood-price-2026-09-30', 'elementalist-2026-10-22'];

test('the kit carries no colour table, tally or pitch check', () => {
  for (const name of ['JOB_COLORS', 'COLOR_TINTS', 'colorOf', 'colorLabel', 'colorTally', 'tallyWords', 'pitchProblems']) {
    assert.equal(kit[name], undefined, `${name} is gone`);
  }
});

test('a candidate with a colour fails an open ballot', () => {
  const pitched = 'const CARDS = [\n  { id: \'P-01a\', type: \'Attack\', job: \'hit\' },\n  { id: \'P-01b\', color: \'mind\' },\n];';
  assert.deepEqual(colouredCandidates(ballotCards(pitched)), ['P-01a', 'P-01b']);
  for (const b of indexBallots()) {
    if (VOTED_BEFORE_CL1.includes(b.id)) continue;
    const html = readFileSync(join(LEDGER, b.file), 'utf8');
    assert.deepEqual(colouredCandidates(ballotCards(html)), [], `${b.file} pitches no colour`);
  }
});

test('the ballot shell pitches no colour and prints none', () => {
  const html = readFileSync(join(LEDGER, 'ballot-shell.html'), 'utf8');
  assert.deepEqual(colouredCandidates(ballotCards(html)), []);
  assert.ok(html.includes('<script src="ballot-kit.js"></script>'), 'the shell loads the kit');
  assert.match(html, /BallotKit\.mount\(\{ ballotId: BALLOT_ID/);
  assert.doesNotMatch(html, /BallotKit\.(colorOf|colorLabel|colorTally|tallyWords|COLOR_TINTS)/);
  assert.doesNotMatch(html, /data-tally=/, 'no tab keeps a colour tally');
  assert.equal(kit.cardVerdictLine('P-01', IDS, ['P-01a'], [], '', ''), 'P-01: KEEP P-01a | cut: P-01b, P-01c', 'the Generate text names the kept card alone');
});

test('the docs say colours come after the picks', () => {
  const doc = readFileSync(join(ROOT, 'docs/lane-creator.md'), 'utf8');
  assert.match(doc, /## Colours after the picks/);
  assert.doesNotMatch(doc, /## Pitching a colour/);
});

// Phase DT1h (spec 191.8): the "liked, not chosen" box and a keep's short reason.

const IDS = ['P-01a', 'P-01b', 'P-01c'];

test('a slot line with no liked mark and no reason is the line it always was', () => {
  assert.equal(kit.cardVerdictLine('P-01', IDS, ['P-01a'], [], '', ''), 'P-01: KEEP P-01a | cut: P-01b, P-01c');
  assert.equal(kit.cardVerdictLine('P-01', IDS, ['P-01a'], undefined, undefined, ' No max '), 'P-01: KEEP P-01a | cut: P-01b, P-01c | note: No max');
  assert.equal(kit.cardVerdictLine('P-01', IDS, ['P-01a', 'P-01c'], [], '', ''), 'P-01: MERGE P-01a + P-01c | cut: P-01b');
  assert.equal(kit.cardVerdictLine('P-01', IDS, IDS, [], '', ''), 'P-01: MERGE P-01a + P-01b + P-01c | cut: -');
  assert.equal(kit.cardVerdictLine('P-01', IDS, [], [], '', ''), 'P-01: CUT slot');
});

test('a liked mark adds `| liked:` after cut and before note; a reason follows liked', () => {
  assert.equal(
    kit.cardVerdictLine('P-01', IDS, ['P-01a'], ['P-01b'], 'cleanest trigger', ''),
    'P-01: KEEP P-01a | cut: P-01b, P-01c | liked: P-01b | reason: cleanest trigger',
  );
  assert.equal(
    kit.cardVerdictLine('P-01', IDS, ['P-01a'], ['P-01c', 'P-01b'], 'the PAID jump feels right', 'No max'),
    'P-01: KEEP P-01a | cut: P-01b, P-01c | liked: P-01b, P-01c | reason: the PAID jump feels right | note: No max',
  );
  assert.equal(kit.cardVerdictLine('P-01', IDS, ['P-01a'], ['P-01b'], '', ''), 'P-01: KEEP P-01a | cut: P-01b, P-01c | liked: P-01b');
  assert.equal(kit.cardVerdictLine('P-01', IDS, ['P-01a'], [], 'cleanest trigger', ''), 'P-01: KEEP P-01a | cut: P-01b, P-01c | reason: cleanest trigger');
});

test('a liked id that is also kept is dropped, and a reason needs a keep', () => {
  assert.equal(kit.cardVerdictLine('P-01', IDS, ['P-01a'], ['P-01a', 'P-01b'], '', ''), 'P-01: KEEP P-01a | cut: P-01b, P-01c | liked: P-01b');
  assert.equal(kit.cardVerdictLine('P-01', IDS, [], ['P-01b'], 'orphan', ''), 'P-01: CUT slot | liked: P-01b');
  assert.equal(kit.cardVerdictLine('P-01', IDS, ['P-01a'], ['P-09z'], '', ''), 'P-01: KEEP P-01a | cut: P-01b, P-01c', 'an id of another slot is not printed');
});

test('a `|` typed in a reason is replaced so the line still parses', () => {
  assert.equal(kit.cleanReason('  FREE | PAID\n jump  '), 'FREE / PAID jump');
  const line = kit.cardVerdictLine('P-01', IDS, ['P-01a'], [], 'a | b | c', 'note | here');
  assert.equal(line, 'P-01: KEEP P-01a | cut: P-01b, P-01c | reason: a / b / c | note: note | here');
});

test('a draft round trips liked ids and reasons, and one without them is unchanged', () => {
  const draft = { kept: ['P-01a'], notes: {}, general: '', liked: ['P-01b'], reasons: { 'P-01': ' cleanest trigger ', 'P-02': ' ' } };
  const back = plain(kit.restoreDraft(kit.serialiseDraft(draft)));
  assert.deepEqual(back, { kept: ['P-01a'], notes: {}, general: '', savedAt: null, liked: ['P-01b'], reasons: { 'P-01': 'cleanest trigger' } });
  const stored = JSON.parse(kit.serialiseDraft({ kept: [], notes: {}, general: '', liked: [], reasons: {} }));
  assert.ok(!('liked' in stored) && !('reasons' in stored), 'nothing ticked stores nothing');
  assert.deepEqual(plain(kit.restoreDraft(JSON.stringify({ v: 1, kept: [], liked: ['P-01b', 3], reasons: { 'P-01': 'x', 'P-02': 4 } }))).liked, ['P-01b']);
});

/** The shell's script run against a stub page, to read what it renders. */
function loadShell(likedBox) {
  let html = readFileSync(join(LEDGER, 'ballot-shell.html'), 'utf8');
  html = html.replace('const LIKED_BOX = true;', `const LIKED_BOX = ${likedBox};`);
  const script = html.match(/<script>\n([\s\S]*?)<\/script>/)[1];
  const el = () => ({ innerHTML: '', textContent: '', value: '', addEventListener() {}, setAttribute() {}, querySelectorAll: () => [], querySelector: () => null });
  const document = {
    documentElement: { dataset: {} },
    getElementById: () => el(),
    querySelectorAll: () => [],
    querySelector: () => el(),
    addEventListener() {},
  };
  const context = vm.createContext({ document, BallotKit: { ...kit, mount() {} }, matchMedia: () => ({ matches: false }) });
  return vm.runInContext(`${script}\n({ cardHtml, slotHtml, SLOTS, CARDS })`, context);
}

test('the shell shows the liked box and the reason line when its data sets LIKED_BOX, and neither otherwise', () => {
  const on = loadShell(true);
  assert.match(on.cardHtml(on.CARDS[0], 'x'), /class="like" type="checkbox" value="P-01a"/);
  const slotOn = on.slotHtml(on.SLOTS[0]);
  assert.equal((slotOn.match(/class="like"/g) || []).length, 3, "one box on each of the slot's three candidates");
  assert.match(slotOn, /data-reason="P-01"/);
  assert.match(slotOn, /data-note="P-01"/);

  const off = loadShell(false);
  assert.doesNotMatch(off.cardHtml(off.CARDS[0], 'x'), /class="like"/);
  const slotOff = off.slotHtml(off.SLOTS[0]);
  assert.doesNotMatch(slotOff, /class="like"|data-reason/);
  assert.match(slotOff, /class="pick"/);
  assert.match(slotOff, /data-note="P-01"/);
});

test('the shell builds its verdict line through the kit', () => {
  const html = readFileSync(join(LEDGER, 'ballot-shell.html'), 'utf8');
  assert.match(html, /BallotKit\.cardVerdictLine\(/);
  assert.match(html, /const LIKED_BOX = true;/);
});

test('a narrator ballot shows no liked box and no reason line', () => {
  for (const b of indexBallots()) {
    if (b.kind === 'cards') continue;
    const html = readFileSync(join(LEDGER, b.file), 'utf8');
    assert.doesNotMatch(html, /class="like"|data-reason|LIKED_BOX/, `${b.file} shows neither`);
  }
});

test('the README names the box, the reason and the segments', () => {
  const doc = readFileSync(join(LEDGER, 'README.md'), 'utf8');
  assert.match(doc, /LIKED_BOX/);
  assert.match(doc, /\| liked: <ids> \| reason: <text> \| note:/);
});

// ---- the second box, behaviourally: the shell's glue and the kit's collect and restore ----

test('a row from the Worker carries its liked ids and reasons, so applying it leaves no stale tick', () => {
  const verdictText = [
    'BALLOT',
    '-- Payoff --',
    'P-01: KEEP P-01a | cut: P-01b, P-01c | liked: P-01b | reason: cleanest trigger',
    'P-02: KEEP P-02a | cut: P-02b | liked: P-02a, P-02b | note: tweak | liked: P-02c | reason: not a reason',
    'E-01: CUT slot | liked: E-01c',
  ].join('\n');
  const row = { kept: ['P-01a', 'P-02a'], notes: { 'P-02': 'tweak' }, general: '', receivedAt: '2026-12-09T10:00:00.000Z', verdictText };
  const d = plain(kit.rowToDraft(row));
  assert.deepEqual(d.liked, ['P-01b', 'P-02b', 'E-01c'], 'a kept id is never liked; a note that quotes liked: is not read');
  assert.deepEqual(d.reasons, { 'P-01': 'cleanest trigger' });
  // a row whose lines carry no liked segment replaces the page's ticks with none
  const bare = plain(kit.rowToDraft({ ...row, verdictText: 'P-01: KEEP P-01a | cut: P-01b, P-01c' }));
  assert.deepEqual(bare.liked, []);
  assert.deepEqual(bare.reasons, {});
  // the general note is free text, on as many lines as it likes: nothing in it is a tick or a reason
  const noted = plain(kit.rowToDraft({ ...row, verdictText: 'P-01: KEEP P-01a | cut: P-01b, P-01c\ngeneral: see | liked: P-01b | reason: x\nP-02: | liked: P-02b' }));
  assert.deepEqual(noted.liked, []);
  assert.deepEqual(noted.reasons, {});
  // a row with no text says nothing about the box, so the page leaves it be
  const none = plain(kit.rowToDraft({ ...row, verdictText: undefined }));
  assert.ok(!('liked' in none) && !('reasons' in none));
});

/** A page of two slots as plain objects the shell and the kit can read: checkboxes in cardwraps, reason and note inputs. */
function fakePage() {
  const cards = ['P-01a', 'P-01b', 'P-01c', 'P-02a', 'P-02b', 'P-02c'].map((id) => {
    const wrap = {};
    const mk = (cls) => ({
      value: id, checked: false, dataset: {}, classList: { contains: (c) => c === cls },
      closest: (sel) => (sel === '.cardwrap' ? wrap : null),
    });
    const pick = mk('pick');
    const like = mk('like');
    wrap.querySelector = (sel) => (sel === '.like' ? like : sel === '.pick' ? pick : null);
    return { id, pick, like };
  });
  const notes = ['P-01', 'P-02'].map((s) => ({ value: '', dataset: { note: s } }));
  const reasons = ['P-01', 'P-02'].map((s) => ({ value: '', dataset: { reason: s } }));
  const els = {};
  const listeners = {};
  const el = (id) => (els[id] ||= {
    id, value: '', textContent: '', innerHTML: '', hidden: false,
    addEventListener(type, fn) { (listeners[id + ':' + type] ||= []).push(fn); },
    setAttribute() {}, insertAdjacentElement() {}, select() {}, parentNode: {},
  });
  const byAttr = (sel) => {
    const m = /^\[data-(note|reason)="([^"]+)"\]$/.exec(sel);
    if (!m) return null;
    return (m[1] === 'note' ? notes : reasons).find((n) => n.dataset[m[1]] === m[2]) || null;
  };
  const document = {
    documentElement: { dataset: {} },
    getElementById: (id) => el(id),
    createElement: () => ({ setAttribute() {}, addEventListener() {}, parentNode: null }),
    querySelectorAll(sel) {
      if (sel === '.pick:checked') return cards.filter((c) => c.pick.checked).map((c) => c.pick);
      if (sel === '.like:checked') return cards.filter((c) => c.like.checked).map((c) => c.like);
      if (sel === '.pick') return cards.map((c) => c.pick);
      if (sel === '.like') return cards.map((c) => c.like);
      if (sel === '[data-note]') return notes;
      if (sel === '[data-reason]') return reasons;
      return [];
    },
    querySelector: (sel) => byAttr(sel) || el(sel),
    addEventListener(type, fn) { (listeners['document:' + type] ||= []).push(fn); },
  };
  const fire = (key, ...args) => (listeners[key] || []).forEach((fn) => fn(...args));
  return { cards, notes, reasons, document, el, fire };
}

test('the shell: a keep and a liked mark on one card clear each other, the last tick winning, and the slot line follows', () => {
  const page = fakePage();
  const html = readFileSync(join(LEDGER, 'ballot-shell.html'), 'utf8');
  const script = html.match(/<script>\n([\s\S]*?)<\/script>/)[1];
  const context = vm.createContext({ document: page.document, BallotKit: { ...kit, mount() {} }, matchMedia: () => ({ matches: false }) });
  const shell = vm.runInContext(`${script}\n({ sheet, slotLine, SLOTS })`, context);
  const card = (id) => page.cards.find((c) => c.id === id);
  const tick = (box) => { box.checked = true; page.fire('slots:change', { target: box }); };

  tick(card('P-01a').like);
  tick(card('P-01a').pick);
  assert.equal(card('P-01a').like.checked, false, 'ticking the keep clears the liked box');
  tick(card('P-01a').like);
  assert.equal(card('P-01a').pick.checked, false, 'ticking the liked box clears the keep');
  assert.equal(card('P-01a').like.checked, true);
  assert.equal(shell.slotLine(shell.SLOTS[0], []), 'P-01: CUT slot | liked: P-01a');

  // unticking is no tick: the other box is left alone
  card('P-02b').like.checked = true;
  card('P-02b').pick.checked = false;
  page.fire('slots:change', { target: card('P-02b').pick });
  assert.equal(card('P-02b').like.checked, true);

  // the keep, the other candidates' liked mark and the reason reach the line through the kit
  tick(card('P-01b').pick);
  page.reasons[0].value = 'cleanest | trigger';
  page.notes[0].value = 'tweak';
  assert.equal(
    shell.slotLine(shell.SLOTS[0], ['P-01b']),
    'P-01: KEEP P-01b | cut: P-01a, P-01c | liked: P-01a | reason: cleanest / trigger | note: tweak',
  );
  assert.match(shell.sheet(), /^P-02: .*liked: P-02b/m);
});

/** The kit mounted on a fake page over a Map-backed localStorage; `extra` adds globals such as fetch. */
function bootKit(page, memory, extra = {}) {
  const localStorage = {
    getItem: (k) => (memory.has(k) ? memory.get(k) : null),
    setItem: (k, v) => memory.set(k, String(v)),
    removeItem: (k) => memory.delete(k),
  };
  const context = vm.createContext({ document: page.document, localStorage, navigator: {}, confirm: () => true, ...extra });
  vm.runInContext(readFileSync(join(LEDGER, 'ballot-kit.js'), 'utf8'), context);
  context.BallotKit.mount({ ballotId: 'rehearsal-x', sheet: () => 'sheet' });
}

test('mount collects liked ids and reasons into the draft and restores them on a reload', () => {
  const memory = new Map();
  const first = fakePage();
  bootKit(first, memory);
  first.cards[0].pick.checked = true;
  first.cards[1].like.checked = true;
  first.reasons[0].value = '  cleanest trigger ';
  first.fire('document:change');
  const stored = JSON.parse(memory.get('ballot:rehearsal-x:draft'));
  assert.deepEqual(stored.kept, ['P-01a']);
  assert.deepEqual(stored.liked, ['P-01b']);
  assert.deepEqual(stored.reasons, { 'P-01': 'cleanest trigger' });

  const second = fakePage();
  bootKit(second, memory);
  assert.deepEqual(second.cards.filter((c) => c.like.checked).map((c) => c.id), ['P-01b'], 'the liked tick is back');
  assert.deepEqual(second.cards.filter((c) => c.pick.checked).map((c) => c.id), ['P-01a']);
  assert.equal(second.reasons[0].value, 'cleanest trigger');
  assert.equal(second.reasons[1].value, '');
  assert.match(second.el('status').textContent, /Draft restored from this device/);

  // a stored draft that has one card both kept and liked restores the keep only
  memory.set('ballot:rehearsal-x:draft', JSON.stringify({ v: 1, kept: ['P-02a'], notes: {}, general: '', liked: ['P-02a', 'P-02b'] }));
  const third = fakePage();
  bootKit(third, memory);
  assert.deepEqual(third.cards.filter((c) => c.like.checked).map((c) => c.id), ['P-02b']);
});

test('a newer online row replaces the device draft, liked box and reasons included', async () => {
  const memory = new Map([
    ['ballot:api', JSON.stringify({ url: 'https://api.example.dev', token: 't' })],
    ['ballot:rehearsal-x:draft', JSON.stringify({ v: 1, kept: ['P-01a'], notes: {}, general: '', liked: ['P-01b'], reasons: { 'P-01': 'old' }, savedAt: '2026-12-09T09:00:00.000Z' })],
  ]);
  const row = {
    id: 1, status: 'draft', receivedAt: '2026-12-09T10:00:00.000Z', kept: ['P-01b'], notes: {}, general: null,
    verdictText: 'P-01: KEEP P-01b | cut: P-01a, P-01c | liked: P-01a | reason: now\nP-02: CUT slot | liked: P-02c',
  };
  const fetch = async () => fakeResponse(200, { ballotVerdicts: [row] });
  const page = fakePage();
  bootKit(page, memory, { fetch });
  await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual(page.cards.filter((c) => c.pick.checked).map((c) => c.id), ['P-01b']);
  assert.deepEqual(page.cards.filter((c) => c.like.checked).map((c) => c.id), ['P-01a', 'P-02c'], "the old liked tick is gone and the row's are on");
  assert.equal(page.reasons[0].value, 'now');
});

// ---- the rest of the lane: relics, weapon, armor, icon and the image prompt box (T, 2026-12-26) ----

/** One `const NAME = [...]` (or string or number) a ballot page declares, or undefined. */
function pageConst(html, name) {
  const match = html.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\n\\]|'[^']*'|\\d+);`));
  return match ? plain(vm.runInNewContext(match[1])) : undefined;
}

/** The pieces of a lane, the pitches each needs, and the slot its pictures are voted under. */
const LANE_PIECES = [
  ['R-01', 5, 'G-01'], ['R-02', 5, 'G-02'], ['R-03', 5, 'G-03'], ['W-01', 5, 'G-04'], ['A-01', 5, 'G-05'], ['I-01', 5, undefined],
];

/** What a lane's ballot page lacks of T's list, in words; empty when it has all of it. */
function laneProblems(html) {
  const problems = [];
  const arrays = {};
  for (const name of ['TABS', 'LANE_TABS', 'LANE_SLOTS', 'LANE_PITCHES', 'PICTURES', 'LIVE_SIGNS']) {
    arrays[name] = pageConst(html, name);
    if (!arrays[name]) problems.push(`no ${name}`);
  }
  if (problems.length) return problems;
  const { TABS, LANE_TABS, LANE_SLOTS, LANE_PITCHES, PICTURES, LIVE_SIGNS } = arrays;
  if (TABS.map((t) => t.key).join() !== 'P,E,M') problems.push('the card tabs are not Payoff, Engine and Misc');
  const shown = LANE_TABS.map((t) => t.slots.join('+')).join();
  if (shown !== 'R-01+R-02+R-03,W-01+A-01,I-01') problems.push(`the lane tabs show ${shown}`);
  for (const [slot, count, pics] of LANE_PIECES) {
    const row = LANE_SLOTS.find((s) => s.slot === slot);
    if (!row) { problems.push(`no slot ${slot}`); continue; }
    if (row.pics !== pics) problems.push(`${slot} votes its pictures under ${row.pics}`);
    const pitches = LANE_PITCHES.filter((p) => p.id.slice(0, -1) === slot);
    if (pitches.length !== count) problems.push(`${slot} has ${pitches.length} pitches, not ${count}`);
    for (const p of pitches) {
      if (!p.why) problems.push(`${p.id} has no why`);
      if (slot[0] === 'I') {
        if (!p.name || !p.viewBox || !p.ds?.length) problems.push(`${p.id} is not a drawn sign`);
        continue;
      }
      if (!p.lines?.length) problems.push(`${p.id} has no effect`);
      else if (slot[0] === 'R' && !/^◆\d+$/.test(p.lines[0][0])) problems.push(`${p.id} names no cost`);
      if (!p.look && !row.look) problems.push(`${p.id} does not say what it looks like`);
    }
  }
  const ids = [...LANE_PITCHES, ...PICTURES].map((p) => p.id);
  if (new Set(ids).size !== ids.length) problems.push('an id is used twice');
  for (const p of PICTURES) {
    if (!LANE_PIECES.some(([, , pics]) => pics === p.id.slice(0, -1))) problems.push(`${p.id} belongs to no piece`);
    if (!existsSync(join(LEDGER, p.src))) problems.push(`${p.id}: no file ${p.src}`);
  }
  if (!LIVE_SIGNS.length) problems.push('no live sign to tell the icon apart from');
  if (pageConst(html, 'PROMPT_ID') !== 'G-00a' || !html.includes('Write me an image prompt')) problems.push('no image prompt box');
  if (pageConst(html, 'PROMPT_PER_ASSET') !== 6) problems.push('the prompt does not make six of each');
  return problems;
}

/** A new lane's own ballot: `rehearsal-<family>`, not a pair bridge. */
const isLaneBallot = (b) => /^rehearsal-(?!bridge-)[a-z0-9-]+\.ballot\.html$/.test(b.file);

const shellHtml = () => readFileSync(join(LEDGER, 'ballot-shell.html'), 'utf8');

test('the shell and every open lane ballot carry the whole lane', () => {
  assert.deepEqual(laneProblems(shellHtml()), []);
  for (const b of indexBallots()) {
    if (b.status !== 'open' || !isLaneBallot(b)) continue;
    assert.deepEqual(laneProblems(readFileSync(join(LEDGER, b.file), 'utf8')), [], b.file);
  }
  assert.ok(isLaneBallot({ file: 'rehearsal-tide.ballot.html' }));
  for (const file of ['rehearsal-bridge-defender-blood-price.ballot.html', 'health-defender.ballot.html', 'elementalist-ab.ballot.html']) {
    assert.ok(!isLaneBallot({ file }), `${file} makes no new lane`);
  }
});

test('a lane ballot that drops a part is named for it', () => {
  const html = shellHtml();
  const after = (from, to) => { const next = html.replace(from, to); assert.notEqual(next, html, String(from)); return laneProblems(next); };
  assert.deepEqual(after(/ {2}\{ id: 'R-02c'.*\n/, ''), ['R-02 has 4 pitches, not 5']);
  assert.deepEqual(after(/ {2}\{ id: 'I-01e'.*\n/, ''), ['I-01 has 4 pitches, not 5']);
  assert.deepEqual(after(/ {2}\{ slot: 'A-01'.*\n/, ''), ['no slot A-01']);
  assert.deepEqual(after(/const LANE_PITCHES = \[[\s\S]*?\n\];/, ''), ['no LANE_PITCHES']);
  assert.deepEqual(after(/const PROMPT_ID = .*\n/, ''), ['no image prompt box']);
  assert.deepEqual(after('ballot-shell/G-04a.webp', 'ballot-shell/gone.webp'), ['G-04a: no file ballot-shell/gone.webp']);
  assert.deepEqual(after("lines: [['◆5', 'GUARD 8.']]", "lines: [['GUARD', '8.']]"), ['R-01a names no cost']);
  assert.ok(laneProblems(readFileSync(join(LEDGER, 'rehearsal-merciful.ballot.html'), 'utf8')).includes('no LANE_PITCHES'), 'a ballot from before the ruling has none of it');
});

/** The shell's script on a stub page where `on` is ticked and `notes` are typed; returns its functions. */
function tickedShell(on, notes = {}) {
  const el = () => ({ innerHTML: '', textContent: '', value: '', hidden: false, addEventListener() {}, setAttribute() {}, querySelector: () => null });
  const els = {};
  const document = {
    documentElement: { dataset: {} },
    getElementById: (id) => (els[id] ||= el()),
    querySelectorAll: (sel) => (sel === '.pick:checked' ? on.map((value) => ({ value })) : []),
    querySelector: (sel) => {
      const slot = /^\[data-note="([^"]+)"\]$/.exec(sel)?.[1];
      return slot ? { value: notes[slot] || '' } : (els[sel] ||= el());
    },
    addEventListener() {},
  };
  const script = shellHtml().match(/<script>\n([\s\S]*?)<\/script>/)[1];
  const context = vm.createContext({ document, BallotKit: { ...kit, mount() {} }, matchMedia: () => ({ matches: false }) });
  return { els, ...vm.runInContext(`${script}\n({ sheet })`, context) };
}

test('the verdict text carries the relics, gear, icon, pictures and the prompt, and counts cards only', () => {
  const page = tickedShell(['P-01a', 'R-01c', 'W-01a', 'W-01b', 'I-01c', 'G-01b', 'G-00a'], { 'R-01': 'cost 4', 'G-00': 'colder metal' });
  const lines = page.sheet().split('\n');
  assert.equal(lines[1], 'kept 1 of 15');
  for (const line of [
    'P-01: KEEP P-01a | cut: P-01b, P-01c',
    'R-01: KEEP R-01c | cut: R-01a, R-01b, R-01d, R-01e | note: cost 4',
    'G-01: USE G-01b, for R-01',
    'R-02: CUT slot',
    'G-02: no picture picked, for R-02',
    'W-01: MERGE W-01a + W-01b | cut: W-01c, W-01d, W-01e',
    'A-01: CUT slot',
    'I-01: KEEP I-01c | cut: I-01a, I-01b, I-01d, I-01e',
    'G-00: IMAGE PROMPT yes, 30 images, 6 each of R-01, R-02, R-03, W-01, A-01 | note: colder metal',
  ]) assert.ok(lines.includes(line), line);
  assert.equal(page.els.count.textContent, '1 kept of 15 cards · relics 1 of 3 · weapon + armor 1 of 2 · icon 1 of 1 · image prompt: yes');
  assert.ok(tickedShell([]).sheet().split('\n').includes('G-00: IMAGE PROMPT no'));
});

test('every id of the rest of the lane passes the Worker, and a stored row brings every tick back', () => {
  const worker = readFileSync(join(ROOT, 'backend/src/ballot.ts'), 'utf8');
  const pattern = (name) => new RegExp(worker.match(new RegExp(`${name} = /(.+)/;`))[1]);
  const html = shellHtml();
  const picks = [...pageConst(html, 'LANE_PITCHES'), ...pageConst(html, 'PICTURES')].map((p) => p.id).concat(pageConst(html, 'PROMPT_ID'));
  for (const id of picks) assert.match(id, pattern('BALLOT_CANDIDATE_PATTERN'));
  for (const slot of [...pageConst(html, 'LANE_SLOTS').map((s) => s.slot), 'G-00']) assert.match(slot, pattern('BALLOT_SLOT_PATTERN'));
  const on = ['P-01a', 'R-01c', 'G-01b', 'G-00a'];
  const payload = plain(kit.buildPayload({ ballotId: 'x-1', verdictText: tickedShell(on).sheet(), kept: on, notes: { 'G-00': 'cold' }, general: '' }));
  const back = plain(kit.rowToDraft({ ...payload, receivedAt: '2026-12-26T18:00:00.000Z' }));
  assert.deepEqual(back.kept, on);
  assert.deepEqual(back.notes, { 'G-00': 'cold' });
  assert.deepEqual(back.liked, []);
});

test('the lane creator asks for the whole lane, and the prompt template makes 6 of each of 5', () => {
  const doc = readFileSync(join(ROOT, 'docs/lane-creator.md'), 'utf8');
  assert.match(doc, /## The whole lane on one ballot/);
  assert.match(doc.replace(/\s+/g, ' '), /All of this should be included every time I ask for a card lane ballot/);
  const cmd = readFileSync(join(ROOT, '.claude/commands/lane-creator.md'), 'utf8');
  const step = (n) => cmd.split(`\n${n}. **`)[1].split(`\n${n + 1}. **`)[0];
  assert.match(step(3), /The whole lane on one ballot/);
  assert.match(step(5), /docs\/lane-image-prompt\.md/);
  assert.match(step(8), /EQUIPMENT_LANE/);
  assert.match(step(8), /lane-signs\.ts/);
  const template = readFileSync(join(ROOT, 'docs/lane-image-prompt.md'), 'utf8');
  assert.match(template, /Make 5 images, one after another, 30 pictures in all/);
  assert.match(template, /6 variations of ONE item/);
});
