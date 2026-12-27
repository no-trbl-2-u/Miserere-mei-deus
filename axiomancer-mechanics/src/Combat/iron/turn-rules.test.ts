/**
 * The turn rules of the three rule weapons, through the engine: the Hook's
 * scrap, the Rake's bank and ripening, the Irons' Surge chain. Each edge the
 * pieces promise has one test; with none worn the seams hold the plain rules.
 */

import { describe, expect, it } from 'vitest';

import { Player } from '../../Character/characters.mock';
import { registerSandboxCards } from '../../Cards/cards.sandbox';
import { BARNACLE_ID } from '../../Cards/library/enemy-curses.cards';
import { FloatEye, TitheCollector } from '../../Enemy/enemy.library';
import type { Enemy } from '../../Enemy/types';
import { cloneEquipmentPiece, getEquipmentPieceById, greyPair } from '../../Items/equipment.library';
import type { Equipment } from '../../Items/types';
import { deepClone } from '../../Utils';
import {
    discardCombatCard, endTurn, initializeCombatEncounter, playCombatCard,
    resolveThreatPhase, rollEncounterDice, scrapOffer, startTurn,
} from '../combat.engine';
import { advanceMomentumV2, SURGE_DIE_PREFIX } from '../combat.upgradeable-dice';
import type { CombatEncounterState, CombatEvent, CombatManaDie, WheelStance } from '../combat.encounter.types';
import { ironAdvanceSurge, ironBankDice, ironRipenReserve, ironScrap, ironSurgeReading } from './turn-rules';

registerSandboxCards((['heart', 'body', 'mind'] as const).map(color => ({
    id: `it-${color}`, name: `IT ${color}`, color, description: 'chain fixture', tier: 1,
    targetType: 'enemy' as const, rank: 1, cardType: 'spell' as const,
    combatEffects: [{ effectId: 'debuff_poison', appliedTo: 'opponent' as const, intensity: 1, duration: 2 }],
})));

registerSandboxCards([{
    id: 'it-curse', name: 'IT curse', color: 'body', description: 'scrap fixture', tier: 1,
    rank: 1, cardType: 'curse', targetType: 'self',
}]);

const HOOK = 'weapon-boat-breakers-hook';
const RAKE = 'weapon-colliers-rake';
const IRONS = 'weapon-climbers-irons';
/** A card with an "if discarded" line (THORNS). */
const DISCARD_RIDER = 'it-rider';

registerSandboxCards([{
    id: DISCARD_RIDER, name: 'IT rider', color: 'body', description: 'scrap fixture', tier: 1,
    rank: 1, cardType: 'skill', targetType: 'self',
    program: {
        free: { text: 'TEST.', run: c => { c.guard(1, { exact: true }); } },
        paid: { text: 'TEST.', run: c => { c.guard(1, { exact: true }); } },
        onDiscard: { text: 'If discarded, THORNS 2', run: c => { c.thorns(2, { exact: true }); } },
    },
}]);

const piece = (id: string): Equipment => cloneEquipmentPiece(getEquipmentPieceById(id)!);

function fight(weapon?: string, enemy: Enemy = FloatEye): CombatEncounterState {
    const player = deepClone(Player);
    const grey = greyPair();
    player.combatRewardCards = ['it-heart', 'it-body', 'it-mind', 'grey-strike'];
    player.equipment = { ...player.equipment, weapon: weapon ? piece(weapon) : grey.weapon, armor: grey.armor };
    const state = initializeCombatEncounter(player, deepClone(enemy), ['it-body', 'it-mind', 'it-heart'], 7);
    return rollEncounterDice(state, () => 0.5).state;
}

/** `cards` in hand as `u1..`, `discard` as given. */
function holding(state: CombatEncounterState, cards: string[], discard: string[] = []): CombatEncounterState {
    return { ...state, hand: cards.map((cardId, i) => ({ uid: `u${i + 1}`, cardId })), discard };
}

