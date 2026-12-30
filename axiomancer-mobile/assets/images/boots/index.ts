/**
 * The painted pictures of the nine pairs of boots (`BOOTS_PAIRS`), 256 px
 * exports of the masters in `art-department/masters/items/boots/`. The
 * penitent's own boots have none.
 */

import type { BootsPairId } from '@mechanics';

export const BOOTS_PICTURE_FILES: Readonly<Record<BootsPairId, number>> = {
    sea: require('./boots-sea.png'),
    pass: require('./boots-pass.png'),
    quiet: require('./boots-quiet.png'),
    warden: require('./boots-warden.png'),
    patron: require('./boots-patron.png'),
    carrier: require('./boots-carrier.png'),
    shepherd: require('./boots-shepherd.png'),
    gambler: require('./boots-gambler.png'),
    lamplighter: require('./boots-lamplighter.png'),
};
