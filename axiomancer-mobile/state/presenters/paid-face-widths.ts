/**
 * The advance of each letter a PAID line prints, per px of size, read from the
 * font files (`hmtx`): Grenze semibold for the capital runs, Grenze regular for
 * the rest. `paid-face-widths.test.ts` reads the same files and holds these to them.
 * Kerning is left out: it takes under 0.6 px off a word and moves no card's size.
 */

/** Keywords, numbers and signs (`TYPE_ROLES.chip`). */
export const CAPS_WIDTHS: Readonly<Record<string, number>> = {
    A: 0.611, B: 0.544, C: 0.472, D: 0.59, E: 0.508, F: 0.474, G: 0.56, H: 0.65, I: 0.328, J: 0.318, K: 0.59, L: 0.485, M: 0.815,
    N: 0.626, O: 0.573, P: 0.534, Q: 0.574, R: 0.567, S: 0.45, T: 0.523, U: 0.627, V: 0.592, W: 0.88, X: 0.59, Y: 0.549, Z: 0.493,
    '0': 0.51, '1': 0.382, '2': 0.453, '3': 0.413, '4': 0.49, '5': 0.407, '6': 0.465, '7': 0.439, '8': 0.461, '9': 0.465,
    '+': 0.614, '−': 0.608, '%': 0.902, '×': 0.525,
};

/** The logic words, punctuation and spaces (`TYPE_ROLES.cardRules`). */
export const SERIF_WIDTHS: Readonly<Record<string, number>> = {
    ' ': 0.159, a: 0.448, b: 0.447, c: 0.344, d: 0.451, e: 0.405, f: 0.261, g: 0.428, h: 0.474, i: 0.228, j: 0.219, k: 0.438, l: 0.229,
    m: 0.689, n: 0.474, o: 0.453, p: 0.45, q: 0.442, r: 0.31, s: 0.363, t: 0.28, u: 0.465, v: 0.402, w: 0.62, x: 0.409, y: 0.405, z: 0.393,
    A: 0.575, B: 0.511, C: 0.456, D: 0.574, E: 0.475, F: 0.443, G: 0.534, H: 0.621, I: 0.306, J: 0.301, K: 0.538, L: 0.46, M: 0.789,
    N: 0.597, O: 0.548, P: 0.503, Q: 0.55, R: 0.527, S: 0.441, T: 0.479, U: 0.597, V: 0.552, W: 0.815, X: 0.528, Y: 0.519, Z: 0.477,
    '.': 0.195, ',': 0.218, ':': 0.196, ';': 0.196, "'": 0.157, '’': 0.218, '(': 0.247, ')': 0.247, '/': 0.355, '-': 0.328, '–': 0.475,
    '+': 0.629, '=': 0.599, '×': 0.505,
};