const die = (id: string, face: 'mana' | 'special' | 'miss', over: Partial<CombatManaDie> = {}): CombatManaDie => ({
    id, color: 'body', face, state: face === 'miss' ? 'locked' : 'available', temporary: false, ...over,
});

const fired = (events: CombatEvent[]) => events.flatMap(e => (e.kind === 'iron-fired' ? [e.amount] : []));
const kinds = (events: CombatEvent[]) => events.map(e => e.kind);
const handIds = (s: CombatEncounterState) => s.hand.map(h => h.cardId);

/** A landed PAID play of `colour`, powered by a fresh gold die. */
function play(state: CombatEncounterState, colour: WheelStance): { state: CombatEncounterState; events: CombatEvent[] } {
    const wild = die('w', 'mana', { color: 'wild' });
    const ready = { ...state, hand: [{ uid: 'p', cardId: `it-${colour}` }], dice: [wild] };
    return playCombatCard(ready, { uid: 'p' }, true, 'w', () => 0.5);
}

const chain = (state: CombatEncounterState, ...colours: WheelStance[]) =>
    colours.reduce((s, c) => play(s, c).state, state);

describe('with no rule piece worn', () => {
    it('keeps the plain scrap, bank, ripening and chain', () => {
        const state = { ...holding(fight(), ['it-body'], ['it-mind']), dice: [die('a', 'mana'), die('b', 'special')] };
        expect(ironScrap(state, 'u1')).toEqual({ state, events: [], free: false });
        expect(ironBankDice(state).reserve.map(d => d.id)).toEqual(['b']);
        expect(kinds(ironBankDice(state).events)).toEqual(['die-banked']);
        const held = { ...state, reserve: [die('r', 'mana', { pips: 0 })] };
        expect(ironRipenReserve(held).reserve[0].pips).toBe(1);
        const surge = ironAdvanceSurge(state, 'heart');
        expect(surge).toEqual({ state, events: [], ...advanceMomentumV2(null, 'heart') });
    });
});

describe('what a scrap would get (scrapOffer)', () => {
    /** Scraps `uid` and checks the offer said what the engine then did. */
    const keepsItsWord = (state: CombatEncounterState, uid: string): CombatEncounterState => {
        const said = scrapOffer(state);
        const { state: after, events } = discardCombatCard(state, uid);
        const paid = !said.trades && said.paying > 0;
        expect(after.conviction - state.conviction).toBe(paid ? 1 : 0);
        expect(events.filter(e => e.kind === 'conviction-gained').map(e => e.amount)).toEqual([paid ? 1 : 0]);
        expect(fired(events)).toEqual(said.trades ? [1] : []);
        return after;
    };

    it('counts down 2, 1, 0 as the turn is scrapped away, and back to 2 the next turn', () => {
        let state = { ...holding(fight(), ['it-body', 'it-mind', 'it-heart', 'grey-ward']), conviction: 0 };
        for (const [i, paying] of [2, 1, 0, 0].entries()) {
            expect(scrapOffer(state)).toEqual({ paying, trades: false });
            state = keepsItsWord(state, `u${i + 1}`);
        }
        const next = startTurn({ ...state, dice: [], turnTakenThisPhase: false }, () => 0.5).state;
        expect(scrapOffer(next)).toEqual({ paying: 2, trades: false });
    });

    it.each([[10, 2], [11, 1], [12, 0]])('at %i Conviction, %i more would pay', (conviction, paying) => {
        const state = { ...holding(fight(), ['it-body', 'it-mind', 'it-heart']), conviction };
        expect(scrapOffer(state)).toEqual({ paying, trades: false });
        const after = keepsItsWord(keepsItsWord(keepsItsWord(state, 'u1'), 'u2'), 'u3');
        expect(after.conviction).toBe(12);
        // The card still goes, paid or not.
        expect(after.hand).toEqual([]);
    });

    it('with the Hook worn, the first scrap trades and both paying scraps are still to come', () => {
        const state = holding(fight(HOOK), ['it-body', 'it-mind', 'it-heart', 'grey-ward'], ['grey-word']);
        expect(scrapOffer(state)).toEqual({ paying: 2, trades: true });
        const traded = keepsItsWord(state, 'u1');
        expect(scrapOffer(traded)).toEqual({ paying: 2, trades: false });
        expect(scrapOffer(keepsItsWord(traded, 'u2'))).toEqual({ paying: 1, trades: false });
        // With nothing in the discard to bring back there is no trade.
        expect(scrapOffer(holding(fight(HOOK), ['it-body']))).toEqual({ paying: 2, trades: false });
    });
});

