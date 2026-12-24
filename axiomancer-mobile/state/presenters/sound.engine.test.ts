import { EFFECT_IDS, SOUND_EFFECTS, effectAsset, effectVolume } from './sound.engine';

describe('the sound-effect table', () => {
    it('lists the seven effects, each with an entry', () => {
        expect([...EFFECT_IDS]).toEqual(['card', 'die', 'hit', 'block', 'fall', 'win', 'reward']);
        expect(Object.keys(SOUND_EFFECTS)).toEqual([...EFFECT_IDS]);
    });

    it('answers null for an id it does not list, inherited names included', () => {
        expect(effectAsset('drum')).toBeNull();
        expect(effectAsset('toString')).toBeNull();
    });

    it('turns the Settings volume into a player volume, clamped', () => {
        expect(effectVolume(0)).toBe(0);
        expect(effectVolume(80)).toBe(0.8);
        expect(effectVolume(140)).toBe(1);
        expect(effectVolume(-5)).toBe(0);
    });
});
