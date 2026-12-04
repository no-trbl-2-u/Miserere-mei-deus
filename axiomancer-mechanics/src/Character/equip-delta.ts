import { equipItem as engineEquipItem, unequipItem as engineUnequipItem, statsWithWorn } from './equipment.reducer';
import { getSignatureSkill } from '../Combat/combat.signature';
import type { Character } from './types';
import type { Equipment } from '../Items/types';
import type { SignatureSkillId } from '../Combat/combat.encounter.types';
import type { StatModifier } from '../Effects/types';

export type EquipDeltaMode = 'equip' | 'unequip' | 'swap';

export interface StatDeltaEntry {
    stat: string;
    delta: number;
}

export interface SignatureDeltaEntry {
    id: SignatureSkillId;
    name: string | null;
}

export interface EquipDelta {
    mode: EquipDeltaMode;
    against: { id: string; name: string } | null;
    stats: readonly StatDeltaEntry[];
    signatures: { gained: readonly SignatureDeltaEntry[]; lost: readonly SignatureDeltaEntry[] };
    isEmpty: boolean;
}

function aggregateStats(equipment: Equipment): Map<string, number> {
    const out = new Map<string, number>();
    for (const mod of equipment.statModifiers ?? []) {
        out.set(mod.stat, (out.get(mod.stat) ?? 0) + mod.value);
    }
    return out;
}

function computeStatDeltas(candidate: Map<string, number>, against: Map<string, number>): StatDeltaEntry[] {
    const keys = new Set<string>([...candidate.keys(), ...against.keys()]);
    const out: StatDeltaEntry[] = [];
    for (const stat of keys) {
        const delta = (candidate.get(stat) ?? 0) - (against.get(stat) ?? 0);
        if (delta !== 0) out.push({ stat, delta });
    }
    out.sort((a, b) => a.stat.localeCompare(b.stat));
    return out;
}

function characterStats(character: Character): Map<string, number> {
    const out = new Map<string, number>();
    if (typeof character.maxHealth === 'number' && Number.isFinite(character.maxHealth)) {
        out.set('maxHealth', character.maxHealth);
    }
    const worn = statsWithWorn(character);
    out.set('heart', worn.heart);
    out.set('body', worn.body);
    out.set('mind', worn.mind);
    return out;
}

function fullOrItemStatDeltas(
    player: Character | undefined,
    after: Character,
    fallbackCandidate: Map<string, number>,
    fallbackAgainst: Map<string, number>,
): StatDeltaEntry[] {
    if (player !== undefined) {
        const full = computeStatDeltas(characterStats(after), characterStats(player));
        if (full.length > 0) return full;
    }
    return computeStatDeltas(fallbackCandidate, fallbackAgainst);
}

function signatureEntry(equipment: Equipment): SignatureDeltaEntry | null {
    const id = equipment.grantsSignature;
    if (!id) return null;
    return { id, name: getSignatureSkill(id)?.name ?? null };
}

function diffSignatures(
    candidate: Equipment | null,
    against: Equipment | null,
): { gained: SignatureDeltaEntry[]; lost: SignatureDeltaEntry[] } {
    const cand = candidate ? signatureEntry(candidate) : null;
    const other = against ? signatureEntry(against) : null;
    const gained = cand && cand.id !== other?.id ? [cand] : [];
    const lost = other && other.id !== cand?.id ? [other] : [];
    return { gained, lost };
}

export function computeEquipDelta(
    candidate: Equipment,
    worn: Equipment | null,
    player?: Character,
): EquipDelta {
    if (worn === null) {
        const stats =
            player === undefined
                ? computeStatDeltas(aggregateStats(candidate), new Map())
                : fullOrItemStatDeltas(player, engineEquipItem(player, candidate), aggregateStats(candidate), new Map());
        const signatures = diffSignatures(candidate, null);
        return {
            mode: 'equip',
            against: null,
            stats,
            signatures,
            isEmpty: stats.length === 0 && signatures.gained.length === 0,
        };
    }

    if (worn.id === candidate.id) {
        const stats =
            player === undefined
                ? computeStatDeltas(new Map(), aggregateStats(candidate))
                : fullOrItemStatDeltas(
                      player,
                      engineUnequipItem(
                          player,
                          candidate.slot,
                          candidate.slot === 'relic'
                              ? player.equipment.relics.findIndex(a => a?.id === candidate.id)
                              : undefined,
                      ),
                      new Map(),
                      aggregateStats(candidate),
                  );
        const signatures = diffSignatures(null, candidate);
        return {
            mode: 'unequip',
            against: { id: candidate.id, name: candidate.name },
            stats,
            signatures,
            isEmpty: stats.length === 0 && signatures.lost.length === 0,
        };
    }

    const stats =
        player === undefined
            ? computeStatDeltas(aggregateStats(candidate), aggregateStats(worn))
            : fullOrItemStatDeltas(
                  player,
                  engineEquipItem(
                      player,
                      candidate,
                      candidate.slot === 'relic'
                          ? { replaceIndex: player.equipment.relics.findIndex(a => a?.id === worn.id) }
                          : undefined,
                  ),
                  aggregateStats(candidate),
                  aggregateStats(worn),
              );
    const signatures = diffSignatures(candidate, worn);
    return {
        mode: 'swap',
        against: { id: worn.id, name: worn.name },
        stats,
        signatures,
        isEmpty: stats.length === 0 && signatures.gained.length === 0 && signatures.lost.length === 0,
    };
}

export type { StatModifier };
