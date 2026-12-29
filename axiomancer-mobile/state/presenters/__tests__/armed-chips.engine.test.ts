/**
 * The armed one-time effects on the board: each has a dotted chip from the
 * moment it is armed, and none once the engine has used or lapsed it. Real
 * fight, real engine, live library (cards are found by what they are).
 */

import {
    cardLibrary, playCombatCard, playSignatureSkill, resolveThreatPhase, rollEncounterDice, startTurn,
    type Card, type CombatEncounterState, type SignatureSkill,
} from '@mechanics';

import { badgeMark } from '@/state/combat/effect-kinds';
import { buildCombatViewModel, effectChipA11y, effectTipMeta, type CombatEffectChipVM } from '../combat-encounter.engine';
import { realFightFixture, startRealFight } from '@/test-utils/realFight';

const find = (pred: (paid: string, free: string, c: Card) => boolean): Card => {
    const card = cardLibrary.find((c) => c.program && pred(c.program.paid?.text ?? '', c.program.free?.text ?? '', c));
    if (!card) throw new Error('no library card matches');
    return card;
};

const WAIVE = find((p) => p.startsWith('WAIVE'));
const DOUBLE = find((p) => p.startsWith('2× your next SACRIFICE'));
const SACRIFICE = find((p, f) => /^SACRIFICE \d+, DEAL/.test(f));
const DEAL = SACRIFICE;
const HEAL_LATER = find((p) => /HEAL \{heal:\d+\} at the start of your next turn/.test(p));
const WEAKEN = find((p) => p.startsWith('If the foe has MERCY'));
const REFLECT_ON_ATTACK = find((p) => /REFLECT .* if the foe attacks/.test(p));
const THORNS_HOLD = find((p) => p.includes('THORNS hit 2× while GUARD HOLDS'));

const WILD = { id: 'w', color: 'wild' as const, state: 'available' as const, temporary: false, face: 'mana' as const };

function encounter(hand: string[]): CombatEncounterState {
    const deck = [...hand, 'grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward', ...hand];
    const { combat } = startRealFight(
        realFightFixture({ level: 1, baseStats: { heart: 5, body: 5, mind: 5 } }),
        { deck, seed: 5 },
    );
    const s = rollEncounterDice(combat).state;
    return {
        ...s,
        enemy: { ...s.enemy, health: 400, maxHealth: 400 },
        hand: hand.map((cardId, i) => ({ uid: `h${i}`, cardId })),
        player: { ...s.player, health: 100, maxHealth: 200 },
        dice: [{ ...WILD }],
    };
}

const paid = (s: CombatEncounterState, uid: string): CombatEncounterState =>
    playCombatCard({ ...s, dice: [{ ...WILD }] }, { uid }, true, 'w').state;
const free = (s: CombatEncounterState, uid: string): CombatEncounterState =>
    playCombatCard(s, { uid }, false).state;

/** The foe takes its turn and yours begins. */
function nextTurn(s: CombatEncounterState): CombatEncounterState {
    const after = resolveThreatPhase(s).state;
    return after.dice.length === 0 ? startTurn(after).state : after;
}

function chipOf(s: CombatEncounterState, id: string): CombatEffectChipVM | undefined {
    const vm = buildCombatViewModel(s);
    return [...vm.player.effects, ...vm.enemy.effects].find((e) => e.effectId === `armed-${id}`);
}
const sideOf = (s: CombatEncounterState, id: string): 'player' | 'enemy' | null => {
    const vm = buildCombatViewModel(s);
    if (vm.player.effects.some((e) => e.effectId === `armed-${id}`)) return 'player';
    return vm.enemy.effects.some((e) => e.effectId === `armed-${id}`) ? 'enemy' : null;
};

function expectArmed(
    s: CombatEncounterState, id: string,
    want: { side: 'player' | 'enemy'; icon?: string; badge: string | null },
): void {
    const chip = chipOf(s, id)!;
    expect(chip).toBeDefined();
    expect(sideOf(s, id)).toBe(want.side);
    expect(chip.icon).toBe(want.icon);
    expect(chip.noBadge ? null : chip.badge).toBe(want.badge);
    expect(badgeMark(chip)).toBe('once');
    expect(chip.gloss).toBeTruthy();
    expect(effectChipA11y(chip)).not.toMatch(/turns left|undefined/);
    if (want.badge !== null) expect(effectTipMeta(chip)).toContain(want.badge);
}

