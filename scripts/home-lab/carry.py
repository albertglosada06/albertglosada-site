"""Gives the tall picture of Panot ("Phone" on /lab) the drawing of the wide one, tile by tile, in dist/home-lab-panot.json.
Usage: python3 carry.py panot.webp panot-phone.webp dist/home-lab-panot.json   (after lines.py, before spread.py; needs numpy and Pillow)
The wide drawing in the file is within 1px of the stone. Its last tile was moved down 2.25px by hand on 27 Dec 2026."""
import json, sys
import numpy as np
from PIL import Image, ImageFilter

TILES = 9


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


def carry(first, file, drawing):
    """The same stones are in the second picture, a little smaller and somewhere else: each one is found by its photo
    (Lucas-Kanade, coarse to fine) and takes its drawing along. Laying the phone's own drawing over it left the last row
    3px too high, because that page sees its last row from another height (Albert, 27 Dec 2026)."""
    pictures = [Image.open(f).convert("L") for f in (first, file)]
    sizes = np.array(pictures[1].size)
    traced = []
    for delay, path in drawing["lines"]:
        p = np.array([list(map(float, q.split())) for q in path[1:].split("L")])
        if len(traced) < TILES and delay == len(traced) * 45 and np.allclose(p[0], p[-1]):
            traced.append([])
        traced[-1].append((delay, p))
    found = boxes(np.array(Image.open(file).convert("RGB")).astype(int))
    assert len(found) == len(traced) == TILES, (len(found), len(traced))

    def at(a, x, y):
        x, y = x.clip(0, a.shape[1] - 2), y.clip(0, a.shape[0] - 2)
        i, j = x.astype(int), y.astype(int)
        u, v = x - i, y - j
        return a[j, i] * (1 - u) * (1 - v) + a[j, i + 1] * u * (1 - v) + a[j + 1, i] * (1 - u) * v + a[j + 1, i + 1] * u * v

    levels = []
    for blur in (6, 3, 1.5, .8):
        a, b = (np.array(im.filter(ImageFilter.GaussianBlur(blur))).astype(float) for im in pictures)
        levels.append((a, b, *np.gradient(b)))
    lines = []
    for t, b in zip(traced, found):
        rim = np.concatenate([p for _, p in t[:2]])
        lo, hi = rim.min(0), rim.max(0)
        mid = (lo + hi) / 2
        x, y = (v.ravel() for v in np.meshgrid(np.arange(lo[0] - 4, hi[0] + 4) - mid[0], np.arange(lo[1] - 4, hi[1] + 4) - mid[1]))
        k = (b[2] - b[0]) / (hi[0] - lo[0])
        m = np.array([[k, 0, (b[0] + b[2]) / 2], [0, k, (b[1] + b[3]) / 2]])
        for a, c, gy, gx in levels:
            want = at(a, x + mid[0], y + mid[1])
            for _ in range(60):
                u, v = m[:, :2] @ np.array([x, y]) + m[:, 2:]
                seen, ix, iy = at(c, u, v), at(gx, u, v), at(gy, u, v)
                e = (want - want.mean()) * seen.std() / want.std() + seen.mean() - seen
                w = (1 / (1 + (e / 12) ** 2)) ** .5
                step = np.linalg.lstsq(np.stack([ix * x, ix * y, ix, iy * x, iy * y, iy], 1) * w[:, None], e * w, rcond=None)[0]
                m += step.reshape(2, 3)
                if abs(step[[2, 5]]).max() < .003:
                    break
        assert np.corrcoef(want, seen)[0, 1] > .98, "a stone was not found"
        for delay, p in t:
            q = np.round((p - mid) @ m[:, :2].T + m[:, 2], 1)
            q = [v for i, v in enumerate(q) if i == 0 or (v != q[i - 1]).any()]
            lines.append([delay, "M" + "L".join(f"{u:g} {v:g}" for u, v in q)])
    return {"size": sizes.tolist(), "ground": drawing["ground"], "lines": lines}


wide, phone, target = sys.argv[1:]
d = json.load(open(target))
d["panot-phone"] = carry(wide, phone, d["panot"])
json.dump(d, open(target, "w"), separators=(",", ":"))