describe('the Hook', () => {
    it('takes the old top of the discard into hand, then puts the scrapped card on it', () => {
        const state = holding(fight(HOOK), ['it-body', 'it-mind'], ['grey-ward', 'grey-word']);
        const after = discardCombatCard(state, 'u1');
        expect(handIds(after.state)).toEqual(['it-mind', 'grey-word']);
        expect(after.state.discard).toEqual(['grey-ward', 'it-body']);
        expect(fired(after.events)).toEqual([1]);
    });

    it('gives the returned card a uid of its own, even as a copy of the scrapped one', () => {
        const state = holding(fight(HOOK), ['it-body'], ['it-body']);
        const after = discardCombatCard(state, 'u1').state;
        expect(after.hand).toEqual([{ uid: 'iron-1', cardId: 'it-body' }]);
        expect(after.discard).toEqual(['it-body']);
        const again = discardCombatCard({ ...after, iron: { ...after.iron!, turn: {} } }, 'iron-1').state;
        expect(again.hand).toEqual([{ uid: 'iron-2', cardId: 'it-body' }]);
    });

    it('keeps the hand the same size', () => {
        const state = holding(fight(HOOK), ['it-body', 'it-mind', 'it-heart'], ['grey-word']);
        expect(discardCombatCard(state, 'u2').state.hand).toHaveLength(3);
    });

    it('does nothing with an empty discard: the scrap pays and the Hook stays ready', () => {
        const state = holding(fight(HOOK), ['it-body', 'it-mind']);
        const first = discardCombatCard(state, 'u1');
        expect(first.state.conviction).toBe(state.conviction + 1);
        expect(fired(first.events)).toEqual([]);
        const second = discardCombatCard(first.state, 'u2');
        expect(fired(second.events)).toEqual([1]);
        expect(handIds(second.state)).toEqual(['it-body']);
    });

    it('acts once a turn, and again on the next', () => {
        const state = holding(fight(HOOK), ['it-body', 'it-mind', 'it-heart'], ['grey-word']);
        const first = discardCombatCard(state, 'u1').state;
        const second = discardCombatCard(first, 'u2');
        expect(fired(second.events)).toEqual([]);
        expect(second.state.hand).toHaveLength(2);
        const next = startTurn({ ...second.state, dice: [], turnTakenThisPhase: false }, () => 0.5).state;
        expect(fired(discardCombatCard(next, 'u3').events)).toEqual([1]);
    });

    it('pays no Conviction and leaves both paying scraps', () => {
        let state = holding(fight(HOOK), ['it-body', 'it-mind', 'it-heart', 'grey-ward'], ['grey-word']);
        const start = state.conviction;
        state = discardCombatCard(state, 'u1').state;
        expect(state.conviction).toBe(start);
        state = discardCombatCard(state, 'u2').state;
        state = discardCombatCard(state, 'u3').state;
        expect(state.conviction).toBe(start + 2);
        state = discardCombatCard(state, 'u4').state;
        expect(state.conviction).toBe(start + 2);
    });

    it('is still a scrap: an "if discarded" line fires', () => {
        const state = holding(fight(HOOK), [DISCARD_RIDER], ['grey-word']);
        const plain = holding(fight(), [DISCARD_RIDER], ['grey-word']);
        const after = discardCombatCard(state, 'u1');
        const before = discardCombatCard(plain, 'u1');
        const rider = (events: CombatEvent[]) => kinds(events).filter(k => k !== 'iron-fired' && k !== 'conviction-gained');
        expect(rider(before.events).length).toBeGreaterThan(0);
        expect(rider(after.events)).toEqual(rider(before.events));
        expect(handIds(after.state)).toEqual(['grey-word']);
    });

    it('is still a scrap: a foe that counts scraps counts it', () => {
        const state = holding(fight(HOOK, TitheCollector), ['it-body'], ['grey-word']);
        const after = discardCombatCard(state, 'u1').state;
        expect(after.scrapsThisTurn).toBe(1);
        expect(after.enemyRiders?.ledger).toBe(1);
    });

    it('cannot scrap a Curse or a Barnacle, and is not spent by the try', () => {
        for (const cardId of [BARNACLE_ID, 'it-curse']) {
            const state = holding(fight(HOOK), [cardId], ['grey-word']);
            const after = discardCombatCard(state, 'u1');
            expect(after.state.hand).toEqual(state.hand);
            expect(after.state.iron?.turn.hookUsed).toBeUndefined();
        }
    });

    it('brings back a Curse on top of the discard like any card', () => {
        const state = holding(fight(HOOK), ['it-body'], [BARNACLE_ID]);
        expect(handIds(discardCombatCard(state, 'u1').state)).toEqual([BARNACLE_ID]);
    });
});

