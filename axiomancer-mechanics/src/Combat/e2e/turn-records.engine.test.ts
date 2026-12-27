/**
 * Hermetic e2e — the record of each turn (`CombatEncounterState.turnRecords`,
 * `combat.turn-records.ts`), driven through the engine's public turn loop.
 *
 *   A7  In every turn of 200 seeded fights, the start, less the losses, plus
 *       the healing, equals the end, and each turn starts where the last ended.
 *   A8  A fight lost to a card's own cost ends with a record that names the card.
 *       A counting move's hit keeps what it swung for past the last VITAE, and
 *       whether the counted Curses were the whole of it.
 *   A9  `COMBAT_EVENT_KINDS` and the save shape are the same before and after.
 *
 * The 200 fights are Act 1 ledger foes against the measured lanes' test decks,
 * played by the greedy witness, the way the measured truth plays them.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';

import { createCharacter } from '../../Character';
import { Player } from '../../Character/characters.mock';
import { getCardLane } from '../../Cards/card.lanes';
import { getCardById } from '../../Cards/cards.library';
import { clearSandboxCards, registerSandboxCards } from '../../Cards/cards.sandbox';
import type { Card } from '../../Cards/types';
import { ENEMY_REGISTRY, Sandbag_01, SaintBeneath, TitheCollector } from '../../Enemy/enemy.library';
import type { Enemy } from '../../Enemy/types';
import { act1FightLedger, stageStats, walkAct1 } from '../../Game/act1-progression';
import { wearGreyPair } from '../../Items/equipment.library';
import { scaleEnemyToLevel } from '../../World/encounter';
import { sourceAtTier } from '../../World/encounter-tier';
import { createNewGameState, GAME_STATE_VERSION } from '../../Game/game.reducer';
import { migrate } from '../../Game/game.migrate';
import { deepClone } from '../../Utils';
import { getRng } from '../../Utils/rng';
import {
    endTurn, initializeCombatEncounter, playCombatCard, resolveThreatPhase, rollEncounterDice, startTurn,
} from '../combat.engine';
import { upgradeablePlayPhase } from '../combat.encounter.sim';
import { chooseMercyCheck } from '../combat.mercy-check';
import { COMBAT_SIM_POLICIES } from '../combat.sim-policies';
import { COMBAT_EVENT_KINDS } from '../combat.play-log-contract';
import { cursesCountedBy } from '../combat.turn-records';
import type { CombatEncounterState, CombatTurnRecord } from '../combat.encounter.types';

afterEach(() => {
    vi.restoreAllMocks();
    clearSandboxCards();
});

const LANES = ['grey', 'blood-price', 'elementalist', 'defender', 'merciful'] as const;

/** One whole fight with the greedy witness, the final state kept. */
function playFight(player: Parameters<typeof initializeCombatEncounter>[0], enemy: Parameters<typeof initializeCombatEncounter>[1],
    deck: string[], seed: number): CombatEncounterState {
    const policy = COMBAT_SIM_POLICIES.greedy;
    let state = rollEncounterDice(initializeCombatEncounter(player, enemy, deck, seed)).state;
    const rng = (): number => getRng().random();
    for (let guard = 0; state.phase === 'phase-play' && guard < 200; guard++) {
        state = upgradeablePlayPhase(state, policy, rng, {}, {}).state;
        if (state.finalOutcome || state.phase !== 'phase-play') break;
        state = chooseMercyCheck(resolveThreatPhase(state).state, policy.mercyCheck);
    }
    return state;
}

/** 200 seeded fights: the Act 1 ledger round-robin against the five lanes' test decks. */
function twoHundredFights(): CombatEncounterState[] {
    const fights = act1FightLedger();
    const { fightLevels } = walkAct1(fights);
    const out: CombatEncounterState[] = [];
    for (let k = 0; out.length < 200; k++) {
        const i = k % fights.length;
        const fight = fights[i]!;
        const lane = LANES[k % LANES.length]!;
        const level = fightLevels[i]!;
        const enemyLevel = fight.level ?? Math.max(ENEMY_REGISTRY[fight.enemySlug].level, level);
        const enemy = scaleEnemyToLevel(sourceAtTier(ENEMY_REGISTRY[fight.enemySlug], fight.difficulty), enemyLevel);
        const cards = [...getCardLane(lane)!.testDeck];
        const player = wearGreyPair(createCharacter({
            name: 'Recorded', level, baseStats: stageStats(level, 'even'), knownCards: [...new Set(cards)],
        }));
        out.push(playFight(player, enemy, cards, 1000 + k));
    }
    return out;
}

