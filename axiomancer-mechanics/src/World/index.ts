export {
    STARTING_MAP, STARTABLE_MAPS, createStartingWorld,
} from './starting-world';

export type { SeedInput } from './seed';

export {
    MAP_REGISTRY, getMapDefinition, createMapState,
} from './map.registry';

export type {
    WorldState, Quest,
    Encounter,
    MapState, QuestObjective, QuestLog, Reward,
} from './types';
export type { MapName, ContinentName } from './map.library';
export type { QuestName } from './quest.library';

export {
    emptyQuestLog, isQuestComplete, findActiveQuest,
    startQuest, progressQuest, completeQuest,
    payQuestReward, payCompletedQuests, newlyCompletedQuests, questRewardItem, settleKill,
    carriedCount, syncCarryObjectives, consumeCarriedItems,
    advanceHazardObjectives,
} from './quest.engine';
export type { PaidQuestReward, KilledFoe } from './quest.engine';

export {
    moveToNode, completeCurrentNode, IllegalMoveError,
    changeMap, completeMap, unlockMap,
    completeNode, unlockNode, changeContinent,
    revealAdjacent, markNodeConsumed,
    teleportToNode, placeOnNode, unblockMapRoute, arriveAtNode, unspendNode,
    arriveThroughPassage,
    // Traversal queries: the road rule's legal moves.
    legalMovesFrom,
    // A node the map holds (`holdRoadsUntilSettled`) opens its roads once spent.
    isHoldingRoads,
    // The move lists the road rule keeps, per map and over a loaded world.
    syncMoveLists, syncWorldMoveLists,
    // The walk back along open roads to a node.
    roadRouteTo, walkRoadTo, roadReachable,
    // The forward skeleton the progression audits walk.
    forwardEdges,
} from './world.reducer';
export { auditRoadReachability, mapPassages } from './road-reachability';
// Held roads: what a held node holds the road to, and whether a road is held.
export { heldRoadTargets, heldRoadPlaces, nodePlace } from './held-roads';
export { isRoadHeld } from './roads';
export type { MapPassage, RoadReachabilityAudit } from './road-reachability';
// The place an errand wants next, and the way there.
export { questGoalNode, wayTo } from './quest-way';
export type { Way, WayStep } from './quest-way';

// MapEvents engine.
// Importing `./MapEvents/content` for its side effect registers every
// authored map's pools (coastal + northern continents) on module load.
import './MapEvents/content';
// Importing `./quest.library` for its side effect registers every authored
// questline (the Breakwater's) on module load, beside the pools above.
import './quest.library';
export { AUTHORED_QUESTLINES } from './quest.library';
export {
    BREAKWATER_CHAPTER_QUESTLINE, BREAKWATER_CHAPTER_QUESTLINE_ID, BREAKWATER_CHAPTER_STEPS,
    BREAKWATER_CHAPTER_RELICS, BREAKWATER_CHAPTER_PIECES, BREAKWATER_KEEP_KEY,
} from './breakwater-chapter.questline';
export { BREAKWATER_CHAPTER_GATES, BREAKWATER_CHAPTER_HELD } from './Continents/Coastal-Village/breakwater-chapter';
export {
    BREAKWATER_ENCOUNTER_NODES, BREAKWATER_ARRIVAL_LINES, arrivalLineAt, breakwaterEncounterTier,
    heldRoadPlaceAt, breakwaterPlaceAt, arrivalCardPanel, isPlaceholderLine, _setApprovedArrivalLineForTest,
} from './MapEvents/arrival-lines';
export type { BreakwaterEncounterTier } from './MapEvents/arrival-lines';