describe('the Rake', () => {
    const tray = [die('m1', 'mana'), die('m2', 'mana'), die('s', 'special')];

    it('banks two dice, special faces first', () => {
        const after = endTurn({ ...fight(RAKE), dice: tray, reserve: [] });
        expect(after.state.reserve?.map(d => d.id)).toEqual(['s', 'm1']);
        expect(after.state.reserve?.map(d => d.pips)).toEqual([0, 0]);
        expect(fired(after.events)).toEqual([2]);
    });

    it('banks one into a Reserve that holds one', () => {
        const after = endTurn({ ...fight(RAKE), dice: tray, reserve: [die('r', 'mana')] });
        expect(after.state.reserve?.map(d => d.id)).toEqual(['r', 's']);
        expect(fired(after.events)).toEqual([1]);
    });

    it('banks none into a full Reserve', () => {
        const full = [die('r1', 'mana'), die('r2', 'mana')];
        const after = endTurn({ ...fight(RAKE), dice: tray, reserve: full });
        expect(after.state.reserve).toEqual(full);
        expect(after.events).toEqual([]);
    });

    it('never banks a miss, a spent die or a floating die', () => {
        const dice = [
            die('miss', 'miss'), die('spent', 'mana', { state: 'spent' }),
            die('float', 'mana', { floating: true, temporary: true }),
        ];
        const after = endTurn({ ...fight(RAKE), dice, reserve: [] });
        expect(after.state.reserve).toEqual([]);
        expect(fired(after.events)).toEqual([]);
    });

    it('never banks a die the Habit has deadened', () => {
        // A deadened gold die lands on the table as a miss face.
        const dead = die('gold', 'miss', { color: 'wild' });
        const after = endTurn({ ...fight(RAKE), dice: [dead, die('m1', 'mana')], reserve: [] });
        expect(after.state.reserve?.map(d => d.id)).toEqual(['m1']);
    });

    it('gives no Reserve die a pip after a round, however it got there', () => {
        const state = { ...fight(RAKE), dice: tray, reserve: [die('r', 'mana', { pips: 1 })] };
        const after = resolveThreatPhase(endTurn(state).state, () => 0.5);
        expect(after.state.reserve?.map(d => d.pips)).toEqual([1, 0]);
        expect(kinds(after.events)).not.toContain('die-ripened');
    });
});

