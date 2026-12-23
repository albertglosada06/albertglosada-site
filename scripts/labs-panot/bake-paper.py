"""The sheet of "About this project": paper.webp, a fine grain with a few fibres that repeats (256 css px at 2x), and
emboss.webp, the flower of 1907 pressed into the paper without ink. Same measures as the flower in relief.js.
Both hold only black or white with alpha, so the paper keeps the colour of the page. Usage: python bake-paper.py out-folder"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter
out = sys.argv[1]; rnd = np.random.default_rng(1907)

n = 512; f = np.hypot(np.fft.fftfreq(n)[:, None], np.fft.fftfreq(n)[None])
def noise(size):  # soft noise that wraps around
    a = np.fft.ifft2(np.fft.fft2(rnd.standard_normal((n, n))) * np.exp(-2 * (np.pi * f * size) ** 2)).real
    return a / a.std()
hair = Image.new("L", (n * 3, n * 3)); d = ImageDraw.Draw(hair)
for _ in range(70):
    x, y, a, bend = rnd.uniform(0, n), rnd.uniform(0, n), rnd.uniform(0, 6.3), rnd.uniform(-.09, .09); p = []
    for _ in range(int(rnd.uniform(8, 26))): p.append((x, y)); x += 2.4 * np.cos(a); y += 2.4 * np.sin(a); a += bend
    for i in range(3):
        for j in range(3): d.line([(u + i * n, v + j * n) for u, v in p], fill=int(rnd.uniform(90, 200)))
hair = np.asarray(hair.filter(ImageFilter.GaussianBlur(.7)), float)[n:2 * n, n:2 * n] / 255
grain = .016 + .0085 * noise(.75) + .0022 * noise(2) + .03 * hair
paper = np.zeros((n, n, 4), np.uint8); paper[..., 3] = np.clip(grain, 0, .12) * 255 + rnd.uniform(0, 1, (n, n))
Image.fromarray(paper).save(os.path.join(out, "paper.webp"), lossless=True)

m, span = 432, 14.6; c = (np.arange(m) + .5) / m * span - span / 2; X, Y = np.meshgrid(c, c)  # cm
disc = 3.02 - np.hypot(X, Y); petals = np.max([2.9 - np.hypot(X - 3.29 * a, Y - 3.29 * b) for a in (1, -1) for b in (1, -1)], 0)
inside = np.maximum(disc - .3, np.minimum(petals, -disc - .3)); h = np.clip(inside / .42 + .5, 0, 1); h = h * h * (3 - 2 * h)
gy, gx = np.gradient(h, span / m); lit = gaussian_filter(gx * .55 + gy * .83, 1.6)
lit = lit / np.abs(lit).max()  # light from above and the left: >0 faces it
e = np.zeros((m, m, 4), np.uint8); e[..., :3] = np.where(lit > 0, 255, 0)[..., None]; e[..., 3] = np.where(lit > 0, lit * 235, -lit * 46)
Image.fromarray(e).save(os.path.join(out, "emboss.webp"), lossless=True)
