"""The nine tiles of the share picture, three by three. Usage: python share-tiles.py cover.png caps.json nine.jpg
cover.png = the grid at 1500x1000 and 2x without its words; caps.json = [x, y, width, height] of each tile's button, in css px.
The hexagons are larger than the squares in reality; here they take the height of a square, so rows and columns stay clean (Albert, 23 Dec)."""
import json, sys
from PIL import Image, ImageChops
cover, caps = Image.open(sys.argv[1]).convert("RGB"), json.load(open(sys.argv[2]))
SIDE, GAP, EDGE = 296, 72, 114  # px of the final picture, at 2x: a tile, the air between two, the margin
size = 2 * EDGE + 3 * SIDE + 2 * GAP; out = Image.new("RGB", (size, size), cover.getpixel((20, 1900)))
for i, (x, y, w, h) in enumerate(caps):
    h *= 2; mid, low = 2 * x + w, 2 * y + h; k = SIDE / h; m = 40  # m = room for the shadow
    half = min(w, 275); c = cover.crop((round(mid - half), round(low - h - m), round(mid + half), round(low + m)))
    c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
    X = round(EDGE + (i % 3) * (SIDE + GAP) + SIDE / 2 - c.width / 2); Y = round(EDGE + (i // 3) * (SIDE + GAP) - m * k)
    out.paste(ImageChops.darker(out.crop((X, Y, X + c.width, Y + c.height)), c), (X, Y))  # the darker wins: neighbours do not cut each other's shadow
out.save(sys.argv[3], quality=92); print(out.size)
