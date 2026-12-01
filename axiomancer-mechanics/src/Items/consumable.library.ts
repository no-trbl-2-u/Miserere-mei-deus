import { Consumable } from './types';

export const consumableLibrary: Consumable[] = [
    {
        id: 'healing-potion',
        name: 'Healing Potion',
        description: 'A clean clay flask of red liquid. Restores moderate VITAE — more when drunk on the edge of death.',
        category: 'consumable',
        healAmount: 20,
        healAmountBelowHalf: 30,
        quantity: 1,
    },
    {
        id: 'minor-healing-potion',
        name: 'Minor Healing Potion',
        description: 'A small flask, half the strength of a true healing draught. Restores a little VITAE, more to those who need it most.',
        category: 'consumable',
        healAmount: 10,
        healAmountBelowHalf: 15,
        quantity: 1,
    },
    {
        id: 'greater-healing-potion',
        name: 'Greater Healing Potion',
        description: 'A deep crimson draught in cut crystal. Restores a great deal of VITAE, and a great deal more to the badly wounded.',
        category: 'consumable',
        healAmount: 50,
        healAmountBelowHalf: 75,
        quantity: 1,
        addedIn: '2026-06-07',
        tags: ['consumable', 'healing', 'mid-game'],
    },
];

const consumableRegistry = new Map<string, Consumable>(
    consumableLibrary.map(item => [item.id, item]),
);

export function getConsumableById(id: string): Consumable | undefined {
    return consumableRegistry.get(id);
}
