"""Opens the three columns of Panot's tall picture (the one captioned "Phone" on /lab) to fill the wider frame of the home band.
The stones keep their size, so they stay at 2x; only plain ground is added between them. Its drawing is moved with them.
Usage: python3 spread.py panot-phone.webp dist/panot-phone-wide.webp dist/home-lab-panot.json   (needs numpy and Pillow)"""
import json, os, re, sys
import numpy as np
from PIL import Image

source, target, drawings = sys.argv[1:]
WIDTH = 1752  # 876px at 2x, the frame at its widest
CUTS = [0, 460, 886, 1368]  # nothing but ground there

a = np.asarray(Image.open(source).convert("RGB"))
add = (WIDTH - a.shape[1]) // 4
ground = np.full((a.shape[0], add, 3), (245, 245, 242), a.dtype)
parts = [ground]
for x0, x1 in zip(CUTS, CUTS[1:]):
    parts += [a[:, x0:x1], ground]
Image.fromarray(np.concatenate(parts, 1)).save(target, quality=92, method=6)

d = json.load(open(drawings))
def move(path):
    p = [tuple(map(float, q.split())) for q in re.split("[ML]", path) if q.strip()]
    column = sum(np.mean([x for x, _ in p]) > c for c in CUTS[1:3])
    return "M" + "L".join(f"{round(x + add * (column + 1), 1):g} {y:g}" for x, y in p)
old = d["panot-phone"]
d[os.path.splitext(os.path.basename(target))[0]] = {"size": [WIDTH, a.shape[0]], "ground": old["ground"], "lines": [[t, move(p)] for t, p in old["lines"]]}
json.dump(d, open(drawings, "w"), separators=(",", ":"))
