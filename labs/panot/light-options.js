/* EXPLORATION (23 Dec 2026): four ways to move the light on a tile, with a switch to compare them.
   Not part of the piece: build.py only adds this file when asked. The one Albert picks moves into panot.js and this file goes. */
(function start() {
  "use strict";
  if (!window.PANOT || !window.PANOT.ready) return setTimeout(start, 30); // the piece waits for its textures
  var P = window.PANOT, L = P.light, R = Math.PI / 180, $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, mode = "", touch = matchMedia("(pointer:coarse)").matches;
  var css = document.createElement("style");
  css.textContent = "#kinds{position:fixed;z-index:3;top:max(var(--space-5),env(safe-area-inset-top));left:0;width:calc(100vw - min(496px,42vw));display:flex;justify-content:center;pointer-events:none}" +
    "#kinds button{pointer-events:auto;height:40px;min-width:44px;padding:0 var(--space-2);color:var(--muted);font-size:var(--type-label);line-height:var(--type-label-lh)}#kinds [aria-pressed=true]{color:var(--ink);text-decoration:underline;text-underline-offset:6px}" +
    "html:not([data-view=one]) :is(#kinds,#ring){visibility:hidden}[data-light]:not([data-light=slider]) :is(#one label,#lamp){display:none}" +
    "#ring{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}#ring path{fill:none;stroke:rgba(0,0,0,.2);stroke-width:1.5}#ring,#sun,#arc,#say{display:none}[data-light=orbit] :is(#ring,#sun){display:block}[data-light=day] #arc{display:flex}[data-light=pointer] #say{display:block}" +
    "#sun{position:fixed;left:-22px;top:-22px;width:44px;height:44px;padding:0;pointer-events:auto;touch-action:none;cursor:grab;border-radius:var(--radius-full)}#sun::after{content:'';position:absolute;inset:14px;border-radius:50%;background:var(--ink)}html:not([data-view=one]) #sun{visibility:hidden}" +
    "#arc{align-items:center;gap:var(--space-3);color:var(--ink)}#hours{position:relative;width:220px;height:44px;pointer-events:auto}#hours svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#hours path{fill:none;stroke:rgba(0,0,0,.28);stroke-width:1.5}#hours line{stroke:rgba(0,0,0,.14)}" +
    "#hours i{position:absolute;left:-8px;top:-8px;width:16px;height:16px;border-radius:50%;background:var(--ink);pointer-events:none}#hours input{position:absolute;inset:0;width:100%;height:44px;margin:0;opacity:0;cursor:ew-resize;touch-action:none}#hours:has(input:focus-visible){outline:var(--focus-width) solid var(--focus-color);outline-offset:var(--focus-offset)}#arc output{width:40px;font-variant-numeric:tabular-nums}#say{margin:0}" +
    "@media(max-width:759px),(max-aspect-ratio:9/10){#kinds{left:auto;right:var(--space-2);width:auto;top:max(var(--space-2),env(safe-area-inset-top))}#kinds button{height:44px}}";
  document.head.appendChild(css);
  function add(html, to) { var d = document.createElement("div"); d.innerHTML = html; var n = d.firstElementChild; to.appendChild(n); return n; }
  var kinds = add('<div id="kinds" role="group" aria-label="Ways to move the light"></div>', document.body);
  add('<svg id="ring" aria-hidden="true"><path/></svg>', document.body);
  var sun = add('<button type="button" id="sun" role="slider" aria-label="Light" aria-valuemin="0" aria-valuemax="359"></button>', document.body);
  add('<div id="arc"><div id="hours"><svg aria-hidden="true"><line/><path/></svg><i></i><input type="range" aria-label="Hour of the day"></div><output></output></div>', $("one"));
  add('<p id="say">' + (touch ? "The light follows your finger" : "The light follows the pointer") + "</p>", $("one"));

  // the short way round, so the light never spins back through the whole circle
  function aim(az, el, low) { L.az += ((az - L.az) % 360 + 540) % 360 - 180; L.el = el; L.low = low || 0; P.wake(); }

  /* orbit: a small sun that you drag round the tile */
  var az = 140, FAR = 17.7, Z = -4;
  function ring() {
    if (mode !== "orbit") return; var d = [];
    for (var a = 0; a < 360; a += 5) { var p = P.spot(FAR * Math.cos(a * R), FAR * Math.sin(a * R), Z); d.push(p[0].toFixed(1) + " " + p[1].toFixed(1)); }
    $("ring").firstChild.setAttribute("d", "M" + d.join("L") + "Z"); var s = P.spot(FAR * Math.cos(L.az * R), FAR * Math.sin(L.az * R), Z); sun.style.transform = "translate(" + s[0] + "px," + s[1] + "px)";
    sun.setAttribute("aria-valuenow", Math.round((L.az % 360 + 360) % 360));
  }
  P.after = ring;
  function drag(e) { // the angle on the table under the finger, undoing the tilt of the view
    var c = P.spot(0, 0, Z), x = P.spot(FAR, 0, Z)[0] - c[0], y = c[1] - P.spot(0, FAR, Z)[1], y2 = P.spot(0, -FAR, Z)[1] - c[1], dy = c[1] - e.clientY;
    az = Math.atan2(dy / (dy > 0 ? y : y2), (e.clientX - c[0]) / x) / R; aim(az, 34); }
  sun.addEventListener("pointerdown", function (e) { sun.setPointerCapture(e.pointerId); sun.onpointermove = drag; });
  ["pointerup", "pointercancel"].forEach(function (n) { sun.addEventListener(n, function () { sun.onpointermove = null; }); });
  sun.addEventListener("keydown", function (e) { var k = { ArrowLeft: 8, ArrowUp: 8, ArrowRight: -8, ArrowDown: -8 }[e.key]; if (k) { e.preventDefault(); az += k; aim(az, 34); } });

  /* day: today's sun in Barcelona, from sunrise to sunset, seen looking south, so it crosses from left to right */
  var box = $("hours"), input = box.querySelector("input"), rise = 0, set = 1439, high = 0;
  while (P.sunAt(rise)[2] < .02) rise++; while (P.sunAt(set)[2] < .02) set--; for (var m = rise; m < set; m += 5) high = Math.max(high, P.sunAt(m)[2]);
  input.min = rise; input.max = set; input.step = 1;
  function spotOf(m) { return [8 + (m - rise) / (set - rise) * 204, 36 - P.sunAt(m)[2] / high * 26]; }
  (function () { var d = []; for (var m = rise; m <= set; m += 5) d.push(spotOf(m).map(function (v) { return v.toFixed(1); }).join(" ")); box.querySelector("path").setAttribute("d", "M" + d.join("L")); var l = box.querySelector("line"); [["x1", 0], ["x2", 220], ["y1", 36.5], ["y2", 36.5]].forEach(function (q) { l.setAttribute(q[0], q[1]); }); })();
  function hour() {
    var m = +input.value, s = P.sunAt(m), alt = Math.asin(s[2]) / R, p = spotOf(m), t = ("0" + (m / 60 | 0)).slice(-2) + ":" + ("0" + m % 60).slice(-2);
    box.querySelector("i").style.transform = "translate(" + p[0] + "px," + p[1] + "px)"; $("arc").querySelector("output").textContent = t; input.setAttribute("aria-valuetext", t);
    aim(Math.atan2(-s[1], -s[0]) / R, Math.max(alt, 13), clamp(1 - (alt - 3) / 14, 0, 1)); }
  input.oninput = hour;
  (function () { var t = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()).split(":"), now = t[0] * 60 + +t[1]; input.value = now > rise + 20 && now < set - 20 ? now : Math.round(rise + (set - rise) * .3); })();

  /* pointer: no control, the light comes from wherever the pointer or the finger is */
  addEventListener("pointermove", function (e) {
    if (mode !== "pointer" || document.documentElement.dataset.view !== "one" || e.target.closest && e.target.closest("#sheet")) return;
    var c = P.spot(0, 0, 0), r = Math.abs(P.spot(FAR, 0, 0)[0] - c[0]), x = (e.clientX - c[0]) / r, y = (c[1] - e.clientY) / r, d = Math.hypot(x, y); if (d > .04) aim(Math.atan2(y, x) / R, clamp(66 - d * 34, 24, 66));
  });

  function pick(k) {
    mode = k; document.documentElement.dataset.light = k; Array.from(kinds.children).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === k); });
    if (k === "day") hour(); else if (k === "slider") $("lamp").oninput(); else aim(k === "orbit" ? az : 140, 34); if (k === "slider") { L.low = 0; }
    P.wake(); requestAnimationFrame(ring);
  }
  [["slider", "Slider"], ["orbit", "Orbit"], ["day", "Day"], ["pointer", touch ? "Finger" : "Pointer"]].forEach(function (k) { var b = document.createElement("button"); b.type = "button"; b.dataset.k = k[0]; b.textContent = k[1]; b.onclick = function () { pick(k[0]); }; kinds.appendChild(b); });
  P.pick = pick; pick("orbit"); if (document.documentElement.dataset.view === "all") P.open(0);
})();
