import * as fs from 'fs';
import * as path from 'path';
import { CARD_LANES, STARTING_CARD_IDS, getCardLane, nextUpgradeId } from '@mechanics';
import { artMirrored } from '@/components/combat/encounter/card-art-facing';
import { CARD_ART_POOL, FALLBACK_CARD_ART, cardArtFor } from '../index';

describe('card art registry', () => {
    it('gives every starting card a painting, not the fallback', () => {
        for (const id of new Set(STARTING_CARD_IDS)) {
            expect(cardArtFor(id)).not.toBe(FALLBACK_CARD_ART);
        }
    });

    it('gives the grey starters and hostile cards five unique non-pool paintings', () => {
        const art = ['grey-strike', 'grey-ward', 'grey-word', 'barnacle', 'pledge'].map(cardArtFor);
        expect(new Set(art).size).toBe(5);
        for (const a of art) {
            expect(a).not.toBe(FALLBACK_CARD_ART);
            expect(CARD_ART_POOL).not.toContain(a);
        }
    });

    it('gives every Blood Price card its own painting', () => {
        const ids = getCardLane('blood-price')?.cardIds ?? [];
        expect(ids.length).toBeGreaterThan(0);
        const art = ids.map(cardArtFor);
        for (const a of art) expect(a).not.toBe(FALLBACK_CARD_ART);
        expect(new Set(art).size).toBe(ids.length);
    });

    it('leaves no torio painting on a Blood Price card', () => {
        const prov = JSON.parse(
            fs.readFileSync(path.join(__dirname, '..', 'provenance.json'), 'utf-8'),
        ) as { covers?: string[] | string; artist?: string }[];
        const bpIds = new Set((getCardLane('blood-price')?.cardIds ?? []).map((id) => `${id}.webp`));
        const owners = prov.filter((e) => (Array.isArray(e.covers) ? e.covers : []).some((c) => bpIds.has(c)));
        expect(owners).toHaveLength(1);
        expect(owners[0].artist ?? '').not.toMatch(/torio/i);
    });

    it('gives every Defender card its own painting', () => {
        const ids = getCardLane('defender')?.cardIds ?? [];
        expect(ids.length).toBeGreaterThan(0);
        const art = ids.map(cardArtFor);
        for (const a of art) expect(a).not.toBe(FALLBACK_CARD_ART);
        expect(new Set(art).size).toBe(ids.length);
    });

    it('gives every Merciful card its own painting', () => {
        const ids = getCardLane('merciful')?.cardIds ?? [];
        expect(ids.length).toBeGreaterThan(0);
        const art = ids.map(cardArtFor);
        for (const a of art) expect(a).not.toBe(FALLBACK_CARD_ART);
        expect(new Set(art).size).toBe(ids.length);
    });

    it('gives every Elementalist card its own painting', () => {
        const ids = getCardLane('elementalist')?.cardIds ?? [];
        expect(ids.length).toBeGreaterThan(0);
        const art = ids.map(cardArtFor);
        for (const a of art) expect(a).not.toBe(FALLBACK_CARD_ART);
        expect(new Set(art).size).toBe(ids.length);
    });

    it('falls back for an unmapped id', () => {
        expect(cardArtFor('no-such-card')).toBe(FALLBACK_CARD_ART);
        expect(cardArtFor('no-such-card+')).toBe(FALLBACK_CARD_ART);
    });

    it('keeps the base painting, the same way round, at every upgrade a card can take', () => {
        const bases = new Set([...STARTING_CARD_IDS, ...CARD_LANES.flatMap((lane) => lane.cardIds)]);
        const deepest = new Map<string, number>();
        for (const base of bases) {
            let level = 0;
            for (let id = nextUpgradeId(base); id !== undefined; id = nextUpgradeId(id)) {
                level += 1;
                expect({ id, art: cardArtFor(id), mirrored: artMirrored(id) })
                    .toEqual({ id, art: cardArtFor(base), mirrored: artMirrored(base) });
            }
            deepest.set(base, level);
        }
        // The sweep reached one, two and three upgrades.
        expect(new Set(deepest.values())).toEqual(new Set([1, 2, 3]));
    });

    it('draws some paintings mirrored and some not, and holds a known id of each', () => {
        const bases = [...new Set([...STARTING_CARD_IDS, ...CARD_LANES.flatMap((lane) => lane.cardIds)])];
        const mirrored = bases.filter((id) => artMirrored(id));
        expect(mirrored.length).toBeGreaterThan(0);
        expect(mirrored.length).toBeLessThan(bases.length);
        expect(artMirrored('pledge')).toBe(true);
        expect(artMirrored('grey-strike')).toBe(false);
        expect(artMirrored('pledge+')).toBe(true);
        expect(artMirrored('grey-strike+')).toBe(false);
    });
});
