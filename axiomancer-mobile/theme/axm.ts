import { type Palette } from './palette';
import { currentPalette, getActiveThemeId } from './runtime';

/**
 * The active theme id at module-load. Exported for non-reactive callers; React code that must track switches should use
 * `useThemeId()` from `theme/runtime` instead.
 */
export const ACTIVE_THEME_ID = getActiveThemeId();

/**
 * Canonical colour palette — a **static snapshot** of the active theme
 * at module-load. Retained for non-reactive consumers (engine
 * presenters that snapshot once, fixtures, fallbacks). Reactive UI must
 * read colours via `usePalette()` / `makeStyles()` from `theme/runtime`
 * so they re-paint when the theme switches without a reload. See
 * `theme/palette.ts` for the registry and `theme/runtime.tsx` for the
 * live store.
 */
export const AXM: Palette = currentPalette();

/** Fixed colours, the same in every theme. Defined in `theme/hue.ts`. */
export { HUE } from './hue';

/**
 * The five face slots from before the type roles, kept for engine code and
 * tests that still read a face by slot. Components never use them: they name a
 * job in `TYPE_ROLES` (`theme/__tests__/type-roles-only.test.ts` fails a direct use).
 */
export const FONTS = {
  gothic: 'GrenzeGotisch_700Bold',
  serif: 'Grenze_400Regular',
  serifItalic: 'Grenze_400Regular',
  sans: 'Grenze_600SemiBold',
  mono: 'Grenze_400Regular',
  // Fallback fonts for progressive loading
  sansFallback: 'System',
  monoFallback: 'serif',
};

/**
 * The jobs type does, over two faces: Grenze Gotisch (bold) for screen titles,
 * section heads, foe and speaker names and the wordmark, Grenze for the rest.
 * A component names the job, never a face. Grenze Gotisch is never set below
 * 20 pt (`smallTitle` is the smaller title, in Grenze bold), and no role is set
 * below 13 pt but the card's rules line. `fontFamily` must name a face in
 * `theme/fontFaces.ts`.
 */
export const TYPE_ROLES = {
  title: { fontFamily: 'GrenzeGotisch_700Bold', fontSize: 36, lineHeight: 42, letterSpacing: 0.3, textTransform: 'none' },
  smallTitle: { fontFamily: 'Grenze_700Bold', fontSize: 18, lineHeight: 22, letterSpacing: 0.2, textTransform: 'none' },
  eyebrow: { fontFamily: 'Grenze_600SemiBold', fontSize: 15, lineHeight: 19, letterSpacing: 0.2, textTransform: 'none' },
  sectionHead: { fontFamily: 'GrenzeGotisch_700Bold', fontSize: 22, lineHeight: 27, letterSpacing: 0, textTransform: 'none' },
  narration: { fontFamily: 'Grenze_400Regular', fontSize: 20, lineHeight: 27, letterSpacing: 0, textTransform: 'none' },
  spoken: { fontFamily: 'Grenze_400Regular', fontSize: 21, lineHeight: 28, letterSpacing: 0, textTransform: 'none' },
  rules: { fontFamily: 'Grenze_400Regular', fontSize: 17, lineHeight: 23, letterSpacing: 0, textTransform: 'none' },
  button: { fontFamily: 'Grenze_600SemiBold', fontSize: 19, lineHeight: 22, letterSpacing: 0.2, textTransform: 'none' },
  chip: { fontFamily: 'Grenze_600SemiBold', fontSize: 15, lineHeight: 18, letterSpacing: 0, textTransform: 'none' },
  mapName: { fontFamily: 'Grenze_700Bold', fontSize: 16, lineHeight: 20, letterSpacing: 0, textTransform: 'none' },
  bigNumber: { fontFamily: 'Grenze_700Bold', fontSize: 38, lineHeight: 42, letterSpacing: 0, textTransform: 'none' },
  count: { fontFamily: 'Grenze_400Regular', fontSize: 14, lineHeight: 18, letterSpacing: 0, textTransform: 'none' },
  cardName: { fontFamily: 'Grenze_700Bold', fontSize: 14, lineHeight: 17, letterSpacing: 0, textTransform: 'none' },
  cardRules: { fontFamily: 'Grenze_400Regular', fontSize: 12, lineHeight: 14, letterSpacing: 0, textTransform: 'none' },
  foeName: { fontFamily: 'GrenzeGotisch_700Bold', fontSize: 24, lineHeight: 29, letterSpacing: 0.2, textTransform: 'none' },
  entry: { fontFamily: 'Grenze_400Regular', fontSize: 16, lineHeight: 23, letterSpacing: 0, textTransform: 'none' },
} as const;

export type TypeRoleId = keyof typeof TYPE_ROLES;

export const TYPE = {
  display: { fontFamily: FONTS.gothic, fontSize: 38, lineHeight: 45, letterSpacing: 0.5 },
  h1: { fontFamily: FONTS.gothic, fontSize: 29, lineHeight: 36, letterSpacing: 0.3 },
  h2: { fontFamily: FONTS.serif, fontSize: 22, lineHeight: 29, letterSpacing: 0.2 },
  body: { fontFamily: FONTS.serif, fontSize: 18, lineHeight: 25, letterSpacing: 0 },
  caption: { fontFamily: FONTS.sans, fontSize: 16, lineHeight: 21, letterSpacing: 0.1 },
  mono: { fontFamily: FONTS.mono, fontSize: 14, lineHeight: 18, letterSpacing: 0 },
} as const;

// Dynamic type styles with font fallbacks for progressive loading
export function getTypeWithFallbacks(secondaryFontsLoaded: boolean) {
  return {
    display: { fontFamily: FONTS.gothic, fontSize: 38, lineHeight: 45, letterSpacing: 0.5 },
    h1: { fontFamily: FONTS.gothic, fontSize: 29, lineHeight: 36, letterSpacing: 0.3 },
    h2: { fontFamily: FONTS.serif, fontSize: 22, lineHeight: 29, letterSpacing: 0.2 },
    body: { fontFamily: FONTS.serif, fontSize: 18, lineHeight: 25, letterSpacing: 0 },
    caption: { fontFamily: secondaryFontsLoaded ? FONTS.sans : FONTS.sansFallback, fontSize: 16, lineHeight: 21, letterSpacing: 0.1 },
    mono: { fontFamily: secondaryFontsLoaded ? FONTS.mono : FONTS.monoFallback, fontSize: 14, lineHeight: 18, letterSpacing: 0 },
  } as const;
}

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export function rnd(i: number, seed = 1) {
  const x = Math.sin(i * 9301 + seed * 49297) * 233280;
  return x - Math.floor(x);
}
