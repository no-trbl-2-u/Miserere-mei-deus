/**
 * Compact the FREE value to what sits INSIDE the glyph — its intensity (the
 * effect owns the duration): "i1 d1" → "1", "3 rounds" → "3r", "2" → "2",
 * "×4 · 3t" → "×4", "+24% · 1t" → "24%" (a percent keeps its unit). The pill never
 * prints a leading "+"; a "-" stays ("-2" → "-2").
 *
 * Input: the face's raw FREE value (or its hero line), or null.
 * Output: a WHOLE value, never a fragment — '' when nothing whole fits.
 *
 * The ×N intensity has its own branch, and the last resort keeps a whole
 * short token or prints nothing — never a mid-word slice (the glyph still
 * carries the read; the inspect overlay carries the full truth).
 */
export function compactFree(v: string | null): string {
    if (!v) return '';
    const s = v.trim();
    const im = s.match(/i(\d+)/i);
    if (im) return im[1]!;
    const rm = s.match(/^(\d+)\s*rounds?$/i);
    if (rm) return `${rm[1]}r`;
    // The presenter's applyEffect rail: '×4 · 3t', '×1 (enemy)', '×4 · 3t +'.
    const xm = s.match(/×\s*(\d+)/);
    if (xm) return `×${xm[1]}`;
    const neg = s.match(/^[-−–]\s*(\d+)(%?)/);
    if (neg) return `-${neg[1]}${neg[2]}`;
    const nm = s.match(/^\+?(\d+)(%?)/);
    if (nm) return `${nm[1]}${nm[2]}`;
    const head = s.split(/\s+/)[0];
    return head.length <= 3 ? head : '';
}
