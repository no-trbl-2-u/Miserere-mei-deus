/**
 * The glossary reads as T's definitions table, word for word.
 */

import { describe, expect, it } from '@jest/globals';
import { cardLibrary, type Card } from '@mechanics';
import { allRegistryKeywords, FOE_GUARD_GLOSS, keywordGloss, SYSTEM_GLOSSARY } from '@/state/combat/keywords';
import { programHeadline, programLifecycle, programLinesFor } from '@/state/presenters/card-program.engine';

const DEFINITIONS: Record<string, string> = {
    GUARD: 'Prevents 1 DEAL damage per stack of GUARD. Fades at the start of your next turn.',
    HEAL: 'Restore VITAE equal to HEAL.',
    SACRIFICE: 'Pay VITAE as a casting cost equal to SACRIFICE.',
    WAIVE: 'The next SACRIFICE this turn costs no VITAE. SACRIFICE triggers still activate.',
    EXILE: 'Send the card to the EXILE pile instead of the discard.',
    DRAW: 'DRAW cards from the top of your deck equal to DRAW.',
    DISCARD: 'Remove a card from the hand.',
    RETRIEVE: 'Add a random card from the discard pile to your hand.',
    VULNERABLE: 'Take extra damage equal to the percentage of VULNERABLE.',
    SHOCK: 'When dealt damage from DEAL, take additional damage equal to SHOCK. SHOCK is decremented by 1 each turn.',
    LEECH: 'Lose VITAE equal to the stack of LEECH each turn. The opponent HEALS the amount lost and LEECH is decremented by 1.',
    STORM: 'Lose VITAE equal to STORM each turn. STORM is then incremented by 1.',
    INFERNO: 'Lose VITAE equal to INFERNO at the start of the turn. INFERNO is then decremented by 1.',
    BLIZZARD: 'Each attack deals less damage equal to BLIZZARD. BLIZZARD is decremented by 1 each turn after its first.',
    FROZEN: 'Take double damage from the next DEAL. Triggers when BLIZZARD blocks the whole attack.',
    TETHER: 'Each SACRIFICE also damages the opponent equal to the VITAE paid. TETHER is decremented by 1 each turn.',
    THORNS: 'When attacked, DEAL damage equal to THORNS. THORNS is decremented by 1 each attack.',
    REFLECT: "When attacked, DEAL damage equal to the percentage of REFLECT applied to the attack's value before GUARD. Damage is not prevented.",
    RADIANCE: 'Restore VITAE equal to RADIANCE, then DEAL the amount restored.',
    MERCY: 'The opponent HEALS equal to MERCY then increase the MERCY stack. The first MERCY sets a timer for 3 turns. Each turn decrement the counter. When the timer ends, DEAL damage equal to 2× the MERCY stack.',
    SCOUR: 'Remove statuses from the caster equal to SCOUR.',
    BRITTLE: "Each GUARD gained is reduced by BRITTLE. Decrement BRITTLE at the end of the opponent's turn.",
    TANGLE: "The next cards you play cannot be FREE, equal to TANGLE. Each PAID card removes 1. The rest ends with the opponent's turn.",
    SEIZED: 'The named die does not roll next turn.',
    BARNACLE: 'Add a Barnacle to your hand. Barnacle: SACRIFICE 15 or spend a body die on any card to EXILE this card.',
    UNBROKEN: "If any GUARD remains after the opponent's turn, trigger the effect that follows.",
    PIP: 'Adds 2 intensity, or 5 GUARD, per PIP. A Reserve die gains 1 PIP each turn, up to 2.',
    BOON: "Powers a card of the die's color and triggers your weapon special, if you wear one.",
    HONE: 'Add a mana face to a die. Upgrade acquired at the Blacksmith.',
    TEMPER: 'Turn a mana face into a BOON face. Upgrade acquired at the Blacksmith.',
};

/**
 * Rows the engine does not keep, shipped as written and parked for T. Each is proven by an `UNTRUE:` test in the mechanics file
 * `src/Combat/e2e/definitions.engine.test.ts`.
 */
const UNTRUE: Readonly<Record<string, string>> = {
    PIP: 'lane cards ignore a die\'s pips',
    SCOUR: 'BLIZZARD, MERCY and FROZEN are never removed',
    FROZEN: 'a grey card\'s DEAL neither doubles nor spends it',
    VULNERABLE: 'on you it caps at 30%',
    UNBROKEN: 'the clause pays at the start of your next turn',
};

const titleCase = (word: string): string => word.charAt(0) + word.slice(1).toLowerCase();

describe('the glossary reads as the definitions table', () => {
    const rows = Object.entries(DEFINITIONS).map(([word, definition]) =>
        [UNTRUE[word] ? `${word} (untrue of the engine: ${UNTRUE[word]})` : word, word, definition] as const);

    it.each(rows)('%s', (_name, word, definition) => {
        expect(keywordGloss(titleCase(word))).toBe(definition);
    });

    it("the foe's GUARD fades on the foe's turn", () => {
        expect(FOE_GUARD_GLOSS).toBe('Prevents 1 DEAL damage per stack of GUARD. Fades at the start of the foe\'s next turn.');
    });

    it('the card-type glossary keeps a CURSE in the slot until it leaves your hand', () => {
        expect(SYSTEM_GLOSSARY.find((s) => s.term === 'CURSE')?.def)
            .toBe('A dead card that holds a hand slot until it leaves your hand. It cannot be scrapped.');
    });

    it('has a row for every registered keyword and no other (no WARD, no MEND)', () => {
        expect([...allRegistryKeywords()].sort()).toEqual(Object.keys(DEFINITIONS).map(titleCase).sort());
    });
});

describe('the reworded cards print what was approved', () => {
    const named = (name: string): Card => cardLibrary.find((c) => c.name === name)!;

    it('prints on Rummage that Curses stay in EXILE', () => {
        expect(programLinesFor(named('Rummage')).paid).toBe('Return 1 random card from EXILE to your deck. Curses stay in EXILE');
    });

    it('does not headline Rummage as a Curse for naming what it leaves alone', () => {
        expect(programHeadline(programLinesFor(named('Rummage')).paid)).toEqual({ keyword: null, value: '' });
        expect(programHeadline('Add 1 Curse to your discard.')).toEqual({ keyword: null, value: 'Curse' });
    });

    it('words a Curse the same on the card and in the inspect overlay', () => {
        const curse = named('Grey Curse');
        expect(curse.description).toBe('A dead card that holds a hand slot until it leaves your hand. It cannot be scrapped.');
        expect(programLifecycle(curse)).toBe('Curse: holds a hand slot until it leaves your hand. It cannot be scrapped.');
    });
});
