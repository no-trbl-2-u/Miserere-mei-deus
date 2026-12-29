/**
 * The advance of each letter a PAID line prints, per px of size, read from the
 * font files (`hmtx`): Uncial Antiqua for the capital runs, Rosarivo for the
 * rest. `paid-face-widths.test.ts` reads the same files and holds these to them.
 * Kerning is left out: it takes under 0.6 px off a word and moves no card's size.
 */

/** Keywords, numbers and signs (`TYPE_ROLES.chip`). */
export const CAPS_WIDTHS: Readonly<Record<string, number>> = {
    A: 0.795, B: 0.777, C: 0.736, D: 0.891, E: 0.737, F: 0.668, G: 0.838, H: 0.888, I: 0.405, J: 0.388, K: 0.806, L: 0.606, M: 1.278,
    N: 0.817, O: 0.86, P: 0.838, Q: 0.837, R: 0.768, S: 0.704, T: 0.716, U: 0.895, V: 0.796, W: 1.11, X: 0.763, Y: 0.734, Z: 0.7,
    '0': 0.798, '1': 0.396, '2': 0.699, '3': 0.726, '4': 0.669, '5': 0.714, '6': 0.753, '7': 0.576, '8': 0.763, '9': 0.735,
    '+': 0.529, '−': 0.637, '%': 0.83, '×': 0.55,
};

/** The logic words, punctuation and spaces (`TYPE_ROLES.cardRules`). */
export const SERIF_WIDTHS: Readonly<Record<string, number>> = {
    ' ': 0.307, a: 0.493, b: 0.589, c: 0.476, d: 0.604, e: 0.517, f: 0.352, g: 0.563, h: 0.625, i: 0.317, j: 0.293, k: 0.539, l: 0.299,
    m: 0.915, n: 0.631, o: 0.589, p: 0.596, q: 0.601, r: 0.423, s: 0.463, t: 0.36, u: 0.605, v: 0.496, w: 0.795, x: 0.523, y: 0.535, z: 0.501,
    A: 0.747, B: 0.681, C: 0.76, D: 0.824, E: 0.649, F: 0.631, G: 0.817, H: 0.839, I: 0.356, J: 0.353, K: 0.707, L: 0.596, M: 1.015,
    N: 0.86, O: 0.843, P: 0.657, Q: 0.843, R: 0.704, S: 0.639, T: 0.683, U: 0.829, V: 0.809, W: 1.112, X: 0.743, Y: 0.723, Z: 0.737,
    '.': 0.236, ',': 0.235, ':': 0.236, ';': 0.244, "'": 0.28, '’': 0.197, '(': 0.339, ')': 0.339, '/': 0.361, '-': 0.38, '–': 0.665,
    '+': 0.569, '=': 0.559, '×': 0.459,
};
