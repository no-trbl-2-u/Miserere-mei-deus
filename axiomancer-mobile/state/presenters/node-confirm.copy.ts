/**
 * The map node panel's lines that weigh a place against the player: the purse
 * (Phase TQ1), on the node kinds that can charge shillings, so a broke player
 * reads it before the walk; and the warning at the door of a boss above the
 * player's level.
 */

/** The purse, as the panel prints it. */
export function nodePurseLine(purse: number): string {
    return `PURSE ${purse} SHILLINGS`;
}

/** Added to the purse line at the anvil when the purse cannot pay for any work. */
export function anvilShortLine(cheapestWork: number): string {
    return ` · the smith's cheapest work costs ${cheapestWork} SHILLINGS`;
}

/** The warning at the door of a boss above the player's level. It names no one. */
export function bossDoorLine(playerLevel: number, foeLevel: number): string {
    return `You are level ${playerLevel}. What waits here is level ${foeLevel}, and there is no leaving once it begins.`;
}
