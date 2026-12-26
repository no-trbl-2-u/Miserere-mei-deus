/**
 * The way out of a full-screen route: back to whatever is below it, or to
 * `home` when nothing is.
 *
 * Nothing is below a screen opened by its address, which is what a reload in a
 * browser does, and there a plain `router.back()` does nothing: the player is
 * left on a screen with no way off it.
 */

import type { useRouter } from '@/lib/platform/router';

type Router = Pick<ReturnType<typeof useRouter>, 'back' | 'canGoBack' | 'dismissTo'>;

/** Where a session screen ends when nothing is below it. */
export const MAP_ROUTE = '/exploration';
/** Where a menu screen ends when nothing is below it. */
export const TITLE_ROUTE = '/';

export function leaveScreen(router: Router, home: string = MAP_ROUTE): void {
    if (router.canGoBack()) router.back();
    else router.dismissTo(home);
}
