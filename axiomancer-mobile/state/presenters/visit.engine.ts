/**
 * Night visit presenter: the open visit (`World/RestVisit`) as a render-ready
 * view-model. Pure: no store writes, no rolls, no rules.
 */

import { BOOTS_FINDINGS, BOOTS_PAIRS, buildCombatDeck, equipmentLibrary, getCardById, getConsumableById, openRestVisit, visitorsFor } from '@mechanics';
import type {
    BootsPairId,
    Character,
    DieGearColor,
    VisitAnswerId,
    VisitChip,
    VisitorState,
    WorldState,
} from '@mechanics';

import { cardUpgradeRowsVM, type CardUpgradeRowVM } from './card-upgrade.engine';
import { BOOTS_OWN_NAME } from './boots.copy';
import * as copy from './visit.copy';

export type VisitAskVM =
    /** The reward draft: one card of the offer, or none. */
    | { kind: 'free-card'; cardIds: readonly string[] }
    | { kind: 'remove-card'; cards: readonly { cardId: string; name: string; count: number }[] }
    | { kind: 'upgrade'; rows: readonly CardUpgradeRowVM[] }
    | { kind: 'die'; dice: readonly { die: DieGearColor; label: string }[] }
    | { kind: 'sale'; name: string; price: number };

export interface VisitVM {
    name: string;
    arriving: string;
    /** Null until answered. */
    /** `finding` is what is seen on boots that have just changed hands. */
    answered: { line: string; finding: string | null; chips: readonly string[] } | null;
    answers: readonly { id: VisitAnswerId; label: string }[];
    ask: VisitAskVM | null;
}

export interface VisitSelectorState {
    visitors?: VisitorState;
    world?: WorldState | null;
    player?: Character | null;
}

function openVisit(state: VisitSelectorState) {
    const map = state.world?.currentMap?.name;
    return map ? openRestVisit({ visitors: state.visitors }, visitorsFor(map)) : null;
}

/** True while someone is at the bedside and the visit has not been closed. */
export function selectHasOpenVisit(state: object): boolean {
    return openVisit(state as VisitSelectorState) !== null;
}

const cardName = (id: string): string => getCardById(id)?.name ?? id;
const bootsName = (id: string): string =>
    id === 'own' ? BOOTS_OWN_NAME : BOOTS_PAIRS[id as BootsPairId]?.name ?? id;
const itemName = (id: string): string =>
    equipmentLibrary.find((e) => e.id === id)?.name ?? getConsumableById(id)?.name ?? id;
const dieName = (die: DieGearColor): string => die.toUpperCase();

export function visitChipLine(chip: VisitChip): string {
    const card = chip.cardId ? cardName(chip.cardId) : '';
    const item = chip.itemId ? itemName(chip.itemId) : '';
    const amount = chip.amount ?? 0;
    switch (chip.kind) {
        case 'heal': return copy.visitHealChip(amount);
        case 'lose-vitae': return copy.visitVitaeLostChip(amount);
        case 'free-card': return copy.visitGainedChip(card);
        case 'remove-card': return copy.visitRemovedChip(card);
        case 'lose-card': return copy.visitLostChip(card);
        case 'upgrade': return copy.visitUpgradedChip(card);
        case 'lose-upgrade': return copy.visitDowngradedChip(card);
        case 'curse-die': return copy.visitCursedChip(dieName(chip.die!));
        case 'hone-die': return copy.visitHonedChip(dieName(chip.die!));
        case 'next-fight': return copy.visitNextFightChip(chip.effect!, amount);
        case 'shillings': return copy.visitShillingsChip(amount, chip.gained);
        case 'flask': return copy.visitFlaskChip(amount || 1);
        case 'fight': return copy.VISIT_FIGHT_CHIP;
        case 'equipment': return chip.gained ? copy.visitGainedChip(item) : copy.visitLostChip(item);
        case 'boots': {
            const name = bootsName(chip.itemId ?? '');
            if (chip.gained) return copy.visitGainedChip(name);
            return copy.visitBootsLeftChip(chip.itemId === 'own' ? name.toLowerCase() : name);
        }
    }
}

function askVM(state: VisitSelectorState, visit: NonNullable<ReturnType<typeof openVisit>>): VisitAskVM | null {
    const ask = visit.visit.answered?.ask;
    const player = state.player;
    if (!ask || !player) return null;
    const cardIds = ask.cardIds ?? [];
    const deck = buildCombatDeck(player);
    if (ask.price !== undefined) {
        const named = ask.kind === 'boots' ? bootsName : itemName;
        const name = ask.itemId ? named(ask.itemId) : ask.kind;
        return { kind: 'sale', name, price: ask.price };
    }
    if (ask.dice) return { kind: 'die', dice: ask.dice.map((die) => ({ die, label: dieName(die) })) };
    if (ask.kind === 'free-card') return { kind: 'free-card', cardIds };
    if (ask.kind === 'remove-card') {
        return {
            kind: 'remove-card',
            cards: cardIds.map((cardId) => ({
                cardId,
                name: cardName(cardId),
                count: deck.filter((id) => id === cardId).length,
            })),
        };
    }
    return { kind: 'upgrade', rows: cardUpgradeRowsVM(player, cardIds, deck) };
}

/**
 * True when a visitor's fight waits to be staged: the visit is closed and the
 * player is alive (a fall is settled by the death rule, which drops it).
 */
export function selectVisitFightOwed(state: object): boolean {
    const { visitors, player } = state as VisitSelectorState;
    return !!visitors?.fight && !visitors.open && (player?.health ?? 0) > 0;
}

export function selectVisitVM(state: VisitSelectorState): VisitVM | null {
    const open = openVisit(state);
    if (!open) return null;
    const { visit, visitor, night } = open;
    const answered = visit.answered;
    const outcome = answered
        ? [night.answers[answered.answer]].flat().find((o) => o.id === answered.outcomeId)
        : undefined;
    const gained = answered?.chips.find((c) => c.kind === 'boots' && c.gained)?.itemId;
    return {
        name: visitor.name,
        arriving: night.arriving,
        answered: answered
            ? {
                line: answered.line ?? outcome?.line ?? '',
                finding: gained ? BOOTS_FINDINGS[gained as BootsPairId] ?? null : null,
                chips: answered.chips.map(visitChipLine),
            }
            : null,
        answers: copy.VISIT_ANSWER_ORDER.map((id) => ({ id, label: copy.VISIT_ANSWER_LABEL[id] })),
        ask: askVM(state, open),
    };
}
