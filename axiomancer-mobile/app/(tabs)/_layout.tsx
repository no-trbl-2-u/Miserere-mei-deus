import { Tabs } from '@/lib/platform/router';
import React, { useContext, useMemo } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { AxmIcon, type AxmIconName } from '@/components/icons';
import { TAB_ICON_SIZE, TAB_TITLES } from '@/state/presenters/tabs.engine';
import { useGameState } from '@/state/GameStoreProvider';
import { selectTabBadges } from '@/state/presenters/navigation.engine';
import { KitBackdrop, kitScale, unstretchedInset } from '@/components/experience/KitBackdrop';
import { lookOf } from '@/components/experience/looks';
import { INK_SOFT, VELLUM_OXBLOOD } from '@/components/exploration/wildsInk';
import { SlateMarker, SlatePiece } from '@/components/slate';
import { useInks, useSlateOn } from '@/theme/slate';
import ExplorationScreen from './exploration/index';
import CharacterScreen from './character/index';
import { SLATE_DOCK_ROOM } from '@/components/character/altarpiece';
import MemoirScreen from './memoir/index';
import InventoryScreen from './inventory/index';
import DeckScreen from './deck/index';
import SettingsTabScreen from './settings/index';

function TabBadge({ text, kind }: { text: string; kind: 'event' | 'levelup' }) {
  const AXM = usePalette();
  const styles = useStyles();
  const badgeColor = kind === 'levelup' ? AXM.sulfur : AXM.blood;

  return (
    <View style={[styles.badge, { backgroundColor: badgeColor }]}>
      <Text style={styles.badgeText}>{text}</Text>
    </View>
  );
}

// Tab icons come from the icon canon — the same registry
// marks the exploration drawer and combat surfaces draw, so the art
// upgrades in one place. Per-tab a11y labels override the registry's
// generic ones. The active tab wears the handoff active-tick: a short
// sulfur bar above the icon (the handoff tab contract).
// W-06: the tab bar is on the vellum dock when T's pick says so.
const VELLUM_DOCK = lookOf('W-06') === 'vellum';

/** The tab bar shows icons alone, so each one is drawn large (30pt). */
export { TAB_ICON_SIZE };

/**
 * How far the vellum dock's end flourishes reach in from each edge, in the
 * art's own pixels (profiled off the 800x74 webp). The first and last icons
 * never sit on the ink.
 */
export const DOCK_FLOURISH_PX = 66;

/** The smallest a tab's touch width may be, in points. */
export const TAB_MIN_WIDTH = 44;

/**
 * The bar's side padding. At 360 the six tabs share 360 minus both paddings, so
 * 48 keeps every tab at least TAB_MIN_WIDTH wide from 360 up.
 */
export const DOCK_END_PADDING = 48;

/**
 * The outer two tabs pad their content inward by this much, so the first and
 * last icons clear the flourishes while their touch area stays whole: the
 * icon's edge lands at least one point past the ink at the narrowest tab.
 */
export const DOCK_END_NUDGE = Math.ceil(
  2 * (Math.ceil(DOCK_FLOURISH_PX * kitScale('nav-dock-vellum')) + 1 - DOCK_END_PADDING - (TAB_MIN_WIDTH - TAB_ICON_SIZE) / 2),
);

/**
 * The vellum dock's height in points, before the bottom inset (T, 2026-11-08:
 * "taller": about 76 from 60).
 * The art is 74px tall, so the dock draws it at one point per pixel and its
 * middle band stretches about 1.05x.
 */
export const DOCK_HEIGHT = 76;

/**
 * Where the icons sit inside the dock: clear of the art's rail pairs, which
 * hold 27% of the art's height above and 14% below (KitBackdrop's slices).
 */
const DOCK_PAD_TOP = Math.ceil(unstretchedInset('nav-dock-vellum')!.top) + 2;
const DOCK_PAD_BOTTOM = Math.ceil(unstretchedInset('nav-dock-vellum')!.bottom) + 2;

/** The slate bar: its height before the inset, the painted piece's scale, and the gold stone of the current tab. */
export const SLATE_BAR_HEIGHT = SLATE_DOCK_ROOM;
const SLATE_BAR_SCALE = 0.2;
const SLATE_TAB_STONE = 46;

