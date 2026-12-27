/**
 * The satchel's panel for one open piece: the wear run on a copy, what it
 * costs, which relic comes off, and the five places of its set.
 */

import {
    FIXTURE_TRINKETS,
    GREY_WEAPON_ID,
    createCharacter,
    getEquipmentPieceById,
    getRelicById,
    type Consumable,
    type Equipment,
    type Item,
    type Material,
} from '@mechanics';

import { createAppActions } from '@/state/actions';
import { wornSets } from '@/state/presenters/lane-set.engine';
import type { DockRowId } from '@/state/presenters/loadout';
import {
    selectSatchelPanel,
    selectSatchelPreview,
    type SatchelPanelPicks,
} from '@/state/presenters/satchel-panel.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

const RUBY = getRelicById('relic-ruby-signet')!;
const CIRCLET = getRelicById('relic-crimson-circlet')!;
const BLEEDING = getRelicById('relic-bleeding-signet')!;
const RING = getRelicById('relic-disarming-plea')!;
const ELEMENTAL = getRelicById('relic-elementalist-signet')!;
const MAIL = getEquipmentPieceById('armor-bloodward-mail')!;
const BLADE = getEquipmentPieceById('weapon-siphoning-blade')!;
const GREY = getEquipmentPieceById(GREY_WEAPON_ID)!;

/** A relic in no set. */
const STRANGER: Equipment = FIXTURE_TRINKETS[0]!;

const PHIAL: Consumable = {
    id: 'phial', name: 'Phial', description: 'Red.', category: 'consumable', healAmount: 6, quantity: 2,
};
const ASH: Material = { id: 'ash', name: 'Ash', description: 'For lines.', category: 'material', quantity: 1 };
const SEALED = { id: 'writ', name: 'Writ', description: 'Shut.', category: 'quest-item' } as unknown as Item;

function storeWith(worn: Equipment[], carried: Item[] = []) {
    const player = createCharacter({
        name: 'Pilgrim', level: 1, baseStats: { heart: 5, body: 5, mind: 5 },
        inventory: [...worn, ...carried], equipment: worn,
    });
    return createAppStore({ adapter: createMemoryAdapter(), overrides: { player } });
}

const panel = (worn: Equipment[], carried: Item[], id: string, picks?: SatchelPanelPicks) =>
    selectSatchelPanel(storeWith(worn, carried).getState(), id, picks)!;

describe('a carried relic with three worn', () => {
    const worn = [RUBY, RING, ELEMENTAL, MAIL];

    it('opens on the one the engine would replace', () => {
        const vm = panel(worn, [BLEEDING], BLEEDING.id);
        expect(vm.inPlaceOf?.map((c) => [c.row, c.itemId, c.picked])).toEqual([
            ['relic-0', RUBY.id, false],
            ['relic-1', RING.id, false],
            ['relic-2', ELEMENTAL.id, true],
        ]);
        expect(vm.canChoose).toBe(true);
        expect(vm.action).toEqual({ kind: 'wear', label: 'Wear' });
    });

    it('opens on the picked pane, and the player\'s own choice wins over it', () => {
        const comesOff = (picks: SatchelPanelPicks) =>
            panel(worn, [BLEEDING], BLEEDING.id, picks).inPlaceOf?.find((c) => c.picked)?.row;
        expect(comesOff({ pickedRow: 'relic-1' })).toBe('relic-1');
        expect(comesOff({ pickedRow: 'relic-1', givenUpRow: 'relic-0' })).toBe('relic-0');
        expect(comesOff({ pickedRow: 'armor' })).toBe('relic-2');
    });

    it('names the stats, the signature and every set count that goes down', () => {
        const vm = panel(worn, [BLEEDING], BLEEDING.id, { givenUpRow: 'relic-2' });
        expect(vm.losses).toEqual(['−5 Heart', '−20 max VITAE', 'loses Eye of the Storm', 'Elementalist 1 → 0']);
        expect(vm.statLines).toEqual(['+5 Mind']);
    });

    it('says a worn weapon or armor would stop counting, with the line the game uses', () => {
        const vm = panel(worn, [STRANGER], STRANGER.id, { givenUpRow: 'relic-0' });
        expect(vm.losses).toContain('Blood Price 2 → 0');
        expect(vm.noKeyLines).toEqual(['Set: Blood Price. Wear a Blood Price relic to count it.']);
    });
});

describe('a carried relic with a place free', () => {
    it('takes nothing off, even with a full pane picked', () => {
        const vm = panel([RUBY], [CIRCLET], CIRCLET.id, { pickedRow: 'relic-0' });
        expect(vm.inPlaceOf).toBeNull();
        expect(vm.losses).toEqual([]);
        expect(vm.position).toBeUndefined();
    });

    it('goes into the empty pane that is picked', () => {
        const { player } = storeWith([RUBY], [CIRCLET]).getState();
        expect(selectSatchelPreview(player, CIRCLET.id, { pickedRow: 'relic-2' })?.row).toBe('relic-2');
        expect(selectSatchelPreview(player, CIRCLET.id)?.row).toBe('relic-1');
    });
});

describe('a weapon or armor', () => {
    it('shows the one worn piece with no choice, and EQUIP as its verb', () => {
        const vm = panel([GREY], [BLADE], BLADE.id);
        expect(vm.inPlaceOf?.map((c) => c.itemId)).toEqual([GREY.id]);
        expect(vm.canChoose).toBe(false);
        expect(vm.action).toEqual({ kind: 'wear', label: 'Equip' });
    });

    it('opened with no relic of its set worn, says so', () => {
        expect(panel([GREY], [BLADE], BLADE.id).noKeyLines).toEqual([
            'Set: Blood Price. Wear a Blood Price relic to count it.',
        ]);
        expect(panel([GREY, RUBY], [BLADE], BLADE.id).noKeyLines).toEqual([]);
    });

    it('in no set, has no strip of five', () => {
        const vm = panel([], [GREY], GREY.id);
        expect(vm.set).toBeNull();
        expect(vm.lines.length).toBeGreaterThan(0);
    });
});

