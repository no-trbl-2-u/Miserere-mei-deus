import { describe, expect, it } from 'vitest';
import { Player } from '../../../Character/characters.mock';
import { concreteDefaultRail } from '../../../Character/dieGear.reducer';
import type { Character } from '../../../Character/types';
import { initializeCombatEncounter, resolveThreatPhase, rollEncounterDice } from '../../../Combat/combat.engine';
import { emptyNextFight } from '../../../Combat/combat.next-fight';
import { activeDieGear } from '../../../Combat/combat.upgradeable-dice';
import { FloatEye } from '../../../Enemy/enemy.library';
import { deepClone } from '../../../Utils';
import {
    beginBlacksmith, createBlacksmithSession, honeBlacksmith,
} from '../../Blacksmith/blacksmith.engine';
import { answerRestVisit, pickInRestVisit } from '../restvisit.engine';
import type { VisitHost, VisitResult, Visitor } from '../restvisit.types';

function visitorWith(results: readonly VisitResult[]): Visitor[] {
    const outcome = { id: 'o', line: 'x', results };
    return [{
        id: 'v', name: 'V', kind: 'common',
        nights: [{ arriving: 'a', answers: { rest: outcome, attack: outcome, greet: outcome } }],
    }];
}

function host(player: Character = deepClone(Player)): VisitHost {
    return {
        runId: 'run', player, flags: [],
        visitors: {
            met: [], nights: 1, villageNights: {}, boots: [],
            open: { visitorId: 'v', nodeId: 'n', night: 0, seed: 7, healRoll: false, healAmount: 0, price: 0 },
        },
    };
}

const visit = (results: readonly VisitResult[], player?: Character) =>
    answerRestVisit(host(player), visitorWith(results), 'greet');

const fight = (player: Character) => initializeCombatEncounter(player, deepClone(FloatEye), undefined, 1);

function sturdy(): Character {
    const player = deepClone(Player);
    player.health = player.maxHealth = 500;
    return player;
}

/** The player's VITAE after each of `turns` foe turns, nothing played. */
function foeTurns(player: Character, turns: number) {
    let state = rollEncounterDice(fight(player), () => 0.99).state;
    const seen = [state];
    for (let i = 0; i < turns; i++) {
        state = resolveThreatPhase(state, () => 0.99).state;
        seen.push(state);
    }
    return seen;
}

describe('a cursed die', () => {
    it('has one mana face fewer in the next fight, and one HONE mends it for 3', () => {
        const stock = activeDieGear(fight(deepClone(Player)), 'heart').manaFaces;
        const after = visit([{ kind: 'curse-die', die: 'heart' }]);
        expect(activeDieGear(fight(after.player), 'heart').manaFaces).toBe(stock - 1);
        expect(after.visitors!.open!.answered!.chips).toEqual([
            { kind: 'curse-die', gained: false, die: 'heart', amount: 1 },
        ]);

        const anvil = honeBlacksmith(
            beginBlacksmith(createBlacksmithSession(1, after.player.dieGear as ReturnType<typeof concreteDefaultRail>, 3)),
            'heart',
        );
        expect(anvil.rail.heart.manaFaces).toBe(stock);
        expect(anvil.work).toHaveLength(1);
        expect(anvil.budget).toBe(0);
    });

    it('runs the named second result on a die with no mana face', () => {
        const player = deepClone(Player);
        player.dieGear = { ...concreteDefaultRail(), body: { dieColor: 'body', specialFaces: 1, manaFaces: 0 } };
        const after = visit([{ kind: 'curse-die', die: 'body', second: { kind: 'curse-die', die: 'mind' } }], player);
        expect(after.player.dieGear!.body!.manaFaces).toBe(0);
        expect(after.player.dieGear!.mind!.manaFaces).toBe(concreteDefaultRail().mind.manaFaces - 1);
        expect(after.visitors!.open!.answered!.chips).toMatchObject([{ kind: 'curse-die', die: 'mind' }]);
    });
});