const withProgram = (s: CombatEncounterState, patch: Partial<NonNullable<CombatEncounterState['program']>>) =>
    ({ ...s, program: { ...s.program!, ...patch } });

describe('armed by a card, then used or lapsed', () => {
    it('WAIVE: gone when a SACRIFICE uses it, and when the turn ends', () => {
        const armed = paid(encounter([WAIVE.id, SACRIFICE.id]), 'h0');
        expectArmed(armed, 'waive', { side: 'player', icon: 'SACRIFICE', badge: '1' });
        expect(chipOf(free(armed, 'h1'), 'waive')).toBeUndefined();
        expect(chipOf(nextTurn(armed), 'waive')).toBeUndefined();
    });

    it('SACRIFICE doubled: gone when used, and when the turn ends', () => {
        const armed = paid(encounter([DOUBLE.id, SACRIFICE.id]), 'h0');
        expectArmed(armed, 'sacrifice-double', { side: 'player', icon: 'SACRIFICE', badge: '2×' });
        expect(chipOf(free(armed, 'h1'), 'sacrifice-double')).toBeUndefined();
        expect(chipOf(nextTurn(armed), 'sacrifice-double')).toBeUndefined();
    });

    it('HEAL at your next turn: gone once it has healed', () => {
        const armed = paid(encounter([HEAL_LATER.id]), 'h0');
        const amount = armed.program!.pendingHeal;
        expectArmed(armed, 'pending-heal', { side: 'player', icon: 'HEAL', badge: `+${amount}` });
        expect(chipOf(nextTurn(armed), 'pending-heal')).toBeUndefined();
    });

    it("the foe's next attack weakened: on the foe until it attacks", () => {
        const base = encounter([WEAKEN.id]);
        const armed = paid(withProgram(base, { mercy: { total: 3, clock: 3 } }), 'h0');
        const amount = armed.program!.attackLess!;
        expectArmed(armed, 'attack-less', { side: 'enemy', icon: 'DEAL', badge: `−${amount}` });
        let s = armed;
        for (let i = 0; i < 4 && chipOf(s, 'attack-less'); i++) s = nextTurn(s);
        expect(chipOf(s, 'attack-less')).toBeUndefined();
    });

    it('REFLECT on attack: gone after the foe turn', () => {
        const armed = paid(encounter([REFLECT_ON_ATTACK.id]), 'h0');
        const pct = armed.program!.spikes.reflectOnAttack!;
        expectArmed(armed, 'reflect-on-attack', { side: 'player', icon: 'REFLECT', badge: `+${pct}%` });
        expect(chipOf(nextTurn(armed), 'reflect-on-attack')).toBeUndefined();
    });

    it('THORNS doubled while GUARD holds: gone after the foe turn', () => {
        const armed = paid(encounter([THORNS_HOLD.id]), 'h0');
        expectArmed(armed, 'thorns-double', { side: 'player', icon: 'THORNS', badge: '2×' });
        expect(chipOf(nextTurn(armed), 'thorns-double')).toBeUndefined();
    });
});

describe('armed by a relic signature', () => {
    const cast = (id: SignatureSkill['id'], s: CombatEncounterState): CombatEncounterState =>
        playSignatureSkill({ ...s, signatures: [id], conviction: 12 }, id).state;

    it.each([
        ['sig-crimson-circlet', 'sacrifice-heals'],
        ['sig-ruby-signet', 'sacrifice-leech'],
    ] as const)('%s: stays across turns, gone when a SACRIFICE resolves', (sig, id) => {
        const armed = cast(sig, encounter([SACRIFICE.id]));
        expectArmed(armed, id, { side: 'player', icon: 'SACRIFICE', badge: null });
        expect(chipOf(free(armed, 'h0'), id)).toBeUndefined();
        expect(chipOf(nextTurn(armed), id)).toBeDefined();
    });

    it('Stand the Tide: GUARD holds until the foe turn is over', () => {
        const armed = cast('sig-defender-belt', encounter([SACRIFICE.id]));
        expectArmed(armed, 'guard-hold', { side: 'player', icon: 'GUARD', badge: null });
        expect(chipOf(nextTurn(armed), 'guard-hold')).toBeUndefined();
    });
});

