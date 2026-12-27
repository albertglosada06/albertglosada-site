"""Lays the drawings of trace.js over the two pictures of Panot's row on /lab, tile by tile, and writes dist/home-lab-panot.json.
Usage: python3 lines.py TRACEDIR panot.webp panot-phone.webp dist/home-lab-panot.json   (needs numpy and Pillow)
Then run carry.py, which gives the phone picture the wide drawing, and spread.py.
Run it again if the pictures on the Lab page change: until then the section shows the new picture without the drawing.
TRACEDIR also gets check-*.png, the lines in red over each picture."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

TILES = 9
folder, wide, phone, target = sys.argv[1:]


def tiles(name):
    """One list of (delay, points) per tile. A tile starts with its outline, 45 ms after the one before."""
    out = []
    for d, delay in json.load(open(f"{folder}/trace-{name}.json")):
        p = np.array([list(map(float, q.split())) for q in d[1:].split("L")])
        if len(out) < TILES and delay == len(out) * 45 and np.allclose(p[0], p[-1]):
            out.append([])
        out[-1].append((delay, p))
    return out


def boxes(a):
    """Where the stones are in the picture, in reading order."""
    m = abs(a - a[3, a.shape[1] // 2]).sum(2) > 70
    s = 6
    h, w = m.shape[0] // s, m.shape[1] // s
    c = m[:h * s, :w * s].reshape(h, s, w, s).any((1, 3))
    out = []
    for y, x in np.argwhere(c):
        if not c[y, x]:
            continue
        todo, cells = [(y, x)], []
        c[y, x] = False
        while todo:
            q = todo.pop()
            cells.append(q)
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    r = (q[0] + dy, q[1] + dx)
                    if 0 <= r[0] < h and 0 <= r[1] < w and c[r]:
                        c[r] = False
                        todo.append(r)
        if len(cells) > 200:
            cells = np.array(cells)
            y0, x0 = cells.min(0) * s
            y1, x1 = (cells.max(0) + 1) * s
            out.append((x0, y0, x1, y1))
    out.sort(key=lambda b: b[3])
    rows = [[out[0]]]
    for b in out[1:]:
        rows[-1].append(b) if b[3] - rows[-1][-1][3] < 60 else rows.append([b])
    return [b for row in rows for b in sorted(row)]


def points(p, step=.4):
    out = []
    for a, b in zip(p[:-1], p[1:]):
        k = max(1, int(np.hypot(*(b - a)) / step))
        out.append(a + (b - a) * np.arange(k)[:, None] / k)
    return np.concatenate(out)


def fit(name, file):
    im = Image.open(file).convert("RGB")
    a = np.array(im).astype(int)
    gy, gx = np.gradient(np.array(im.convert("L").filter(ImageFilter.GaussianBlur(1))).astype(float))
    edges = np.minimum(np.hypot(gx, gy), 25)
    found, traced = boxes(a), tiles(name)
    assert len(found) == len(traced) == TILES, (len(found), len(traced))
    cloud = [np.concatenate([points(q) for _, q in t]) for t in traced]
    rim = [np.concatenate([points(q) for _, q in t[:2]]) for t in traced]  # the outline and the edge below: they decide as much as all the rest
    guess = np.median([(b[2] - b[0]) / np.ptp(p[:, 0]) for b, p in zip(found, cloud)])

    def light(p, scale, at):
        q = np.rint(p * scale + at).astype(int)
        return edges[q[:, 1].clip(0, a.shape[0] - 1), q[:, 0].clip(0, a.shape[1] - 1)].mean()

    def score(p, r, scale, at):
        return light(p, scale, at) + light(r, scale, at)

    best = None  # one scale for the picture, one place for each tile: where the lines fall on the most relief
    for scale in np.arange(guess * .94, guess * .99, guess * .002):  # the boxes include some shadow, so a little under the guess
        base = [np.array([(b[0] + b[2]) / 2, b[3]]) - np.array([(p[:, 0].min() + p[:, 0].max()) / 2, p[:, 1].max()]) * scale for p, b in zip(cloud, found)]
        rough = [max((score(p[::6], r[::3], scale, c + [x, y]), x, y) for x in range(-10, 11, 2) for y in range(-16, 9, 2)) for p, r, c in zip(cloud, rim, base)]
        _, mx, my = np.median(rough, 0)  # the tiles are all seen alike: stripes or a cross alone could slide along themselves
        near = np.arange(-4, 4.5, .5)
        fine = [max((score(p, r, scale, c + [mx + x, my + y]), mx + x, my + y) for x in near for y in near) for p, r, c in zip(cloud, rim, base)]
        total = sum(f[0] for f in fine)
        if best is None or total > best[0]:
            best = (total, scale, [c + [x, y] for c, (_, x, y) in zip(base, fine)])
    _, scale, places = best
    check, lines = im.copy(), []
    draw = ImageDraw.Draw(check)
    for t, at in zip(traced, places):
        for delay, q in t:
            q = np.round(q * scale + at, 1)
            draw.line([tuple(map(int, v)) for v in q], fill=(255, 0, 0))
            q = [v for i, v in enumerate(q) if i == 0 or (v != q[i - 1]).any()]
            lines.append([round(delay), "M" + "L".join(f"{x:g} {y:g}" for x, y in q)])
    check.save(f"{folder}/check-{name}.png")
    edge = np.concatenate([a[2], a[-3], a[:, 2], a[:, -3]])
    return {"size": im.size, "ground": "rgb(%d,%d,%d)" % tuple(np.median(edge, 0)), "lines": lines}


json.dump({"panot": fit("panot", wide), "panot-phone": fit("panot-phone", phone)}, open(target, "w"), separators=(",", ":"))