export {
    resolveMapEvent,
    settleArrival,
    answerUnsettledArrival, openHostedPlace, settleHostedPlace,
    retreatFromArrival,
    getNodeEventPool,
    getNodePrimaryEventKind,
    actsOnRevisit,
    isQuietWalkBack,
    registerNodeScene,
    getNodeScene,
    isBeforeScene,
} from './MapEvents/resolve-map-event';
export type { HostedPlaceKind } from './MapEvents/resolve-map-event';
// Travel: the yes to a "move to X?" (phase NK1d).
export { takeTravel, travelPayloadAt } from './MapEvents/travel';
export { isTravelOpen } from './MapEvents/handlers';
export type {
    MapEventKind, QuestPayload, QuestGiver, TravelPayload, TravelDestination,
    MapEventPayload, ResolvedEvent, ResolveMapEventResult, NodeScene, CutscenePayload,
} from './MapEvents/types';
export type {
    Questline, QuestlineStep, QuestlineId, QuestlineSettle, QuestNodeStage, QuestStepView, RouteRef,
    QuestStepState,
} from './questline';
// Quest gates: the authoring check that a gate holds its road.
export type { QuestGate } from './quest-gates';
export { questGatesOn, questGateProblems } from './quest-gates';
// The questline step rules.
export {
    registerQuestline, getQuestline, listQuestlines, questlineStep,
    questStepState, stepQuest, questStepView, questNodeStage, resolveQuestNodeEvent,
    openReadyQuestRoutes, settleQuestLog, winQuestItems, playerWithWinQuestItems, acceptQuestStep, giveQuestStep, turnInQuestStep, turnInNodeOf,
} from './questline';
// Rest shelter classification. Mobile words an inn night as a bed.
export type { RestShelter } from './MapEvents/types';
// A cache's two action lines: what you do for each choice, never the reward.
export type { LootCacheActionLines, LootCachePayload } from './MapEvents/types';
export { CACHE_ACTION_PLACEHOLDER, PLACEHOLDER_CACHE_ACTIONS } from './MapEvents/types';
export {
    DEFAULT_REST_SHELTER, isInnShelter,
} from './MapEvents/rest-shelter';


// Elites come back after a night's rest (phase ER1).
export {
    respawnElites, settledEliteNodes, retireEliteNode,
    markEliteUpgradeTaken, isEliteUpgradeTaken,
    eliteEncounterAt, isEliteNode, eliteRelicDropsAt,
} from './elite-respawn';
export type { EliteNodeRef, SettledEliteNode, RespawnElitesResult } from './elite-respawn';

export {
    applyDialogueChoice,
} from './dialogue.runtime';

// Hazard Minigame
export * from './Hazard';

// The Labyrinth — THE APORIA (W-01). The pools module self-registers the
// three acts' MapEvent pools on import, mirroring the content import above.
import './Labyrinth/labyrinth.pools';

export {
    createLabyrinthProgress, visibleDoors, inspectPoi,
    submitGateAnswer, preConfirmedWords, buyHint, hintPrice,
    debtPoints, borrowedPremiseStacks, settleDebt, activateWaystone,
    lastWaystone, namingForkOpen, recordBossOutcome, getRoom,
    recordWalk, walkedEdgesOf, isSophistTrueName,
    SETTLE_PRICE_PER_POINT,
} from './Labyrinth/labyrinth.engine';
export { resolvePoiTrap } from './Labyrinth/labyrinth.pools';
export {
    APORIA_ACTS, getAporiaAct,
} from './Labyrinth/maps';
export type {
    LabyrinthActDef, LabyrinthActId,
    LabyrinthProgress, LabyrinthBossOutcome,
} from './Labyrinth/types';
// A chapter's story read from data (phase SM2b): elites, the boss, the exit,
// the main questline and what its current step needs.
export {
    poolEncounters, poolStagesElite, poolStagesBoss, nodeStagesElite, nodeStagesBoss, isExitNode,
    bossNodes, exitNodes, questlinesOn, mainQuestline, stepNodes, currentStoryTargets, activeQuestTargets,
} from './chapter-story';
// Chapter 1's content as data (phase SM2b): nodes, quests, foes, hazards, items, gates, regions.
export { chapter1Content, mapContent, storyOrderedGates } from './chapter1-content';
export type {
    ChapterContent, ChapterNode, ChapterQuest, ChapterQuestStep, ChapterObjective, ChapterEnemy, ChapterStaging,
    ChapterHazard, ChapterItem, ChapterItemSource, ChapterGate, ChapterRegion,
} from './chapter1-content';