describe('armed state no card in the library prints', () => {
    it.each([
        ['sacrifice-twice', { nextTwice: true }, 'SACRIFICE', '×2'],
        ['next-radiance', { heals: { healed: 0, plus: 0, times: 1, nextRadiance: 1, allRadianceDouble: false } }, 'HEAL', '1'],
    ] as const)('%s: shown while armed, gone when the turn ends', (id, patch, icon, badge) => {
        const armed = withProgram(encounter([SACRIFICE.id]), patch);
        expectArmed(armed, id, { side: 'player', icon, badge });
        expect(chipOf(nextTurn(armed), id)).toBeUndefined();
    });
});

describe('more on the next DEAL', () => {
    it("sums a card's bonus and a worn piece's, and goes with the DEAL or the turn", () => {
        const base = encounter([DEAL.id]);
        const armed: CombatEncounterState = {
            ...withProgram(base, { nextDealBonus: 3 }),
            equipmentEffects: {
                worn: [], convictionCap: 12, firstDealDone: false, firstGuardDone: false, drawUid: 0,
                ...base.equipmentEffects,
                nextDealBonus: 2,
            },
        };
        expectArmed(armed, 'next-deal', { side: 'player', icon: 'DEAL', badge: '+5' });
        expect(chipOf(free(armed, 'h0'), 'next-deal')).toBeUndefined();
        expect(chipOf(nextTurn(armed), 'next-deal')).toBeUndefined();
    });
});

describe("the foe's riders", () => {
    const rider = (enemyRiders: CombatEncounterState['enemyRiders']): CombatEncounterState =>
        ({ ...encounter([DEAL.id]), enemyRiders });

    it('the next status lasts longer: gone at the foe turn', () => {
        const armed = rider({ lengthenStatus: 1 });
        expectArmed(armed, 'longer-status', { side: 'enemy', icon: 'hourglass', badge: '+1' });
        expect(chipOf(nextTurn(armed), 'longer-status')).toBeUndefined();
    });

    it('hit it or else: gone after the foe turn', () => {
        const armed = rider({ unhitBonus: 3 });
        expectArmed(armed, 'unhit-bonus', { side: 'enemy', icon: 'DEAL', badge: '+3' });
        expect(chipOf(nextTurn(armed), 'unhit-bonus')).toBeUndefined();
    });

    it('a stronger next attack: gone once it attacks', () => {
        const armed = rider({ nextAttackBonus: 3 });
        expectArmed(armed, 'attack-bonus', { side: 'enemy', icon: 'DEAL', badge: '+3' });
        let s = armed;
        for (let i = 0; i < 4 && chipOf(s, 'attack-bonus'); i++) s = nextTurn(s);
        expect(chipOf(s, 'attack-bonus')).toBeUndefined();
    });

    it('a hit to come: gone after the foe turn', () => {
        const armed = rider({ delayedHit: { damage: 6, unless: 10 } });
        expectArmed(armed, 'delayed-hit', { side: 'enemy', icon: 'DEAL', badge: '6' });
        expect(chipOf(nextTurn(armed), 'delayed-hit')).toBeUndefined();
    });

    it('cards swallowed as you play them: on you until none are left to take', () => {
        const armed = rider({ holdArmed: 1 });
        expectArmed(armed, 'hold', { side: 'player', badge: '1' });
        expect(chipOf(free(armed, 'h0'), 'hold')).toBeUndefined();
    });
});

it('an armed UNBROKEN is one use, with or without a badge number', () => {
    expect(badgeMark({ effectId: 'enemy-word-unbroken', duration: 0, noBadge: true })).toBe('once');
});

it('GUARD and THORNS are never dotted', () => {
    const base = encounter([DEAL.id]);
    const s = withProgram({ ...base, guard: 9 }, { spikes: { ...base.program!.spikes, thorns: 4 } });
    const thorns = buildCombatViewModel(s).player.effects.find((e) => e.effectId === 'spike-thorns')!;
    expect(badgeMark(thorns)).toBe('plain');
    expect(buildCombatViewModel(s).player.effects.filter((e) => e.effectId.startsWith('armed-'))).toEqual([]);
});
