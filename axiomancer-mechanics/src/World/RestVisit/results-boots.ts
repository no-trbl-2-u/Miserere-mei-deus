/**
 * Night visitors: the village visitor's boots. A sale waits until the player
 * buys or declines; boots won in a fight or left by the bed are put on at once.
 * Either way the pair worn stays on the node, and the visitor stops coming.
 */

import type { GameState } from '../../Game/types';
import { hasComeByBoots, wearBoots, wornBoots, type BootsPairId } from '../boots';
import type { VisitResultHandler } from './restvisit.results';
import type { VisitChip, VisitHost } from './restvisit.types';

/** The boots go on where the player is, which is the village the night was slept in. */
type BootsHost = VisitHost & Pick<GameState, 'world'> & Partial<Pick<GameState, 'boots'>>;

export const bootsResult: VisitResultHandler<'boots'> = <S extends VisitHost>(
    state: S,
    result: Parameters<VisitResultHandler<'boots'>>[1],
    { visitor, pick }: Parameters<VisitResultHandler<'boots'>>[2],
) => {
    if (visitor.kind !== 'village') return { status: 'cannot' as const };
    const pair = visitor.bootsId as BootsPairId;
    const host = state as S & BootsHost;
    if (hasComeByBoots(host, pair)) return { status: 'cannot' as const };

    const price = result.how === 'sale' ? result.price ?? 0 : 0;
    if (price > 0) {
        if (pick?.skip) return { status: 'done' as const, state, chips: [] };
        if (pick?.buy !== true || state.player.currency < price) {
            return { status: 'ask' as const, ask: { kind: 'boots' as const, itemId: pair, price } };
        }
    }

    const off = wornBoots(host);
    const worn = wearBoots(host, pair);
    const seen = worn.visitors!;
    const chips: VisitChip[] = [
        ...(price > 0 ? [{ kind: 'shillings' as const, gained: false, amount: price }] : []),
        { kind: 'boots', gained: true, itemId: pair },
        { kind: 'boots', gained: false, itemId: off },
    ];
    return {
        status: 'done' as const,
        state: {
            ...worn,
            player: { ...worn.player, currency: worn.player.currency - price },
            visitors: { ...seen, boots: [...seen.boots, visitor.id] },
        },
        chips,
    };
};