describe('what the panel prints under the name', () => {
    it('a weapon prints its effect lines and no description', () => {
        expect(panel([], [GREY], GREY.id).lines).toEqual(['First DEAL +2', 'Special: +2 Conviction']);
    });

    it('a piece with neither an effect nor a signature prints its description', () => {
        const stick: Equipment = { id: 'plain-stick', name: 'Plain Stick', description: 'A stick.', category: 'equipment', slot: 'weapon' };
        expect(panel([], [stick], stick.id).lines).toEqual(['A stick.']);
    });
});

describe('the five places of the set', () => {
    it('run weapon, three relics, armor, each worn, carried, now or missing', () => {
        const vm = panel([RUBY, MAIL], [CIRCLET, BLADE], CIRCLET.id);
        expect(vm.set?.heading).toBe('The Blood Price set');
        expect(vm.set?.places.map((p) => p.sub)).toEqual(['Weapon', 'Relic', 'Relic', 'Relic', 'Armor']);
        const state = new Map(vm.set?.places.map((p) => [p.itemId, p.state]));
        expect(state.get(BLADE.id)).toBe('carried');
        expect(state.get(RUBY.id)).toBe('worn');
        expect(state.get(CIRCLET.id)).toBe('now');
        expect(state.get(BLEEDING.id)).toBe('missing');
        expect(state.get(MAIL.id)).toBe('worn');
    });

    it('a piece of the same set that comes off reads as carried', () => {
        const vm = panel([RUBY, RING, ELEMENTAL], [CIRCLET], CIRCLET.id, { givenUpRow: 'relic-0' });
        expect(vm.set?.places.find((p) => p.itemId === RUBY.id)?.state).toBe('carried');
    });
});

describe('a worn piece', () => {
    it('offers to come off, says what that loses, and cannot be discarded', () => {
        const vm = panel([RUBY, MAIL], [], RUBY.id);
        expect(vm.action).toEqual({ kind: 'unequip', label: 'Unequip' });
        expect(vm.losses).toEqual(['−5 Heart', 'loses Owed in Blood', 'Blood Price 2 → 0']);
        expect(vm.noKeyLines).toHaveLength(1);
        expect(vm.canDiscard).toBe(false);
        expect(vm.set?.places.find((p) => p.open)?.state).toBe('worn');
    });

    it('that does not count says why, and one that counts does not', () => {
        const line = 'Set: Blood Price. Wear a Blood Price relic to count it.';
        expect(panel([BLADE, MAIL], [], BLADE.id).noKeyLines).toEqual([line]);
        expect(panel([BLADE, MAIL], [], MAIL.id).noKeyLines).toEqual([line]);
        expect(panel([BLADE, MAIL, RUBY], [], MAIL.id).noKeyLines).toEqual([]);
    });

    it('leaves the window as it is, its own pane marked', () => {
        const { player } = storeWith([RING, RUBY]).getState();
        const preview = selectSatchelPreview(player, RUBY.id);
        expect(preview?.player).toBe(player);
        expect(preview?.row).toBe('relic-1');
    });
});

describe('phials, stuff and sealed items', () => {
    it('a phial says what drinking it heals and can be discarded', () => {
        const store = storeWith([], [PHIAL]);
        const { player } = store.getState();
        store.setState({ player: { ...player, health: player.maxHealth - 2 } });
        const vm = selectSatchelPanel(store.getState(), 'phial')!;
        expect(vm.lines).toEqual(['Red.', 'Heal 6 VITAE', `VITAE ${player.maxHealth - 2} → ${player.maxHealth} (+2)`]);
        expect(vm.action).toEqual({ kind: 'drink', label: 'Drink' });
        expect(vm.canDiscard).toBe(true);
        expect(selectSatchelPreview(store.getState().player, 'phial')).toBeNull();
    });

    it('a sealed item has no button at all; stuff can only be discarded', () => {
        const sealed = panel([], [SEALED], 'writ');
        expect([sealed.action, sealed.canDiscard]).toEqual([null, false]);
        const stuff = panel([], [ASH], 'ash');
        expect([stuff.action, stuff.canDiscard]).toEqual([null, true]);
    });

    it('is null for an item the player does not have', () => {
        expect(selectSatchelPanel(storeWith([]).getState(), 'nothing')).toBeNull();
    });
});

describe('the preview', () => {
    const rows: (DockRowId | null)[] = [null, 'relic-0', 'relic-1', 'relic-2'];

    it.each(rows)('is the body the button leaves, giving up %s', (givenUpRow) => {
        const store = storeWith([RUBY, RING, ELEMENTAL, MAIL], [CIRCLET]);
        const before = store.getState().player;
        const copy = JSON.stringify(before);
        const picks = { givenUpRow };
        const preview = selectSatchelPreview(before, CIRCLET.id, picks)!;
        const vm = selectSatchelPanel(store.getState(), CIRCLET.id, picks)!;

        expect(store.getState().player).toBe(before);
        expect(JSON.stringify(before)).toBe(copy);
        expect(preview.row).toBe(givenUpRow ?? 'relic-2');

        createAppActions(store).equipItem(CIRCLET.id, vm.position);
        expect(store.getState().player.equipment).toEqual(preview.player.equipment);
        expect(store.getState().player.maxHealth).toBe(preview.player.maxHealth);
        expect(wornSets(store.getState().player)).toEqual(wornSets(preview.player));
    });
});
