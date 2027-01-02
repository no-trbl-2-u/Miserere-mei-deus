/**
 * CombatEncounterPanel — the card-and-dice combat surface, hosted by the
 * live `/combat-encounter` route (`app/combat-encounter/index.tsx`) for
 * every map and labyrinth fight.
 *
 * The engine `CombatEncounterState` is pure, so the panel holds it in local
 * React state and dispatches engine transitions; the presenter
 * (`buildCombatViewModel`) owns the mapping; the board owns the UI. The
 * drag ghost renders at panel root (top/left 0) and the board's drag uses
 * window coords, so the panel MUST be mounted full-bleed from the window
 * origin (the dev route wraps it in `<ScreenBg>`; the modal renders it as a
 * full-screen layer).
 *
 * Live play (`persistOutcome`) hand-rolls only the write-backs that have no
 * engine equivalent — floating dice, banked Souls, and final HP →
 * player.health — then routes the outcome through the engine's real `endCombat` reducer for everything else
 * (XP, shillings, quest kill-objective advancement + completion rewards, and, for
 * a spared foe, its story flag and codex unlock). `beginHazardEncounter`
 * stages `state.currentEncounter` via `startCombat` so `endCombat` has a real
 * encounter to resolve against. The deckbuilder reward card is rolled into
 * the store on victory whether or not `persistOutcome` is set. Defeat HP /
 * run reset is the host's concern.
 */

import React, { startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, Polygon, RadialGradient, Stop } from 'react-native-svg';
import {
    initializeCombatEncounter, rollEncounterDice, playCombatCard, programDiscardOptions, secondDieOffer, resolveThreatPhase,
    startTurn, endTurn, discardCombatCard, playSignatureSkill, payTheToll, payOffBarnacle, BARNACLE_ID,
    getFloatingDiceColors, unbrokenPayoutEvents, foeUnread,
    buildCombatDeck, buildCombatSummary,
    getLogger, enemySlugOf, firedDangerKeys, chooseMercyCheck, mercyCheckOpen, mercyCheckSettled,
    type CombatEncounterState, type CombatOutcome, type Character, type Enemy, type CombatEvent,
    type Equipment, type GameState, type PlayLogUiEventKind,
} from '@mechanics';

import { CardKeywordLedger, ledgerMaxHeight } from '@/components/card/CardKeywordLedger';
import { CardTag, cardStuck, CombatBoard, CombatCardFace, GreyCard, OutcomeText, HAND_CARD_W, HAND_CARD_H, type DragController, type DragPayload, type Rect } from '@/components/combat/encounter/CombatBoard';
import { useDragInterruptRecovery } from '@/components/combat/encounter/useDragInterruptRecovery';
import { startDragSpan, type DragSpanEnd, type DragSpanKind, type DragSpanOutcome } from '@/lib/monitoring';
import { type CombatFx } from '@/components/combat/encounter/CombatCombatantPane';
import { CombatDie, combatDieFootprint } from '@/components/combat/encounter/CombatDie';
import { EffectIcon } from '@/components/combat/encounter/EffectMarks';
import { RASTER_LAYER } from '@/components/combat/encounter/rasterLayer';
import { CombatSummaryModal } from '@/components/combat/encounter/CombatSummaryModal';
import { DefeatScreen } from '@/components/combat/encounter/DefeatScreen';
import { VictoryScreen } from '@/components/combat/encounter/VictoryScreen';
import { ARENA_PLATES_SHOWN, arenaBackdropFor } from '@/assets/images/combat';
import { nodeArenaFor } from '@/state/exploration-maps';
import { Image } from '@/lib/platform/image';
import { INK_DRAW_MS, INK_HOLD_MS, InkCurtain } from '@/components/combat/encounter/InkCurtain';
import { clearMapInk } from '@/state/map-ink';
import { BOSS_CARD_HINT } from '@/components/combat/encounter/reveal.copy';
import { BossTitleCard } from '@/components/combat/encounter/BossTitleCard';
import { RevealGround } from '@/components/combat/encounter/RevealGround';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { resolveJuiceMode } from '@/lib/juice/instant';
import { buildRevealVM } from '@/state/presenters/encounter-reveal.engine';
import { struckDiscard } from '@/state/presenters/paid-line.engine';
import { fightRecorder } from '@/lib/fightRecorder';
import { getEncounterEnemyArt } from '@/assets/images/enemies';
import {
    buildCombatViewModel, cardTagText, cardVMsFor, effectTipMeta, STANCE_COLORS,
    selectCombatLogHistory, NO_DANGERS_SEEN, COMBAT_LOG_TOGGLE_TEXT, COMBAT_LOG_TOGGLE_A11Y, COMBAT_LOG_CLOSE_A11Y, COMBAT_LOG_BACK_TEXT,
    COMBAT_CARD_DETAIL_DISMISS_A11Y, COMBAT_PILGRIM_DISMISS_A11Y,
    COMBAT_BADGE_COMBO, COMBAT_BADGE_GLOSSARY, boardGlossA11yParts,
    type CombatCardVM, type CombatEffectChipVM, type CombatSignatureVM,
} from '@/state/presenters/combat-encounter.engine';
import { dismissA11y } from '@/state/presenters/a11y-labels';
import { cardUpgradeRowsVM } from '@/state/presenters/card-upgrade.engine';
import { MERCY_CHECK_PROMPT } from '@/state/presenters/mercy-check.copy';
import { defeatLineFor, victoryLineFor } from '@/state/presenters/aftermath-line.engine';
import { spareGiftVM, spareSummaryLines } from '@/state/presenters/spare-reward.engine';
import { offerSpareGearAction } from '@/state/item-reward/relic-sources';
import { offerCompletedQuestExtrasAction } from '@/state/quest/store-actions';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { recordFightSettled } from '@/state/run-log';
import { fightPaidFrom, NOTHING_PAID, victoryChapterName, type FightPaid } from '@/state/presenters/fight-end.engine';
import { PlayerPortraitImage } from '@/components/art/PlayerPortraitImage';
import { RESTART_NOTICE_COPY } from '@/components/combat/encounter/restart-notice.copy';
import { PLAY_HINT_FLAGS, playHintUnlearned, type PlayHintId } from '@/state/combat/play-hint';
import { PLAY_HINT_COPY } from './play-hint.copy';
import { useCombatSounds } from '@/state/combat/useCombatSounds';
import { useGameState, useGameStore } from '@/state/GameStoreProvider';
import {
    claimCombatRewardAction, claimCombatUpgradeAction, resetCombatRewardAction, rollCombatRewardAction,
    settleEliteEquipmentAction, settleEliteRelicAction, settleSpareAction,
} from '@/state/combat/store-actions';
import { useGamblerRethrow } from '@/components/combat/encounter/useGamblerRethrow';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { BootsAskPanel } from '@/components/exploration/BootsAskPanel';
import { BOOTS_WALK_PAST } from '@/state/presenters/boots.copy';
import type { BootsAsk } from '@/state/presenters/boots.engine';
import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { BARE, CutFill, MarkerArt, NO_SHADOW, Stone, onGroundInk, onStoneInk, useFightSlate } from './SlateFightParts';
import { lookOf } from '@/components/experience/looks';
import { makeStyles, usePalette } from '@/theme/runtime';
import { boardGlossView, MOMENTUM_GLOSS } from '@/state/combat/keywords';
import { MOMENTUM_ANY_ORDER_GLOSS } from '@/state/combat/momentum';
import type { BoardGlossLive, BoardTermId } from '@/state/combat/keywords';

/** The mark the gloss plaque's burst wears for each board term. */
const GLOSS_GLYPH: Record<BoardTermId, string> = {
    conviction: '◆', boon: '◆', mana: '●', miss: '○', banked: '⏳', ghost: '✦',
    xdie: '✕', xvaries: 'X', piles: '▮', global: '⟳',
};

type DropResolver = (payload: DragPayload, x: number, y: number) => void | Promise<void>;

/** The perf span a drag reports under, named by where the drag started. */
function dragSpanKind(payload: DragPayload): DragSpanKind {
    if (payload.type === 'die') return 'die-to-card';
    return payload.from === 'hand' ? 'hand-to-play' : 'play-to-hand';
}

/** Stable empty-offers reference — a fresh `[]` in the selector would make the
 *  store subscription report a change on every render. */
const EMPTY_OFFERS: readonly string[] = Object.freeze([]);

/** Rendered size of the dragged-die ghost chip — the die ghost anchors on HALF
 *  of its rendered FOOTPRINT (cube + shadow, not the bare size) so it tracks
 *  the pointer (see dieGhostStyle). */
const DIE_GHOST_SIZE = 49;
const DIE_GHOST_FOOT = combatDieFootprint(DIE_GHOST_SIZE);

/** How long an END-phase press locks the button + staging while the
 *  threat resolves and its hit lands (IMPACT 100ms + the hit reaction, with
 *  headroom; the ~1.6 s number floats outlive it and block nothing). The lock
 *  exists only to swallow machine-gun double-taps; a legitimately new end-phase
 *  after the state has fully advanced is always ~1s away. */
const RESOLVE_LOCK_MS = 1100;

/** If a live drag goes this long with no pointer movement, its input
 *  stream is assumed dead (a killed/interrupted pointer that never delivered an
 *  end event) and the drag is force-finalized so it can't wedge staging or leave
 *  a permanent ghost. Every `pointermove` resets the clock, so a slow-but-live
 *  drag is never cut short. */
const DRAG_WATCHDOG_MS = 4000;

/** The pre-combat reveal's widest extent, in points. */
export const REVEAL_COLUMN_MAX_WIDTH = 520;

export interface CombatEncounterPanelProps {
    /** The foe to fight (live: the real map encounter enemy; dev: a mock). */
    enemy: Enemy;
    /** Player snapshot used to initialise the encounter (deck derives from knownCards). */
    bootstrapPlayer: Character;
    /** Optional explicit deck (engine derives one from knownCards when omitted). */
    deck?: string[];
    /** Deterministic seed. */
    seed?: number;
    /**
     * Live play: hand-roll HP/XP/shillings/level-up back onto the persistent
     * player on combat end. Dev sandbox passes false so test runs don't
     * mutate the player's real progression.
     */
    persistOutcome?: boolean;
    /**
     * Retreat, offered on the reveal screen only (before a die is rolled).
     * The reveal IS the commit gate, so the choice belongs beside ENTER COMBAT.
     * Omitted (dev sandbox, boss encounters) = no retreat is offered.
     */
    onWithdraw?: () => void;
    /** The Sea Boots at the reveal: what walking past would cost, and doing it. Omitted = they cannot. */
    walkPast?: { ask: BootsAsk; onUse: () => void };
    /**
     * The map node the fight was walked to (live play). It dresses the reveal:
     * the ink curtain, the node's arrival line, an elite's oxblood frame and
     * held road, the boss's title card. Omitted (dev sandbox, labyrinth) = a
     * plain reveal with no curtain.
     */
    nodeId?: string;
    /** Fired once when the player dismisses the terminal summary. */
    onExit: (outcome: CombatOutcome | null) => void;
    /** The live map region (`vm.region` from the exploration screen), keying
     *  the arena backdrop plate. The dev-only sandbox route omits
     *  it and gets the fallback plate, same as any unmapped region. */
    region?: string;
}

type StoreLike = ReturnType<typeof useGameStore>;

/** The `GameState.flags` entry held while a fight is under way: a fight that
 *  begins with it already set was cut short. */
export const fightOpenFlag = (place: string): string => `ui:fight-open:${place}`;

function setFightOpen(store: StoreLike, flag: string, open: boolean): void {
    const flags = (store.getState() as unknown as GameState).flags ?? [];
    if (flags.includes(flag) === open) return;
    store.setState({ flags: open ? [...flags, flag] : flags.filter((f) => f !== flag) } as never);
}

/**
 * Translate the hazard-pattern engine's `CombatOutcome` into the
 * vocabulary `game.reducer.ts`'s `END_COMBAT` case understands. `'retreat'` is
 * dead (`combat.encounter.types.ts` — no in-combat retreat exists) and maps to
 * `'flee'` only so this function stays total.
 */
function mapHazardOutcomeToEndCombat(
    outcome: CombatOutcome,
): 'victory' | 'defeat' | 'flee' {
    if (outcome === 'victory') return 'victory';
    if (outcome === 'defeat') return 'defeat';
    return 'flee';
}