describe('a honed die', () => {
    it('asks which die when the visitor names none, and hones the pick', () => {
        const asking = visit([{ kind: 'hone-die' }]);
        expect(asking.visitors!.open!.answered!.ask).toEqual({ kind: 'hone-die', dice: ['heart', 'body', 'mind', 'wild'] });
        const done = pickInRestVisit(asking, visitorWith([{ kind: 'hone-die' }]), { die: 'wild' });
        expect(done.player.dieGear!.wild!.manaFaces).toBe(concreteDefaultRail().wild.manaFaces + 1);
        expect(done.visitors!.open!.answered!.waiting).toHaveLength(0);
    });

    it('changes nothing when the pick is declined', () => {
        const asking = visit([{ kind: 'hone-die' }]);
        const done = pickInRestVisit(asking, visitorWith([{ kind: 'hone-die' }]), { skip: true });
        expect(done.player.dieGear).toEqual(asking.player.dieGear);
        expect(done.visitors!.open!.answered!.waiting).toHaveLength(0);
    });

    it('runs the named second result when no die has a miss face to spare', () => {
        const player = deepClone(Player);
        player.dieGear = { ...concreteDefaultRail(), mind: { dieColor: 'mind', specialFaces: 1, manaFaces: 4 } };
        const after = visit([{ kind: 'hone-die', die: 'mind', second: { kind: 'hone-die', die: 'heart' } }], player);
        expect(after.player.dieGear!.heart!.manaFaces).toBe(concreteDefaultRail().heart.manaFaces + 1);
    });
});

describe('effects that wait for the next fight', () => {
    it('lays VULNERABLE for the foe\'s next two attacks only', () => {
        const waited = visit([{ kind: 'next-fight', effect: 'vulnerable', amount: 25, turns: 2 }], sturdy()).player;
        const seen = foeTurns(waited, 3);
        const held = seen.map(s => s.player.effects.some(e => e.effectId === 'debuff_vulnerable'));
        expect(held).toEqual([true, true, false, false]);

        const plain = foeTurns(sturdy(), 3);
        const lost = (run: typeof seen, turn: number) => run[turn - 1]!.player.health - run[turn]!.player.health;
        expect(lost(seen, 1)).toBeGreaterThan(lost(plain, 1));
        expect(lost(seen, 2)).toBeGreaterThan(lost(plain, 2));
        expect(lost(seen, 3)).toBe(lost(plain, 3));
    });

    it('opens with BRITTLE, which drops by 1 each foe turn', () => {
        const waited = visit([{ kind: 'next-fight', effect: 'brittle', amount: 3 }], sturdy()).player;
        expect(foeTurns(waited, 3).map(s => s.enemyWords!.brittle)).toEqual([3, 2, 1, 0]);
    });

    it('opens with THORNS, which answer the foe\'s strikes', () => {
        const waited = visit([{ kind: 'next-fight', effect: 'thorns', amount: 5 }], sturdy()).player;
        const [opened, struck] = foeTurns(waited, 1);
        expect(opened!.program!.spikes.thorns).toBe(5);
        expect(struck!.program!.spikes.thorns).toBeLessThan(5);
        expect(struck!.enemy.health).toBeLessThan(opened!.enemy.health);
    });

    it('is taken by the fight\'s start, so the fight after has none', () => {
        const waited = visit([
            { kind: 'next-fight', effect: 'brittle', amount: 1 },
            { kind: 'next-fight', effect: 'thorns', amount: 2 },
        ]).player;
        expect(waited.nextFight).toHaveLength(2);
        const first = fight(waited);
        expect(first.enemyWords!.brittle).toBe(1);
        expect(first.program!.spikes.thorns).toBe(2);
        expect(first.player.nextFight).toBeUndefined();

        const saved = emptyNextFight(JSON.parse(JSON.stringify(waited)) as Character);
        expect('nextFight' in saved).toBe(false);
        const after = fight(saved);
        expect(after.enemyWords).toBeUndefined();
        expect(after.program?.spikes.thorns ?? 0).toBe(0);
    });
});
