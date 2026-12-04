import type { BaseStats } from './types';
import type { Equipment } from '../Items/types';
import { CARD_LANES, GREY_LANE, getCardLane, type CardLane } from '../Cards/card.lanes';
import { getCardById } from '../Cards/cards.library';
import { relicLibrary } from '../Items/relic.library';
import { relicLaneId } from '../Items/relic-lanes';

export interface CharacterDefinition {
    readonly id: string;
    readonly name: string;
    readonly portraitKey: string;
    readonly startingRelicId: string;
    readonly baseStats: Readonly<BaseStats>;
    readonly startingLaneIds: readonly [string, string];
    readonly startingCardIds: readonly [string, string, string];
    readonly playstyle: string;
}

export const FRESH_RUN_BASE_STATS: Readonly<BaseStats> = Object.freeze({ heart: 5, body: 5, mind: 5 });

export const FRESH_RUN_STAT_BUDGET =
    FRESH_RUN_BASE_STATS.heart + FRESH_RUN_BASE_STATS.body + FRESH_RUN_BASE_STATS.mind;

export const CHARACTER_GREY_DECK: readonly string[] = Object.freeze([
    'grey-strike', 'grey-strike', 'grey-strike',
    'grey-ward', 'grey-ward',
    'grey-word', 'grey-word',
]);

export const CHARACTER_ROSTER: readonly CharacterDefinition[] = Object.freeze([
    Object.freeze({
        id: 'the-chosen',
        name: 'The Chosen',
        portraitKey: 'altair-man',
        startingRelicId: 'relic-disarming-plea',
        baseStats: Object.freeze({ heart: 7, body: 3, mind: 5 }),
        startingLaneIds: Object.freeze(['defender', 'blood-price'] as const) as readonly [string, string],
        startingCardIds: Object.freeze(['df-e-09c', 'bp-m-01d', 'mc-e-07b'] as const) as readonly [string, string, string],
        playstyle: 'Fumbling Squire trying to hold the line',
    }),
]);

export function getCharacterDefinition(
    id: string,
    roster: readonly CharacterDefinition[] = CHARACTER_ROSTER,
): CharacterDefinition | undefined {
    return roster.find(def => def.id === id);
}

export function characterDeck(def: Pick<CharacterDefinition, 'startingCardIds'>): string[] {
    return [...CHARACTER_GREY_DECK, ...def.startingCardIds];
}

export type CharacterProblemCode =
    | 'relic-unknown'
    | 'relic-no-lane'
    | 'lane-grey'
    | 'lane-unregistered'
    | 'lane-is-relic-lane'
    | 'lanes-equal'
    | 'stats-budget'
    | 'card-unknown'
    | 'card-forbidden-type'
    | 'cards-not-one-per-lane';

export interface CharacterProblem {
    readonly code: CharacterProblemCode;
    readonly message: string;
}

const FORBIDDEN_STARTING_CARD_TYPES: ReadonlySet<string> = new Set(['spell', 'curse']);

export function characterProblems(
    def: CharacterDefinition,
    lanes: readonly CardLane[] = CARD_LANES,
    relics: readonly Equipment[] = relicLibrary,
): CharacterProblem[] {
    const problems: CharacterProblem[] = [];
    const add = (code: CharacterProblemCode, message: string) => problems.push({ code, message });

    const relic = relics.find(r => r.id === def.startingRelicId);
    const relicLane = relic ? relicLaneId(relic, lanes, relics) : undefined;
    if (!relic) add('relic-unknown', `${def.id}: relic ${def.startingRelicId} is not in the relic library`);
    else if (relicLane === undefined) add('relic-no-lane', `${def.id}: relic ${def.startingRelicId} opens no registered lane`);

    for (const laneId of def.startingLaneIds) {
        if (laneId === GREY_LANE.id) add('lane-grey', `${def.id}: grey is not a lane a character starts with`);
        else if (!getCardLane(laneId, lanes)) add('lane-unregistered', `${def.id}: lane ${laneId} is not registered`);
        if (relicLane !== undefined && laneId === relicLane) {
            add('lane-is-relic-lane', `${def.id}: starting lane ${laneId} is the relic's lane`);
        }
    }
    if (def.startingLaneIds[0] === def.startingLaneIds[1]) {
        add('lanes-equal', `${def.id}: the two starting lanes are both ${def.startingLaneIds[0]}`);
    }

    const { heart, body, mind } = def.baseStats;
    const total = heart + body + mind;
    if (total !== FRESH_RUN_STAT_BUDGET) {
        add('stats-budget', `${def.id}: stats total ${total}, not ${FRESH_RUN_STAT_BUDGET}`);
    }

    for (const cardId of def.startingCardIds) {
        const card = getCardById(cardId);
        if (!card) add('card-unknown', `${def.id}: card ${cardId} is not in the card library`);
        else if (FORBIDDEN_STARTING_CARD_TYPES.has(card.cardType)) {
            add('card-forbidden-type', `${def.id}: card ${cardId} is a ${card.cardType}`);
        }
    }

    if (relicLane !== undefined && !isOneCardPerLane(def.startingCardIds, [...def.startingLaneIds, relicLane], lanes)) {
        add('cards-not-one-per-lane', `${def.id}: the starting cards are not exactly one card from each of its two starting lanes and one from the relic's lane`);
    }
    return problems;
}

function isOneCardPerLane(
    cardIds: readonly string[],
    laneIds: readonly (string | undefined)[],
    lanes: readonly CardLane[],
): boolean {
    if (cardIds.length !== laneIds.length) return false;
    const holds = (laneId: string | undefined, cardId: string) =>
        laneId !== undefined && (getCardLane(laneId, lanes)?.cardIds.includes(cardId) ?? false);
    const permute = (cards: readonly string[], rest: readonly (string | undefined)[]): boolean => {
        if (cards.length === 0) return true;
        const [card, ...others] = cards;
        return rest.some((laneId, i) => holds(laneId, card) && permute(others, rest.filter((_, j) => j !== i)));
    };
    return permute(cardIds, laneIds);
}