const lossTotal = (r: CombatTurnRecord): number => r.losses.reduce((n, l) => n + l.amount, 0);

describe('A7: every turn of 200 seeded fights adds up', () => {
    const played = twoHundredFights();

    it('start, less the losses, plus the healing, is the end; each turn starts where the last ended', () => {
        let turns = 0;
        let healedTurns = 0;
        const sources = new Set<string>();
        for (const s of played) {
            expect(s.phase).toBe('complete');
            expect(s.turnOpen).toBeUndefined();
            expect(s.turnRecords.length).toBe(s.turn);
            s.turnRecords.forEach((r, i) => {
                expect(r.turn).toBe(i + 1);
                expect(r.vitaeStart - lossTotal(r) + r.healed, `fight seed ${s.seed} turn ${r.turn}`).toBe(r.vitaeEnd);
                if (i > 0) expect(r.vitaeStart).toBe(s.turnRecords[i - 1]!.vitaeEnd);
                for (const l of r.losses) {
                    sources.add(l.source);
                    expect(l.amount).toBeGreaterThanOrEqual(0);
                    expect(l.blocked).toBeGreaterThanOrEqual(0);
                    expect(l.name.length).toBeGreaterThan(0);
                }
                expect(r.healed).toBeGreaterThanOrEqual(0);
                if (r.healed > 0) healedTurns += 1;
                turns += 1;
            });
            const last = s.turnRecords[s.turnRecords.length - 1]!;
            expect(last.vitaeEnd).toBe(s.player.health);
        }
        expect(turns).toBeGreaterThan(400);
        // The sum above says nothing about healing unless some of these turns healed.
        expect(healedTurns).toBeGreaterThan(50);
        // The 200 fights reach every kind of loss.
        expect([...sources].sort()).toEqual(['foe', 'own', 'status']);
    });

    it('names the foe move of every turn it acted, and only those', () => {
        for (const s of played) {
            const acted = s.phaseResults.filter(p => p.mark === 'overwhelmed').length;
            expect(s.turnRecords.filter(r => r.move !== null).length).toBe(acted);
            for (const r of s.turnRecords) {
                if (r.move) expect(r.move.name.length).toBeGreaterThan(0);
                for (const l of r.losses) if (l.source === 'foe' && r.move) expect(['UNBROKEN', r.move.name]).toContain(l.name);
            }
        }
    });

    it('a hit the wall stopped whole is a loss of 0 with what it blocked', () => {
        const full = played.flatMap(s => s.turnRecords).flatMap(r => r.losses).filter(l => l.source === 'foe' && l.amount === 0);
        expect(full.length).toBeGreaterThan(0);
        for (const l of full) expect(l.blocked).toBeGreaterThan(0);
    });
});

