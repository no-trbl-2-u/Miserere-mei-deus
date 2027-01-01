"""Recolour the Broken slate pieces by brightness: same drawing, new stone.

Run from this directory. Each stone is (darkest bevel, face, light edge).

    python3 recolor.py               rebuild every cut/slate/<stone>/ from cut/
    python3 recolor.py --kinds       only the Old colors map markers the art branch had no cut of
    python3 recolor.py --app <dir>   write the app's four sets to <dir>/<stone>/ from cut/
"""
import os, shutil, sys
import numpy as np
from PIL import Image

STONES = {
    'paper': ('#171b21', '#3d4652', '#7c8794'),
    'old': ('#1c140d', '#4a3a2a', '#b08d56'),
    'sea': ('#0e1a29', '#2a4662', '#6f94b4'),
    'pale': ('#75694f', '#cdc1a6', '#f3ead2'),
}
# Old colors keeps the colour each map node wears today: one marker per hue.
MARKERS = {'gold': '#dcb04a', 'blood': '#e05a45', 'rust': '#c36431', 'heal': '#8fa855', 'bone': '#9c937f', 'parchment': '#ece0c8', 'loot': '#7e6330'}
KIND_MARKERS = {'elite': '#7e342a', 'story': '#9a6aa8', 'travel': '#6f8fb8', 'start': '#525f33', 'waypoint': '#433e38'}
PIECES = ['k1-panel', 'k2-tag', 'k3-card', 'k4-bar', 'k5-marker']
# A marker is never drawn above 66 points, so 200 px is enough at three pixels a point.
APP_MARKER_PX = 200


def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def mix(h, w, t):
    return '#%02x%02x%02x' % tuple((rgb(h) * (1 - t) + rgb(w) * t).astype(int))


def paint(src, dst, dark, face, edge):
    a = np.asarray(Image.open(f'cut/{src}.webp').convert('RGBA')).astype(float)
    l = a[..., :3] @ [.299, .587, .114]
    xs = [0, 14, 20, 49.5, 98, 150]
    c = [np.zeros(3), np.array([7, 7, 8.]), rgb(dark), rgb(face), rgb(edge), np.minimum(rgb(edge) * 1.12, 255)]
    o = np.dstack([np.interp(l, xs, [k[i] for k in c]) for i in range(3)] + [a[..., 3]])
    if src == 'k3-card':  # the picture window stays near black on every stone
        h, w = l.shape
        y, x = np.mgrid[0:h, 0:w]
        m = (l < 32) & (x > w * .125) & (x < w * .87) & (y > h * .185) & (y < h * .72)
        o[m, :3] = np.clip(l[m] * .7, 0, 16)[:, None]
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    Image.fromarray(o.round().astype(np.uint8), 'RGBA').save(dst, quality=90, method=6)


def markers(hues):
    for name, h in hues.items():
        paint('k5-marker', f'cut/slate/old/marker-{name}.webp', mix(h, '#000000', .6), h, mix(h, '#ffffff', .4))


def app(out):
    """Wide pieces go over byte for byte; markers are resized. `old` takes its own gold and its map markers."""
    def marker(src, dst):
        Image.open(src).convert('RGBA').resize((APP_MARKER_PX, APP_MARKER_PX - 1), Image.LANCZOS).save(dst, quality=90, method=6)

    for stone in STONES:
        home = f'{out}/{stone}'
        os.makedirs(home, exist_ok=True)
        for piece in PIECES[:-1]:
            shutil.copyfile(f'cut/slate/{stone}/{piece}.webp', f'{home}/{piece}.webp')
        marker(f'cut/slate/{stone}/k5-marker.webp', f'{home}/k5-marker.webp')
        gold = 'cut/slate/old/marker-gold.webp' if stone == 'old' else 'cut/k5-marker-gold.webp'
        marker(gold, f'{home}/k5-marker-gold.webp')
    for name in [*MARKERS, *KIND_MARKERS]:
        if name != 'gold':
            marker(f'cut/slate/old/marker-{name}.webp', f'{out}/old/marker-{name}.webp')


if __name__ == '__main__':
    if sys.argv[1:2] == ['--app']:
        app(sys.argv[2])
    elif sys.argv[1:] == ['--kinds']:
        markers(KIND_MARKERS)
    elif not sys.argv[1:]:
        for name, stone in STONES.items():
            for piece in PIECES:
                paint(piece, f'cut/slate/{name}/{piece}.webp', *stone)
        markers({**MARKERS, **KIND_MARKERS})
    else:
        sys.exit(__doc__)
