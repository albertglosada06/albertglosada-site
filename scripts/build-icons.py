#!/usr/bin/env python3
"""Builds css/icons.css, dist/icons.min.css and dist/icons.js from icons/icons.json.

The SVGs come from vendor/material-symbols/<version>/rounded/<weight>/ (copied unchanged from the npm package).
Usage: python3 scripts/build-icons.py
"""
import json, re, pathlib, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
VERSION = "0.49.0"
SRC = ROOT / "vendor" / "material-symbols" / VERSION / "rounded"

icons = {k: v for k, v in json.loads((ROOT / "icons" / "icons.json").read_text()).items() if not k.startswith("_")}

def path_of(spec):
    f = SRC / str(spec["weight"]) / (spec["symbol"] + ("-fill" if spec["fill"] else "") + ".svg")
    m = re.search(r'<path d="([^"]+)"', f.read_text())
    return m.group(1)

def data_uri(d):
    svg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960'><path d='{d}'/></svg>"
    return "data:image/svg+xml," + urllib.parse.quote(svg, safe="/:=' ")

paths = {k: path_of(v) for k, v in icons.items()}

css = ["/* ICONS · Material Symbols Rounded " + VERSION + " (Apache 2.0). Built by scripts/build-icons.py: do not edit by hand.",
       "   In HTML: <span class=\"ag-i ag-i--copy\" aria-hidden=\"true\"></span> (size = font-size, colour = currentColor).",
       "   In CSS: background:currentColor; mask:var(--ag-i-copy) center/contain no-repeat; */",
       ":root{"]
for k, d in paths.items():
    css.append(f'  --ag-i-{k}:url("{data_uri(d)}");')
css.append("}")
css.append(".ag-i{display:inline-block;flex:none;width:1em;height:1em;vertical-align:-.125em;background:currentColor;"
           "-webkit-mask:var(--ag-i) center/contain no-repeat;mask:var(--ag-i) center/contain no-repeat}")
for k in paths:
    css.append(f".ag-i--{k}{{--ag-i:var(--ag-i-{k})}}")
(ROOT / "css" / "icons.css").write_text("\n".join(css) + "\n")
(ROOT / "dist" / "icons.min.css").write_text(re.sub(r"/\*.*?\*/\s*", "", "".join(l.strip() for l in css), flags=re.S) + "\n")

js = ("/* ICONS · Material Symbols Rounded " + VERSION + " (Apache 2.0). Built by scripts/build-icons.py.\n"
      "   agIcon('copy', 18) returns an inline <svg> (for buttons created by scripts). */\n"
      "(function(){var P=" + json.dumps(paths, separators=(",", ":")) + ";\n"
      "window.agIcons=P;window.agIcon=function(n,s){var d=P[n];if(!d)return'';s=s||24;"
      "return'<svg class=\"ag-svg ag-svg--'+n+'\" width=\"'+s+'\" height=\"'+s+'\" viewBox=\"0 -960 960 960\" fill=\"currentColor\" aria-hidden=\"true\" focusable=\"false\"><path d=\"'+d+'\"/></svg>'};})();\n")
(ROOT / "dist" / "icons.js").write_text(js)
print(f"{len(paths)} icons -> css/icons.css, dist/icons.min.css, dist/icons.js")
