/**
 * Combat barrel.
 *
 * Combat-specific logic is split across focused modules:
 *   health.ts           — applyDamage / heal / status checks
 *   effects.ts          — combatant-side effect manipulations
 *   resist.ts           — tier 2/3 effect application resolver
 *
 * Round-resolution pure helpers also live here.
 */

export type {
    Stance,
} from './types';

export { applyDamage, heal, isAlive, isDefeated, getHealthPercentage } from './health';
export {
    updateEffectDuration, tickAllEffects,
} from './effects';

export {
    getActiveEffectModifiers, canAct,
} from './effect-modifiers';
export type {
    AggregatedEffectModifiers,
} from './effect-modifiers';

// `heal`, also exported under the name `healCharacter`.
export { heal as healCharacter } from './health';

export type { SecondDieOffer } from './iron/play-rules';
export type { ScrapOffer } from './combat.engine';
export { ironSurgeReading } from './iron/turn-rules';

// ─── Hazard-pattern combat ───────────────────────────────────────────────────
// The card-and-dice combat driver, built on the effects + card engines.
export type {
    CombatEncounterState,
    CombatManaDie, CombatDieColor,
    CombatCard, CombatVerbClass, CardEffectKind,
    CombatThreatPhase, CombatThreatAction, CombatThreatEffect,
    CombatOutcome, CombatEvent, IronState, IronTurn, IronWorn,
    CombatSummary, DefeatCause, FinalBlowTier,
    CombatTurnRecord, CombatTurnLoss,
    // Intents and signature skills
    CombatIntentType,
    SignatureSkill,
    // The three chain colours (the momentum chain)
    WheelStance,
    // The die-gear interface
    UpgradeableDieGear,
} from './combat.encounter.types';
export {
    initializeCombatEncounter, rollEncounterDice, playCombatCard,
    // The Cradle Hammer: may this PAID attack take a second die, and what would it add
    secondDieOffer,
    resolveThreatPhase, processBetweenPhases, ROUND_LIMIT,
    getCard,
    handCards, buildCombatSummary, finalBlowTier,
    // Turn lifecycle + Conviction + Signature Skills
    startTurn, endTurn, discardCombatCard, scrapOffer,
    playSignatureSkill,
    getSignatureSkill, signatureCastBlock, signatureText,
    // The dice get a second read
    riderText,
    // Legibility: the incoming-threat projection
    projectIncomingThreat,
    // Projected-lethality readout (heal-aware)
    projectCombatOutcome,
    // Floating dice save-back
    getFloatingDiceColors,
    // Card programs: why a line cannot be played, and an X line's range
    programLineBlock, freeLineBlock, playLimitBlock, programLineShortfall, programLineDiscardShortfall, programDiscardOptions, botDiscards, programXChoice,
} from './combat.engine';
// A held UNBROKEN clause's events, off the tail of a turn start (the board's fx).
export { unbrokenPayoutEvents } from './combat.enemy-words';
// The keep causeway (phase EN1l): paying the Toll-Keeper's toll, and the TOLL and TIDE reads.
export { payTheToll, tollPayBlock, tollPayShortfall, tollPayCost, TOLL_SOURCE, payOffBarnacle, barnaclePayCost, BARNACLE_PLAY_REFUSAL } from './combat.engine';
export {
    tollOwed, tideOf, carriesToll, carriesTide, TIDE_MAX, LOW_TIDE, LOW_TIDE_VULNERABLE_PCT,
} from './combat.enemy-riders';
// The Act Boss: DEBT and the Pledges in hand.
export { debtOf, carriesDebt, pledgesInHand, pledgesPlayedOf, countsPledgesPlayed, statusesOnFoe, hotWardOf } from './combat.enemy-riders';
// The Beacon Crags: the Lightless Brother's NAMES, the Rimed Climber's GUARD read.
export { namesOf, carriesNames, guardGainedThisTurn, foeCarriesStatus } from './combat.enemy-riders';
// The Beaconward's SIGNAL and the dice you paid toward it.
export { signalOf, signalDue, paidDiceOf, carriesSignal, SIGNAL_PAID_DICE } from './combat.enemy-riders';
// The Charcoal Wood: the Root-Wife's buried cards.
export { buriedCards, carriesBury } from './combat.enemy-riders';
// Card programs: the Global / Curse / SACRIFICE ledger and its reads.
export {
    isProgramCard, isCurseCard, exiledCards, GLOBAL_FREE_TURNS, DISCARD_SHORTFALL_REASON,
} from './combat.card-program';
export type { ProgramLedger, GlobalInPlay, ProgramShortfall, DiscardShortfall, DiscardChoice } from './combat.card-program';
// The Elementalist's weather: INFERNO, BLIZZARD, FROZEN, STORM.
export { foeInferno, yourInferno, elementsOnFoe, weatherReading, initElementState } from './combat.elements';
export type { ElementState } from './combat.elements';
export type { WeatherElement } from './combat.encounter.types';
// The Defender's spikes: THORNS and REFLECT.
export { spikeReading, initSpikeState, REFLECT_TURNS } from './combat.spikes';
export type { SpikeState } from './combat.spikes';
export type { SpikeReading } from './combat.encounter.types';
// The Merciful's MERCY on the foe (its total and clock).
export { mercyReading, initMercyState, MERCY_CLOCK_TURNS, MERCY_BURST_MULT } from './combat.mercy';
export type { MercyState } from './combat.mercy';
// The lighthouse path's board reads (phase EN1k): the Lamplighter's lamp and the Wrecker's Bait.
export { lampOf, intentsInTheDark, baitSet } from './combat.enemy-riders';
export type { LampState } from './combat.enemy-riders';
// The live-encounter VITAE knob the app applies (and the pacing sim reads): base, early, and by level.
export {
    LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER, EARLY_ENCOUNTER_ENEMY_HP_MULTIPLIER, EARLY_ENCOUNTER_MAX_LEVEL,
    liveEncounterHpMultiplier,
} from './live-encounter';
// Stat scaling: the formula, the keyword families, and the
// display-only stat-scaled card the hand prints.
export {
    scaleAmount, scaleFor, statFor, scaleRider, scaleCardForStats,
    scaleEffectIntensity, effectScaling, effectFamily,
    MECHANIC_SCALING, RIDER_SCALING, PAYLOAD_SCALING, NEUTRAL_STAT,
    programText,
} from './stat-scaling';
export type { StatFamily, ScalingKind, KeywordScaling } from './stat-scaling';
// The Upgradeable-Dice model: THE combat dice model.
export {
    SPECIAL_CONVICTION_DEFAULT, MOMENTUM_CHAIN_ORDER, MOMENTUM_SURGE_LENGTH,
    DEFAULT_DIE_GEAR, activeDieGear,
} from './combat.upgradeable-dice';

