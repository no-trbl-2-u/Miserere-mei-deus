/**
 * What the screens after a fight share in the slate look: the theme while slate
 * is on. `useSlateEnding` is null while the switch is off, so one test of it
 * picks the slate branch and hands it the inks.
 */

import { useSlateOn, useTheme } from '@/theme/slate';
import type { Theme } from '@/theme/themes';

export function useSlateEnding(): { theme: Theme; ground: Theme['inks']['ground']; stone: Theme['inks']['stone']; page: string } | null {
    const slate = useSlateOn();
    const theme = useTheme();
    return slate ? { theme, ground: theme.inks.ground, stone: theme.inks.stone, page: theme.ground.reward } : null;
}