/**
 * Write-back for a finished hazard encounter. Handles only what has no
 * engine equivalent — the GHOST-die pool (forged dice persist across
 * combats until spent), the banked Harvest Souls
 * (`player.bankedSouls` accumulates `finalState.souls`, "the jar travels"
 * regardless of how the fight ended), and final HP (persists for every
 * outcome except defeat — the host's run-reset full-heals there) — then
 * dispatches the real `game.reducer.ts` `endCombat` for
 * everything else: XP, shillings, quest kill-objective advancement + completion
 * rewards. `endCombat` reads its own `Enemy` off the `currentEncounter`
 * `beginHazardEncounter` staged via `startCombat`, so no `finalPlayer` is
 * passed here — the write-back below already lands HP/floatingDice/
 * bankedSouls on `state.player` first, and `endCombat` builds its grant on
 * top of that already-current root player. The deckbuilder card is handled
 * separately (rolled into the store on victory, claimed via
 * `claimCombatRewardAction`). A won elite fight rolls its relic first
 * (`settleEliteRelicAction`, from `relics`, the relic library by default):
 * on a drop the relic takes the XP's place and `endCombat` withholds it; the
 * shillings stand. A foe spared at the mercy check (`finalState.mercyCheck`) pays
 * the Spare ending instead: no XP, no card reward, the spare wage and one table
 * roll. Returns what the fight paid (`FightPaid`, phase FE1a): the shillings,
 * the XP gained (experience after the settle and its level-ups minus before, so
 * a quest step paid at the kill counts too), the experience and level before
 * and after, and the XP still owed for the next level.
 */
export function applyHazardOutcome(
    store: StoreLike,
    outcome: CombatOutcome,
    finalState: CombatEncounterState,
    enemy: Enemy,
    relics?: readonly Equipment[],
): FightPaid {
    const finalHp = finalState.player.health;
    // The surviving floating dice, in engine truth (spent dice
    // are gone forever; unspent ones arrive in the next battle's opening tray).
    const floatingDice = getFloatingDiceColors(finalState);
    // Whatever Souls the fight ended with, unspent, banks
    // permanently; a combat that never generated Souls contributes 0.
    const soulsRemaining = finalState.souls ?? 0;
    store.setState((s) => {
        if (!s.player) return {};
        let player: Character = {
            ...s.player,
            floatingDice,
            bankedSouls: (s.player.bankedSouls ?? 0) + soulsRemaining,
        };
        if (outcome !== 'defeat') {
            player = { ...player, health: Math.max(0, Math.min(finalHp, player.maxHealth)) };
        }
        return { player };
    });
    // Resolve the staged encounter through the engine's real
    // endCombat reducer: XP, shillings, quest kill-objective advancement +
    // completion rewards, and for a spared foe its flag and codex entry, all
    // read off Enemy.xpReward / .level / .spareStory / .journalEntry via
    // state.currentEncounter.
    // A won elite fight rolls its relic FIRST: on a drop the XP is withheld
    // and the card draft never opens; the shillings stand.
    const spared = outcome === 'victory' && finalState.mercyCheck === 'spared';
    // A spared elite pays the Spare ending instead: no elite relic roll and no
    // lane piece.
    const killed = outcome === 'victory' && !spared;
    const relicOnly = killed && settleEliteRelicAction(store, enemy, relics);
    // A beaten elite may also drop a lane piece: on top of the relic roll, never
    // the whole reward.
    if (killed) settleEliteEquipmentAction(store, enemy);
    const questsBefore = (store.getState() as unknown as GameState).quests;
    const playerBefore = (store.getState() as unknown as GameState).player;
    const report = store.getState().endCombat(mapHazardOutcomeToEndCombat(outcome), undefined, {
        withholdSpoils: relicOnly,
        // Every DANGER that fired is seen from now on, whoever won.
        seenDangers: firedDangerKeys(finalState),
        ...(spared ? { spared } : {}),
    });
    if (spared) settleSpareAction(store, report);
    // A kill that completed a quest (the questline's boss step pays here): its
    // relic goes to the item-reward screen and a card pick to the spoils tiles.
    if (questsBefore) offerCompletedQuestExtrasAction(store, questsBefore);
    // Cascade level-ups through the engine store (applyLevelUps isn't exported,
    // so the LEVEL_UP reducer is the only public path). applyLevelUps already
    // loops internally; the guarded while-loop is belt-and-braces. Runs after
    // endCombat since that's what grants the XP.
    if (outcome === 'victory') {
        const levelUp = (store.getState() as { levelUp?: () => void }).levelUp;
        let guard = 0;
        while (
            typeof levelUp === 'function'
            && store.getState().player
            && (store.getState().player as Character).experience >= (store.getState().player as Character).experienceToNextLevel
            && guard < 20
        ) {
            guard += 1;
            levelUp();
        }
    }
    // The run log: the node, the XP, the levels and the drops this fight paid.
    recordFightSettled(store, playerBefore, report ?? null, outcome);
    // A relic is the whole reward: no draft follows to save the win with what it owes.
    if (relicOnly) {
        try { store.getState().save(); } catch { /* persistence must not block the victory screen */ }
    }
    return fightPaidFrom(playerBefore, (store.getState() as unknown as GameState).player, report?.shillings ?? 0);
}

// Per-keyword type tag for the inspect-modal definition panels. The PRIMARY keyword
// (index 0) maps to the card's face kind; riders read as a generic EFFECT.
function keywordTypeTag(kind: string, index: number): string {
    if (index > 0) return 'EFFECT';
    switch (kind) {
        case 'dot': return 'DOT';
        case 'stun':
        case 'weaken': return 'CONTROL';
        case 'guard': return 'GUARD';
        default: return 'EFFECT';
    }
}

// Category plaque for the status tooltip — glyph kind → badge label + colour.
function effectCategory(kind: string, color: string): { label: string; color: string } {
    switch (kind) {
        case 'dot': return { label: 'AFFLICTION', color: HUE.damageRed };
        case 'control': return { label: 'CONTROL', color: HUE.tickPurple };
        case 'statdown':
        case 'mark': return { label: 'HEX', color: HUE.hexAmber };
        case 'statup': return { label: 'BLESSING', color: HUE.boonGreen };
        default: return { label: 'EFFECT', color };
    }
}

/** Dimmed-backdrop plaque hero: a radial burst + rayed ring around a large
 *  glowing glyph (the reference status-detail centrepiece). */
function GlyphBurst({ color, glyph, effect }: { color: string; glyph: string; effect?: CombatEffectChipVM }) {
    const styles = useStyles();
    return (
        <View style={styles.burstWrap} pointerEvents="none">
            <Svg width={170} height={170} viewBox="0 0 170 170">
                <Defs>
                    <RadialGradient id="axmTipBurst" cx="50%" cy="50%" r="50%">
                        <Stop offset="0%" stopColor={color} stopOpacity={0.55} />
                        <Stop offset="55%" stopColor={color} stopOpacity={0.16} />
                        <Stop offset="100%" stopColor={color} stopOpacity={0} />
                    </RadialGradient>
                </Defs>
                <Circle cx={85} cy={85} r={85} fill="url(#axmTipBurst)" />
                {Array.from({ length: 12 }).map((_, i) => {
                    const a = (i / 12) * Math.PI * 2;
                    return (
                        <Line
                            key={i}
                            x1={85 + Math.cos(a) * 52} y1={85 + Math.sin(a) * 52}
                            x2={85 + Math.cos(a) * (i % 2 === 0 ? 76 : 66)} y2={85 + Math.sin(a) * (i % 2 === 0 ? 76 : 66)}
                            stroke={color}
                            strokeWidth={1.4}
                            opacity={0.3}
                        />
                    );
                })}
                <Circle cx={85} cy={85} r={46} fill={HUE.medallionDeep} stroke={color} strokeWidth={3} />
                <Circle cx={85} cy={85} r={41} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
            </Svg>
            <View style={StyleSheet.absoluteFill}>
                <View style={styles.burstGlyphBox}>
                    {effect?.icon ? (
                        <EffectIcon effect={effect} size={44} />
                    ) : (
                        <Text style={[styles.burstGlyph, { color, textShadowColor: color }]} allowFontScaling={false}>{glyph}</Text>
                    )}
                </View>
            </View>
        </View>
    );
}

