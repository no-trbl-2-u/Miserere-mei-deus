import { describe, expect, it } from '@jest/globals';

import { linking, parseHref } from '@/lib/platform/router';

describe('the foe entry route', () => {
    it('resolves /foes/<slug> to the entry screen with its slug and region', () => {
        expect(parseHref('/foes/net-mender?region=breakwater')).toEqual({
            entry: { screen: 'foes/[slug]', tab: false },
            params: { region: 'breakwater', slug: 'net-mender' },
        });
        expect(parseHref('foes/quay-crab').params).toEqual({ slug: 'quay-crab' });
    });

    it('leaves the ledger itself and unknown paths alone', () => {
        expect(parseHref('/foes').entry?.screen).toBe('foes/index');
        expect(parseHref('/foes/a/b').entry).toBeUndefined();
    });

    it('links the entry screen to foes/:slug for a fresh web load', () => {
        const screens = (linking.config as { screens: Record<string, string> }).screens;
        expect(screens['foes/[slug]']).toBe('foes/:slug');
    });
});
