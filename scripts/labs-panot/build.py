"""Joins labs/panot into a single html file. Usage: python build.py out.html"""
import base64, os, sys
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../labs/panot/")
read = lambda f: open(d + f, encoding="utf-8").read()
data = lambda f, kind: "data:image/" + kind + ";base64," + base64.b64encode(open(d + f, "rb").read()).decode()
h = read("index.html").replace('<link rel="stylesheet" href="panot.css">', "<style>\n" + read("panot.css") + "</style>")
pics = 'window.GAUDI="%s";window.STONE="%s";window.STONE_N="%s"' % (data("gaudi.png", "png"), data("stone.jpg", "jpeg"), data("stone-slope.jpg", "jpeg"))
code = "<script>" + pics + "</script>" + "".join("\n<script>\n" + read(f) + "</script>" for f in ("relief.js", "tiles.js", "panot.js"))
tags = '<script src="relief.js"></script><script src="tiles.js"></script><script src="panot.js"></script>'
assert tags in h
open(sys.argv[1], "w", encoding="utf-8").write(h.replace(tags, code)); print(len(h.replace(tags, code)))
