/** The feedback client: one POST, the Worker's body, and an honest true or false. */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { canSendFeedback, sendFeedback } from '@/lib/feedback';
import type { PuzzleFetch } from '@/lib/puzzleAttempts';

jest.mock('@/lib/buildProfile', () => ({
    isDevToolsEnabled: jest.fn(() => false),
    getBuildProfile: jest.fn(() => 'preview'),
    getBuildCommit: jest.fn(() => null),
}));

beforeEach(() => {
    process.env.EXPO_PUBLIC_PUZZLE_API_URL = 'https://miserere-api.example.workers.dev/';
    process.env.EXPO_PUBLIC_PUZZLE_API_TOKEN = 'tester-token';
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
    delete process.env.EXPO_PUBLIC_PUZZLE_API_URL;
    delete process.env.EXPO_PUBLIC_PUZZLE_API_TOKEN;
    jest.restoreAllMocks();
});

const draft = { kind: 'bug', text: '  the map jumps ' } as const;

describe('canSendFeedback', () => {
    it('is true with the API and its token baked in, and false with either missing', () => {
        expect(canSendFeedback()).toBe(true);
        delete process.env.EXPO_PUBLIC_PUZZLE_API_TOKEN;
        expect(canSendFeedback()).toBe(false);
        process.env.EXPO_PUBLIC_PUZZLE_API_TOKEN = 'tester-token';
        delete process.env.EXPO_PUBLIC_PUZZLE_API_URL;
        expect(canSendFeedback()).toBe(false);
    });
});

describe('sendFeedback', () => {
    it('posts {kind, body, appVersion, source} once to /v1/feedback with the bearer token and resolves true', async () => {
        const fetcher = jest.fn<PuzzleFetch>(async () => ({ ok: true, status: 201 }));
        await expect(sendFeedback(draft, fetcher)).resolves.toBe(true);
        expect(fetcher).toHaveBeenCalledTimes(1);
        const [url, init] = fetcher.mock.calls[0];
        expect(url).toBe('https://miserere-api.example.workers.dev/v1/feedback');
        expect(init.method).toBe('POST');
        expect(init.headers.Authorization).toBe('Bearer tester-token');
        expect(JSON.parse(init.body)).toEqual({
            kind: 'bug',
            body: 'the map jumps',
            appVersion: expect.stringContaining('preview'),
            source: 'harness',
        });
    });

    it('resolves false on a non-2xx', async () => {
        const fetcher = jest.fn<PuzzleFetch>(async () => ({ ok: false, status: 500 }));
        await expect(sendFeedback(draft, fetcher)).resolves.toBe(false);
    });

    it('resolves false when the fetch throws', async () => {
        const fetcher = jest.fn<PuzzleFetch>(async () => { throw new Error('offline'); });
        await expect(sendFeedback(draft, fetcher)).resolves.toBe(false);
    });

    it('resolves false and makes no request when the build has no API', async () => {
        delete process.env.EXPO_PUBLIC_PUZZLE_API_URL;
        const fetcher = jest.fn<PuzzleFetch>(async () => ({ ok: true, status: 201 }));
        await expect(sendFeedback(draft, fetcher)).resolves.toBe(false);
        expect(fetcher).not.toHaveBeenCalled();
    });
});
