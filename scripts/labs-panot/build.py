"""Joins labs/panot into a single html file. Usage: python build.py out.html [folder with the photographs]"""
import base64, glob, json, os, sys
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../labs/panot/")
read = lambda f: open(d + f, encoding="utf-8").read()
data = lambda f, kind: "data:image/" + kind + ";base64," + base64.b64encode(open(d + f, "rb").read()).decode()
h = read("index.html").replace('<script type="module" src="closing.js"></script>', '<script type="module">\n' + read("closing.js").replace("</script>", "<\\/script>") + "</script>").replace('<link rel="stylesheet" href="panot.css">', "<style>\n" + read("panot.css") + "</style>")
h = h.replace('card="albert.jpg"', 'card="%s"' % data("albert.jpg", "jpeg"))
pics = 'window.GAUDI="%s";window.STONE="%s";window.STONE_N="%s"' % (data("gaudi.png", "png"), data("stone.jpg", "jpeg"), data("stone-slope.jpg", "jpeg"))
shots = sorted(glob.glob(os.path.join(sys.argv[2], "*.jpg"))) if len(sys.argv) > 2 else []
pics += ";window.PHOTO=" + json.dumps({os.path.basename(f)[:-4]: "data:image/jpeg;base64," + base64.b64encode(open(f, "rb").read()).decode() for f in shots})
code = "<script>" + pics + "</script>" + "".join("\n<script>\n" + read(f) + "</script>" for f in ("relief.js", "trace.js", "tiles.js", "words.js", "panot.js"))
tags = '<script src="relief.js"></script><script src="trace.js"></script><script src="tiles.js"></script><script src="words.js"></script><script src="panot.js"></script>'
assert tags in h
open(sys.argv[1], "w", encoding="utf-8").write(h.replace(tags, code)); print(len(h.replace(tags, code)))
