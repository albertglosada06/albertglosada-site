"""Height map of Gaudí's hexagonal panot, from the line work of Escofet's own plan (PANOT-GAUDI_2D.pdf, 28.9 x 25 x 4.65 cm).
The plan gives the exact drawing in two dimensions (gaudi-plan.json: 83 lines and 185 beads). It gives no section, so the height
of each line is read from photographs of the tile: round cords on the starfish, thin ribs on the alga, waves on the ammonite.
Usage: python bake-gaudi.py out.png   (numpy, scipy, pillow)"""
import json, math, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

art = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "gaudi-plan.json")))
N, SPAN, PX, C = 1024, 28.868, 1276 / 25, (773, 667)  # output size, cm across, plan units per cm, centre of the plan
A = math.radians(30)  # the plan has flat top and bottom, the pavement corners up: the ammonite goes to the top corner
v = (np.arange(N) + .5) / N * SPAN - SPAN / 2
X, Y = np.meshgrid(v, v)  # cm, y down
def place(p):  # plan -> cm, turned
    x, y = (p[0] - C[0]) / PX, (p[1] - C[1]) / PX
    return x * math.cos(A) + y * math.sin(A), -x * math.sin(A) + y * math.cos(A)

THICK = {61, 62, 64, 69, 70}
MID = {25, 40, 9, 10, 11, 12, 38, 52, 53, 54, 60, 63, 68, 72}
SHELL = [0, 1, 2, 3, 4, 5, 6, 7, 8]; RINGS = [78, 80, 76, 77]
SKIP = set(SHELL) | set(RINGS) | {79, 82}

H = np.zeros((N, N)); K = N / SPAN
def cords(ids, high, core, skirt):
    seed = np.ones((N, N), bool); w = np.zeros((N, N))
    for i in ids:
        pts = np.array([place(p) for p in art["lines"][i]]); d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
        s = np.arange(0, d[-1], .012); x = np.interp(s, d, pts[:, 0]); y = np.interp(s, d, pts[:, 1])
        end = np.minimum(s, d[-1] - s); t = np.clip(end / min(1.2, d[-1] * .4), 0, 1); t = .35 + .65 * t * t * (3 - 2 * t)
        a = np.clip(((x + SPAN / 2) * K).astype(int), 0, N - 1); b = np.clip(((y + SPAN / 2) * K).astype(int), 0, N - 1)
        seed[b, a] = False; w[b, a] = np.maximum(w[b, a], t)
    dist, (iy, ix) = distance_transform_edt(seed, return_indices=True); dist /= K
    m = gaussian_filter(w[iy, ix], 7)
    return high * m * (.68 * np.exp(-(dist / core) ** 2) + .32 * np.exp(-(dist / skirt) ** 2))
thin = [i for i in range(len(art["lines"])) if i not in SKIP | THICK | MID]
H = np.maximum.reduce([cords(thin, .11, .13, .42), cords(sorted(MID), .15, .17, .6), cords(sorted(THICK), .21, .27, .6)])

# beads: low domes
for x, y, r in art["dots"]:
    x, y = place((x, y)); r = r / PX * 1.12; q = ((X - x) ** 2 + (Y - y) ** 2) / r ** 2
    H = np.maximum(H, np.where(q < 1, min(.15, r * .55) * np.sqrt(np.clip(1 - q, 0, 1)), 0))

# ammonite: ribs that overlap like shingles, crossed by the waves of the spiral, all from one corner of the tile
V = place((1143, 29)); R = np.hypot(X - V[0], Y - V[1]); T = np.arctan2(Y - V[1], X - V[0])
def polar(i):
    p = np.array([place(q) for q in art["lines"][i]]); return np.hypot(p[:, 0] - V[0], p[:, 1] - V[1]), np.arctan2(p[:, 1] - V[1], p[:, 0] - V[0])
lines = []
for i in SHELL:
    r, t = polar(i); o = np.argsort(r); lines.append((np.interp(R, r[o], t[o]), r.max()))
lines.sort(key=lambda l: l[0][int(N * .3), N // 2])
gap = .4; first, last = lines[0], lines[-1]
lines = [(first[0] - gap, first[1])] + lines + [(last[0] + gap, last[1])]
rib = np.zeros((N, N)); reach = np.zeros((N, N))
for (a, ra), (b, rb) in zip(lines, lines[1:]):
    f = (T - a) / np.maximum(b - a, 1e-3); on = (f >= 0) & (f < 1)
    rib = np.where(on, np.sin(np.clip(f, 0, 1) * math.pi * .62 + .08) * .9 + .1 * f, rib); reach = np.where(on, ra + (rb - ra) * f, reach)
rings = []
for i in RINGS:
    r, t = polar(i); o = np.argsort(t); rings.append(np.interp(T, t[o], r[o]))
rings = np.array(rings); step = (rings[-1] - rings[0]) / 3; phase = np.where(R < rings[0], 1 - (rings[0] - R) / step, 0)
for k in range(3): phase = np.where((R >= rings[k]) & (R < rings[k + 1]), k + 1 + (R - rings[k]) / (rings[k + 1] - rings[k]), phase)
phase = np.where(R >= rings[3], 4 + (R - rings[3]) / step, phase)
smooth = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
fade = smooth((reach + .5 - R) / 1.8) * smooth(R / 2.2)
wave = .5 + .5 * np.cos(2 * math.pi * phase)
shell = fade * (.09 * rib * smooth(R / 5 + .25) + .17 * wave * (.75 + .25 * rib))
H = np.maximum(H, gaussian_filter(shell, 1.1)) + .25 * np.minimum(H, shell)
H = gaussian_filter(H, .8)
print("relief", round(float(H.max()), 3), "cm")
Image.fromarray(np.round(H / H.max() * 255).astype(np.uint8)).save(sys.argv[1])