const TAB_ICONS: Record<string, { name: AxmIconName; label: string }> = {
  eye: { name: 'action-eye', label: 'Exploration tab' },
  sword: { name: 'action-sword', label: 'Combat tab' },
  crown: { name: 'action-crown', label: 'Character tab' },
  bag: { name: 'action-bag', label: 'Inventory tab' },
  scroll: { name: 'action-scroll', label: 'Event tab' },
  quill: { name: 'action-quill', label: 'Memoir tab' },
  // DECK. The icon canon has no stacked-cards
  // glyph and minting one would mean editing the shared registry from a tab
  // change, so DECK borrows `action-arcane` — the canon's spell mark, which
  // is literally what the combat deck is a stack of. Its a11y label is
  // overridden here, as every tab's is.
  cards: { name: 'action-arcane', label: 'Deck tab' },
  gear: { name: 'action-settings', label: 'Settings tab' },
};

function TabIconWithBadge({
  kind,
  color,
  size,
  focused,
  badge,
}: {
  kind: string;
  color: string;
  size: number;
  focused: boolean;
  badge: { text: string; kind: 'event' | 'levelup' } | null;
}) {
  const styles = useStyles();
  const AXM = usePalette();
  const slate = useSlateOn();
  const inks = useInks('stone');
  const icon = TAB_ICONS[kind];
  if (!icon) return null;
  if (slate) {
    // The current tab is the gold stone; the rest are plain glyphs in the theme's ink.
    const glyph = (ink: string, px: number) => <AxmIcon name={icon.name} size={px} color={ink} label={icon.label} />;
    return (
      <View style={styles.iconContainer} testID={focused ? 'tab-current-gold' : undefined}>
        {focused ? <SlateMarker size={SLATE_TAB_STONE} gold icon={glyph} /> : glyph(inks.words, TAB_ICON_SIZE)}
        {badge && <TabBadge text={badge.text} kind={badge.kind} />}
      </View>
    );
  }
  return (
    <View style={styles.iconContainer}>
      {/* W-06: on the vellum dock the selected tab is marked by its oxblood ink
          alone (T, 2026-11-06), so the tick above the icon is not drawn. */}
      <View style={[styles.activeTick, focused && !VELLUM_DOCK && { backgroundColor: AXM.sulfur }]} />
      <AxmIcon name={icon.name} size={size} color={color} label={icon.label} />
      {badge && <TabBadge text={badge.text} kind={badge.kind} />}
    </View>
  );
}

