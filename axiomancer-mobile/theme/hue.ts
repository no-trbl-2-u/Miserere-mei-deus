/**
 * Fixed colours — the hues that are the same in every theme.
 *
 * `app/`, `components/` and `state/presenters/` never write a hex literal;
 * they read a token from `AXM` (theme-driven) or from here (fixed), both
 * exported from `theme/axm.ts`. `theme/__tests__/no-hex-literals.test.ts`
 * holds that line. A hue that should follow the theme
 * moves into `ThemeSpec` (`theme/palette.ts`) as a deliberate visual change.
 *
 * This file has no imports, so modules loaded outside the app can use it
 * (the mechanics catalog export reads `components/combat/statusGlyphs.ts`).
 */
export const HUE = {
    // Neutrals
    black: '#000000',
    white: '#ffffff',
    badgeInk: '#0a0a0a',
    fallbackGrey: '#888',
    stoneGrey: '#8a8273',
    inertGrey: '#6b6257',
    deadGrey: '#3a3a3a',
    guardSteel: '#9aa0a6',

    // Screen and overlay grounds
    inkBg: '#0c0a08',
    overlayBg: '#0b0907',
    routeBg: '#0b0a08',
    rollBg: '#0a0908',
    medallionBg: '#0c0a06',
    medallionDeep: '#070509',

    // A Curse's card: black ink on bone, its painting in a dark window
    curseBone: '#fef8e2',
    curseInk: '#1c140c',

    // The card's FREE marks and the boxed amount on its PAID line
    markIvory: '#ece3cc',
    markUpgradeOnIvory: '#6e5200',
    paidPill: '#574a7d',

    // An upgraded card's gold corners, and the light that crosses them
    signGold1: '#b8944a',
    signGold2: '#86622a',
    signGold3: '#b39048',
    signGold4: '#77551f',
    signGoldLight: '#f3dfa6',

    // The spared end: the gift's panel, the light behind the gift, the face-down card and its burning edge
    sparedEdge: '#4b4168',
    sparedGround: '#0e0b14',
    sparedLight: '#2a241e',
    sparedCard: '#1b150a',
    sparedCardEdge: '#a9863a',
    sparedCardLine: '#5e4c24',
    sparedEmber: '#e58f3a',

    // The foil on a card upgraded three times: over the painting, along the frame, the rays
    foilRose: '#8a2a3a',
    foilAmber: '#a8762a',
    foilGreen: '#3f8a4a',
    foilBlue: '#2a7f9a',
    foilViolet: '#5a3fa0',
    foilPaleRose: '#e9b8c0',
    foilPaleGold: '#f6e3a8',
    foilPaleGreen: '#b8ecd0',
    foilPaleBlue: '#b9c8ff',
    foilRayViolet: '#d8c9ff',
    foilRayGold: '#fff3c4',
    foilRayTeal: '#bff0ea',

    // The gold wax of a lane's seal, dark edge to lit face, and the sign pressed in it
    waxEdge: '#4a360c',
    waxRim: '#a9812f',
    waxRing: '#825913',
    waxFace: '#c79b3e',
    waxSign: '#2b1c06',

    // Combat feedback (floaters, intents, status glyphs, outcomes)
    damageRed: '#e2543b',
    tickPurple: '#a86bdc',
    boonGreen: '#5bbf6a',
    goldAccent: '#d9b44a',
    statDownAmber: '#e08a3c',
    hexAmber: '#e08a3b',
    markGold: '#d9c66a',
    payoffGold: '#c2a14e',
    blockBlue: '#6b8eb0',
    defeatRed: '#e01f33',
    retreatBone: '#9c937f',
    guardBlue: '#6fb3e0',
    guardBlueEdge: '#6fb3e055',

    // Keyword glyphs, by what the keyword is (`state/presenters/keyword-glyph.engine.ts`)
    glyphDamage: '#f06a5e',
    glyphDefence: '#6aa8f0',
    glyphBlood: '#d13b4a',
    glyphHex: '#b39af5',
    glyphGold: '#e0bb5c',
    glyphFire: '#f39a3f',
    glyphIce: '#a9dcf5',
    glyphBone: '#b8ae98',
    glyphEmber: '#f0997b',

    // Dice identities (the owner-specified dice palette) and the die cube
    dieHeart: '#9a5fd0',
    dieBody: '#d6543f',
    dieMind: '#4f7fd6',
    dieX: '#5a5a5a',
    dieCrackedRing: '#6b3030',
    dieGreyLite: '#2b2a31',
    dieGreyDark: '#131217',
    dieGreyEdge: '#0c0b10',
    dieGreyStroke: '#6f6a5e',
    dieUnderside: '#0b0812',
    dieCrackLine: '#b85c5c',
    // The shelf the fight's dice stand on: its wood, its grain, and the light on its edges and holes.
    shelfWood: '#3c2a1b',
    shelfWoodDeep: '#2a1d13',
    shelfGrain: '#4d3824',
    shelfRim: '#6e5b38',

    // The satchel window's glass: six set colours, then a piece in no set, a
    // set piece that does not count yet, and an empty pane. Ivory text on each
    // measures 5.8:1 or better.
    glassRed: '#6b1a20',
    glassOchre: '#664611',
    glassJade: '#1c5a50',
    glassUltramarine: '#1f3a6e',
    glassViolet: '#4a2a5e',
    glassRose: '#6e2f52',
    glassClear: '#4b5160',
    glassDark: '#2a1316',
    glassEmpty: '#111116',

    // Rarity
    rareViolet: '#9a6ad6',
    rarityBlue: '#3b7fd4',

    // Hazard minigame (board, dice, cards, route select)
    hzAcid: '#86a821',
    hzAcidDim: '#566612',
    hzStone: '#15120f',
    hzStoneHi: '#221d18',
    hzRed: '#c0152a',
    hzRedDark: '#6e0c18',
    hzRedLite: '#e2455a',
    hzRedBg: '#1a0808',
    hzBlue: '#5b86c4',
    hzBlueDark: '#34527a',
    hzBlueLite: '#8fb0dd',
    hzBlueBg: '#0b1018',
    hzPurple: '#8a57bd',
    hzPurpleDark: '#522f78',
    hzPurpleLite: '#b083e0',
    hzPurpleDeep: '#160a26',
    hzGoldDim: '#6e5a28',
    hzGoldLite: '#ddc372',
    hzGoldBg: '#16130a',
    hzHex: '#0c0c0e',
    hzHexDark: '#040405',
    hzHexLite: '#cdbede',
    hzHexDieLite: '#15141a',
    hzHexDieDark: '#060608',
    hzPassage: '#9e7d2a',
    hzForceInk: '#8e1020',
    hzEscapeInk: '#2c4f7a',
    hzCleanseFill: '#1c1a14',
    hzBloodFill: '#160606',
    hzCardPaper: '#d8cdb4',
    hzCardInk: '#241f17',
    hzCardInk2: '#5d5344',
    hzCardEdge: '#8d8268',
    hzRouteSafeBg: '#17150f',
    hzRouteRiskBg: '#12110b',
    hzRouteSafeFailEdge: '#7a3a3a',
    hzRouteSafeFailText: '#a85a5a',

    // The lamps along the way to an errand: a flame, the halo round it, and the
    // wider glow behind the place they lead to.
    lampFlame: '#fff0b8',
    lampHalo: '#ffcf5a73',
    lampGlow: '#ffcf5a3d',

    // The smith's bench: its planks, a die's place on it, the grain between
    benchWood: '#2b1a10',
    benchPlace: '#1a100a',
    benchGrain: '#46301d',

    // The hazard road: its ground, then steps (red), lamps (blue), and the gold
    // and amber a held half shows them in.
    roadGround: '#0d0b09',
    roadNight: '#0b0a09',
    roadFar: '#23211d',
    roadNear: '#1e1a15',
    roadEdgeFar: '#8f8778',
    roadEdgeNear: '#6d6250',
    roadCobble: '#5d584e',
    roadLightCore: '#f3dfae',
    roadLightHalo: '#caa65c',
    roadFogCore: '#a4a7aa',
    roadFogMid: '#777a7e',
    roadFogEdge: '#5a5c60',
    roadStep: '#e8604f',
    roadStepEdge: '#3d0f09',
    roadStepMark: '#e9dcc0',
    roadLamp: '#a9c8f0',
    roadLampBody: '#4f7fc0',
    roadLampPane: '#dbeaff',
    roadLampGlow: '#cfe2ff',
    roadLampOut: '#8b8f98',
    roadLampOutBody: '#1a1612',
    roadPostEdge: '#120d08',
    roadPost: '#6d5a42',
    roadGain: '#ffd76a',
    roadLoss: '#f0a93c',
    roadMet: '#ffe9a8',

    // The hazard's two-column hand: a paper per card colour, and the post the
    // dice stand in.
    hzPaperRed: '#ecc9b6',
    hzPaperBlue: '#d3d9da',
    hzPaperPurple: '#dcd3cf',
    hzPaperGold: '#e6d9ae',
    hzNameInk: '#fff6e4',
    hzPlate: '#1b150b',
    hzRingDark: '#2b1a05',
    hzPost: '#4a3420',
    hzPostSlot: '#0d0906',
    hzPostSlotEdge: '#5e4a2c',
    hzBack: '#2b2016',
    hzBackEdge: '#a08a66',
    hzBackLine: '#6b5a42',

    // Danger-card scene art
    artStone: '#1d1813',
    artSmoke: '#2a231b',
    artWater: '#0f1416',
    artWaterLine: '#27353a',
    artMoss: '#10150f',

    // Ink on vellum (the parchment kit pieces): each measures 4.5:1 or more
    // on the darkest parchment tone, `vellumShadow`.
    vellumInk: '#2b1f14',
    vellumInkSoft: '#4a3624',
    vellumOxblood: '#6e1a10',
    vellumVitaeRed: '#8a2418',
    vellumShadow: '#c0a47d',
    // The Spoils' two outcome inks: boonGreen and tickPurple darkened to read.
    vellumVictory: '#16401c',
    vellumMercy: '#3a2557',
    // The vellum looks' quiet ink (UK1e).
} as const;
