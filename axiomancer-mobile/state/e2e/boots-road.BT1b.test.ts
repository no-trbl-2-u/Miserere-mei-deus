/**
 * Hermetic E2E — the Sea Boots' price at a camp, and what the Shepherd's Boots
 * show and hide.
 */
import { describe, expect, it } from '@jest/globals';
import { resolveThreatPhase, rollEncounterDice, startTurn, type BootsState, type CombatEncounterState } from '@mechanics';

import { buildCombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { buildRevealVM } from '@/state/presenters/encounter-reveal.engine';
import { selectExplorationViewModel } from '@/state/presenters/exploration.engine';
import {
    beginRestAction,
    chooseRestChoiceOfferAction,
    claimRestChoiceOutcomeAction,
} from '@/state/rest/store-actions';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { startRealFight } from '@/test-utils/realFight';

const wearing = (worn: BootsState['worn'], extra: Partial<BootsState> = {}): BootsState =>
    ({ worn, left: {}, used: [], ...extra });

function store(boots: BootsState): AppStore {
    const app = createAppStore({ adapter: createMemoryAdapter() });
    app.setState({ boots } as never);
    return app;
}

const upgradeReason = (app: AppStore) =>
    app.getState().rest?.session?.offers.find((o) => o.id === 'upgrade')?.disabledReason;

describe('the Sea Boots price at a camp', () => {
    it('bars the upgrade at the next camp, and the claim pays it off', () => {
        const app = store(wearing('sea', { campOwed: true }));
        beginRestAction(app, { seed: 7, shelter: 'camp' });
        expect(upgradeReason(app)).toContain('Sea Boots');
        chooseRestChoiceOfferAction(app, 'rest');
        expect(claimRestChoiceOutcomeAction(app).applied).toBe(true);
        expect(app.getState().boots).toEqual(wearing('sea'));
        beginRestAction(app, { seed: 8, shelter: 'camp' });
        expect(upgradeReason(app) ?? '').not.toContain('Sea Boots');
    });
});

describe("the Shepherd's Boots on the map", () => {
    const tokens = (app: AppStore) => {
        const { nodes } = selectExplorationViewModel(app.getState());
        return [nodes.filter((n) => n.showKind).length, nodes.length];
    };

    it('show every stop, and stop showing them when taken off', () => {
        const app = store(wearing('own'));
        const [before, all] = tokens(app);
        expect(before).toBeLessThan(all!);
        app.setState({ boots: wearing('shepherd') } as never);
        expect(tokens(app)).toEqual([all, all]);
        app.setState({ boots: wearing('own') } as never);
        expect(tokens(app)).toEqual([before, all]);
    });
});

describe("the Shepherd's Boots in a fight", () => {
    const fight = (): CombatEncounterState => startRealFight().combat;

    it('hide the name before the fight and keep it in the fight', () => {
        const foe = { name: 'Tidewarden', level: 3, hp: 20 };
        expect(buildRevealVM('bw-w2', foe, true).name).toBe('UNKNOWN');
        expect(buildRevealVM('bw-w2', foe).name).toBe('Tidewarden');
        const state = fight();
        expect(buildCombatViewModel(state, new Set(), true).enemy.name).toBe(state.enemy.name);
    });

    it('show UNKNOWN for every intent, with no name, figure or words', () => {
        const state = fight();
        const seen = new Set((state.enemy.phases ?? []).flatMap((p) => (p.danger ? [p.danger.name] : [])));
        const { intent, dangers } = buildCombatViewModel(state, seen, true).enemy;
        expect(intent).toMatchObject({ type: 'unknown', label: 'UNKNOWN', moveName: null, damage: 0, debuffs: false, description: '', words: [], branch: null });
        if (intent.next) expect(intent.next).toMatchObject({ type: 'unknown', moveName: null });
        expect((dangers ?? []).every((d) => d.name === null)).toBe(true);
    });

    it('name nothing the foe\'s GUARD would pay, and keep its counters', () => {
        const state: CombatEncounterState = {
            ...fight(),
            enemyWords: { ward: 6, unbroken: { shock: 1 } } as CombatEncounterState['enemyWords'],
            enemyRiders: { nextAttackBonus: 4 } as CombatEncounterState['enemyRiders'],
        };
        const read = buildCombatViewModel(state).enemy;
        const unread = buildCombatViewModel(state, new Set(), true).enemy;
        expect(read.holding).toContain('SHOCK');
        expect(unread.holding).toBeNull();
        expect(unread.effects).toEqual(read.effects);
    });

    it('leave the fight itself as it was: the same seed and plays end the same', () => {
        const turn = (unread: boolean) => {
            const rolled = rollEncounterDice(fight(), () => 0.5).state;
            const state = startTurn(rolled, () => 0.5).state;
            buildCombatViewModel(state, new Set(), unread);
            return resolveThreatPhase(state, () => 0.5);
        };
        expect(turn(true)).toEqual(turn(false));
    });
});
