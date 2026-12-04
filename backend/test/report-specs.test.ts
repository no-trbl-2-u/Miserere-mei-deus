import { SELF } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';

import { REPORT_NAMES, REPORT_SPECS } from '../src/reports';

const BASE = 'https://miserere-api.test';
const AUTH = { Authorization: 'Bearer test-token' };

const DEFAULTS: Record<string, string> = {
    'card-usage': 'human',
    'card-gaps': 'human',
    'signature-usage': 'human',
    'card-vs-bot': 'human',
    'run-summary': 'all',
    'run-ends': 'all',
    'run-pacing': 'all',
    coverage: 'all',
};

describe('report specs', () => {
    it('covers every report name', () => {
        expect(Object.keys(REPORT_SPECS).sort()).toEqual([...REPORT_NAMES].sort());
        expect(Object.keys(DEFAULTS).sort()).toEqual([...REPORT_NAMES].sort());
    });

    for (const name of REPORT_NAMES) {
        it(`${name} defaults to ${DEFAULTS[name]}`, async () => {
            expect(REPORT_SPECS[name].defaultSource).toBe(DEFAULTS[name]);
            const res = await SELF.fetch(`${BASE}/v1/reports/${name}`, { headers: AUTH });
            expect(res.status).toBe(200);
            const body = (await res.json()) as { source?: string };
            if (name !== 'card-vs-bot') expect(body.source).toBe(DEFAULTS[name]);
        });
    }
});
