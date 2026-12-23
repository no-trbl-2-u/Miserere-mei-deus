/**
 * Hermetic E2E — the rule pieces' setup and save pin.
 *
 *   · a fight with no rule piece worn has no `iron` field at all;
 *   · a worn rule piece is read once, weapon then armor;
 *   · the once-a-turn flags clear when the turn's dice are rolled;
 *   · the pieces needed no `GAME_STATE_VERSION` change: an older save loads
 *     as it was written, and a carried rule piece keeps its rule.
 */

import { describe, expect, it } from 'vitest';

import { Player } from '../../Character/characters.mock';
import { FloatEye } from '../../Enemy/enemy.library';
import { createNewGameState, GAME_STATE_VERSION } from '../../Game/game.reducer';
import { migrate } from '../../Game/game.migrate';
import { cloneEquipmentPiece, getEquipmentPieceById, greyPair } from '../../Items/equipment.library';
import type { Equipment } from '../../Items/types';
import { deepClone } from '../../Utils';
import { initializeCombatEncounter, rollEncounterDice } from '../combat.engine';

const piece = (id: string): Equipment => cloneEquipmentPiece(getEquipmentPieceById(id)!);

function fight(weapon: Equipment | null, armor: Equipment | null) {
    const player = deepClone(Player);
    player.equipment = { ...player.equipment, weapon, armor };
    return initializeCombatEncounter(player, deepClone(FloatEye), undefined, 7);
}

describe('the rule pieces at fight setup', () => {
    it('leaves no trace with none worn', () => {
        const { weapon, armor } = greyPair();
        expect('iron' in fight(weapon, armor)).toBe(false);
        expect('iron' in fight(null, null)).toBe(false);
    });

    it('reads the worn rules, weapon then armor', () => {
        const state = fight(piece('weapon-colliers-rake'), piece('armor-dark-rule-habit'));
        expect(state.iron).toEqual({
            worn: [
                { rule: 'bank-two', itemId: 'weapon-colliers-rake', itemName: "Collier's Rake" },
                { rule: 'free-twice', itemId: 'armor-dark-rule-habit', itemName: 'The Dark-Rule Habit' },
            ],
            turn: {},
        });
        expect(state.equipmentDice?.special).toEqual({ kind: 'conviction', amount: 2 });
    });

    it('clears the once-a-turn flags when the dice are rolled, and keeps the chain', () => {
        const state = fight(piece('weapon-climbers-irons'), null);
        const marked = { ...state, iron: { ...state.iron!, turn: { hammerUsed: true }, chain: ['body' as const] } };
        const rolled = rollEncounterDice(marked).state;
        expect(rolled.iron?.turn).toEqual({});
        expect(rolled.iron?.chain).toEqual(['body']);
    });
});

describe('the rule pieces and the save', () => {
    const roundTrip = (state: unknown) => migrate(JSON.parse(JSON.stringify(state)), GAME_STATE_VERSION);

    it('needed no version change', () => {
        expect(GAME_STATE_VERSION).toBe(41);
    });

    it('loads an older save with the pieces it had, granting none', () => {
        const before = createNewGameState();
        const loaded = roundTrip(before);
        expect(loaded.player.equipment).toEqual(JSON.parse(JSON.stringify(before.player.equipment)));
        expect(loaded.player.inventory.map(i => i.id)).toEqual(before.player.inventory.map(i => i.id));
    });

    it('keeps the rule on a carried piece', () => {
        const state = createNewGameState();
        const hook = piece('weapon-boat-breakers-hook');
        const loaded = roundTrip({ ...state, player: { ...state.player, inventory: [...state.player.inventory, hook] } });
        expect(loaded.player.inventory.find(i => i.id === hook.id)).toEqual(hook);
    });
});
