/** The words on the Conviction box while a card is in the air, and after. */
export const SCRAP_BOX_COPY = {
    here: 'SCRAP HERE',
    /** How many more scraps pay 1 Conviction this turn. */
    left: (n: number) => `${n} left`,
    /** The next scrap brings the top discard back instead of paying. */
    trades: 'trades',
    /** Rises when a scrap has paid. */
    paid: '+1',
    paidA11y: '+1 Conviction',
} as const;
