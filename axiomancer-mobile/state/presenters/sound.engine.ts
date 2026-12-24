/**
 * The sound-effect table. Pure: no audio, no React.
 *
 * `playEffect` (`lib/platform/audio.ts`) reads which bundled file an effect id
 * plays and how loud. An id mapped to `null` has no file and is silent. Each
 * file's source and licence are recorded in `assets/audio/provenance.json`.
 */

export const EFFECT_IDS = ['card', 'die', 'hit', 'block', 'fall', 'win', 'reward'] as const;

export type EffectId = (typeof EFFECT_IDS)[number];

/** Effect id to bundled asset, or `null` for none. */
export const SOUND_EFFECTS: Record<EffectId, number | null> = {
    card: require('@/assets/audio/card.mp3') as number,
    die: require('@/assets/audio/die.mp3') as number,
    hit: require('@/assets/audio/hit.mp3') as number,
    block: require('@/assets/audio/block.mp3') as number,
    fall: require('@/assets/audio/fall.mp3') as number,
    win: require('@/assets/audio/win.mp3') as number,
    reward: require('@/assets/audio/reward.mp3') as number,
};

/** The asset an id plays; `null` for an id with no file or no entry. */
export function effectAsset(id: string): number | null {
    return Object.prototype.hasOwnProperty.call(SOUND_EFFECTS, id) ? SOUND_EFFECTS[id as EffectId] : null;
}

/** The player volume, 0 to 1, for the Settings effects volume, 0 to 100. */
export function effectVolume(sfxVolume: number): number {
    return Math.min(1, Math.max(0, sfxVolume / 100));
}
