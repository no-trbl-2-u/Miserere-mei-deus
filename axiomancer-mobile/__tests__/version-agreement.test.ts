/**
 * @jest-environment node
 */

import * as fs from 'fs';
import * as path from 'path';

const root = path.resolve(__dirname, '..');
const read = (file: string) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

describe('one version everywhere', () => {
    it('the app and the mobile package say the same version', () => {
        expect(read('app.json').expo.version).toBe(read('package.json').version);
    });

    it('every package in the repo says the app version', () => {
        const version = read('app.json').expo.version;
        for (const pkg of ['../package.json', '../axiomancer-mechanics/package.json', '../backend/package.json']) {
            expect(read(pkg).version).toBe(version);
        }
    });
});
