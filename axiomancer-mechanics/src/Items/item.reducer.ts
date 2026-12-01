import { Item, isConsumable, isMaterial } from './types';

export function addItem(inventory: Item[], item: Item): Item[] {
    return [...inventory, item];
}

export function removeItem(inventory: Item[], itemId: string): Item[] {
    const index = inventory.findIndex(item => item.id === itemId);
    if (index === -1) return inventory;
    return [...inventory.slice(0, index), ...inventory.slice(index + 1)];
}

export function useConsumable(inventory: Item[], itemId: string): Item[] {
    const item = inventory.find(i => i.id === itemId);
    if (!item || !isConsumable(item)) return inventory;

    if (item.quantity <= 1) {
        return removeItem(inventory, itemId);
    }
    return inventory.map(i =>
        i === item
            ? { ...item, quantity: item.quantity - 1 }
            : i,
    );
}

export function addItemStacking(inventory: Item[], item: Item): Item[] {
    if (isConsumable(item) || isMaterial(item)) {
        const existing = inventory.find(i => i.id === item.id);
        if (existing && (isConsumable(existing) || isMaterial(existing))) {
            return stackItem(inventory, item.id, item.quantity);
        }
    }
    return addItem(inventory, item);
}

export function stackItem(inventory: Item[], itemId: string, amount: number): Item[] {
    return inventory.map(item => {
        if (item.id !== itemId) return item;
        if (isConsumable(item) || isMaterial(item)) {
            return { ...item, quantity: item.quantity + amount };
        }
        return item;
    });
}