describe("the Climber's Irons", () => {
    it('surges on three colours in an order the wheel would refuse', () => {
        const start = fight(IRONS);
        const two = chain(start, 'heart', 'mind');
        expect(two.momentumV2).toEqual({ color: 'mind', length: 2 });
        const third = play(two, 'body');
        expect(kinds(third.events)).toContain('momentum-surged');
        expect(third.state.dice.some(d => d.id.startsWith(SURGE_DIE_PREFIX))).toBe(true);
        expect(third.state.momentumV2).toBeNull();
        expect(third.state.iron?.chain).toEqual([]);
        expect(fired(third.events)).toEqual([0]);
    });

    it('says nothing on a step the wheel would take too', () => {
        const third = play(chain(fight(IRONS), 'heart', 'body'), 'mind');
        expect(kinds(third.events)).toContain('momentum-surged');
        expect(fired(third.state.log)).toEqual([]);
    });

    it('breaks on a colour already in the chain, and that card builds nothing', () => {
        const two = { ...chain(fight(IRONS), 'heart', 'mind'), conviction: 3 };
        const broke = play(two, 'heart');
        expect(kinds(broke.events)).toContain('momentum-broken');
        expect(broke.state.momentumV2).toBeNull();
        expect(broke.state.iron?.chain).toEqual([]);
        expect(broke.state.conviction).toBe(2);
        expect(fired(broke.events)).toEqual([1]);
        expect(play(broke.state, 'heart').state.momentumV2).toEqual({ color: 'heart', length: 1 });
    });

    it('takes nothing at 0 Conviction', () => {
        const one = { ...chain(fight(IRONS), 'heart'), conviction: 0 };
        const broke = play(one, 'heart');
        expect(kinds(broke.events)).toContain('momentum-broken');
        expect(broke.state.conviction).toBe(0);
        expect(fired(broke.events)).toEqual([]);
    });

    it('is not moved by a grey card', () => {
        const two = chain(fight(IRONS), 'heart', 'mind');
        const ready = { ...two, hand: [{ uid: 'g', cardId: 'grey-strike' }], dice: [die('w', 'mana', { color: 'wild' })] };
        const after = playCombatCard(ready, { uid: 'g' }, true, 'w', () => 0.5);
        expect(kinds(after.events)).toContain('card-played');
        expect(after.state.momentumV2).toEqual(two.momentumV2);
        expect(after.state.iron?.chain).toEqual(['heart', 'mind']);
    });

    it('keeps the chain across turns', () => {
        const two = chain(fight(IRONS), 'mind', 'heart');
        const passed = resolveThreatPhase(endTurn(two).state, () => 0.5).state;
        const next = startTurn(passed, () => 0.5).state;
        expect(next.iron?.chain).toEqual(['mind', 'heart']);
        expect(kinds(play(next, 'body').events)).toContain('momentum-surged');
    });

    it('starts a fresh fight with no chain', () => {
        const state = fight(IRONS);
        expect(state.momentumV2 ?? null).toBeNull();
        expect(state.iron?.chain).toBeUndefined();
    });

    it('costs Conviction that a foe counting spent Conviction does not read', () => {
        const one = { ...chain(fight(IRONS, TitheCollector), 'heart'), conviction: 3 };
        const broke = play(one, 'heart');
        expect(broke.state.conviction).toBe(2);
        expect(broke.state.enemyRiders?.ledger ?? 0).toBe(0);
    });
});

describe("the Irons' reading for the board", () => {
    it('is null unless the Irons are worn', () => {
        expect(ironSurgeReading(chain(fight(), 'heart'))).toBeNull();
    });

    it('offers every colour with no chain, then the colours not yet in it, in the played order', () => {
        expect(ironSurgeReading(fight(IRONS))).toEqual({ chain: [], next: ['heart', 'body', 'mind'] });
        expect(ironSurgeReading(chain(fight(IRONS), 'mind'))).toEqual({ chain: ['mind'], next: ['heart', 'body'] });
        expect(ironSurgeReading(chain(fight(IRONS), 'mind', 'heart'))).toEqual({ chain: ['mind', 'heart'], next: ['body'] });
    });
});