describe('A8: a fight lost to a card\'s own cost names the card', () => {
    const ROSE: Card = {
        id: 'tr-rose', name: 'Test Rose', color: 'any', description: 'Loses VITAE as its own cost.',
        tier: 1, rank: 1, cardType: 'skill', targetType: 'self',
        program: {
            free: { text: 'TEST.', run: c => { c.loseVitae(5); } },
            paid: { text: 'TEST.', run: c => { c.loseVitae(5); } },
        },
    };

    it('the last record\'s last loss is the card, by name, and the fight is lost', () => {
        registerSandboxCards([ROSE]);
        const deck = Array(10).fill('tr-rose');
        let s = rollEncounterDice(initializeCombatEncounter(deepClone(Player), deepClone(Sandbag_01), deck, 3)).state;
        s = { ...s, player: { ...s.player, health: 12 } };
        // Turn 1: one card costs 5, then the foe swings into a wall, and the turn ends.
        s = playCombatCard(s, { uid: s.hand[0]!.uid }, false).state;
        s = resolveThreatPhase({ ...endTurn(s).state, guard: 999 }).state;
        expect(s.finalOutcome).toBeNull();
        // Turn 2: the card takes what is left, and the foe swings at what remains.
        s = startTurn(s).state;
        while (s.player.health > 0) s = playCombatCard(s, { uid: s.hand[0]!.uid }, false).state;
        s = resolveThreatPhase(endTurn(s).state).state;
        expect(s.finalOutcome).toBe('defeat');
        const last = s.turnRecords[s.turnRecords.length - 1]!;
        expect(last.turn).toBe(2);
        expect(last.vitaeEnd).toBe(0);
        expect(last.losses[last.losses.length - 1]).toMatchObject({ source: 'own', name: 'Test Rose' });
        expect(last.losses.every(l => l.source === 'own' && l.name === 'Test Rose')).toBe(true);
        expect(s.turnRecords[0]!.losses[0]).toEqual({ source: 'own', name: 'Test Rose', amount: 5, blocked: 0 });
        // The foe's hit into the wall: a loss of 0, with what it blocked.
        expect(s.turnRecords[0]!.losses[1]).toMatchObject({ source: 'foe', amount: 0 });
        expect(s.turnRecords[0]!.losses[1]!.blocked).toBeGreaterThan(0);
        expect(s.turnRecords[0]!.move).not.toBeNull();
    });

    it('a lane card lost to at the start of the turn is named too (Rose Wrap\'s Global)', () => {
        const rose = getCardLane('defender')!.cardIds.find(id => getCardById(id)?.name === 'Rose Wrap')!;
        expect(rose).toBeDefined();
        let s = rollEncounterDice(initializeCombatEncounter(deepClone(Player), deepClone(Sandbag_01), Array(10).fill(rose), 5)).state;
        // Play it as a Global (FREE), then hold the player at 2 VITAE: the next turn's start takes them.
        s = playCombatCard(s, { uid: s.hand[0]!.uid }, false).state;
        s = resolveThreatPhase(endTurn(s).state).state;
        s = { ...s, player: { ...s.player, health: 2 } };
        s = startTurn(s).state;
        expect(s.finalOutcome).toBe('defeat');
        const last = s.turnRecords[s.turnRecords.length - 1]!;
        expect(last.losses[last.losses.length - 1]).toMatchObject({ source: 'own', name: 'Rose Wrap' });
    });
});

describe('the Curses a counting move read', () => {
    it('reads every Curse carried for curse-count-hit, the hand\'s Barnacles for a Lien count', () => {
        const hand = [{ uid: 'a', cardId: 'barnacle' }, { uid: 'b', cardId: 'pledge' }];
        const state = { hand, drawPile: ['barnacle'], discard: [] };
        expect(cursesCountedBy(state, { kind: 'curse-count-hit', damage: 4 } as never)).toEqual(['barnacle', 'barnacle']);
        expect(cursesCountedBy(state, { kind: 'assess', perScrap: 1, perLien: 2 } as never)).toEqual(['barnacle']);
        expect(cursesCountedBy(state, { kind: 'assess', perScrap: 1 } as never)).toEqual([]);
        // A Pledge is no Curse: a move that counts Pledges counts no Curses.
        expect(cursesCountedBy(state, { kind: 'pledge-hand-hit', damage: 3 } as never)).toEqual([]);
        expect(cursesCountedBy(state, undefined)).toEqual([]);
    });
});

