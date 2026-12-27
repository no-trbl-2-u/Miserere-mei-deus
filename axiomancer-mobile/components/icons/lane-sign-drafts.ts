/**
 * The lane signs drawn for this game: a dove, a shield, a drop, a flame and a
 * candle. All five are DRAFTS, original paths and no library's art, until T
 * picks or draws others. A picked sign is a new row here (or any other registry
 * icon) and its name in `LANE_SIGNS` (`lane-signs.ts`), the one table that says
 * which lane wears which.
 *
 * Each is one shape in one ink, in the registry's own 512 grid. They must stay
 * apart by shape alone at the smallest size a sign is drawn:
 * `__tests__/lane-signs.test.ts` measures it.
 */

export const LANE_SIGN_DRAFTS = {
    'lane-dove': {
        label: 'Dove',
        source: 'miserere/lane-dove',
        viewBox: '0 0 512 512',
        ds: [
            'M492 196L430 172C416 138 372 130 344 152C330 164 322 184 318 204C300 150 262 84 196 36C176 116 190 190 226 244C160 228 84 224 20 256C48 300 92 322 140 326C128 350 116 364 100 376C176 424 262 430 324 396C388 360 424 300 432 236Z',
        ],
    },
    'lane-shield': {
        label: 'Shield',
        source: 'miserere/lane-shield',
        viewBox: '0 0 512 512',
        ds: [
            'M256 44C300 72 352 90 416 94V262C416 354 348 426 256 472C164 426 96 354 96 262V94C160 90 212 72 256 44Z',
        ],
    },
    'lane-drop': {
        label: 'Drop',
        source: 'miserere/lane-drop',
        viewBox: '0 0 512 512',
        ds: [
            'M256 36C292 108 404 220 404 326C404 410 338 476 256 476C174 476 108 410 108 326C108 220 220 108 256 36Z',
        ],
    },
    'lane-flame': {
        label: 'Flame',
        source: 'miserere/lane-flame',
        viewBox: '0 0 512 512',
        ds: [
            'M286 24C296 124 424 186 424 326C424 422 350 488 256 488C162 488 88 422 88 326C88 258 116 204 158 158C162 200 180 224 208 236C194 156 224 76 286 24ZM264 288C244 328 200 352 200 398C200 432 226 452 258 452C290 452 316 432 316 398C316 352 286 328 264 288Z',
        ],
    },
    'lane-candle': {
        label: 'Candle',
        source: 'miserere/lane-candle',
        viewBox: '0 0 512 512',
        ds: [
            'M256 24C286 68 304 92 304 120C304 148 282 168 256 168C230 168 208 148 208 120C208 92 226 68 256 24Z',
            'M190 200H322V396H436L396 472H116L76 396H190Z',
        ],
    },
} as const satisfies Record<string, {
    readonly label: string;
    /** Not a game-icons.net mark: drawn in this repository, owed to nobody. */
    readonly source: string;
    readonly viewBox: string;
    readonly ds: readonly string[];
}>;

export type LaneSignDraftName = keyof typeof LANE_SIGN_DRAFTS;
