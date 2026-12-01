import type { Equipment } from './types';
import type { StatModifier } from '../Effects/types';
import type { EquipmentLoadout } from '../Character/types';
import type { SignatureSkillId } from '../Combat/combat.encounter.types';

const SUPPLIANTS_RING: Equipment = {
    id: 'relic-disarming-plea',
    name: "Suppliant's Ring",
    description: 'Grants The Open Hand: MERCY on the foe. It heals that much, and its MERCY grows by that much. When the clock runs out, MERCY bursts for twice its total.',
    category: 'equipment',
    slot: 'relic',
    statModifiers: [],
    grantsSignature: 'sig-disarming-plea',
    laneId: 'merciful',
    relicSource: 'elite',
};

const CRIMSON_CIRCLET: Equipment = {
    id: 'relic-crimson-circlet',
    name: 'Crimson Circlet',
    description: '+5 Body and +20 max VITAE while worn. Your next SACRIFICE heals you instead of costing VITAE; it still counts as a SACRIFICE.',
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'body', value: 5 }, { stat: 'maxHp', value: 20 }],
    grantsSignature: 'sig-crimson-circlet',
    laneId: 'blood-price',
    relicSource: 'elite',
};

const RUBY_SIGNET: Equipment = {
    id: 'relic-ruby-signet',
    name: 'Ruby Signet',
    description: '+5 Heart while worn. Your next SACRIFICE also gives the foe LEECH equal to the VITAE paid.',
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'heart', value: 5 }],
    grantsSignature: 'sig-ruby-signet',
    laneId: 'blood-price',
    relicSource: 'quest',
};

const BLEEDING_SIGNET: Equipment = {
    id: 'relic-bleeding-signet',
    name: 'Bleeding Signet',
    description: "+5 Mind while worn. HEAL 5, then trigger the foe's LEECH.",
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'mind', value: 5 }],
    grantsSignature: 'sig-bleeding-signet',
    laneId: 'blood-price',
    relicSource: 'elite',
};

const ELEMENTALIST_SIGNET: Equipment = {
    id: 'relic-elementalist-signet',
    name: "Elementalist's Signet",
    description: "+5 Heart and +20 max VITAE while worn. Clear your INFERNO, then trigger the foe's STORM.",
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'heart', value: 5 }, { stat: 'maxHp', value: 20 }],
    grantsSignature: 'sig-elementalist-signet',
    laneId: 'elementalist',
    relicSource: 'elite',
};

const ELEMENTALIST_BROOCH: Equipment = {
    id: 'relic-elementalist-brooch',
    name: "Elementalist's Brooch",
    description: "+5 Mind while worn. Turn the foe's own INFERNO into STORM; INFERNO that burns you too stays.",
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'mind', value: 5 }],
    grantsSignature: 'sig-elementalist-brooch',
    laneId: 'elementalist',
    relicSource: 'elite',
};

const ELEMENTALIST_BELT: Equipment = {
    id: 'relic-elementalist-belt',
    name: "Elementalist's Belt",
    description: '+5 Body while worn. Turn all BLIZZARD into STORM.',
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'body', value: 5 }],
    grantsSignature: 'sig-elementalist-belt',
    laneId: 'elementalist',
    relicSource: 'elite',
};

const THORNBACK_SIGNET: Equipment = {
    id: 'relic-thornback-signet',
    name: 'Thornback Signet',
    description: '+5 Heart and +20 max VITAE while worn. Gain THORNS equal to your GUARD.',
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'heart', value: 5 }, { stat: 'maxHp', value: 20 }],
    grantsSignature: 'sig-defender-signet',
    laneId: 'defender',
    relicSource: 'elite',
};

const MIRROR_BROOCH: Equipment = {
    id: 'relic-mirror-brooch',
    name: 'Mirror Brooch',
    description: '+5 Mind while worn. Gain REFLECT 50%.',
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'mind', value: 5 }],
    grantsSignature: 'sig-defender-brooch',
    laneId: 'defender',
    relicSource: 'quest',
};

const CARAPACE_BELT: Equipment = {
    id: 'relic-carapace-belt',
    name: 'Carapace Belt',
    description: "+5 Body while worn. Your GUARD isn't lost at the end of the foe's next turn.",
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'body', value: 5 }],
    grantsSignature: 'sig-defender-belt',
    laneId: 'defender',
    relicSource: 'quest',
};

const BRIMMING_LOCKET: Equipment = {
    id: 'relic-brimming-locket',
    name: 'Brimming Locket',
    description: '+5 Mind while worn. This turn, healing past your max VITAE becomes GUARD.',
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'mind', value: 5 }],
    grantsSignature: 'sig-merciful-locket',
    laneId: 'merciful',
    relicSource: 'quest',
};

const PENITENTS_BROOCH: Equipment = {
    id: 'relic-penitents-brooch',
    name: "Penitent's Brooch",
    description: '+5 Mind while worn. Remove all your debuffs, then HEAL 2 for each.',
    category: 'equipment',
    slot: 'relic',
    statModifiers: [{ stat: 'mind', value: 5 }],
    grantsSignature: 'sig-merciful-brooch',
    laneId: 'merciful',
    relicSource: 'quest',
};

export function cloneRelic(relic: Equipment): Equipment {
    return { ...relic, statModifiers: (relic.statModifiers ?? []).map(m => ({ ...m })) };
}

export const relicLibrary: readonly Equipment[] = [
    SUPPLIANTS_RING, CRIMSON_CIRCLET, RUBY_SIGNET, BLEEDING_SIGNET,
    ELEMENTALIST_SIGNET, ELEMENTALIST_BROOCH, ELEMENTALIST_BELT,
    THORNBACK_SIGNET, MIRROR_BROOCH, CARAPACE_BELT,
    BRIMMING_LOCKET, PENITENTS_BROOCH,
];

export function getRelicById(id: string): Equipment | undefined {
    return relicLibrary.find(r => r.id === id);
}

export function relicStatLines(piece: Equipment): readonly StatModifier[] {
    return getRelicById(piece.id)?.statModifiers ?? piece.statModifiers ?? [];
}

export function getSignaturesForLoadout(loadout: EquipmentLoadout): SignatureSkillId[] {
    const out: SignatureSkillId[] = [];
    const seen = new Set<SignatureSkillId>();
    for (const piece of loadout.relics) {
        if (!piece) continue;
        const sig = getRelicById(piece.id)?.grantsSignature ?? piece.grantsSignature;
        if (sig && !seen.has(sig)) {
            seen.add(sig);
            out.push(sig);
        }
    }
    return out;
}