describe('what a counting move\'s hit was made of', () => {
    const BARNACLES = 5;

    /** `foe` about to play `move` in `phase` against `vitae`, five Barnacles the only cards in the fight. */
    function facing(foe: Enemy, move: string, phase: number, vitae: number, guard = 0): CombatEncounterState {
        const s = rollEncounterDice(initializeCombatEncounter(
            { ...deepClone(Player), health: 500, maxHealth: 500, effects: [] }, { ...deepClone(foe), effects: [] }, ['barnacle'], 7,
        )).state;
        const idx = s.threatPhases.findIndex(p => p.enemyMove?.name === move && p.enemyMove.phase === phase);
        expect(idx, `${foe.id} has no ${move} in phase ${phase}`).toBeGreaterThanOrEqual(0);
        const hand = Array.from({ length: BARNACLES }, (_, i) => ({ uid: `b${i}`, cardId: 'barnacle' }));
        // The turn's record reads its start off the state it opened on.
        return {
            ...s, currentPhaseIndex: idx, hand, drawPile: [], discard: [], guard, conviction: 0,
            player: { ...s.player, health: vitae }, turnOpen: { ...s.turnOpen!, vitaeStart: vitae },
        };
    }
    /** The record of the turn the foe acts in. */
    function recordOf(s: CombatEncounterState): CombatTurnRecord {
        const acted = resolveThreatPhase(s, () => 0.5).state;
        const closed = acted.finalOutcome ? acted : startTurn(acted).state;
        return closed.turnRecords[0]!;
    }
    const swing = (r: CombatTurnRecord): number => r.losses.reduce((n, l) => n + l.amount + l.blocked + (l.overkill ?? 0), 0);

    it('a last blow past the VITAE left records what it took, and the rest of its swing as overkill', () => {
        const whole = recordOf(facing(SaintBeneath, 'Communion', 0, 500));
        expect(whole.losses).toHaveLength(1);
        expect(whole.losses[0]).not.toHaveProperty('overkill');
        const hit = whole.losses[0]!.amount;
        expect(hit % BARNACLES).toBe(0);
        expect(hit).toBeGreaterThan(9);

        const dead = recordOf(facing(SaintBeneath, 'Communion', 0, 9));
        expect(dead.vitaeEnd).toBe(0);
        expect(dead.losses).toEqual([{ source: 'foe', name: 'Communion', amount: 9, blocked: 0, overkill: hit - 9 }]);
        const guarded = recordOf(facing(SaintBeneath, 'Communion', 0, 9, 4));
        expect(guarded.losses).toEqual([{ source: 'foe', name: 'Communion', amount: 9, blocked: 4, overkill: hit - 13 }]);
        expect(swing(guarded)).toBe(swing(whole));
    });

    it('says when the counted Curses only added to the hit, and not when they were the whole of it', () => {
        const communion = recordOf(facing(SaintBeneath, 'Communion', 0, 500));
        expect(communion.cursesCounted).toHaveLength(BARNACLES);
        expect(communion).not.toHaveProperty('cursesAddOn');
        for (const move of ['Assess', 'Garnish']) {
            const later = recordOf(facing(TitheCollector, move, 1, 500));
            expect(later.cursesCounted, move).toHaveLength(BARNACLES);
            expect(later.cursesAddOn, move).toBe(true);
            // The opening Assess and Garnish read no Lien: nothing counted, nothing added.
            const opening = recordOf(facing(TitheCollector, move, 0, 500));
            expect(opening.cursesCounted, move).toEqual([]);
            expect(opening, move).not.toHaveProperty('cursesAddOn');
        }
    });
});

describe('A9: the log kinds and the save shape are unchanged', () => {
    it('COMBAT_EVENT_KINDS is the list it was: the record is a field, not an event', () => {
        expect([...COMBAT_EVENT_KINDS]).toEqual([
            'dice-rolled', 'turn-dice-rolled', 'turn-law-blocked', 'conviction-gained', 'signature-cast',
            'card-played', 'effect-landed', 'effect-fizzled', 'damage-dealt', 'vitae-sacrificed', 'player-healed',
            'global-entered', 'global-left', 'equipment-fired', 'iron-fired', 'card-exiled', 'curse-added', 'die-refreshed', 'die-spent', 'dot-tick',
            'weather-changed', 'blizzard-softened', 'spikes-changed', 'spike-struck',
            'radiance-struck', 'mercy-added', 'mercy-ticked', 'mercy-burst', 'cards-discarded', 'cards-retrieved', 'card-unexiled',
            'barrier-absorbed', 'die-banked', 'die-ripened', 'resonance-gained', 'pips-cashed',
            'floating-die-spent', 'soul-gained', 'stage-entered', 'enemy-phase-entered', 'enemy-healed', 'dots-boosted', 'phase-resolved',
            'threat-fired', 'threat-branch', 'threat-cleansed', 'enemy-word', 'enemy-rider', 'hand-drawn', 'mercy-opened', 'momentum-advanced',
            'momentum-broken', 'momentum-surged', 'special-fired', 'die-overflowed', 'die-cracked',
            'coveted-die-stolen', 'combat-ended',
        ]);
    });

    it('a fight\'s log holds only those kinds', () => {
        const kinds = new Set<string>(COMBAT_EVENT_KINDS);
        const s = playFight(deepClone(Player), deepClone(Sandbag_01), [...getCardLane('blood-price')!.testDeck], 11);
        expect(s.turnRecords.length).toBeGreaterThan(0);
        for (const e of s.log) expect(kinds.has(e.kind)).toBe(true);
    });

    it('the save needed no version change and carries no turn record', () => {
        expect(GAME_STATE_VERSION).toBe(41);
        const saved = JSON.stringify(migrate(JSON.parse(JSON.stringify(createNewGameState())), GAME_STATE_VERSION));
        expect(saved).not.toContain('turnRecords');
        expect(saved).not.toContain('turnOpen');
    });
});
