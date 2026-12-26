/**
 * The cutscenes asset module bundles its narrator and nineteen scene pictures with
 * provenance. Hermetic: reads only the registry, the bundled files and the
 * provenance record.
 */
import fs from 'fs';
import path from 'path';
import { BREAKWATER_HAZARD_NODES } from '@mechanics';

import { hazardRoadPlace } from '@/components/hazard/road/road.places';

import { cutsceneScene, CUTSCENE_FALLBACK, CUTSCENE_SCENES } from '../index';

const DIR = path.resolve(__dirname, '..');
const SCENES = ['windmill-headland', 'clifftop-chapel', 'old-watchtower', 'high-pass', 'charcoal-wood-arrival', 'gallows-crossroads', 'harbour-quay', 'wreck-reef', 'sea-cave', 'harbour-town', 'lighthouse', 'keep-gate', 'sea-keep', 'river-bridge', 'walled-manor', 'beacon-crags-arrival', 'lantern-deep-arrival', 'vault-door', 'deep-stair'];

const covered = (): string => {
    const record = JSON.parse(fs.readFileSync(path.join(DIR, 'provenance.json'), 'utf-8'));
    return record.flatMap((e: { covers: string[] }) => e.covers).join('\n');
};

describe('cutscenes asset module', () => {
    it('bundles the narrator with a provenance entry, and the Hermit copy is gone', () => {
        expect(fs.existsSync(path.join(DIR, 'narrator.webp'))).toBe(true);
        expect(fs.existsSync(path.join(DIR, 'narrator-standin.webp'))).toBe(false);
        expect(covered()).toContain('narrator.webp');
    });

    it('lists exactly the scenes the maps author, so none falls back to the default picture', () => {
        const content = fs.readFileSync(path.join(DIR, '../../../../axiomancer-mechanics/src/World/MapEvents/content.ts'), 'utf-8');
        const authored = new Set([...content.matchAll(/\bscene: '([\w-]+)'/g)].map((m) => m[1]));
        expect([...authored].filter((id) => !SCENES.includes(id!))).toEqual([]);
        expect(authored.size).toBeGreaterThan(10);
    });

    it.each(SCENES)('bundles the %s picture with a provenance entry, its own file', (id) => {
        expect(fs.existsSync(path.join(DIR, `scene-${id}.webp`))).toBe(true);
        expect(covered()).toContain(`scene-${id}.webp`);
        const src = fs.readFileSync(path.join(DIR, 'index.ts'), 'utf-8');
        expect(src).toContain(`require('./scene-${id}.webp')`);
    });

    it('resolves the four new scenes to distinct assets, not the fallback', () => {
        const images = ["beacon-crags-arrival","lantern-deep-arrival","vault-door","deep-stair"].map(cutsceneScene);
        expect(new Set(images.map(i => i.source)).size).toBe(4);
        for (const img of images) expect(img.source).not.toBe(CUTSCENE_FALLBACK.source);
    });

    it.each([...BREAKWATER_HAZARD_NODES])('the hazard road at %s draws its scene in the picture\'s own shape', (nodeId) => {
        const place = hazardRoadPlace(nodeId)!;
        const { id } = Object.values(CUTSCENE_SCENES).find((s) => s.source === place.source)!;
        const bytes = fs.readFileSync(path.join(DIR, `scene-${id}.webp`));
        expect(bytes.toString('latin1', 12, 16)).toBe('VP8 ');
        const size = { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
        expect(place.ratio).toBeCloseTo(size.height / size.width, 5);
    });

    it('never points into Potential Assets', () => {
        const src = fs.readFileSync(path.join(DIR, 'index.ts'), 'utf-8');
        for (const m of src.matchAll(/require\('([^']*)'\)/g)) expect(m[1]).not.toContain('Potential Assets');
    });
});

