import { Effect, StatModifier } from '../Effects/types';
import { Stance } from '../Combat/types';
import type { SignatureSkillId } from '../Combat/combat.encounter.types';

export type ItemCategory = 'equipment' | 'consumable' | 'material' | 'quest-item';

export interface BaseItem {
    id: string;
    name: string;
    description: string;
    category: ItemCategory;
}

export type EquipmentSlot = 'weapon' | 'armor' | 'relic';

export const SLOT_CAPACITY: Record<EquipmentSlot, number> = {
    weapon: 1,
    armor: 1,
    relic: 3,
};

export interface Equipment extends BaseItem {
    category: 'equipment';
    slot: EquipmentSlot;
    statModifiers?: StatModifier[];
    grantsSignature?: SignatureSkillId;
    laneId?: string;
    relicSource?: RelicSource;
    effect?: EquipmentEffect;
}

export type EquipmentTrigger =
    | 'card-deal' | 'first-card-deal' | 'first-guard' | 'sacrifice' | 'inferno' | 'discard-pay' | 'heal';

export type EquipmentCondition = 'foe-has-weather' | 'guard-holds' | 'foe-above-half';

export type EquipmentPayoffKind = 'heal' | 'guard' | 'conviction' | 'deal-bonus' | 'draw';

export interface EquipmentPayoff {
    kind: EquipmentPayoffKind;
    amount: number;
}

export type EquipmentDieColor = 'heart' | 'body' | 'mind' | 'wild';

export interface EquipmentDieChange {
    color: EquipmentDieColor;
    change: 'miss-to-mana' | 'mana-to-special';
}

export type SpecialPayloadKind = 'conviction' | 'deal' | 'heal' | 'guard' | 'inferno' | 'vulnerable';

export interface SpecialPayload {
    kind: SpecialPayloadKind;
    amount: number;
}

export type EquipmentRule =
    | 'scrap-recall' | 'bank-two' | 'any-order-surge' | 'second-die' | 'big-hand' | 'free-twice';

export interface EquipmentDiceFields {
    die?: EquipmentDieChange;
    special?: SpecialPayload;
    rule?: EquipmentRule;
}

export interface EquipmentTriggerEffect extends EquipmentDiceFields {
    trigger: EquipmentTrigger;
    payoff: EquipmentPayoff;
    condition?: never;
    bonus?: never;
}

export interface EquipmentConditionEffect extends EquipmentDiceFields {
    condition: EquipmentCondition;
    bonus: number;
    trigger?: never;
    payoff?: never;
}

export interface EquipmentDiceEffect extends EquipmentDiceFields {
    trigger?: never;
    payoff?: never;
    condition?: never;
    bonus?: never;
}

export type EquipmentEffect = EquipmentTriggerEffect | EquipmentConditionEffect | EquipmentDiceEffect;

export type RelicSource = 'quest' | 'elite';

export interface Consumable extends BaseItem {
    category: 'consumable';
    quantity: number;
    effectId?: string;
    inlineEffect?: Effect;
    healAmount?: number;
    healAmountBelowHalf?: number;
    intensityOverride?: number;
    durationOverride?: number;
    addedIn?: string;
    tags?: string[];
}

export interface Material extends BaseItem {
    category: 'material';
    quantity: number;
}

export interface QuestItem extends BaseItem {
    category: 'quest-item';
    questId: string;
}

export type Item = Equipment | Consumable | Material | QuestItem;

export type { Stance };

export function isEquipment(item: Item): item is Equipment {
    return item.category === 'equipment';
}

export function isConsumable(item: Item): item is Consumable {
    return item.category === 'consumable';
}

export function isMaterial(item: Item): item is Material {
    return item.category === 'material';
}

export function isQuestItem(item: Item): item is QuestItem {
    return item.category === 'quest-item';
}