export {
    combatDieCanPower,
    RESERVE_MAX,
} from './combat.dice';
export { COMBAT_HAND_SIZE, buildCombatDeck } from './combat.deck';

export {
    toCombatCard,

    mechanicText,
    programFaceText, GLOBAL_TRIGGER_TEXT, GLOBAL_TRIGGER_FACE, paidFaceLine,
} from './combat.cards';
export {
    enemyMoveText, getThreatSequence, nextEnemyPhaseIndex,
} from './combat.threat';

export {
    COMBAT_REWARD_POOL, STARTING_CARD_IDS, rollCombatCardRewards, rewardPoolFor, addRewardCard,
    CARD_REWARD_RARITY_WEIGHTS, rewardRarityOrder,
    unlockedLaneIds, laneSlotCount, rewardLaneSlots,
    unlockCardViaDilemma,
    isEliteEnemy, rollEliteReward, rollEliteCardRewards, rollEliteUpgrade,
    eliteRelicPool, rollEliteRelicDrop, rollEliteEquipmentDrop,
    type EliteReward, type EliteRewardUpgrade, type RewardLaneSlots,
} from './combat.rewards';

// The play-log API contract: the fight and deck change the preview app posts and the Worker stores.
export {
    PLAY_LOG_FIGHTS_PATH, PLAY_LOG_DECK_EVENTS_PATH, COMBAT_EVENT_KINDS, PLAY_LOG_UI_EVENT_KINDS,
    PLAY_LOG_FIGHT_OUTCOMES, DECK_EVENT_KINDS, PLAY_LOG_LIMITS, validateFightPost, validateDeckEventPost,
    PLAY_LOG_SOURCES, PLAY_LOG_SOURCE_FILTERS,
} from './combat.play-log-contract';
export type {
    CombatEventKind, PlayLogUiEventKind, DeckEventKind, PlayLogStamp, PlayLogCombatEvent, PlayLogUiEvent, PlayLogCardUiEvent, PlayLogSignatureRefusedEvent,
    PlayLogEvent, PlayLogSource, FightPost, DeckEventWhere, DeckEventPost, FightRow, DeckEventRow, FightList,
    DeckEventList, PlayLogCreated, PlayLogError, FightValidation, DeckEventValidation, PlayLogSourceKind,
    PlayLogSourceFilter, PlayLogOrigin,
} from './combat.play-log-contract';
// The whole-run play-log contract (phase SM1c): a run opening, its events and its close.
export {
    PLAY_RUNS_PATH, RUN_EVENTS_PATH, PLAY_RUN_OUTCOMES, RUN_EVENT_KINDS, QUEST_STEP_ACTIONS, playRunEndPath, validatePlayRunPost,
    validatePlayRunEndPost, validateRunEventsPost,
} from './combat.play-run-contract';
export type {
    PlayRunOutcome, RunEventPayloads, RunEventKind, QuestStepAction, RunEvent, PlayRunPost, PlayRunEndPost, RunEventsPost, PlayRunRow,
    RunEventRow, PlayRunList, RunEventList, PlayRunOpened, PlayRunClosed, RunEventsCreated, PlayRunValidation,
    PlayRunEndValidation, RunEventsValidation,
} from './combat.play-run-contract';
