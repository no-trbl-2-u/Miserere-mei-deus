/**
 * The live side of the theme registry (`theme/themes.ts`): which theme is on,
 * whether the slate look is on at all, and the hooks a component asks.
 *
 * ## The dev switch
 *
 * Slate is built beside the old looks and is OFF until the switch-over. It is
 * on when a dev build says so, in this order:
 *
 *   1. `forceSlate(...)`                         a jest test, for the session
 *   2. `globalThis.__AXM_SLATE__`, `?slate=...`  a harness or a typed link, read
 *      once at boot: a theme id, `on` (the saved theme) or `off`
 *   3. `/dev` → RUN & DIAGNOSTICS → SLATE        saved on the device
 *
 * With dev tools off (a production build) it is always off.
 *
 * ## Asking the theme
 *
 *   useTheme()           the whole theme: gold, markers, bars, stone
 *   useInks()            title, words, quiet, line for the surface this stands on
 *   useGround(screen)    the flat colour behind a screen of that kind
 *   useLight(screen)     the colour washed over its painting
 *   makeThemeStyles(f)   `makeStyles` for a theme: f(theme) once per theme and text size
 *
 * `useInks` knows its surface: the slate kit's stone parts set it, so the same
 * words are dark on Pale stone's stone and light on its ground.
 */

import React, { createContext, useContext, useSyncExternalStore } from 'react';
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLogger } from '@mechanics';

import { isDevToolsEnabled } from '@/lib/buildProfile';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { scaleTextStyles, useTextScale } from './runtime';
import { DEFAULT_THEME, THEMES, THEME_KEY, isThemeId, type Inks, type ScreenKind, type Theme, type ThemeId } from './themes';

// --- the switch -------------------------------------------------------------

/** What a test, a harness or a link asks for: a theme, just on, or off. */
export type SlateRequest = ThemeId | 'on' | 'off';

declare global {
    // eslint-disable-next-line no-var
    var __AXM_SLATE__: SlateRequest | undefined;
}

/** The boot request: the global first, then the web address. Anything unknown asks for nothing. */
export function readSlateRequest(search = (globalThis as { location?: { search?: string } }).location?.search ?? ''): SlateRequest | null {
    const raw: unknown = globalThis.__AXM_SLATE__ ?? new URLSearchParams(search).get('slate');
    if (raw === null) return null;
    if (raw === 'on' || raw === 'off' || isThemeId(raw)) return raw;
    getLogger().warn('ui', 'slate-request-unknown', { raw: String(raw) });
    return null;
}

/** The saved theme, where storage can be read at once (the web); else the default until `hydrateTheme`. */
function readStored(): ThemeId {
    try {
        const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem(THEME_KEY);
        if (isThemeId(stored)) return stored;
    } catch { /* storage may be blocked */ }
    return DEFAULT_THEME;
}

let request: SlateRequest | null = readSlateRequest();
let chosen: ThemeId = readStored();
const listeners = new Set<() => void>();

const emit = (): void => {
    for (const listener of listeners) listener();
};

function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    const offDev = devSettingsStore.subscribe(listener);
    return () => {
        listeners.delete(listener);
        offDev();
    };
}

/** Whether the slate look is on. Components use `useSlateOn`, or `useLook` for a place. */
export function slateOn(): boolean {
    if (!isDevToolsEnabled()) return false;
    return request === null ? devSettingsStore.get().slateLook : request !== 'off';
}

/** Whether the slate look is on; re-renders when the switch is flipped. */
export function useSlateOn(): boolean {
    return useSyncExternalStore(subscribe, slateOn, slateOn);
}

/** Turn slate on, on in one theme, or off for this session; `null` hands it back to the dev switch. Saves nothing. */
export function forceSlate(next: SlateRequest | null): void {
    request = next;
    emit();
}

// --- the theme --------------------------------------------------------------

/** The theme that is on: the one a request names, else the chosen one. */
export function getTheme(): Theme {
    return THEMES[isThemeId(request) ? request : chosen];
}

/** Choose a theme. The whole game repaints at once, and the choice is kept on the device. */
export function setTheme(id: ThemeId): void {
    if (!isThemeId(id)) return;
    chosen = id;
    if (isThemeId(request)) request = 'on';
    emit();
    AsyncStorage.setItem(THEME_KEY, id).catch((err: unknown) => {
        getLogger().warn('persistence', 'theme-write-failed', { message: err instanceof Error ? err.message : String(err) });
    });
}

/** Read the saved theme once at boot. An unknown or missing value is the default. Never rejects. */
export async function hydrateTheme(): Promise<void> {
    try {
        const stored = await AsyncStorage.getItem(THEME_KEY);
        chosen = isThemeId(stored) ? stored : DEFAULT_THEME;
        emit();
    } catch (err) {
        getLogger().warn('persistence', 'theme-read-failed', { message: err instanceof Error ? err.message : String(err) });
    }
}

const Scope = createContext<ThemeId | null>(null);

/** Everything inside is drawn in `theme`, whatever theme is on: a gallery or a picture of a theme. */
export function ThemeScope({ theme, children }: { theme: ThemeId; children: React.ReactNode }) {
    return <Scope.Provider value={theme}>{children}</Scope.Provider>;
}

/** The theme in force here; re-renders when it changes. */
export function useTheme(): Theme {
    const live = useSyncExternalStore(subscribe, getTheme, getTheme);
    const scoped = useContext(Scope);
    return scoped ? THEMES[scoped] : live;
}

/** What words stand on: a stone piece, or the screen's own ground. */
export type Surface = 'stone' | 'ground';
const SurfaceContext = createContext<Surface>('ground');

/** Set by every stone part of the kit; a component that draws its own stone sets it round its words. */
export function OnSurface({ surface, children }: { surface: Surface; children: React.ReactNode }) {
    return <SurfaceContext.Provider value={surface}>{children}</SurfaceContext.Provider>;
}

/** The inks for the surface this stands on, or for the one named. */
export function useInks(surface?: Surface): Inks {
    const here = useContext(SurfaceContext);
    return useTheme().inks[surface ?? here];
}

export function useGround(screen: ScreenKind): string {
    return useTheme().ground[screen];
}

export function useLight(screen: ScreenKind): string {
    return useTheme().light[screen];
}

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/** `makeStyles` for the slate look: the factory gets the theme, and runs once per theme and text size. */
export function makeThemeStyles<T extends NamedStyles<T> | NamedStyles<Record<string, unknown>>>(factory: (theme: Theme) => T): () => T {
    const cache = new Map<string, T>();
    return function useThemeStyles(): T {
        const theme = useTheme();
        const scale = useTextScale();
        const key = `${theme.id}:${scale}`;
        let styles = cache.get(key);
        if (!styles) {
            styles = StyleSheet.create(scaleTextStyles(factory(theme), scale));
            cache.set(key, styles);
        }
        return styles;
    };
}
