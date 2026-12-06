import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { planAct1Walk } from './act1-walk';

/**
 * The feature map's list of the map-event kinds the Act 1 pools carry. The map
 * reads it to say which gate-fed routes a player reaches by play; this test is
 * the only writer, so a new or removed kind in the pools fails here until the
 * file is regenerated: `ACT1_KINDS_SEED=1 npx vitest run src/World/act1-walk.kinds.test.ts`.
 */
const KINDS_PATH = path.resolve(__dirname, '../../../scripts/feature-map.act1-kinds.json');
const SEED = process.env.ACT1_KINDS_SEED === '1';

const carried = planAct1Walk().carried.filter(k => k !== 'none');
const fresh = `${JSON.stringify({ carried }, null, 2)}\n`;

describe('the feature map Act 1 kinds list', () => {
    it('matches the kinds the Act 1 pools carry', () => {
        if (SEED) fs.writeFileSync(KINDS_PATH, fresh);
        expect(fs.readFileSync(KINDS_PATH, 'utf8')).toBe(fresh);
    });
});
