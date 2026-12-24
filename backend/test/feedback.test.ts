import { env, SELF } from 'cloudflare:test';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FEEDBACK_PATH } from '../src/contract';
import type { Feedback, FeedbackPost } from '../src/contract';

const BASE = 'https://miserere-api.test';
const OWNER = { Authorization: 'Bearer test-token' };
const TESTER = { Authorization: 'Bearer tester-token' };

const valid: FeedbackPost = { kind: 'bug', body: 'the map is dark', appVersion: '1.4.0 preview' };

function post(body: unknown, headers: Record<string, string> = TESTER): Promise<Response> {
    return SELF.fetch(`${BASE}${FEEDBACK_PATH}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: typeof body === 'string' ? body : JSON.stringify(body),
    });
}

async function list(query = ''): Promise<Feedback[]> {
    const response = await SELF.fetch(`${BASE}${FEEDBACK_PATH}${query}`, { headers: OWNER });
    expect(response.status).toBe(200);
    return (await response.json<{ feedback: Feedback[] }>()).feedback;
}

beforeEach(async () => {
    await env.DB.prepare('DELETE FROM feedback').run();
});

describe('POST /v1/feedback', () => {
    it.each([
        ['the tester token', TESTER],
        ['the owner token', OWNER],
    ])('stores a valid body with %s', async (_name, headers) => {
        const response = await post(valid, headers);
        expect(response.status).toBe(201);
        const created = await response.json<{ id: number; receivedAt: string }>();
        expect(await list()).toEqual([{ id: created.id, createdAt: created.receivedAt, source: 'human', ...valid }]);
    });

    it('stores the text as given, markup, quotes and outer space included', async () => {
        const body = "  '); DROP TABLE feedback; --\n<script>x</script> \u{1F480}  ";
        expect((await post({ ...valid, kind: 'proposal', body, source: 'harness' })).status).toBe(201);
        expect(await list()).toMatchObject([{ kind: 'proposal', body, source: 'harness' }]);
    });

    it('takes 1 and 1,000 characters, counted after trimming', async () => {
        expect((await post({ ...valid, body: ' a ' })).status).toBe(201);
        expect((await post({ ...valid, body: `  ${'a'.repeat(1000)}  ` })).status).toBe(201);
    });

    it('drops keys the contract does not name', async () => {
        expect((await post({ ...valid, id: 999, createdAt: '1999', extra: true })).status).toBe(201);
        const [row] = await list();
        expect(Object.keys(row).sort()).toEqual(['appVersion', 'body', 'createdAt', 'id', 'kind', 'source']);
        expect(row.id).not.toBe(999);
    });

    it.each([
        ['an empty body', { ...valid, body: '' }],
        ['a blank body', { ...valid, body: ' \n\t ' }],
        ['an over-long body', { ...valid, body: 'a'.repeat(1001) }],
        ['a body that is not text', { ...valid, body: ['a'] }],
        ['no body', { kind: 'bug', appVersion: '1' }],
        ['an unknown kind', { ...valid, kind: 'praise' }],
        ['no kind', { body: 'a', appVersion: '1' }],
        ['no app version', { kind: 'bug', body: 'a' }],
        ['an over-long app version', { ...valid, appVersion: 'v'.repeat(201) }],
        ['an unknown source', { ...valid, source: 'robot' }],
        ['an array', [valid]],
        ['null', null],
        ['broken JSON', '{"kind":'],
    ])('answers 400 to %s and stores nothing', async (_name, body) => {
        expect((await post(body)).status).toBe(400);
        expect(await list()).toEqual([]);
    });

    it('answers 413 to a request over 4 KB and stores nothing', async () => {
        expect((await post({ ...valid, extra: 'x'.repeat(4096) })).status).toBe(413);
        expect(await list()).toEqual([]);
    });

    it('answers 401 with no token or a wrong one', async () => {
        expect((await post(valid, {})).status).toBe(401);
        expect((await post(valid, { Authorization: 'Bearer nope' })).status).toBe(401);
        expect(await list()).toEqual([]);
    });

    it('logs nothing, on a stored or a refused body', async () => {
        const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((level) => vi.spyOn(console, level));
        await post(valid);
        await post({ ...valid, body: 'a'.repeat(1001) });
        for (const spy of spies) {
            expect(spy).not.toHaveBeenCalled();
            spy.mockRestore();
        }
    });
});

describe('GET /v1/feedback', () => {
    it('answers the owner token newest first, filtered by source', async () => {
        for (const source of ['human', 'harness', 'sim'] as const) {
            expect((await post({ ...valid, body: source, source })).status).toBe(201);
        }
        expect((await list()).map((f) => f.body)).toEqual(['sim', 'harness', 'human']);
        expect((await list('?source=all')).length).toBe(3);
        expect((await list('?source=harness')).map((f) => f.body)).toEqual(['harness']);
        expect((await SELF.fetch(`${BASE}${FEEDBACK_PATH}?source=robot`, { headers: OWNER })).status).toBe(400);
    });

    it('refuses the tester token and no token with 401', async () => {
        await post(valid);
        for (const headers of [TESTER, {}]) {
            const response = await SELF.fetch(`${BASE}${FEEDBACK_PATH}`, { headers });
            expect(response.status).toBe(401);
            expect(await response.text()).not.toContain(valid.body);
        }
    });
});