export function CombatEncounterPanel({
    enemy,
    bootstrapPlayer,
    deck,
    seed,
    persistOutcome = false,
    onWithdraw,
    walkPast,
    nodeId,
    onExit,
    region,
}: CombatEncounterPanelProps) {
    const styles = useStyles();
    const AXM = usePalette();
    const slate = useFightSlate();
    const { width: screenW, height: screenH } = useWindowDimensions();
    // Hero card width in the inspect modal (reference: the card IS the screen) —
    // sized so keyword panels + the full card fit a ~844pt viewport together.
    const detailCardW = Math.min(264, screenW - 116);
    const player = useGameState((s) => s.player);
    const dying = useGameState((s) => s.dying === true);
    const store = useGameStore();
    const hintFlags = useGameState((s) => (s as unknown as GameState).flags);
    const boots = useGameState((s) => s.boots);
    // The live reward draft (store-owned so it survives a panel remount).
    const rewardOffers = useGameState((s) => s.combatReward?.offers ?? EMPTY_OFFERS);
    const rewardsClaimed = useGameState((s) => s.combatReward?.claimed ?? false);
    const rewardUpgrade = useGameState((s) => s.combatReward?.upgrade ?? null);
    const rewardLane = useGameState((s) => s.combatReward?.laneLine ?? null);
    const spare = useGameState((s) => s.combatReward?.spare ?? null);
    const spareGift = useMemo(
        () => (spare ? spareGiftVM(spare.reward, enemy, player) : undefined),
        [spare, enemy, player],
    );
    // What the engine paid for this fight (shillings, XP, levels), for the
    // summary and the victory screen; null until the settle has run.
    const [fightPaid, setFightPaid] = useState<FightPaid | null>(null);
    // The fight was left (the victory screen steps aside once it closes it).
    const [exited, setExited] = useState(false);

    const [state, setState] = useState<CombatEncounterState | null>(null);
    // Multi-card staging (hazard model): several cards can be staged at once; each
    // is APPLYd individually (powered by the die dragged onto it, or FREE).
    const [stagedUids, setStagedUids] = useState<string[]>([]);
    const [detailCard, setDetailCard] = useState<CombatCardVM | null>(null);
    // Guard: the tap that OPENS the inspect modal can reach the backdrop and close it
    // instantly ("blink"). Ignore backdrop dismiss for a moment after open (the ✕ always works).
    const detailOpenedAt = useRef(0);
    const [tipEffect, setTipEffect] = useState<CombatEffectChipVM | null>(null);
    // Signature-rune info popup (long-press / unaffordable tap) + pilgrim modal.
    const [pilgrimOpen, setPilgrimOpen] = useState(false);
    // Deckbuilder reward — rolled once on victory, claimed before the summary.
    // The offer lives in the STORE, not here, so navigating away mid-draft
    // keeps the earned reward.
    const wroteBackRef = useRef(false);
    const exitedRef = useRef(false);
    // Resolution-feedback bridge: the latest resolved engine events + a rising seq.
    // The events are stashed in a ref (set inside the state updater) and surfaced
    // to the board via a bumped seq, so the pane animates exactly once per resolve.
    const fxRef = useRef<CombatEvent[]>([]);
    const [fxSeq, setFxSeq] = useState(0);
    // END-phase in-flight guard. `resolvingRef` is the synchronous gate
    // (checked before any dispatch, so machine-gun taps in the same frame are
    // dropped); `resolving` is the render-visible mirror that dims/disables the
    // button and suppresses staging/apply until the resolution + its fx timeline
    // settle.
    const resolvingRef = useRef(false);
    const [resolving, setResolving] = useState(false);
    const resolveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const endResolving = useCallback(() => {
        resolvingRef.current = false;
        setResolving(false);
    }, []);
    useEffect(() => () => { if (resolveTimer.current) clearTimeout(resolveTimer.current); }, []);


    // Bootstrap the encounter ONCE — combat must not restart when the store
    // player mutates (e.g. our own write-back) or props re-identify.
    // Real encounters run unseeded (`seed` only arrives from sims/tests); stamp
    // a random one so seed-keyed presentation (the enemy-art pick) reshuffles
    // per encounter. Nothing engine-side reads `state.seed` after init.
    const initial = useMemo(
        () => {
            const opened = initializeCombatEncounter(bootstrapPlayer, enemy, deck, seed);
            // The mercy check at the lethal blow: a fight that writes nothing back
            // has nothing to spare for, and the dev switch makes every normal or
            // elite foe ask. Otherwise the engine's own chance.
            const forced = isDevToolsEnabled() && devSettingsStore.get().forceMercyCheck;
            const s = !persistOutcome ? { ...opened, mercyCheckChance: 0 } : forced ? { ...opened, mercyCheckChance: 1 } : opened;
            const stamped = s.seed === undefined ? { ...s, seed: Math.floor(Math.random() * 0xffffffff) } : s;
            // AXM Log: thin mount marker only — the engine's `withLog` tap
            // already mirrors every CombatEvent this encounter produces.
            try {
                getLogger().info('combat', 'encounter-mounted', {
                    enemy: enemy.name, seed: stamped.seed,
                });
            } catch { /* logging never breaks play */ }
            return stamped;
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
    );

    const live = state ?? initial;
    // The foe's DANGER names show only once the player has seen them fire: the
    // save's record, plus any that have fired in this fight.
    const enemySlug = enemySlugOf(live.enemy);
    const savedSeen = useGameState((s) => s.codex.seenDangers);
    const firedKeys = useMemo(() => firedDangerKeys(live), [live]);
    const seen = useMemo(() => {
        if (!enemySlug) return NO_DANGERS_SEEN;
        const prefix = `${enemySlug}:`;
        const names = [...(savedSeen ?? []), ...firedKeys]
            .filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length));
        return names.length > 0 ? new Set(names) : NO_DANGERS_SEEN;
    }, [enemySlug, savedSeen, firedKeys]);
    // The Shepherd's Boots: no name before the fight, no intent in it.
    const unread = useGameState((s) => foeUnread(s));
    const vm = useMemo(() => buildCombatViewModel(live, seen, unread), [live, seen, unread]);

    // ── momentum chain — `vm.momentumV2` is read
    // straight off engine state; the panel owns only the how-it-works popup. ──
    const [momentumInfoOpen, setMomentumInfoOpen] = useState(false);
    // The popup teaches the chain you have: a worn piece may take any order.
    const momentumGloss = vm.momentumV2.anyOrder ? { ...MOMENTUM_GLOSS, ...MOMENTUM_ANY_ORDER_GLOSS } : MOMENTUM_GLOSS;
    // The board glossary: one word or mark the player touched, shown in the
    // same plaque the effect chips use.
    const [gloss, setGloss] = useState<{ ids: readonly BoardTermId[]; live?: BoardGlossLive } | null>(null);

    // The persistent combat log. It opens inside the pilgrim modal (LOG in
    // its XP row) and returns to the stats view with BACK; closing the modal
    // resets it. The history is cheap (capped at 200 lines) and only walked
    // off `live`, so recomputing every render is fine.
    const [pilgrimLog, setPilgrimLog] = useState(false);
    const logHistory = useMemo(() => selectCombatLogHistory(live), [live]);
    const logScrollRef = useRef<ScrollView | null>(null);
    const closePilgrim = useCallback(() => { setPilgrimOpen(false); setPilgrimLog(false); }, []);

    // ── screen-level drag controller (cards + dice) ──
    // dragX/dragY are written straight from the board's gesture worklets every
    // frame (see DragController.x/y) — the JS thread only sees begin and end.
    // TWO views of the live drag, committed at different priorities
    // (drag-perf hypothesis 1, pickup latency):
    //   · `ghostDrag` — urgent. Only the panel and its ghost read it, so the
    //     pickup commit that reveals the ghost is cheap (the memoized board
    //     sits it out: its `drag` prop has not changed yet);
    //   · `dragActive` — a transition. The board reads it (dims, sockets,
    //     SCRAP bin, play-region outline); that heavier re-render follows
    //     right behind instead of standing between the finger and the ghost.
    // Both are set together and cleared together; React applies them in
    // order, so a release that lands before the transition commits still
    // ends at null.
    const [ghostDrag, setGhostDrag] = useState<DragPayload | null>(null);
    const [dragActive, setDragActive] = useState<DragPayload | null>(null);
    const dragRef = useRef<DragPayload | null>(null);
    const dragSpanEndRef = useRef<DragSpanEnd | null>(null);
    const dragX = useSharedValue(0);
    const dragY = useSharedValue(0);
    const dragShown = useSharedValue(0);
    // Drop-INELIGIBLE staged-card rects for the die drag in flight (measured
    // once by the board at drag begin) — drives the ghost's ✕ cue per frame
    // on the UI thread, no JS round-trips.
    const badRects = useSharedValue<Rect[]>([]);
    const begin = useCallback((payload: DragPayload, x: number, y: number) => {
        // NOTE: dragShown is NOT set here. The ghost keeps the PREVIOUS drag's
        // payload until React commits `dragActive`, so showing it synchronously
        // flashed the last-dragged card's face for a frame when a DIE drag began
        // (the "die looks like a card" bug). The effect below reveals it on the
        // commit that carries the right payload.
        dragRef.current = payload; dragX.value = x; dragY.value = y;
        // One Sentry span per drag (preview builds only; a no-op elsewhere).
        // A span still open here lost its end, so it closes as interrupted.
        dragSpanEndRef.current?.('interrupted');
        dragSpanEndRef.current = startDragSpan(dragSpanKind(payload));
        setGhostDrag(payload);
        startTransition(() => { setDragActive(payload); });
    }, [dragX, dragY]);
    // Reveal in a LAYOUT effect: it runs as the commit that carries the right
    // payload lands, before paint, so the ghost shows on that frame rather
    // than one passive-effect hop later.
    useLayoutEffect(() => {
        if (ghostDrag) dragShown.value = 1;
    }, [ghostDrag, dragShown]);
    const drag: DragController = useMemo(() => ({ begin, end: () => undefined, active: dragActive, x: dragX, y: dragY, badRects }), [begin, dragActive, dragX, dragY, badRects]);
    // Every exit funnels here, so the drag's span closes exactly once:
    // `(-1,-1)` from the gesture is a cancel, any other point a drop, and the
    // interrupt recovery below says so itself.
    const finish = useCallback((x: number, y: number, outcome: DragSpanOutcome) => {
        const payload = dragRef.current; dragRef.current = null; dragShown.value = 0; setGhostDrag(null); setDragActive(null);
        const endSpan = dragSpanEndRef.current; dragSpanEndRef.current = null;
        endSpan?.(outcome);
        if (!payload) return;
        const resolver = (drag as DragController & { resolveDrop?: DropResolver }).resolveDrop;
        if (resolver) void resolver(payload, x, y);
    }, [drag, dragShown]);
    const end = useCallback((x: number, y: number) => finish(x, y, x < 0 && y < 0 ? 'cancelled' : 'dropped'), [finish]);
    drag.end = end;
    // Force-finalize a live drag whose pointer stream was interrupted
    // (pointercancel / blur / tab hidden / dead stream) so it can't leave a
    // permanent ghost or wedge staging. The finalizer is the SAME snap-home path
    // the cancel branch uses (`end(-1,-1)`).
    const finalizeDrag = useCallback(() => finish(-1, -1, 'interrupted'), [finish]);
    // Leaving combat mid-drag closes its span too.
    useEffect(() => () => { dragSpanEndRef.current?.('interrupted'); dragSpanEndRef.current = null; }, []);
    useDragInterruptRecovery(!!ghostDrag, finalizeDrag, DRAG_WATCHDOG_MS);
    // Centre the hand-card face under the finger (half of HAND_CARD_W/H)
    // and lift it above the fingertip so the card stays readable mid-drag.
    const cardGhostStyle = useAnimatedStyle(() => ({ opacity: dragShown.value, transform: [{ translateX: dragX.value - HAND_CARD_W / 2 }, { translateY: dragY.value - HAND_CARD_H / 2 - 24 }, { scale: 1.1 }] }));
    // The DIE ghost is a small chip, not a card: it must anchor at ITS OWN
    // half-size so the die stays centred under the pointer for the whole drag.
    // CONSTRAINT: never reuse the card's half-W/H anchor for the die — the die
    // would render up-and-left of the finger.
    const dieGhostStyle = useAnimatedStyle(() => ({ opacity: dragShown.value, transform: [{ translateX: dragX.value - DIE_GHOST_FOOT.width / 2 }, { translateY: dragY.value - DIE_GHOST_FOOT.height / 2 }, { scale: 1.1 }] }));
    // Ineligible-target cue: while the pointer is
    // over ANY illegal drop target (an off-color or already-armed staged card,
    // rects measured by the board at drag begin), the ghost carries an ✕ —
    // "this die can't land here", said before the drop.
    const dieGhostXStyle = useAnimatedStyle(() => {
        const x = dragX.value;
        const y = dragY.value;
        const over = badRects.value.some((r) =>
            x >= r.x - 16 && x <= r.x + r.width + 16 && y >= r.y - 16 && y <= r.y + r.height + 16);
        return { opacity: dragShown.value > 0 && over ? 1 : 0 };
    });

    // ── engine wiring ──
    // While the mercy check is open the prompt is the only input: nothing else
    // reaches the engine (which refuses it too) until it is answered.
    const apply = useCallback((fn: (s: CombatEncounterState) => CombatEncounterState) => {
        setState((prev) => { const s = prev ?? initial; return mercyCheckOpen(s) ? s : fn(s); });
    }, [initial]);

    // The play log's screen events (phase BE2d): read through refs so the
    // handlers below keep their identity and the board's memo holds.
    const screenRef = useRef({ live, stagedUids, persistOutcome });
    screenRef.current = { live, stagedUids, persistOutcome };
    const recordScreen = useCallback((kind: Exclude<PlayLogUiEventKind, 'ui-signature-refused'>, uid: string) => {
        const { live: s, persistOutcome: persisted } = screenRef.current;
        if (!persisted) return;
        const cardId = s.hand.find((h) => h.uid === uid)?.cardId;
        if (cardId) fightRecorder.screen(kind, cardId);
    }, []);

    const unstageUid = useCallback((uid: string) => setStagedUids((prev) => prev.filter((u) => u !== uid)), []);
    // Only a live fight marks itself open. The labyrinth has no map node, so
    // its fights are told apart by the foe.
    const openFlag = fightOpenFlag(nodeId ?? enemy.id);
    const [restarted, setRestarted] = useState(false);
    const onEnter = useCallback(() => {
        if (persistOutcome) {
            const flags = (store.getState() as unknown as GameState).flags ?? [];
            if (flags.includes(openFlag)) {
                setRestarted(true);
            } else {
                // Saved now, so closing the app at any later moment is remembered.
                setFightOpen(store, openFlag, true);
                try { store.getState().save(); } catch { /* persistence must not block the fight */ }
            }
        }
        apply((s) => rollEncounterDice(s).state);
    }, [apply, persistOutcome, store, openFlag]);
    // Retreat ends the fight too.
    const handleWithdraw = useCallback(() => {
        if (persistOutcome) setFightOpen(store, openFlag, false);
        onWithdraw?.();
    }, [onWithdraw, persistOutcome, store, openFlag]);
    const [walkAsking, setWalkAsking] = useState(false);
    const handleWalkPast = useCallback(() => {
        if (persistOutcome) setFightOpen(store, openFlag, false);
        walkPast?.onUse();
    }, [walkPast, persistOutcome, store, openFlag]);
    // Doing what a hint teaches retires it for the run: a run flag, saved now
    // so a reload of the same run keeps it gone.
    const learn = useCallback((id: PlayHintId) => {
        if (!playHintUnlearned((store.getState() as unknown as GameState).flags, id)) return;
        store.setState((s) => ({ flags: [...((s as unknown as GameState).flags ?? []), PLAY_HINT_FLAGS[id]] }) as never);
        try { store.getState().save(); } catch { /* persistence must not block the fight */ }
    }, [store]);
    const onStage = useCallback((uid: string) => {
        if (resolvingRef.current) return; // no staging mid-resolution
        if (mercyCheckOpen(screenRef.current.live)) return; // the prompt is the only input
        if (!screenRef.current.stagedUids.includes(uid)) recordScreen('ui-staged', uid);
        setStagedUids((prev) => (prev.includes(uid) ? prev : [...prev, uid]));
        learn('stage');
    }, [recordScreen, learn]);
    // Only the player's own unstage is a screen event: a card leaving staging
    // because it was played or discarded, or at the turn's end, is not.
    const onUnstage = useCallback((uid: string) => {
        if (screenRef.current.stagedUids.includes(uid)) recordScreen('ui-unstaged', uid);
        unstageUid(uid);
    }, [recordScreen, unstageUid]);
    // APPLY one staged card (hazard model — the die is OPTIONAL). `power` true →
    // the dragged die powers the card (bottom action); `power` false → the FREE
    // base action (top action, no die). One commit; the card leaves staging.
    const onApply = useCallback((uid: string, dieId: string | null, power: boolean, x?: number, secondDieId?: string, discardUids?: string[]) => {
        if (resolvingRef.current) return; // a drag must not land mid-resolution
        if (mercyCheckOpen(screenRef.current.live)) return; // the prompt is the only input
        apply((s) => {
            // Every dropped die (fresh tray face, Reserve, or GHOST) is its
            // OWN power source and is forwarded as the explicit `dieId`: the
            // engine's `playBottomAction` REQUIRES one (no dieId fizzles
            // "choose a die to power this card"). `playCombatCard` also
            // advances the momentum wheel and grants its die internally.
            // `x`: the amount chosen for a "SACRIFICE any amount" line.
            // A Barnacle is paid off, not played: a SACRIFICE with no die.
            const t = s.hand.some((h) => h.uid === uid && h.cardId === BARNACLE_ID)
                ? payOffBarnacle(s, uid)
                : playCombatCard(s, { uid }, power, dieId ?? undefined, undefined, x, secondDieId, discardUids);
            fxRef.current = t.events;
            return t.state;
        });
        setFxSeq((n) => n + 1);
        unstageUid(uid);
        // A staged card that was thrown to the DISCARD is no longer staged.
        discardUids?.forEach(unstageUid);
        // A card no die can power is played straight from the hand, unstaged.
        learn('stage');
        if (power && dieId) learn('pay');
    }, [apply, unstageUid, learn]);
    // Asked of the live fight, and only while a worn piece takes a second die.
    const secondDie = useMemo(() => (vm.takesSecondDie
        ? (uid: string, secondDieId: string, firstDieId: string, x?: number) =>
            secondDieOffer(live, uid, secondDieId, firstDieId, x)
        : undefined), [vm.takesSecondDie, live]);
    const discardOptions = useCallback(
        (uid: string, paid: boolean) => programDiscardOptions(screenRef.current.live, uid, paid), [],
    );
    const onDiscard = useCallback((uid: string) => {
        apply((s) => discardCombatCard(s, uid).state);
        unstageUid(uid);
        if (!mercyCheckOpen(screenRef.current.live)) learn('scrap');
    }, [apply, unstageUid, learn]);
    // A hold on a skill that cannot be spent is logged as refused in the play log
    // (LR1g); a tap that only reads it is not.
    const onSignatureRefused = useCallback((s: CombatSignatureVM) => {
        if (screenRef.current.persistOutcome) fightRecorder.signatureRefused(s.id, s.reason ?? 'refused');
    }, []);
    const onSignature = useCallback((id: string) => apply((s) => playSignatureSkill(s, id).state), [apply]);
    // The Toll-Keeper's toll (phase EN1l): a refusal fizzles into the log in the engine's words.
    const onPayToll = useCallback(() => {
        apply((s) => {
            const t = payTheToll(s);
            fxRef.current = t.events;
            return t.state;
        });
        setFxSeq((n) => n + 1);
    }, [apply]);
    const onEndPhase = useCallback(() => {
        // The synchronous gate: a second tap in the same frame (touch
        // double-tap) finds the lock already held and is dropped, so exactly one
        // threat phase resolves per intent.
        if (resolvingRef.current) return;
        if (mercyCheckOpen(screenRef.current.live)) return; // the prompt is the only input
        resolvingRef.current = true;
        setResolving(true);
        learn('endTurn');
        apply((s) => {
            // Close the turn BEFORE the phase resolves: ONE unspent
            // mana/special tray die BANKS to the Reserve when a slot is free
            // (`endTurn`, combat.engine.ts). Skipping to `resolveThreatPhase`
            // would lose it, since that boundary WIPES the tray.
            // END-TURN BREADCRUMBS. A native process death at end of turn
            // leaves nothing but what was already logged. These four lines
            // ride into Sentry as breadcrumbs (lib/monitoring.ts) and into the
            // on-device crash tail, so the LAST one recorded names the step
            // that died. Cheap: four entries per turn, not a hot loop.
            const log = getLogger();
            log.info('combat', 'end-phase:begin', {
                turn: s.turn, round: s.round, phaseIndex: s.currentPhaseIndex,
                dice: s.dice.length, reserve: (s.reserve ?? []).length, hand: s.hand.length,
            });
            const ended = endTurn(s);
            log.info('combat', 'end-phase:turn-closed', { banked: (ended.state.reserve ?? []).length });
            const t = resolveThreatPhase(ended.state);
            log.info('combat', 'end-phase:threat-resolved', {
                phase: t.state.phase, outcome: t.state.finalOutcome ?? null, events: t.events.length,
            });
            fxRef.current = [...ended.events, ...t.events];
            let ns = t.state;
            if (ns.phase === 'phase-play' && ns.dice.length === 0) {
                const turn = startTurn(ns);
                ns = turn.state;
                // A held UNBROKEN clause lands here: its hits land on the board with the rest of the resolution.
                fxRef.current = [...fxRef.current, ...unbrokenPayoutEvents(turn.events)];
            }
            log.info('combat', 'end-phase:tray-rolled', { turn: ns.turn, dice: ns.dice.length });
            return ns;
        });
        setFxSeq((n) => n + 1);
        setStagedUids([]);
        // Release the lock once the resolution + its fx timeline have played out.
        if (resolveTimer.current) clearTimeout(resolveTimer.current);
        resolveTimer.current = setTimeout(endResolving, RESOLVE_LOCK_MS);
    }, [apply, endResolving, learn]);
    // The prompt's answer: the engine asked at the lethal blow (the foe at 1
    // VITAE, nothing ended); spare or finish ends the fight, and only then does
    // anything pay (`mercyCheckSettled`).
    const onMercyCheck = useCallback((choice: 'spare' | 'finish') => {
        setState((prev) => chooseMercyCheck(prev ?? initial, choice));
    }, [initial]);
    // Stable resolution-feedback payload — recomputed only when a new resolve bumps
    // the seq (captures the events stashed in fxRef just before).
    const fx = useMemo<CombatFx>(() => ({ seq: fxSeq, events: fxRef.current }), [fxSeq]);

    const handleExit = useCallback(() => {
        if (exitedRef.current) return;
        exitedRef.current = true;
        setExited(true);
        // Clear the draft slate for the NEXT encounter. Deliberately here and
        // not on mount: the store slice has to outlive a panel remount, or it
        // would drop the offer exactly when it is meant to preserve it.
        resetCombatRewardAction(store);
        try {
            getLogger().info('combat', 'encounter-exited', {
                outcome: live.finalOutcome ?? null,
            });
        } catch { /* logging never breaks play */ }
        onExit(live.finalOutcome ?? null);
        // The spared end screen is closed: a piece of gear it paid goes to the
        // item-reward screen (queued after the exit, so the push lands last).
        offerSpareGearAction(store, spare?.reward, enemy.name ?? '');
    }, [onExit, live.finalOutcome, store, spare, enemy.name]);

    // Economy write-back — fires once, the instant combat reaches a terminal
    // outcome (so spoils land even if the player lingers on the summary).
    useEffect(() => {
        if (!live.finalOutcome || wroteBackRef.current || !mercyCheckSettled(live)) return;
        wroteBackRef.current = true;
        // Cleared before the settle, so any save that holds the result holds this too.
        if (persistOutcome) setFightOpen(store, openFlag, false);
        setFightPaid(persistOutcome ? applyHazardOutcome(store, live.finalOutcome, live, enemy) : NOTHING_PAID);
    }, [live.finalOutcome, live, persistOutcome, store, enemy, openFlag]);

    // The reward screen: a settled win's victory screen, or a spared foe's ending.
    useCombatSounds(live, live.finalOutcome === 'victory' && mercyCheckSettled(live) && fightPaid !== null && !exited);

    // The play log (phase BE2c): every live state goes to the fight recorder,
    // which stamps the log entries it has not seen and posts once on the final
    // outcome. Only a persisted fight was staged by the bridge that starts it.
    useEffect(() => {
        if (persistOutcome) fightRecorder.observe(live);
    }, [live, persistOutcome]);

    // Roll the deckbuilder reward once, on victory. The roll is engine truth;
    // the action is idempotent, so a remount re-reads the SAME offer rather
    // than rerolling it.
    useEffect(() => {
        if (live.finalOutcome === 'victory' && mercyCheckSettled(live) && live.mercyCheck !== 'spared') {
            rollCombatRewardAction(store, enemy);
        }
    }, [live, store, enemy]);

    // Claim (or skip) — the action appends the card AND persists, so the pick
    // does not wait on some unrelated save() to happen along. Taking or
    // refusing the card, or taking the elite's upgrade, closes the fight: the
    // summary no longer opens after a win (FE1b, T's call #3).
    const onRewardPick = useCallback((cardId: string | null) => {
        claimCombatRewardAction(store, cardId);
        handleExit();
    }, [store, handleExit]);
    const onRewardUpgrade = useCallback((cardId: string) => {
        claimCombatUpgradeAction(store, cardId);
        handleExit();
    }, [store, handleExit]);
    const onRewardRethrow = useGamblerRethrow();
    // The elite reward's upgrade as the shared picker's one row (null hides it).
    const rewardUpgradeRows = useMemo(
        () => (rewardUpgrade && player
            ? cardUpgradeRowsVM(player, [rewardUpgrade.fromCardId], [...player.knownCards, ...(player.combatRewardCards ?? [])])
            : null),
        [rewardUpgrade, player],
    );

    // Identity-stable board props: inline arrows / fresh objects here defeat
    // CombatBoard's React.memo and re-render the whole 1200-line board on every
    // unrelated panel state change (tooltips, fx bumps) — felt as drag jank.
    const onInspect = useCallback((c: CombatCardVM) => {
        detailOpenedAt.current = Date.now();
        if (screenRef.current.persistOutcome) fightRecorder.screen('ui-detail-opened', c.cardId);
        setDetailCard(c);
    }, []);
    /**
     * Dismiss the card detail overlay. Shared by the backdrop, the card body,
     * and the scrolled content so a tap ANYWHERE exits. The 350ms guard swallows the tail of the press that OPENED
     * the overlay, which would otherwise close it on the same gesture.
     */
    const closeCardDetail = useCallback(() => {
        if (Date.now() - detailOpenedAt.current > 350) setDetailCard(null);
    }, []);
    const onPlayerInspect = useCallback(() => setPilgrimOpen(true), []);
    const onMomentumInfo = useCallback(() => setMomentumInfoOpen(true), []);
    const onGloss = useCallback((ids: readonly BoardTermId[], liveNumbers?: BoardGlossLive) => {
        if (resolvingRef.current) return; // nothing opens mid-resolution
        setGloss({ ids, live: liveNumbers });
    }, []);

    // Ghost stays MOUNTED once the first drag begins (opacity-gated by dragShown):
    // remounting the face + image on every drag begin cost a mount + decode while
    // the finger was already moving — the start-of-drag stutter.
    // The ink curtain and tier frame (ET1a): the motion answer comes from the
    // reduced-motion hook here and is handed down, never asked for below.
    const inkInstant = resolveJuiceMode({ reducedMotion: useReducedMotion() }) === 'instant';
    const [inkDone, setInkDone] = useState(nodeId === undefined);
    const onInkDone = useCallback(() => setInkDone(true), []);
    // The map's ink (CX1b) covered the window until this screen was up; its own
    // curtain now starts covered beneath it, so the map's is lifted.
    useEffect(() => { clearMapInk(); }, []);

    const [diceLanded, setDiceLanded] = useState(true);
    const lastDragRef = useRef<DragPayload | null>(null);
    if (ghostDrag) lastDragRef.current = ghostDrag;
    const ghostPayload = ghostDrag ?? lastDragRef.current;
    const ghostStuck = vm.diceRolled && diceLanded && ghostPayload?.type === 'card' ? cardStuck(ghostPayload.card, vm.dice) : null;

    if (!vm) {
        return <View style={styles.root} testID="combat-encounter-empty" />;
    }

    const restartNotice = restarted && live.turn <= 1 ? RESTART_NOTICE_COPY : undefined;
    const summary = live.finalOutcome ? buildCombatSummary(live) : null;
    const mercyPromptOpen = mercyCheckOpen(live);
    const spareLines = spare ? spareSummaryLines(spare.journalTitle) : undefined;
    // The one line the end screen shows (a win: by the mercy check; a loss: the foe's cause).
    const aftermathLine = summary?.outcome === 'defeat' ? undefined : victoryLineFor(enemy, live.mercyCheck, summary?.fellingDamage);
    const causeLine = summary?.outcome === 'defeat' ? defeatLineFor(enemy, summary.defeatCause) : undefined;
    // The foe fell (a win, the mercy check settled, not spared): the victory screen's.
    const fell = live.finalOutcome === 'victory' && mercyCheckSettled(live) && live.mercyCheck !== 'spared';
    const showReveal = live.phase === 'reveal';
    // The commit pair's look is the place's. The reveal's own column, portrait
    // and threat list are not kit places and keep today's code.
    const revealBrass = !slate && lookOf('S-01') === 'brass';
    // What a plaque, a panel and a floor line write in on slate.
    const onStone = slate && { color: slate.inks.stone.words };
    const onStoneTitle = slate && [NO_SHADOW, { color: slate.inks.stone.title }];
    const onFloor = slate && { color: slate.inks.ground.words };
    const stoneHue = (hue: string) => (slate ? onStoneInk(slate, hue) : hue);
    // Gold never writes: on slate a plaque's own accent is the title ink.
    const accent = slate ? slate.inks.stone.title : AXM.sulfur;
    const revealVM = buildRevealVM(nodeId, { name: vm.enemy.name, level: vm.enemy.level ?? 1, hp: vm.enemy.hp }, unread);
    // The log toggle/sheet never shows over the
    // reveal (nothing has happened yet) or once the fight is over (the
    // summary owns that screen).
    const logAvailable = !showReveal && !live.finalOutcome;

    return (
        <View style={styles.root}>
            {!showReveal && (
                <CombatBoard
                    vm={vm}
                    onDiceLanded={setDiceLanded}
                    drag={drag}
                    stagedUids={stagedUids}
                    hintFlags={hintFlags}
                    restartNotice={restartNotice}
                    onApply={onApply}
                    onStage={onStage}
                    onUnstage={onUnstage}
                    secondDie={secondDie}
                    discardOptions={discardOptions}
                    halted={mercyCheckOpen(live) || !!live.finalOutcome}
                    onDiscard={onDiscard}
                    onSignature={onSignature}
                    onEndPhase={onEndPhase}
                    resolving={resolving}
                    onInspect={onInspect}
                    onChip={setTipEffect}
                    onGloss={onGloss}
                    onSignatureRefused={onSignatureRefused}
                    onPlayerInspect={onPlayerInspect}
                    onMomentumInfo={onMomentumInfo}
                    fx={fx}
                    region={region}
                    nodeId={nodeId}
                    onPayToll={onPayToll}
                />
            )}

            {/* The ink curtain sits over the reveal below. */}
            {showReveal && !inkDone && <InkCurtain instant={inkInstant} onDone={onInkDone} />}

            {/* CombatRevealOverlay — read the foe before you commit */}
            {showReveal && revealVM.bossCard && (
                <View style={styles.reveal} testID="combat-reveal">
                    <BossTitleCard
                        name={revealVM.name}
                        place={revealVM.bossCard.place}
                        eyebrow={revealVM.bossCard.subtitle}
                        level={revealVM.level}
                        vitae={revealVM.vitae}
                        hint={BOSS_CARD_HINT}
                        art={getEncounterEnemyArt(vm.enemy.artKey, vm.enemy.artNonce)}
                        instant={inkInstant}
                        onPress={onEnter}
                    />
                </View>
            )}
            {showReveal && !revealVM.bossCard && (
                <View style={[styles.reveal, slate && { backgroundColor: slate.ground.fight }]} testID="combat-reveal">
                    <View style={styles.revealCol} testID="combat-reveal-column">
                        <Text style={[styles.revealName, slate && { color: slate.inks.ground.title }]} numberOfLines={2} adjustsFontSizeToFit>{revealVM.name}</Text>
                        <Text style={styles.revealStats} testID="combat-reveal-stats">
                            <Text style={[styles.revealStatWord, onFloor]}>LEVEL </Text>
                            <Text style={[styles.revealStatNum, onFloor]}>{revealVM.level}</Text>
                            <Text style={[styles.revealStatWord, onFloor]}>{'   '}</Text>
                            <Text style={[styles.revealStatNum, onFloor]}>{revealVM.vitae}</Text>
                            <Text style={[styles.revealStatWord, onFloor]}> VITAE</Text>
                        </Text>
                        {revealVM.chip && (
                            <View>
                                {slate ? <Stone scale={0.09} bleed={{ top: -8 }} testID="slate-reveal-chip" /> : null}
                                <Text style={[styles.revealChip, slate && [BARE, onStone]]} testID="combat-reveal-chip">{revealVM.chip}</Text>
                            </View>
                        )}
                        <Animated.View
                            entering={inkInstant ? undefined : (inkDone
                                ? FadeInDown.delay(600).duration(500)
                                // The portrait rises as the ink draws back off it (CX1b, A7).
                                : FadeInDown.delay(INK_HOLD_MS).duration(INK_DRAW_MS))}
                            style={styles.revealStage}
                            testID={`combat-reveal-frame-${revealVM.tier}`}
                        >
                            <RevealGround tier={revealVM.tier} />
                            <Image
                                source={getEncounterEnemyArt(vm.enemy.artKey, vm.enemy.artNonce)}
                                style={styles.revealFigure}
                                contentFit="contain"
                                transition={0}
                                accessibilityLabel={revealVM.name}
                            />
                        </Animated.View>
                        <Pressable
                            onPress={onEnter}
                            testID="combat-enter"
                            accessibilityRole="button"
                            accessibilityLabel="Enter combat and roll your first dice"
                            style={[styles.revealBtn, revealBrass ? styles.revealBtnBare : { borderColor: AXM.sulfur }, slate && BARE]}
                        >
                            {revealBrass ? <KitBackdrop piece="action-button-selected" /> : null}
                            {slate ? <CutFill fill={slate.gold.fill} testID="slate-enter" /> : null}
                            <Text style={[styles.revealBtnText, { color: revealBrass ? AXM.bg : AXM.sulfur }, slate && { color: slate.gold.ink }]}>ENTER COMBAT ›</Text>
                        </Pressable>
                        {walkPast && (
                            <Pressable
                                onPress={() => setWalkAsking(true)}
                                testID="combat-walk-past"
                                accessibilityRole="button"
                                accessibilityLabel={BOOTS_WALK_PAST}
                                style={[styles.withdrawBtn, revealBrass ? styles.withdrawBtnBare : null, slate && BARE]}
                            >
                                {revealBrass ? <KitBackdrop piece="action-button-idle" /> : null}
                                <Text style={[styles.withdrawBtnText, { color: AXM.bone }, slate && [styles.underline, onFloor]]} testID={slate ? 'slate-walk-past' : undefined}>{BOOTS_WALK_PAST}</Text>
                            </Pressable>
                        )}
                        {/* The retreat: the reveal is the commit gate, so the choice
                            sits beside the commit. Absent when retreat is sealed. */}
                        {onWithdraw && (
                            <Pressable
                                onPress={handleWithdraw}
                                testID="combat-withdraw"
                                accessibilityRole="button"
                                accessibilityLabel="Withdraw from this encounter"
                                style={[styles.withdrawBtn, revealBrass ? styles.withdrawBtnBare : null, slate && BARE]}
                            >
                                {revealBrass ? <KitBackdrop piece="action-button-idle" /> : null}
                                <Text style={[styles.withdrawBtnText, { color: AXM.bone }, slate && [styles.underline, onFloor]]} testID={slate ? 'slate-withdraw' : undefined}>WITHDRAW</Text>
                            </Pressable>
                        )}
                    </View>
                </View>
            )}

            {showReveal && walkPast && walkAsking && (
                <View style={styles.backdrop}>
                    <View style={styles.walkAsk} testID="combat-walk-ask">
                        <BootsAskPanel ask={walkPast.ask} onUse={handleWalkPast} onBack={() => setWalkAsking(false)} />
                    </View>
                </View>
            )}

            {/* the mercy check, at the blow that would fell a normal or elite foe. No reward shows here. */}
            {mercyPromptOpen && (
                <View style={styles.backdrop} testID="combat-mercy">
                    <View style={[styles.modal, { borderColor: HUE.tickPurple }, slate && BARE]}>
                        {slate ? <Stone piece="k1-panel" scale={0.22} testID="slate-mercy" /> : null}
                        <Text style={[styles.modalTitle, onStoneTitle]}>{MERCY_CHECK_PROMPT.title}</Text>
                        <Text style={[styles.modalSub, onStone]}>{MERCY_CHECK_PROMPT.sub}</Text>
                        <View style={styles.modalBtns}>
                            <Pressable onPress={() => onMercyCheck('spare')} testID="combat-mercy-spare" accessibilityRole="button" accessibilityLabel={MERCY_CHECK_PROMPT.spare} style={[styles.modalBtn, { borderColor: HUE.boonGreen }, slate && BARE]}>{slate ? <Stone scale={0.11} testID="slate-mercy-spare" /> : null}<Text style={[styles.modalBtnText, { color: stoneHue(HUE.boonGreen) }]}>{MERCY_CHECK_PROMPT.spare}</Text></Pressable>
                            <Pressable onPress={() => onMercyCheck('finish')} testID="combat-mercy-finish" accessibilityRole="button" accessibilityLabel={MERCY_CHECK_PROMPT.finish} style={[styles.modalBtn, { borderColor: AXM.blood }, slate && BARE]}>{slate ? <Stone scale={0.11} testID="slate-mercy-finish" /> : null}<Text style={[styles.modalBtnText, { color: slate ? stoneHue(slate.bars.foe) : AXM.blood }]}>{MERCY_CHECK_PROMPT.finish}</Text></Pressable>
                        </View>
                    </View>
                </View>
            )}

            {/* card detail — Sanguine-Step shape: keyword DEFINITIONS on top, ONE
                large rendered card centrepiece over a stance-coloured halo, then the
                FREE-vs-POWER fork. Un-boxed: everything floats on the dimmed backdrop.
                The developer-facing mathLine / subtitle / readNote are NEVER shown. */}
            {detailCard && (
                <Pressable
                    style={styles.backdrop}
                    testID="combat-card-detail"
                    onPress={closeCardDetail}
                    accessible={false}
                    accessibilityRole="button"
                    accessibilityLabel={COMBAT_CARD_DETAIL_DISMISS_A11Y}
                >
                    {/* A card detail screen exits on a tap ANYWHERE — the card body
                        does not claim the touch via `onStartShouldSetResponder`,
                        and the scrolled content is wrapped in its own Pressable so
                        a tap landing on the prose closes too. The ✕ stays as an explicit affordance. Scroll
                        gestures are unaffected: a drag never fires `onPress`. */}
                    <Pressable
                        style={styles.detailModalWrap}
                        onPress={closeCardDetail}
                        testID="combat-card-detail-wrap"
                        accessible={false}
                        accessibilityRole="button"
                        accessibilityLabel={COMBAT_CARD_DETAIL_DISMISS_A11Y}
                    >
                        <ScrollView
                            style={styles.detailScroll}
                            contentContainerStyle={styles.detailStack}
                        >
                            <Pressable
                                onPress={closeCardDetail}
                                testID="combat-card-detail-body"
                                accessible={false}
                                accessibilityRole="button"
                                accessibilityLabel={COMBAT_CARD_DETAIL_DISMISS_A11Y}
                            >
                            {/* (1) keyword DEFINITIONS at the top — ONE compact ledger,
                                not a box per keyword, so the card stays visible.
                                Hairline-separated rows, terse type. */}
                            <CardKeywordLedger
                                keywords={detailCard.detail.keywords}
                                typeTagFor={(i) => keywordTypeTag(detailCard.face.kind, i)}
                                maxHeight={ledgerMaxHeight(screenH)}
                                testID="combat-card-detail-keywords"
                            />

                            {/* (2) the LARGE rendered card over a stance-coloured radial halo.
                                The face is the glance read only (name · free glyph · KEYWORD ·
                                value); the sentence, the type strip and the die triplet are
                                shown BELOW, where the definitions already live. */}
                            <View style={styles.detailCardWrap}>
                                <View
                                    style={[styles.detailHalo, { width: detailCardW + 120, height: detailCardW + 120 }]}
                                    pointerEvents="none"
                                    {...RASTER_LAYER}
                                >
                                    <Svg width={detailCardW + 120} height={detailCardW + 120} viewBox="0 0 100 100" pointerEvents="none">
                                        <Defs>
                                            <RadialGradient id="axmCardHalo" cx="50%" cy="50%" r="50%">
                                                <Stop offset="0%" stopColor={detailCard.stanceColor} stopOpacity={0.34} />
                                                <Stop offset="60%" stopColor={detailCard.stanceColor} stopOpacity={0.1} />
                                                <Stop offset="100%" stopColor={detailCard.stanceColor} stopOpacity={0} />
                                            </RadialGradient>
                                        </Defs>
                                        <Circle cx={50} cy={50} r={50} fill="url(#axmCardHalo)" />
                                    </Svg>
                                </View>
                                <CombatCardFace card={detailCard} width={detailCardW} height={Math.round(detailCardW * 1.43)} large />
                            </View>
                            {/* (3) the NO-DIE / +DIE fork. The face is bare, so this is the
                                only place a player can read what the card actually does. Keywords bold out of the sentence and are defined
                                in the ledger at the top. */}
                            <View style={[styles.detailPlays, slate && [BARE, styles.detailPlaysStone]]}>
                                {slate ? <Stone piece="k1-panel" scale={0.14} testID="slate-detail-plays" /> : null}
                                <View style={styles.detailPlayRow}>
                                    <Text style={[styles.detailPlayTag, onStone]}>{`◇ ${detailCard.detail.freeTag}`}</Text>
                                    <Text style={[styles.detailPlayText, onStone]}>{detailCard.detail.freePill}</Text>
                                </View>
                                {detailCard.detail.rule ? null : <View style={[styles.detailPlayRow, styles.detailPlayRowSep, slate && { borderTopColor: slate.inks.stone.line }]}>
                                    <Text style={[styles.detailPlayTag, { color: stoneHue(detailCard.face.categoryColor) }]}>{`◆ ${detailCard.detail.paidTag}`}</Text>
                                    <View style={styles.detailPlayBody}>
                                        <OutcomeText
                                            text={detailCard.detail.diePaidLine ?? detailCard.detail.outcomeLine}
                                            names={detailCard.detail.keywords.map(k => k.name)}
                                            base={[styles.detailPlayText, onStone]}
                                            bold={[styles.detailPlayText, styles.detailPlayBold, { color: stoneHue(detailCard.face.categoryColor) }]}
                                        />
                                    </View>
                                </View>}
                            </View>
                            {detailCard.detail.rule ? <Text style={[styles.detailStacks, onFloor]} testID="combat-card-detail-rule">{detailCard.detail.rule}</Text> : null}
                            {/* STACKS stays: whether a status stacks is exactly why a
                                player replays a card mid-fight.
                                The ▲/—/▼ legend rides the triplet itself and the
                                Color Law hint rides the ◆ tag of the row it qualifies.
                                The VM still carries both for the DECK screen, which is
                                read out of combat and can afford full sentences. */}
                            {detailCard.detail.stacksText ? <Text style={[styles.detailStacks, onFloor]}>{detailCard.detail.stacksText}</Text> : null}
                            {playHintUnlearned(hintFlags, 'stage') && !restartNotice ? <Text style={[styles.detailStacks, onFloor]} testID="combat-card-detail-play-hint">{PLAY_HINT_COPY.stage}</Text> : null}

                            {/* No flavor text here: mid-fight the player is deciding which
                                die to spend. `card.flavor` still rides the VM; the DECK
                                screen shows it, read between fights. */}
                            </Pressable>
                        </ScrollView>

                    </Pressable>

                    {/* close ✕ — pinned to the BACKDROP's bottom-right (reference shape), so
                        it never falls below the fold and never overlaps the keyword tags. */}
                    <Pressable
                        onPress={() => setDetailCard(null)}
                        testID="combat-card-detail-close"
                        accessibilityRole="button"
                        accessibilityLabel="Close card detail"
                        hitSlop={10}
                        style={[styles.detailClose, { borderColor: detailCard.face.categoryColor }, slate && BARE]}
                    >
                        {slate ? <MarkerArt marker={slate.markers.plain} testID="slate-detail-close" /> : null}
                        <Text style={[styles.detailCloseText, { color: detailCard.face.categoryColor }, slate && { color: slate.markers.plain.ink }]}>✕</Text>
                    </Pressable>
                </Pressable>
            )}

            {/* effect tooltip — reference status-detail plaque: radial glyph burst hero,
                coloured name, serif gloss, mechanics meta, hex category badge pinned to
                the bottom border. */}
            {tipEffect && (() => {
                const cat = effectCategory(tipEffect.glyph.kind, tipEffect.glyph.color);
                const meta = effectTipMeta(tipEffect);
                return (
                    <Pressable
                        style={styles.backdrop}
                        testID="combat-effect-tip"
                        onPress={() => setTipEffect(null)}
                        accessibilityRole="button"
                        accessibilityLabel={dismissA11y(cat.label, tipEffect.glyph.label, tipEffect.gloss, tipEffect.note, meta)}
                    >
                        <View style={[styles.tipPlaque, { borderColor: `${tipEffect.glyph.color}66` }, slate && BARE]}>
                            {slate ? <Stone piece="k1-panel" scale={0.24} testID="slate-tip" /> : null}
                            {/* corner brackets */}
                            {slate ? null : <>
                            <View style={[styles.tipCorner, styles.tipCornerTl, { borderColor: tipEffect.glyph.color }]} pointerEvents="none" />
                            <View style={[styles.tipCorner, styles.tipCornerTr, { borderColor: tipEffect.glyph.color }]} pointerEvents="none" />
                            <View style={[styles.tipCorner, styles.tipCornerBl, { borderColor: tipEffect.glyph.color }]} pointerEvents="none" />
                            <View style={[styles.tipCorner, styles.tipCornerBr, { borderColor: tipEffect.glyph.color }]} pointerEvents="none" />
                            </>}
                            <GlyphBurst color={tipEffect.glyph.color} glyph={tipEffect.glyph.glyph} effect={tipEffect} />
                            <Text style={[styles.tipName, { color: tipEffect.glyph.color, textShadowColor: tipEffect.glyph.color }, slate && [NO_SHADOW, { color: stoneHue(tipEffect.glyph.color) }]]}>
                                {tipEffect.glyph.label.toUpperCase()}
                            </Text>
                            {tipEffect.gloss && <Text style={[styles.tipGloss, onStone]}>{tipEffect.gloss}</Text>}
                            {tipEffect.note ? <Text style={[styles.tipMeta, onStone]} testID="combat-effect-tip-note">{tipEffect.note}</Text> : null}
                            {meta ? <Text style={[styles.tipMeta, onStone]} testID="combat-effect-tip-meta">{meta}</Text> : null}
                            <View style={styles.tipBadgeWrap} pointerEvents="none">
                                {slate ? <Stone scale={0.08} testID="slate-tip-badge" /> : <Svg width={128} height={30} viewBox="0 0 128 30">
                                    <Polygon
                                        points="14,1 114,1 127,15 114,29 14,29 1,15"
                                        fill={AXM.panelBg}
                                        stroke={cat.color}
                                        strokeWidth={1.5}
                                    />
                                </Svg>}
                                <View style={StyleSheet.absoluteFill}>
                                    <View style={styles.tipBadgeInner}>
                                        <Text style={[styles.tipBadgeText, { color: stoneHue(cat.color) }]} allowFontScaling={false}>{cat.label}</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </Pressable>
                );
            })()}

            {/* momentum — how the wheel works */}
            {momentumInfoOpen && (
                <Pressable
                    style={styles.backdrop}
                    testID="combat-momentum-info"
                    onPress={() => setMomentumInfoOpen(false)}
                    accessibilityRole="button"
                    accessibilityLabel={dismissA11y(COMBAT_BADGE_COMBO, momentumGloss.title, momentumGloss.def, momentumGloss.surge, momentumGloss.meta)}
                >
                    <View style={[styles.tipPlaque, { borderColor: `${AXM.sulfur}66` }, slate && BARE]}>
                            {slate ? <Stone piece="k1-panel" scale={0.24} testID="slate-tip" /> : null}
                        {slate ? null : <>
                        <View style={[styles.tipCorner, styles.tipCornerTl, { borderColor: AXM.sulfur }]} pointerEvents="none" />
                        <View style={[styles.tipCorner, styles.tipCornerTr, { borderColor: AXM.sulfur }]} pointerEvents="none" />
                        <View style={[styles.tipCorner, styles.tipCornerBl, { borderColor: AXM.sulfur }]} pointerEvents="none" />
                        <View style={[styles.tipCorner, styles.tipCornerBr, { borderColor: AXM.sulfur }]} pointerEvents="none" />
                        </>}
                        <GlyphBurst color={accent} glyph="✦" />
                        <Text style={[styles.tipName, { color: AXM.sulfur, textShadowColor: AXM.sulfur }, onStoneTitle]}>{momentumGloss.title}</Text>
                        <Text style={[styles.tipGloss, onStone]} testID="combat-momentum-info-def">{momentumGloss.def}</Text>
                        <Text style={[styles.tipGloss, onStone]} testID="combat-momentum-info-surge">{momentumGloss.surge}</Text>
                        <Text style={[styles.tipMeta, onStone]}>{momentumGloss.meta}</Text>
                        <View style={styles.tipBadgeWrap} pointerEvents="none">
                            {slate ? <Stone scale={0.08} testID="slate-tip-badge" /> : <Svg width={128} height={30} viewBox="0 0 128 30">
                                <Polygon points="14,1 114,1 127,15 114,29 14,29 1,15" fill={AXM.panelBg} stroke={AXM.sulfur} strokeWidth={1.5} />
                            </Svg>}
                            <View style={StyleSheet.absoluteFill}>
                                <View style={styles.tipBadgeInner}>
                                    <Text style={[styles.tipBadgeText, { color: accent }]} allowFontScaling={false}>{COMBAT_BADGE_COMBO}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </Pressable>
            )}

            {/* board glossary — a word or mark the player touched (Conviction,
                a die, the piles, the phase ledger, IN PLAY), from one source in
                keywords.ts. Closes on a backdrop tap. */}
            {gloss && (() => {
                const view = boardGlossView(gloss.ids, gloss.live);
                return (
                    <Pressable
                        style={styles.backdrop}
                        testID="combat-gloss"
                        onPress={() => setGloss(null)}
                        accessibilityRole="button"
                        accessibilityLabel={dismissA11y(COMBAT_BADGE_GLOSSARY, ...boardGlossA11yParts(view))}
                    >
                        <View style={[styles.tipPlaque, { borderColor: `${AXM.sulfur}66` }, slate && BARE]}>
                            {slate ? <Stone piece="k1-panel" scale={0.24} testID="slate-tip" /> : null}
                            {slate ? null : <>
                            <View style={[styles.tipCorner, styles.tipCornerTl, { borderColor: AXM.sulfur }]} pointerEvents="none" />
                            <View style={[styles.tipCorner, styles.tipCornerTr, { borderColor: AXM.sulfur }]} pointerEvents="none" />
                            <View style={[styles.tipCorner, styles.tipCornerBl, { borderColor: AXM.sulfur }]} pointerEvents="none" />
                            <View style={[styles.tipCorner, styles.tipCornerBr, { borderColor: AXM.sulfur }]} pointerEvents="none" />
                            </>}
                            <GlyphBurst color={accent} glyph={GLOSS_GLYPH[gloss.ids[0]]} />
                            <Text style={[styles.tipName, { color: AXM.sulfur, textShadowColor: AXM.sulfur }, onStoneTitle]} testID="combat-gloss-title">{view.title}</Text>
                            {view.sections.map((s, i) => (
                                <View key={i}>
                                    {s.title ? <Text style={[styles.tipName, { color: AXM.sulfur, textShadowColor: AXM.sulfur }, onStoneTitle]}>{s.title}</Text> : null}
                                    <Text style={[styles.tipGloss, onStone]} testID={`combat-gloss-def-${i}`}>{s.more ? `${s.def} ${s.more}` : s.def}</Text>
                                </View>
                            ))}
                            {view.live ? <Text style={[styles.tipMeta, onStone]} testID="combat-gloss-live">{view.live}</Text> : null}
                            <View style={styles.tipBadgeWrap} pointerEvents="none">
                                {slate ? <Stone scale={0.08} testID="slate-tip-badge" /> : <Svg width={128} height={30} viewBox="0 0 128 30">
                                    <Polygon points="14,1 114,1 127,15 114,29 14,29 1,15" fill={AXM.panelBg} stroke={AXM.sulfur} strokeWidth={1.5} />
                                </Svg>}
                                <View style={StyleSheet.absoluteFill}>
                                    <View style={styles.tipBadgeInner}>
                                        <Text style={[styles.tipBadgeText, { color: accent }]} allowFontScaling={false}>{COMBAT_BADGE_GLOSSARY}</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </Pressable>
                );
            })()}

            {/* pilgrim modal — tap the player avatar: base stats, XP, status
                effects, and the combat log behind LOG */}
            {pilgrimOpen && (() => {
                const p = live.player;
                const stats = p.baseStats ?? { heart: 0, body: 0, mind: 0 };
                return (
                    <Pressable
                        style={styles.backdrop}
                        testID="combat-pilgrim-modal"
                        onPress={closePilgrim}
                        accessible={false}
                        accessibilityRole="button"
                        accessibilityLabel={COMBAT_PILGRIM_DISMISS_A11Y}
                    >
                        <View style={[styles.pilgrimWrap, slate && BARE]} onStartShouldSetResponder={() => true}>
                            {slate ? <Stone piece="k1-panel" scale={0.24} testID="slate-pilgrim" /> : null}
                            {pilgrimLog && logAvailable ? (
                                // The persistent combat log: the whole fight, newest at the bottom.
                                <View style={styles.pilgrimLogView} testID="combat-log">
                                    <Pressable
                                        onPress={() => setPilgrimLog(false)}
                                        testID="combat-pilgrim-log-back"
                                        accessibilityRole="button"
                                        accessibilityLabel={COMBAT_LOG_CLOSE_A11Y}
                                        hitSlop={8}
                                        style={[styles.logButton, slate && BARE]}
                                    >
                                        {slate ? <Stone scale={0.07} testID="slate-log-back" /> : null}
                                        <Text style={[styles.logButtonText, onStone]}>{COMBAT_LOG_BACK_TEXT}</Text>
                                    </Pressable>
                                    <ScrollView
                                        ref={logScrollRef}
                                        style={[styles.logScroll, slate && [BARE, { borderColor: slate.inks.stone.line }]]}
                                        testID="combat-log-scroll"
                                        contentContainerStyle={styles.logScrollContent}
                                        onContentSizeChange={() => logScrollRef.current?.scrollToEnd({ animated: false })}
                                    >
                                        {logHistory.map((entry) => (
                                            <Text key={entry.id} style={[styles.logLine, { color: stoneHue(entry.color) }]}>{entry.text}</Text>
                                        ))}
                                    </ScrollView>
                                </View>
                            ) : (
                            <ScrollView contentContainerStyle={styles.pilgrimStack} showsVerticalScrollIndicator={false}>
                                <View style={styles.pilgrimHead}>
                                    <View
                                        style={[styles.pilgrimPortrait, slate && { borderColor: slate.gold.fill }]}
                                        testID="combat-pilgrim-portrait"
                                        accessible={dying}
                                        accessibilityLabel={dying ? 'Dying' : undefined}
                                    ><PlayerPortraitImage width={56} height={68} fit="cover" skullWhenDying /></View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={[styles.pilgrimName, onStoneTitle]}>{vm.player.name}</Text>
                                        <Text style={[styles.pilgrimVitae, onStone]}>LVL {p.level ?? 1}   ♥ {vm.player.hp} / {vm.player.maxHp} VITAE{vm.player.guard > 0 ? `   🛡 ${vm.player.guard}` : ''}</Text>
                                    </View>
                                    <Text style={[styles.pilgrimConviction, { color: AXM.sulfur }, onStone]}>◆ {vm.conviction}</Text>
                                </View>
                                <View style={styles.pilgrimStatRow}>
                                    {([['HEART', stats.heart, STANCE_COLORS.heart], ['BODY', stats.body, STANCE_COLORS.body], ['MIND', stats.mind, STANCE_COLORS.mind]] as const).map(([label, val, color]) => (
                                        <View key={label} style={[styles.pilgrimStat, { borderColor: `${color}88` }, slate && BARE]}>
                                            {slate ? <Stone scale={0.1} testID={`slate-stat-${label}`} /> : null}
                                            <Text style={[styles.pilgrimStatVal, { color: stoneHue(color) }]}>{val}</Text>
                                            <Text style={[styles.pilgrimStatLabel, onStone]}>{label}</Text>
                                        </View>
                                    ))}
                                </View>

                                <View style={styles.pilgrimMetaRow}>
                                    <View>
                                        {slate ? <Stone scale={0.07} testID="slate-xp" /> : null}
                                        <Text style={[styles.pilgrimMetaChip, slate && [BARE, onStone]]} allowFontScaling={false}>XP {p.experience ?? 0} / {p.experienceToNextLevel ?? 0}</Text>
                                    </View>
                                    {logAvailable ? (
                                        <Pressable
                                            onPress={() => setPilgrimLog(true)}
                                            testID="combat-pilgrim-log"
                                            accessibilityRole="button"
                                            accessibilityLabel={COMBAT_LOG_TOGGLE_A11Y}
                                            hitSlop={8}
                                            style={[styles.logButton, styles.logButtonEnd, slate && BARE]}
                                        >
                                            {slate ? <Stone scale={0.07} testID="slate-log" /> : null}
                                            <Text style={[styles.logButtonText, onStone]}>{COMBAT_LOG_TOGGLE_TEXT}</Text>
                                        </Pressable>
                                    ) : null}
                                </View>

                                <Text style={[styles.pilgrimSection, onStoneTitle]}>STATUS EFFECTS</Text>
                                {vm.player.effects.length === 0 && <Text style={[styles.pilgrimEmpty, slate && { color: slate.inks.stone.quiet }]}>clear — nothing afflicts or blesses you</Text>}
                                {vm.player.effects.map((e) => (
                                    <View key={e.effectId} style={[styles.pilgrimRow, slate && BARE]}>
                                        {slate ? <Stone scale={0.1} testID={`slate-status-${e.effectId}`} /> : null}
                                        <View><EffectIcon effect={e} size={18} style={[styles.pilgrimRowIcon, { color: stoneHue(e.glyph.color) }]} /></View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={[styles.pilgrimRowName, { color: stoneHue(e.glyph.color) }]}>{e.glyph.label}{e.effectId.startsWith('armed-')
                                                ? (e.badge ? `  ·  ${e.badge}` : '')
                                                : `  ·  ×${e.intensity}${e.duration > 0 ? ` · ${e.duration} turns` : ''}`}</Text>
                                            {e.gloss ? <Text style={[styles.pilgrimRowDef, onStone]}>{e.gloss}</Text> : null}
                                        </View>
                                    </View>
                                ))}
                            </ScrollView>
                            )}
                        </View>
                        <Pressable
                            onPress={closePilgrim}
                            testID="combat-pilgrim-close"
                            accessibilityRole="button"
                            accessibilityLabel="Close pilgrim details"
                            hitSlop={10}
                            style={[styles.detailClose, { borderColor: AXM.sulfur }, slate && BARE]}
                        >
                            {slate ? <MarkerArt marker={slate.markers.plain} testID="slate-pilgrim-close" /> : null}
                            <Text style={[styles.detailCloseText, { color: AXM.sulfur }, slate && { color: slate.markers.plain.ink }]}>✕</Text>
                        </Pressable>
                    </Pressable>
                );
            })()}

            {/* The victory screen (FE1b): a foe that falls ends here, the card
                offer under the level panel; taking or refusing it closes the
                fight, and a win with no offer shows CONTINUE. */}
            {fell && summary && fightPaid && !exited && (
                <VictoryScreen
                    headline={summary.headline}
                    paid={fightPaid}
                    chapter={victoryChapterName(region)}
                    purse={player?.currency ?? 0}
                    arena={ARENA_PLATES_SHOWN ? arenaBackdropFor(region, nodeArenaFor(region, nodeId)) : null}
                    foeArt={getEncounterEnemyArt(vm.enemy.artKey, vm.enemy.artNonce)}
                    foeName={vm.enemy.name}
                    line={aftermathLine}
                    offers={rewardsClaimed ? [] : cardVMsFor(player, rewardOffers)}
                    deck={player ? buildCombatDeck(player) : []}
                    onPick={onRewardPick}
                    upgradeRows={rewardUpgradeRows}
                    laneLine={rewardLane}
                    onUpgrade={onRewardUpgrade}
                    onRethrow={onRewardRethrow}
                    onContinue={handleExit}
                />
            )}

            {/* A lost fight: the defeat screen, the last turns that lost it. */}
            {summary && summary.outcome === 'defeat' && mercyCheckSettled(live) && (
                <DefeatScreen
                    headline={summary.headline}
                    defeat={{
                        foeName: vm.enemy.name,
                        turn: live.turn,
                        foeVitae: live.enemy.health,
                        foeMaxVitae: live.enemy.maxHealth,
                        playerMaxVitae: live.player.maxHealth,
                        records: live.turnRecords ?? [],
                        cause: summary.defeatCause,
                        boots,
                    }}
                    foeArt={getEncounterEnemyArt(vm.enemy.artKey, vm.enemy.artNonce)}
                    causeLine={causeLine}
                    onClose={handleExit}
                />
            )}

            {/* The summary: a spared foe's mercy ending. */}
            {summary && summary.outcome !== 'defeat' && mercyCheckSettled(live) && !fell && (
                <CombatSummaryModal summary={summary} shillings={fightPaid?.shillings ?? 0} spareLines={spareLines} spareGift={spareGift} mercyLine={live.mercyCheck === 'spared' ? aftermathLine : undefined} onClose={handleExit} />
            )}

            {/* drag ghost — persistently mounted after the first drag; dragShown
                gates visibility so a finished drag leaves it hidden, not unmounted */}
            {ghostPayload && (
                // The ghost is a purely-visual clone that follows the finger.
                // It carries its OWN testID and is hidden from accessibility,
                // so it never surfaces as a duplicate die (a second
                // `combat-die-*` node) or a phantom entry to screen readers.
                <Animated.View
                    pointerEvents="none"
                    testID="combat-drag-ghost"
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    style={[styles.ghost, ghostPayload.type === 'card' ? cardGhostStyle : dieGhostStyle]}
                >
                    {ghostPayload.type === 'card' ? (
                        // The dragged card keeps its real face, and says why its die line is shut.
                        <>
                            <GreyCard on={ghostStuck !== null}>
                                <CombatCardFace card={ghostPayload.card} width={HAND_CARD_W} height={HAND_CARD_H} struck={struckDiscard(ghostPayload.card)} />
                            </GreyCard>
                            <CardTag text={ghostStuck ?? cardTagText(ghostPayload.card)} />
                        </>
                    ) : (
                        <>
                            <CombatDie die={ghostPayload.die} size={DIE_GHOST_SIZE} testID="combat-drag-ghost-die" />
                            {/* ✕ ineligible cue — lights while hovering an illegal target */}
                            <Animated.View style={[styles.ghostXBadge, dieGhostXStyle, slate && [BARE, { backgroundColor: slate.ground.fight }]]} testID="combat-drag-ghost-x">
                                <Text style={[styles.ghostXGlyph, slate && { color: onGroundInk(slate, slate.bars.foe) }]} allowFontScaling={false}>✕</Text>
                            </Animated.View>
                        </>
                    )}
                </Animated.View>
            )}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: { flex: 1, width: '100%', height: '100%' },
    // The combat log's two buttons (LOG in the pilgrim modal's XP row, BACK
    // in its log view) and the log view itself.
    logButton: {
        borderWidth: 1.5, borderColor: AXM.sulfur, backgroundColor: 'rgba(10,8,6,0.82)',
        paddingHorizontal: 12, paddingVertical: 5, borderRadius: 4, alignSelf: 'flex-start',
    },
    logButtonEnd: { marginLeft: 'auto' },
    logButtonText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.button.letterSpacing, color: AXM.sulfur },
    pilgrimLogView: { padding: 16, gap: 10, height: 520, maxHeight: '100%' },
    logScroll: { flex: 1, borderWidth: 1, borderColor: AXM.ash, backgroundColor: AXM.panelBg },
    logScrollContent: { padding: 12, gap: 4 },
    logLine: { fontFamily: TYPE_ROLES.entry.fontFamily, fontSize: 13, lineHeight: 18 },
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(4,3,6,0.93)', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 50 },
    walkAsk: { width: '100%', maxWidth: 380 },
    modal: { width: '100%', maxWidth: 380, borderWidth: 2, backgroundColor: AXM.panelBg, padding: 18, alignItems: 'center' },
    modalTitle: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 22, color: AXM.parchment, textAlign: 'center' },
    modalSub: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 15, color: AXM.bone, textAlign: 'center', marginTop: 4, marginBottom: 14 },
    modalBtns: { flexDirection: 'row', gap: 12, marginTop: 6 },
    modalBtn: { borderWidth: 2, paddingHorizontal: 22, paddingVertical: 9 },
    modalBtnText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 19, letterSpacing: TYPE_ROLES.button.letterSpacing},
    detailMeta: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.bone, marginTop: 4, marginBottom: 10 },
    // Relative wrapper so the close ✕ can pin OUTSIDE the ScrollView.
    detailModalWrap: { width: '100%', maxWidth: 380, maxHeight: '92%' },
    detailScroll: { width: '100%' },
    // Sanguine-Step inspect stack (keyword defs → large card → fork) — UN-BOXED:
    // panels/card/pills float directly on the dimmed backdrop.
    detailStack: { width: '100%', maxWidth: 380, padding: 8, paddingBottom: 64, alignItems: 'center' },
    // marginTop clears the free corner pill (it pokes 18 above the large face)
    // past the keyword ledger's 8 bottom margin, leaving a 6 gap between them.
    detailCardWrap: { marginTop: 16, marginBottom: 6, alignItems: 'center', justifyContent: 'center', shadowColor: HUE.black, shadowOpacity: 0.8, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
    detailHalo: { position: 'absolute' },
    detailBold: { fontFamily: TYPE_ROLES.title.fontFamily, color: AXM.parchment },
    // Close ✕ — bottom-right of the BACKDROP (never overlaps the keyword tags,
    // never falls below the fold).
    detailClose: { position: 'absolute', bottom: 26, right: 18, zIndex: 10, width: 50, height: 50, borderRadius: 25, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: AXM.panelBg },
    detailCloseText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 24, lineHeight: 26 },
    detailSubtitle: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 15, color: AXM.parchment, textAlign: 'center', marginTop: 3 },
    detailOutcomeBox: { alignSelf: 'stretch', borderWidth: 1, borderRadius: 3, padding: 10, marginBottom: 8 },
    detailOutcomeHead: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 13, color: AXM.bone, opacity: 0.7, marginBottom: 5 },
    detailStatRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 7 },
    detailStat: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 14 },
    detailStatLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone },
    detailStatValue: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.parchment },
    detailStacks: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 13, color: AXM.bone, marginTop: 6 },
    detailPlays: { alignSelf: 'stretch', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.65)', overflow: 'hidden' },
    detailPlayRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingHorizontal: 10, paddingVertical: 7 },
    detailPlayRowSep: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.14)' },
    detailPlayTag: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, color: AXM.bone, width: 58, flexShrink: 0 },
    detailPlayBody: { flex: 1 },
    detailPlayText: { fontFamily: TYPE_ROLES.cardRules.fontFamily, fontSize: 14, color: AXM.parchment, lineHeight: 19, flex: 1 },
    detailPlayBold: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 14, textTransform: 'uppercase' },
    detailFreeBox: { alignSelf: 'stretch', marginBottom: 8 },
    detailFreeLine: { fontFamily: TYPE_ROLES.cardRules.fontFamily, fontSize: 14, color: AXM.bone, lineHeight: 19, marginBottom: 5 },
    detailPowerLine: { fontFamily: TYPE_ROLES.cardRules.fontFamily, fontSize: 14, lineHeight: 19, marginBottom: 5 },
    detailReadNote: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 13, color: AXM.bone, lineHeight: 18 },
    detailLine: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 15, color: AXM.parchment, lineHeight: 21 },
    detailMath: { alignSelf: 'stretch', fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.bone, opacity: 0.85, lineHeight: 19, marginBottom: 8 },
    detailTipGloss: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 14, color: AXM.parchment, textAlign: 'center', marginTop: 6, lineHeight: 19 },
    detailHint: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 13, color: AXM.bone, marginTop: 4, textAlign: 'center' },

    // ── status tooltip plaque (reference status-detail shape) ──
    tipPlaque: {
        width: '100%', maxWidth: 340, borderWidth: 1, borderRadius: 8, backgroundColor: AXM.panelBg,
        paddingTop: 18, paddingBottom: 30, paddingHorizontal: 22, alignItems: 'center',
    },
    tipCorner: { position: 'absolute', width: 18, height: 18 },
    tipCornerTl: { top: -1, left: -1, borderTopWidth: 2.5, borderLeftWidth: 2.5, borderTopLeftRadius: 8 },
    tipCornerTr: { top: -1, right: -1, borderTopWidth: 2.5, borderRightWidth: 2.5, borderTopRightRadius: 8 },
    tipCornerBl: { bottom: -1, left: -1, borderBottomWidth: 2.5, borderLeftWidth: 2.5, borderBottomLeftRadius: 8 },
    tipCornerBr: { bottom: -1, right: -1, borderBottomWidth: 2.5, borderRightWidth: 2.5, borderBottomRightRadius: 8 },
    burstWrap: { width: 170, height: 170, alignItems: 'center', justifyContent: 'center' },
    burstGlyphBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    burstGlyph: { fontSize: 42, lineHeight: 50, textShadowRadius: 10, textShadowOffset: { width: 0, height: 0 } },
    tipName: {
        fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 31, letterSpacing: TYPE_ROLES.title.letterSpacing, marginTop: 6,
        textShadowRadius: 8, textShadowOffset: { width: 0, height: 0 },
    },
    tipGloss: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, lineHeight: 23, color: AXM.parchmentDim, textAlign: 'center', marginTop: 8 },
    tipMeta: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.bone, marginTop: 10 },
    tipBadgeWrap: { position: 'absolute', bottom: -15, alignSelf: 'center', width: 128, height: 30 },
    tipBadgeInner: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    tipBadgeText: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 14},

    // ── pilgrim modal (tap the player medallion) ──
    pilgrimWrap: { width: '100%', maxWidth: 380, maxHeight: '88%', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 8, backgroundColor: AXM.panelBg },
    pilgrimStack: { padding: 16, paddingBottom: 24 },
    pilgrimHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
    pilgrimPortrait: { width: 60, height: 72, borderRadius: 6, borderWidth: 1.5, borderColor: AXM.sulfur, backgroundColor: AXM.deepBg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    pilgrimName: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 24, color: AXM.parchment },
    pilgrimVitae: { fontFamily: TYPE_ROLES.bigNumber.fontFamily, fontSize: 13, color: AXM.bone, marginTop: 3, letterSpacing: 0.4 },
    pilgrimConviction: { fontFamily: TYPE_ROLES.bigNumber.fontFamily, fontSize: 20 },
    pilgrimStatRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
    pilgrimStat: { flex: 1, borderWidth: 1, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', paddingVertical: 7 },
    pilgrimStatVal: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 20, lineHeight: 23 },
    pilgrimStatLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone, marginTop: 1 },
    // full stat table
    pilgrimMetaRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
    pilgrimMetaChip: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, color: AXM.bone, letterSpacing: 0.4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: 7, paddingVertical: 3, overflow: 'hidden' },
    pilgrimSection: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.sulfur, marginTop: 14, marginBottom: 6 },
    pilgrimEmpty: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 14, color: AXM.ash },
    pilgrimRow: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.4)', padding: 9, marginBottom: 6 },
    pilgrimRowIcon: { fontSize: 17, lineHeight: 20 },
    pilgrimRowSlot: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone, marginTop: 2, minWidth: 52 },
    pilgrimRowName: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 16, letterSpacing: TYPE_ROLES.smallTitle.letterSpacing, color: AXM.parchment },
    pilgrimRowDef: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 14, lineHeight: 19, color: AXM.bone, marginTop: 2 },

    reveal: { flex: 1, backgroundColor: HUE.inkBg },
    // One screen, no scroll: name, stats, chip, then the figure stage takes
    // whatever height the buttons leave (the figure shrinks first, FR1a).
    revealCol: { flex: 1, alignItems: 'center', padding: 22, paddingBottom: 28, width: '100%', maxWidth: REVEAL_COLUMN_MAX_WIDTH, alignSelf: 'center' },
    revealStage: { flex: 1, alignSelf: 'stretch', marginHorizontal: -22, minHeight: 0, marginTop: 8, justifyContent: 'flex-end', alignItems: 'center' },
    revealFigure: { width: '100%', height: '88%' },
    revealStats: { marginTop: 6, textAlign: 'center' },
    revealStatWord: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone },
    revealStatNum: { fontFamily: TYPE_ROLES.bigNumber.fontFamily, fontSize: 24, color: AXM.parchment },
    revealChip: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.parchment, backgroundColor: AXM.kindElite, paddingHorizontal: 10, paddingVertical: 3, marginTop: 8, overflow: 'hidden' },
    revealName: { fontFamily: TYPE_ROLES.foeName.fontFamily, fontSize: 39, color: AXM.parchment, marginTop: 4, textAlign: 'center' },
    revealHp: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.blood, marginTop: 2 },
    // The player's side of the same trade, quieter than the foe's.
    revealYours: { fontFamily: TYPE_ROLES.bigNumber.fontFamily, fontSize: 13, color: AXM.bone, marginTop: 2 },
    revealSection: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.sulfur, marginTop: 20, marginBottom: 8, alignSelf: 'stretch' },
    revealPhase: { alignSelf: 'stretch', borderWidth: 1, borderColor: AXM.ash, backgroundColor: 'rgba(0,0,0,0.35)', paddingHorizontal: 9, paddingVertical: 4, marginBottom: 7 },
    // Accordion header: the whole strip is the toggle, sized to a thumb.
    revealPhaseHead: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
    revealPhaseHeadLabel: { flex: 1 },
    revealPhaseChevron: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 14, color: AXM.bone },
    // Body sits under the header, indented to clear the intent glyph.
    revealPhaseBody: { paddingLeft: 30, paddingBottom: 7 },
    revealPhaseBodyHidden: { paddingBottom: 0 },
    revealPhaseIcon: { fontSize: 20, lineHeight: 22 },
    revealPhaseLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.parchment },
    revealPhaseText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 14, color: AXM.bone, marginTop: 2, lineHeight: 18 },
    // Branch fork rows in the threat sequence
    revealBranchCond: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.sulfur, marginTop: 2 },
    revealBranchTaken: { color: AXM.parchment },
    revealBtn: { alignSelf: 'stretch', alignItems: 'center', borderWidth: 2, paddingHorizontal: 30, paddingVertical: 12, marginTop: 16, backgroundColor: 'rgba(212,192,38,0.12)' },
    // Both buttons are sized by padding and content, so the border widths stay
    // and only the ink goes; the plate draws the frame instead.
    revealBtnBare: {
        backgroundColor: 'transparent', borderColor: 'transparent',
        borderTopColor: 'transparent', borderRightColor: 'transparent',
        borderBottomColor: 'transparent', borderLeftColor: 'transparent',
    },
    revealBtnText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 21, letterSpacing: TYPE_ROLES.button.letterSpacing},
    // Retreat reads QUIETER than the commit — it is the lesser road, not the
    // symmetric other half of a fight-or-flight binary.
    withdrawBtn: { borderWidth: 1, borderColor: AXM.ash, alignSelf: 'stretch', paddingHorizontal: 20, paddingVertical: 16, marginTop: 10, alignItems: 'center' },
    withdrawBtnBare: {
        backgroundColor: 'transparent', borderColor: 'transparent',
        borderTopColor: 'transparent', borderRightColor: 'transparent',
        borderBottomColor: 'transparent', borderLeftColor: 'transparent',
    },
    withdrawBtnText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 14, letterSpacing: TYPE_ROLES.button.letterSpacing},
    // The only line that says what withdrawing costs: readable bone (AA on
    // every theme's bg), kept under WITHDRAW by size alone. Never `ash`.

    underline: { textDecorationLine: 'underline' },
    // The rows stand clear of the stone's bevel.
    detailPlaysStone: { paddingHorizontal: 8, paddingVertical: 4 },
    ghost: { position: 'absolute', top: 0, left: 0, zIndex: 999 },
    // ✕ badge riding the die ghost while it hovers an illegal target.
    ghostXBadge: {
        position: 'absolute', top: -10, right: -10, width: 24, height: 24, borderRadius: 12,
        borderWidth: 1.5, borderColor: AXM.blood, backgroundColor: 'rgba(10,4,4,0.92)',
        alignItems: 'center', justifyContent: 'center',
    },
    ghostXGlyph: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 16, lineHeight: 18, color: AXM.blood },
}));
