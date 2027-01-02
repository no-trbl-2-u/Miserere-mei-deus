/**
 * The ink of a thing that destroys or refuses, on stone: the theme's red, walked
 * toward the stone's word ink only as far as it must to be read.
 */

import { contrastOf, mixHex } from '@/theme/palette';
import { useInks, useTheme } from '@/theme/slate';

/** The least contrast for large, bold words. */
const LARGE_WORDS = 3;

export function useDangerInk(): string {
    const { bars, stone } = useTheme();
    const words = useInks('stone').words;
    for (const t of [0, 0.2, 0.4, 0.6, 0.8]) {
        const mixed = t === 0 ? bars.foe : mixHex(bars.foe, words, t);
        if (contrastOf(mixed, stone.face) >= LARGE_WORDS) return mixed;
    }
    return words;
}
