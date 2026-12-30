/**
 * Night visitors: the data a visitor is written in, and the run's record of
 * who has come. A visit is three answers to one arriving line; an answer is one
 * outcome, or two of which one is rolled; an outcome is a list of results.
 */

import type { DieGearColor } from '../../Character/dieGear.reducer';
import type { EnemySlug } from '../../Enemy/enemy.library';
import type { GameState } from '../../Game/types';

export type VisitAnswerId = 'rest' | 'attack' | 'greet';

/** Where a paid or free night is slept. */
export type VisitPlace = 'camp' | 'village';

/** Effects that wait for the next fight's start. */
export type VisitNextFightEffect = 'vulnerable' | 'brittle' | 'thorns';

/**
 * One thing an answer does. `second` is what happens instead when this cannot
 * (a deck at its floor, no upgraded card, no mana face).
 */
export type VisitResult = {
    second?: VisitResult;
    /** On a second result: the line shown in place of the outcome's. */
    line?: string;
} & (
    /** One of three from the reward pool; `upgraded` offers them upgraded once. */
    | { kind: 'free-card'; upgraded?: boolean }
    /** The player picks up to `count` cards to remove, free. */
    | { kind: 'remove-card'; count: number }
    /** A random card goes, never below the deck floor. */
    | { kind: 'lose-card' }
    | { kind: 'upgrade'; choose: 'pick' | 'random' }
    /** A random upgraded card drops one step. */
    | { kind: 'lose-upgrade' }
    /** One mana face of the named die becomes a miss. */
    | { kind: 'curse-die'; die: DieGearColor }
    /** One miss face becomes a mana face; no `die` means the player picks it. */
    | { kind: 'hone-die'; die?: DieGearColor }
    /** `amount` is stacks, or the percent for `vulnerable`; `turns` where it lasts. */
    | { kind: 'next-fight'; effect: VisitNextFightEffect; amount: number; turns?: number }
    /** Gained, or lost (negative) down to 0. */
    | { kind: 'shillings'; amount: number }
    /** VITAE lost, a percent of the maximum; never the last point. */
    | { kind: 'lose-vitae'; percent: number }
    /**
     * A fight. No `foe` means a normal foe of the place. `prize` is paid at the
     * win, on top of the usual rewards, `prizeChance` of the time (absent: always).
     * `hurtPercent` of the maximum VITAE is missing as it starts.
     */
    | { kind: 'fight'; foe?: EnemySlug; prize?: VisitResult; prizeChance?: number; hurtPercent?: number }
    /** Small flasks; a `price` sells them. */
    | { kind: 'flask'; count: number; price?: number }
    /** A piece from the ordinary table the player does not carry; a `price` sells it. */
    | { kind: 'equipment'; slot?: 'weapon' | 'armor'; price?: number }
    /** The village visitor's boots (`Visitor.bootsId`): sold, won in a fight, or left. */
    | { kind: 'boots'; how: 'sale' | 'won' | 'given'; price?: number }
);

export type VisitResultKind = VisitResult['kind'];

/** One way an answer goes. */
export interface VisitOutcome {
    /** Unique among this visitor's outcomes. */
    id: string;
    /** What happened, one or two lines. */
    line: string;
    results: readonly VisitResult[];
}

/** An answer: one outcome, or two rolled evenly. */
export type VisitAnswer = VisitOutcome | readonly [VisitOutcome, VisitOutcome];

export interface VisitNight {
    /** The arriving line. */
    arriving: string;
    answers: Readonly<Record<VisitAnswerId, VisitAnswer>>;
}

interface VisitorBase {
    id: string;
    name: string;
    /** A camp and a common visitor have one night; a village's own has three, in order. */
    nights: readonly VisitNight[];
}

/** A visitor's data. */
export type Visitor = VisitorBase & (
    | { kind: 'camp'; nodeId: string }
    | { kind: 'village'; nodeId: string; bootsId: string }
    | { kind: 'common' }
);

/** One thing gained or lost, for a chip. Which fields are set follows `kind`. */
export interface VisitChip {
    kind: VisitResultKind | 'heal';
    gained: boolean;
    cardId?: string;
    /** The card `cardId` became, on an upgrade or a lost one. */
    toCardId?: string;
    die?: DieGearColor;
    itemId?: string;
    effect?: VisitNextFightEffect;
    amount?: number;
}

/** What a result waits for the player to decide. */
export interface VisitAsk {
    kind: VisitResultKind;
    /** The cards to choose from. */
    cardIds?: readonly string[];
    /** The dice to choose from. */
    dice?: readonly DieGearColor[];
    /** The piece on sale. */
    itemId?: string;
    price?: number;
}

/** The player's answer to a {@link VisitAsk}. `skip` declines it. */
export interface VisitPick {
    cardId?: string;
    die?: DieGearColor;
    buy?: boolean;
    skip?: boolean;
}

/** The chosen answer, what it has done, and what it still owes. */
export interface AnsweredVisit {
    answer: VisitAnswerId;
    outcomeId: string;
    healed: number;
    /** Set when a second result ran and names its own line. */
    line?: string;
    chips: readonly VisitChip[];
    /** Results not yet applied; the first is the one being asked about. */
    waiting: readonly VisitResult[];
    ask?: VisitAsk;
}

/** A visit not yet closed. Saved, so closing the game brings the same visitor back. */
export interface OpenVisit {
    visitorId: string;
    nodeId: string;
    /** Index of the night played, in the visitor's `nights`. */
    night: number;
    /** Every roll after this one derives from it. */
    seed: number;
    /** The VITAE a whole night's heal gives and the shillings it costs, fixed when the night began. */
    healAmount: number;
    price: number;
    answered?: AnsweredVisit;
}

/** A fight a visit started and the player has not fought out yet. */
export interface VisitFight {
    foe: EnemySlug;
    level: number;
    /** The night it came from, and the answer that started it. */
    visit: OpenVisit;
    answer: VisitAnswerId;
    outcomeId: string;
    /** The visitor's own reward, paid at the win on top of the usual ones. */
    prize?: VisitResult;
}

/** The run's record of visits. Absent from a save means no paid night has been visited or counted. */
export interface VisitorState {
    /** Camp visitors who have come this run. */
    met: readonly string[];
    /** Nights slept where someone could come; the roll is seeded with it. */
    nights: number;
    /** How many of its own nights each village visitor has had, by id. */
    villageNights: Readonly<Record<string, number>>;
    /** Village visitors whose boots the player has taken. */
    boots: readonly string[];
    /** The last common visitor, who never comes twice running. */
    lastCommon?: string;
    open?: OpenVisit;
    fight?: VisitFight;
}

/** The slice of the game a visit reads and writes. */
export type VisitHost = Pick<GameState, 'runId' | 'player' | 'flags'>
    & Partial<Pick<GameState, 'dying' | 'visitors' | 'boots'>>;