export default function TabLayout() {
  const AXM = usePalette();
  const styles = useStyles();
  // Tab configuration: a fight runs on its own full-screen route
  // (/combat-encounter) that covers this bar, so there is no combat tab and
  // no tab lock; the six tabs are registered below.
  // Subscribe to the slim slices `selectTabBadges` reads, then memo
  // the badges object. The presenter returns a stable `EMPTY_BADGES`
  // reference in the no-event / no-levelup steady state but a fresh
  // object whenever a badge is active — passed directly to
  // `useGameState`, the active-badge path would over-render this
  // layout on every unrelated store change (engine events fire on
  // most actions). Slim-slice + memo mirrors the character / event
  // screen pattern.
  // The context, not the hook: a tree with no provider (a test) reads no inset.
  const slate = useSlateOn();
  // The slate bar takes nothing from the vellum dock: no nudge, no inked tint.
  const vellumDock = VELLUM_DOCK && !slate;
  const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const player = useGameState((s) => s.player);
  const eventSlice = useGameState((s) => s.event);
  const notifications = useGameState((s) => s.notifications);
  const badges = useMemo(
    () =>
      selectTabBadges({
        player,
        event: eventSlice,
        notifications,
      } as never),
    [player, eventSlice, notifications],
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: slate
          ? [styles.tabBar, styles.tabBarSlate, { height: SLATE_BAR_HEIGHT + bottomInset, paddingBottom: 6 + bottomInset }]
          : vellumDock
          ? [styles.tabBar, styles.tabBarVellum, { height: DOCK_HEIGHT + bottomInset, paddingBottom: DOCK_PAD_BOTTOM + bottomInset }]
          : styles.tabBar,
        // The vellum dock inks the tabs: oxblood for the selected one, iron-gall
        // brown for the rest. Nothing is drawn behind the selection.
        tabBarActiveTintColor: vellumDock ? VELLUM_OXBLOOD : AXM.sulfur,
        tabBarInactiveTintColor: vellumDock ? INK_SOFT : AXM.bone,
        // T (W-06): icons only. Each screen sets tabBarAccessibilityLabel to its name.
        tabBarShowLabel: false,
        // The art is pinned to the top DOCK_HEIGHT points, edge to edge; the inset
        // below it stays empty, so nothing is drawn behind the bar.
        ...(slate
          ? {
              tabBarBackground: () => (
                <View style={[styles.dockArt, { height: SLATE_BAR_HEIGHT + bottomInset }]} pointerEvents="none" testID="tab-slate-bar">
                  <SlatePiece piece="k4-bar" scale={SLATE_BAR_SCALE} bleed={{ left: 4, right: 4 }} height={SLATE_BAR_HEIGHT + bottomInset} />
                </View>
              ),
            }
          : vellumDock
          ? {
              tabBarBackground: () => (
                <View style={styles.dockArt} pointerEvents="none" testID="tab-dock-art">
                  <KitBackdrop piece="nav-dock-vellum" scale={1} />
                </View>
              ),
            }
          : {}),
      }}
    >
      <Tabs.Screen
        name="exploration/index"
        component={ExplorationScreen}
        options={{
          title: TAB_TITLES.exploration,
          tabBarAccessibilityLabel: TAB_TITLES.exploration,
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithBadge
              kind="eye"
              color={color}
              size={TAB_ICON_SIZE}
              focused={focused}
              badge={badges.exploration}
            />
          ),
          // Exploration is the unconditional leftmost tab.
          tabBarItemStyle: vellumDock ? { paddingLeft: DOCK_END_NUDGE } : undefined,
        }}
      />
      <Tabs.Screen
        name="character/index"
        component={CharacterScreen}
        options={{
          title: TAB_TITLES.character,
          tabBarAccessibilityLabel: TAB_TITLES.character,
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithBadge
              kind="crown"
              color={color}
              size={TAB_ICON_SIZE}
              focused={focused}
              badge={badges.character}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="memoir/index"
        component={MemoirScreen}
        options={{
          title: TAB_TITLES.memoir,
          tabBarAccessibilityLabel: TAB_TITLES.memoir,
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithBadge
              kind="quill"
              color={color}
              size={TAB_ICON_SIZE}
              focused={focused}
              badge={badges.memoir}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="inventory/index"
        component={InventoryScreen}
        options={{
          title: TAB_TITLES.inventory,
          tabBarAccessibilityLabel: TAB_TITLES.inventory,
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithBadge
              kind="bag"
              color={color}
              size={TAB_ICON_SIZE}
              focused={focused}
              badge={badges.inventory}
            />
          ),
        }}
      />
      {/* DECK is registered LAST so no existing tab changes position — the
          four tabs players already have muscle memory for keep their slots,
          and DECK lands beside SATCHEL, the other "what you carry" surface. */}
      <Tabs.Screen
        name="deck/index"
        component={DeckScreen}
        options={{
          title: TAB_TITLES.deck,
          tabBarAccessibilityLabel: TAB_TITLES.deck,
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithBadge
              kind="cards"
              color={color}
              size={TAB_ICON_SIZE}
              focused={focused}
              badge={badges.deck}
            />
          ),
        }}
      />
      {/* SETTINGS is the sixth tab, rightmost; /settings stays the main menu's route. */}
      <Tabs.Screen
        name="settings/index"
        component={SettingsTabScreen}
        options={{
          title: TAB_TITLES.settings,
          tabBarAccessibilityLabel: TAB_TITLES.settings,
          tabBarItemStyle: vellumDock ? { paddingRight: DOCK_END_NUDGE } : undefined,
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithBadge kind="gear" color={color} size={TAB_ICON_SIZE} focused={focused} badge={null} />
          ),
        }}
      />
    </Tabs>
  );
}

const useStyles = makeStyles((AXM) => ({
  tabBar: {
    backgroundColor: AXM.panelBg,
    borderTopColor: AXM.ash,
    borderTopWidth: 1,
    height: 60,
    paddingBottom: 8,
  },
  // The dock art replaces the bar's flat panel and its top rule.
  tabBarVellum: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderTopColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
    height: DOCK_HEIGHT,
    paddingTop: DOCK_PAD_TOP,
    paddingBottom: DOCK_PAD_BOTTOM,
    paddingHorizontal: DOCK_END_PADDING,
  },
  dockArt: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: DOCK_HEIGHT,
  },
  // The slate bar is drawn by its piece, so the bar itself is bare; the icons stand in the flat band below the crack.
  tabBarSlate: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderTopColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
    paddingTop: 22,
    paddingHorizontal: 8,
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
  },
  // The handoff tab contract's active tick — a short bar above the
  // icon; transparent when the tab is at rest so layout never shifts.
  activeTick: {
    width: 14,
    height: 2,
    marginBottom: 2,
    backgroundColor: 'transparent',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: AXM.parchment,
    fontFamily: TYPE_ROLES.chip.fontFamily,
    fontSize: 13,
    fontWeight: 'bold',
    lineHeight: 21,
  },
}));
