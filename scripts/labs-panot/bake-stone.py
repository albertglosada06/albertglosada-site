"""The stone of the tiles: a 28 cm piece of a photographed concrete wall, made to repeat.
Source: Poly Haven, "concrete_wall_007" (CC0), 8k diffuse and nor_gl, https://polyhaven.com/a/concrete_wall_007 (2.16 m across).
stone.jpg = colour divided by its slow average, 0.5 being the average, so the shader can tint it. stone-slope.jpg = its normal map,
plus the slope of the sand grains, which the scan is too coarse to hold: read from the tone, where the pits are dark.
Usage: python bake-stone.py diffuse.jpg nor_gl.jpg out-folder [x y]   (x, y = corner of the piece, in cm)"""
import os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
Image.MAX_IMAGE_PIXELS = None
GRAIN = .8
K, SPAN, OVER = 8192 / 216, 28, 4  # px per cm, piece, cross-fade
x, y = (float(v) for v in sys.argv[4:6]) if len(sys.argv) > 5 else (98, 138)
n, o = round(SPAN * K), round(OVER * K)

def piece(path):  # wraps around the picture, which repeats too
    a = np.asarray(Image.open(path).convert("RGB")); iy = (np.arange(n + o) + round(y * K)) % a.shape[0]; ix = (np.arange(n + o) + round(x * K)) % a.shape[1]
    return a[np.ix_(iy, ix)].astype(np.float32) / 255
def loop(a):  # the strip past the end fades into the start
    w = np.linspace(0, 1, o)[:, None, None]; w = w * w * (3 - 2 * w); c = np.sqrt(w * w + (1 - w) ** 2)
    for _ in range(2):
        m = a.mean((0, 1)); b = a[:n].copy(); b[:o] = ((a[:o] - m) * w + (a[n:n + o] - m) * (1 - w)) / c + m; a = b.transpose(1, 0, 2)
    return a
d = loop(piece(sys.argv[1]) ** 2.2); slow = gaussian_filter(d, (n / 9, n / 9, 0), mode="wrap")
t = d / (slow ** .8 * d.mean((0, 1)) ** .2); g = t.mean(2, keepdims=True); t = g + (t - g) * .8
s = loop(piece(sys.argv[2]) * 2 - 1); s[..., :2] -= s[..., :2].mean((0, 1))
h = gaussian_filter(np.clip(g[..., 0], .4, 1.4), 1, mode="wrap"); s[..., 0] -= (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * GRAIN; s[..., 1] += (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * GRAIN
s /= np.linalg.norm(s, axis=2, keepdims=True)
out = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(os.path.join(sys.argv[3], f), quality=q, subsampling=0)
out(t / 2, "stone.jpg", 84); out(s / 2 + .5, "stone-slope.jpg", 84)
print("tone spread", t.std().round(3), "slope spread", s[..., :2].std().round(3))
