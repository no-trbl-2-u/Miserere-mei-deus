import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useSetting } from '@/state/settings';
import { Text, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { nextPlayerPortrait, portraitIdFromFlags, PORTRAIT_FLAG_PREFIX } from '@/assets/images/portraits';
import { usePlayerPortrait } from '@/components/art/PlayerPortraitImage';
import { AltarpieceArch } from '@/components/character/AltarpieceArch';
import { AscendBar } from '@/components/character/AscendBar';
import { EffectChip } from '@/components/character/EffectChip';
import { SlateSelfPage, SlateVitae } from '@/components/character/SlateSelf';
import { BEAD_RADIUS, DOCK_ROOM, ROWS, SLATE_DOCK_ROOM, STAT_GAP, altarpieceLayout, beadsLit, type Rect } from '@/components/character/altarpiece';
import { archPaintingFor } from '@/components/character/paintings';
import { LevelUpModal } from '@/components/levelup/LevelUpModal';
import { StatArch } from '@/components/levelup/StatArch';
import { ScreenBg } from '@/components/ScreenBg';
import { StatBar } from '@/components/StatBar';
import { TooltipTarget } from '@/components/tooltip/TooltipTarget';
import { useGameActions, useGameState, useGameStore } from '@/state/GameStoreProvider';
import { characterPortraitKey } from '@/state/presenters/character-select.engine';
import { selectCharacterViewModel } from '@/state/presenters/character.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useSlateOn } from '@/theme/slate';

/** Outside a safe-area provider (a test, a preview) the page has no insets. */
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

/**
 * The SELF sheet (`/character`): an altarpiece.
 *
 * One gold arch holds the pilgrim before a painting of the place, the name and
 * the experience at its foot, the level at its point and the experience again
 * as beads round it. Under it stand VITAE, three small arches with the stats,
 * the Ascend bar when there is a level to take or a point to spend, and a chip
 * for each affliction or blessing. A phone shows all of it without scrolling
 * (`altarpieceLayout`); it scrolls when the chips need more than one row.
 *
 * Inputs: none by argument; reads the `player` and `world` store slices, the
 * first through `selectCharacterViewModel`. Output: the sheet element tree.
 */
export default function CharacterScreen() {
  const AXM = usePalette();
  const styles = useStyles();
  // Subscribe to stable slices to avoid getSnapshot identity churn:
  // `selectCharacterViewModel` returns a frozen new object every call,
  // which would loop `useSyncExternalStore` if used directly as a
  // selector. Pull the underlying slice and memoize the VM downstream
  // (the same pattern as the event screen).
  const player = useGameState((s) => s.player);
  const vm = useMemo(() => selectCharacterViewModel({ player } as never), [player]);
  const mapId = useGameState((s) => s.world?.currentMap?.name);
  const portrait = usePlayerPortrait();
  const store = useGameStore();
  const actions = useGameActions();

  // The page's own size decides the layout: a guess from the window until it
  // is laid out, then what it measured (the window above the dock).
  const window = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  const slate = useSlateOn();
  const [measured, setMeasured] = useState<{ width: number; height: number } | null>(null);
  const onPageLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    // A hidden tab measures 0 by 0, a size no arch can be drawn at: keep the last real one.
    if (!(width > 0 && height > 0)) return;
    setMeasured((prev) => (prev && prev.width === width && prev.height === height ? prev : { width, height }));
  }, []);
  const page = measured ?? { width: window.width, height: window.height - (slate ? SLATE_DOCK_ROOM : DOCK_ROOM) - insets.bottom };
  const textScale = useSetting('textScale');
  const layout = altarpieceLayout({ ...page, insetTop: insets.top, textScale, hasEffects: vm.showEffects, slate });
  const scrolled = useRef(0);
  const onScrollY = useCallback((y: number) => { scrolled.current = y; }, []);

  // Acknowledge any pending level-up the moment the
  // character screen renders. The tab badge clears via
  // `selectTabBadges` (which gates on `levelUpAcknowledged`). Preserve
  // any other notification fields (toast, etc.) on the slice.
  useEffect(() => {
    const prev = store.getState().notifications;
    store.setState({
      notifications: { ...prev, levelUpAcknowledged: true },
    });
  }, [store]);

  // The level-up sheet: open while it holds the three small arches as they
  // stood when Ascend was tapped, which its panels grow from.
  const [growFrom, setGrowFrom] = useState<readonly Rect[] | null>(null);
  const onCloseLevelUp = useCallback(() => setGrowFrom(null), []);

  // Tap the picture to cycle the portrait gallery. Stored as a `portrait:<id>`
  // flag (generic string flags ride the normal save).
  // A run opened as a roster character keeps that character's portrait: the
  // picture does not cycle.
  const portraitLocked = characterPortraitKey(player.characterId) !== null;
  const onCyclePortrait = useCallback(() => {
    store.setState((s) => {
      const flags = s.flags ?? [];
      const next = nextPlayerPortrait(portraitIdFromFlags(flags));
      return { flags: [...flags.filter((f) => !f.startsWith(PORTRAIT_FLAG_PREFIX)), `${PORTRAIT_FLAG_PREFIX}${next.id}`] };
    });
  }, [store]);

  // A waiting point is spent before another level is taken.
  const canAscend = vm.pendingPoints > 0 || vm.levelUpReady;
  const onAscend = () => {
    if (vm.pendingPoints === 0) actions.levelUp();
    setGrowFrom(layout.stats.map((r) => ({ ...r, y: r.y - scrolled.current })));
  };
  const onCommitAllocation = useCallback(
    (spent: { heart: number; body: number; mind: number }) => {
      // Dispatch the engine action N times — once per allocated
      // point. The engine clamps internally; we trust the modal's
      // local state to be valid (sum === totalPoints).
      for (let i = 0; i < spent.heart; i += 1) actions.allocateStatPoint('heart');
      for (let i = 0; i < spent.body; i += 1) actions.allocateStatPoint('body');
      for (let i = 0; i < spent.mind; i += 1) actions.allocateStatPoint('mind');
      setGrowFrom(null);
    },
    [actions],
  );

  const Page = slate ? SlateSelfPage : ScreenBg;

  const statValue = (stance: 'heart' | 'body' | 'mind') => vm.base.find((r) => r.stanceKey === stance)?.value ?? 0;

  return (
    <View style={styles.page} onLayout={onPageLayout} testID="self-page">
      <Page onScrollY={onScrollY}>
        <View style={styles.altarpiece} testID="self-altarpiece">
          <AltarpieceArch
            portrait={portrait}
            painting={archPaintingFor(mapId)}
            name={vm.displayName}
            level={vm.level}
            experience={`${vm.subtitle} · ${vm.xp} / ${vm.xpMax} ${vm.xpLabel}`}
            lit={beadsLit(vm.xp, vm.xpMax)}
            width={layout.archWidth}
            height={layout.archHeight}
            top={layout.archTop}
            accessibilityLabel={`${vm.a11y.characterName}. ${vm.a11y.level}. ${vm.a11y.experience}.`}
            onCycle={portraitLocked ? undefined : onCyclePortrait}
          />

          {slate ? (
            <SlateVitae value={player.health} max={player.maxHealth} width={layout.column} label={vm.a11y.vitae} />
          ) : (
          <View style={[styles.vitae, { width: layout.column }]} accessible accessibilityLabel={vm.a11y.vitae} testID="self-vitae">
            <View style={styles.vitaeHeader} testID="self-pool-header-vitae">
              <Text style={styles.vitaeGloss} numberOfLines={1}>
                <Text style={styles.vitaeLabel}>VITAE</Text>  flesh holds
              </Text>
              <Text style={styles.vitaeValue} numberOfLines={1}>
                {player.health}<Text style={styles.vitaeMax}> / {player.maxHealth}</Text>
              </Text>
            </View>
            <StatBar value={player.health} max={player.maxHealth} color={AXM.blood} height={8} look="brass" />
          </View>
          )}

          <View style={[styles.stats, { height: layout.stats[0].height }]} accessibilityLabel={vm.a11y.baseStats} testID="self-stats">
            {vm.base.map((r) => (
              <TooltipTarget
                key={r.stanceKey}
                kind="stat"
                id={r.stanceKey.toUpperCase()}
                accessibilityLabel={`${r.label} ${r.value}`}
                accessibilityHint="tap to read description"
                testID={`self-base-${r.stanceKey}`}
              >
                <StatArch
                  small
                  stance={r.stanceKey}
                  current={r.value}
                  spent={0}
                  width={layout.statWidth}
                  height={layout.stats[0].height}
                  testID={`self-base-arch-${r.stanceKey}`}
                />
              </TooltipTarget>
            ))}
          </View>

          {canAscend && (
            <View style={styles.row}>
              <AscendBar pendingPoints={vm.pendingPoints} readyLevel={vm.readyLevel} width={layout.column} onPress={onAscend} />
            </View>
          )}

          {vm.showEffects && (
            <View style={[styles.effects, { maxWidth: layout.column }]} accessibilityLabel={vm.a11y.effects} testID="self-effects">
              {vm.effects.map((e) => <EffectChip key={e.name} effect={e} />)}
            </View>
          )}
        </View>
      </Page>

      {/* The level-up sheet stands beside the page, not inside its scroll
          view, so it covers the whole page however short the page is.
          Not dismissed by a tap outside; closes by COMMIT (allocates and
          closes) or "keep deliberating" and its discard question. */}
      {growFrom && (
        <LevelUpModal
          characterName={vm.displayName}
          fromLevel={vm.levelUpFrom}
          toLevel={vm.level}
          totalPoints={vm.pendingPoints}
          summary={vm.levelUpSummary}
          current={{ heart: statValue('heart'), body: statValue('body'), mind: statValue('mind') }}
          room={page}
          growFrom={growFrom}
          onCommit={onCommitAllocation}
          onCancel={onCloseLevelUp}
        />
      )}
    </View>
  );
}

const useStyles = makeStyles((AXM) => ({
  page: { flex: 1, position: 'relative' },
  // Every row under the arch has the height `altarpieceLayout` counts for it.
  altarpiece: { alignItems: 'center', paddingTop: ROWS.padTop, paddingBottom: ROWS.padBottom },
  vitae: { marginTop: ROWS.gap - BEAD_RADIUS, height: ROWS.vitae },
  vitaeHeader: { height: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  // `flexShrink` so the label yields to the value instead of overflowing the row.
  vitaeGloss: { flexShrink: 1, fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 16, lineHeight: 23, color: AXM.bone },
  vitaeLabel: {
    fontFamily: TYPE_ROLES.eyebrow.fontFamily,
    fontSize: 15,
    letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
    color: AXM.blood,
  },
  vitaeValue: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 14, lineHeight: 20, color: AXM.parchment },
  vitaeMax: { color: AXM.bone },
  stats: { marginTop: ROWS.gap, flexDirection: 'row', gap: STAT_GAP },
  row: { marginTop: ROWS.gap },
  effects: { marginTop: ROWS.gap, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
}));
