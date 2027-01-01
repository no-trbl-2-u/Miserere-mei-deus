/**
 * The loadable faces, keyed by the exact `fontFamily` string the theme uses
 * (`expo-font` keys a face by property name). One registry so `_layout.tsx`
 * and the A2 test read the same list. Each face comes from its
 * `@expo-google-fonts/*` package, imported by weight so Metro bundles only
 * the weights a role uses.
 */
import { GrenzeGotisch_700Bold } from '@expo-google-fonts/grenze-gotisch/700Bold';
import { Grenze_400Regular } from '@expo-google-fonts/grenze/400Regular';
import { Grenze_600SemiBold } from '@expo-google-fonts/grenze/600SemiBold';
import { Grenze_700Bold } from '@expo-google-fonts/grenze/700Bold';

/** Loaded before the splash hides: the title and body faces. */
export const CORE_FACES = {
  GrenzeGotisch_700Bold,
  Grenze_400Regular,
};

/** Loaded after start, non-blocking. */
export const SECONDARY_FACES = {
  Grenze_600SemiBold,
  Grenze_700Bold,
};

export const LOADED_FACE_NAMES: readonly string[] = [
  ...Object.keys(CORE_FACES),
  ...Object.keys(SECONDARY_FACES),
];
