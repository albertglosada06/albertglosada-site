/* Footer sky · albertglosada.com (TEST, 20 Dec 2026)
   The dark closing band (home and cases) becomes a quiet night sky: tiny fixed stars (a few twinkle slowly) and, now and
   then, a shooting star that crosses and leaves a soft fading trail. Shooting stars never cross the closing copy.
   Inert unless the URL carries ?sky=… (kept for the tab in sessionStorage agSky; ?sky=0 turns it off):
     ?sky=a (or 1)  "Tinta": the band keeps the site ink (#111), stars only.
     ?sky=b         "Noche": the band fades gently from ink to a deep blue-violet towards the bottom.
   Home and every case with the dark closing (About keeps its Lego baseplate for now). Reduced motion = the same stars, still, no shooting stars. The canvas sleeps while the band is
   off screen or the tab is hidden, draws at 30 fps, and at the screen's own density (capped at 2x). */
(function () {
  "use strict";
  if (window.__agSky) return;
  var V;
  try {
    var m = location.search.match(/[?&]sky=([^&#]*)/);
    if (m) { if (m[1] === "0") sessionStorage.removeItem("agSky"); else sessionStorage.setItem("agSky", m[1] === "1" ? "a" : m[1]); }
    V = sessionStorage.getItem("agSky");
  } catch (e) { return; }
  if (!V || !/^[ab]$/.test(V)) return;
  window.__agSky = true;

  function isHome() { return (location.pathname.replace(/\/+$/, "") || "/") === "/"; }
  function isAbout() { return /^\/about(\/|$)/.test(location.pathname); }
  var root = document.documentElement;

  /* On the home the dark band is not the shared backdrop: the closing H1 paints it from its --ag-split line down
     (a gradient), the contact line below spreads it sideways with a box-shadow, and the footer strip draws its own
     #111. So the sky is one layer over all of them (screen blend: stars show on the ink, white text stays white),
     placed from the split line of the H1 to the bottom of the strip. */
  var css =
    "main.super-content>.ag-skyband{position:absolute;left:0;width:100%;z-index:6;pointer-events:none;mix-blend-mode:screen;overflow:hidden}" +
    "main.super-content>.ag-skyband>canvas{position:absolute;top:0;height:100%;display:block}";
  /* Variant b lifts the ink towards a deep blue-violet at the bottom. Under screen, ink #111 + lift L = target T,
     so L = 1 - (1 - T) / (1 - ink): target #1c1925 at the very bottom -> lift (12, 9, 21). */
  var LIFT = V === "b" ? [[0, "rgba(0,0,0,0)"], [0.4, "rgba(0,0,0,0)"], [0.75, "rgb(4,3,8)"], [1, "rgb(12,9,21)"]] : null;

  /* Star colours: mostly warm white, a few blush, peach and cool ones, like a real sky seen through warm air. */
  var TINTS = [[255, 247, 236], [255, 247, 236], [255, 247, 236], [252, 200, 212], [252, 200, 212], [246, 208, 168], [214, 224, 255]];

  /* Seeded random, so a resize keeps the same sky instead of reshuffling it. */
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

  var io, ro, main, band, anchor, probe, foot, bd, cv, ctx, layer, lift, W = 0, H = 0, DPR = 1, btns = [], stars = [], twinkle = [], meteors = [], avoid = [];
  var tick = 0, running = false, visible = false, raf = 0, last = 0, nextMeteor = 0, t0 = performance.now();
  var still = matchMedia("(prefers-reduced-motion: reduce)");

  /* Stars that are born and fade away (a few at a time, 5-10 s each), and now and then a star that glints:
     brightens with a faint halo for ~1.5 s. Both keep the sky alive without anything ever popping (Albert 20 Dec). */
  var born = [], glints = [], nextGlint = 0;
  function newStar(now, spread) {
    var c = TINTS[Math.floor(Math.random() * TINTS.length)], y = Math.random() * H, life = 5000 + Math.random() * 5000;
    return { x: Math.random() * W, y: y, r: 0.35 + Math.random() * 0.35, a: (0.35 + Math.random() * 0.45) * topFade(y),
             c: "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")", t: now - (spread ? Math.random() * life : 0), life: life };
  }
  function topFade(y) { var k = Math.min(1, y / 160); return k * k * (3 - 2 * k); } // stars thin out near the band's top edge

  function build() {
    if (!place()) return false;
    var w = Math.round(document.documentElement.clientWidth), h = Math.round(parseFloat(band.style.height));
    if (w < 2 || h < 2) return false;
    if (w === W && h === H) return true;
    W = w; H = h; DPR = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    layer = layer || document.createElement("canvas");
    layer.width = cv.width; layer.height = cv.height;
    lift = lift || document.createElement("canvas");
    lift.width = cv.width; lift.height = cv.height;
    var rand = rng(20261220), n = Math.round(W * H / (W < 700 ? 950 : 1150));
    stars = []; twinkle = []; glints = [];
    born = []; var nb = Math.round(n * 0.05), nw = performance.now();
    for (var b = 0; b < nb; b++) born.push(newStar(nw, true));
    for (var i = 0; i < n; i++) {
      var x = rand() * W, y = rand() * H, s = rand(), c = TINTS[Math.floor(rand() * TINTS.length)];
      var st = {
        x: x, y: y,
        r: s < 0.72 ? 0.3 + rand() * 0.2 : s < 0.97 ? 0.5 + rand() * 0.25 : 0.8 + rand() * 0.2,
        a: (0.28 + rand() * 0.5) * topFade(y),
        c: "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")",
        sp: 0.35 + rand() * 0.9, ph: rand() * 6.283
      };
      if (st.a < 0.02) continue;
      (rand() < 0.22 ? twinkle : stars).push(st);
    }
    cv.style.width = W + "px"; cv.style.left = "calc(50% - " + W / 2 + "px)";
    var g = layer.getContext("2d");
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    var lc = lift.getContext("2d");
    lc.setTransform(DPR, 0, 0, DPR, 0, 0); lc.clearRect(0, 0, W, H);
    if (LIFT) {
      var lg = lc.createLinearGradient(0, 0, 0, H);
      LIFT.forEach(function (s) { lg.addColorStop(s[0], s[1]); });
      lc.fillStyle = lg; lc.fillRect(0, 0, W, H);
      g.drawImage(lift, 0, 0, W, H);
    }
    measureAvoid();
    stars.forEach(function (st) { dot(g, st, st.a); });
    return true;
  }
  function dot(g, st, a) {
    g.globalAlpha = a; g.fillStyle = st.c;
    g.beginPath(); g.arc(st.x, st.y, st.r, 0, 6.283); g.fill();
  }

  /* Boxes the shooting stars keep out of: the closing copy (headline, line, buttons) and the strip's text. */
  function measureAvoid() {
    var o = cv.getBoundingClientRect(); avoid = [];
    // the lines of text themselves (an element's box can be much taller than its text)
    var mx = W < 700 ? 12 : 32, my = W < 700 ? 12 : 24, rg = document.createRange();
    document.querySelectorAll(".portfolio-footer-text, .portfolio-dark-copy:not(.portfolio-has-make-lines), .site-footer.ag-strip > *").forEach(function (el) {
      if (!(el.textContent || "").trim()) return;
      rg.selectNodeContents(el);
      var rs = rg.getClientRects();
      for (var i = 0; i < rs.length; i++) {
        var r = rs[i];
        if (r.width && r.height) avoid.push({ l: r.left - o.left - mx, t: r.top - o.top - my, r: r.right - o.left + mx, b: r.bottom - o.top + my });
      }
    });
    btns = [];
    document.querySelectorAll(".portfolio-dark-copy a, .portfolio-dark-copy button, .site-footer.ag-strip button, .site-footer.ag-strip a").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width && r.height) btns.push({ l: r.left - o.left - 3, t: r.top - o.top - 3, r: r.right - o.left + 3, b: r.bottom - o.top + 3 });
    });
  }
  function crosses(x0, y0, x1, y1) {
    for (var i = 0; i < avoid.length; i++) {
      var b = avoid[i];
      for (var k = 0; k <= 24; k++) {
        var x = x0 + (x1 - x0) * k / 24, y = y0 + (y1 - y0) * k / 24;
        if (x > b.l && x < b.r && y > b.t && y < b.b) return true;
      }
    }
    return false;
  }

  function spawn(now) {
    measureAvoid();
    for (var tries = 0; tries < 60; tries++) {
      var dir = Math.random() < 0.5 ? -1 : 1;
      var ang = (14 + Math.random() * 20) * Math.PI / 180;      // 14-34° below the horizon
      var speed = (190 + Math.random() * 90) * Math.min(1, W / 900);  // px/s, shorter flights on narrow screens (slowed 20 Dec, Albert)
      var life = 1.2 + Math.random() * 0.6;                       // s
      var len = (120 + Math.random() * 100) * Math.min(1, W / 700); // trail, px
      var x0 = Math.random() * W, y0 = 16 + Math.random() * H * 0.8;
      var dx = Math.cos(ang) * dir, dy = Math.sin(ang), dist = speed * life;
      var x1 = x0 + dx * dist, y1 = y0 + dy * dist;
      if (x1 < 0 || x1 > W || y1 > H - 8) continue;
      if (crosses(x0 - dx * len, y0 - dy * len, x1, y1)) continue;
      meteors.push({ x: x0, y: y0, dx: dx, dy: dy, sp: speed, life: life, len: len, t: now, w: 0.8 + Math.random() * 0.3 });
      return;
    }
  }

  function draw(now) {
    var t = (now - t0) / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalAlpha = 1; ctx.drawImage(layer, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    for (var i = 0; i < twinkle.length; i++) {
      var st = twinkle[i], k = still.matches ? 0.8 : 0.5 + 0.5 * Math.sin(t * st.sp + st.ph);
      dot(ctx, st, st.a * k);
    }
    if (!still.matches) {
      for (var e = 0; e < born.length; e++) {
        var bs = born[e], u = (now - bs.t) / bs.life;
        if (u >= 1) { born[e] = newStar(now, false); continue; }
        if (u > 0) dot(ctx, bs, bs.a * Math.pow(Math.sin(Math.PI * u), 2));
      }
      for (var g = glints.length - 1; g >= 0; g--) {
        var gl = glints[g], v = (now - gl.t) / 1500;
        if (v >= 1) { glints.splice(g, 1); continue; }
        var env = Math.pow(Math.sin(Math.PI * v), 2), gs = gl.st;
        var halo = ctx.createRadialGradient(gs.x, gs.y, 0, gs.x, gs.y, 3.2);
        halo.addColorStop(0, "rgba(255,250,244," + (0.32 * env) + ")"); halo.addColorStop(1, "rgba(255,250,244,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(gs.x, gs.y, 3.2, 0, 6.283); ctx.fill();
        dot(ctx, gs, Math.min(1, gs.a + 0.5 * env));
      }
    }
    ctx.lineCap = "round";
    for (var j = meteors.length - 1; j >= 0; j--) {
      var me = meteors[j], p = (now - me.t) / 1000 / me.life;
      if (p >= 1) { meteors.splice(j, 1); continue; }
      var e = 1 - Math.pow(1 - p, 2);                              // eases out: it slows a little as it burns
      var hx = me.x + me.dx * me.sp * me.life * e, hy = me.y + me.dy * me.sp * me.life * e;
      var a = Math.min(1, p / 0.15) * (p > 0.6 ? 1 - (p - 0.6) / 0.4 : 1); // in fast, out slowly
      var L = me.len * (0.4 + 0.6 * Math.min(1, p / 0.35));       // the trail grows, then fades with the head
      var tx = hx - me.dx * L, ty = hy - me.dy * L;
      // a hairline that tapers to nothing: a thin wedge from the head (width w) to a point at the tail
      var grad = ctx.createLinearGradient(hx, hy, tx, ty);
      grad.addColorStop(0, "rgba(255,250,246," + (0.85 * a) + ")");
      grad.addColorStop(0.3, "rgba(255,240,244," + (0.3 * a) + ")");
      grad.addColorStop(1, "rgba(255,240,244,0)");
      var nx = -me.dy * me.w / 2, ny = me.dx * me.w / 2;
      ctx.globalAlpha = 1; ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(hx + nx, hy + ny); ctx.lineTo(tx, ty); ctx.lineTo(hx - nx, hy - ny); ctx.closePath(); ctx.fill();
      // a pin-point head with the faintest halo
      var glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 2.2);
      glow.addColorStop(0, "rgba(255,252,248," + (0.9 * a) + ")"); glow.addColorStop(0.35, "rgba(255,252,248," + (0.35 * a) + ")"); glow.addColorStop(1, "rgba(255,252,248,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(hx, hy, 2.2, 0, 6.283); ctx.fill();
    }
    // nothing ever lands on a button: screen would print it there (Albert 20 Dec)
    // (cleared to the bare background colour, so the box itself never shows)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    for (var q = 0; q < btns.length; q++) {
      var bb = btns[q], x = Math.max(0, Math.floor(bb.l * DPR)), y = Math.max(0, Math.floor(bb.t * DPR)),
          w = Math.min(cv.width, Math.ceil(bb.r * DPR)) - x, h = Math.min(cv.height, Math.ceil(bb.b * DPR)) - y;
      if (w > 0 && h > 0) { ctx.clearRect(x, y, w, h); ctx.drawImage(lift, x, y, w, h, x, y, w, h); }
    }
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (now - last < 33) return;                                  // 30 fps is plenty for this
    last = now;
    if (++tick % 15 === 0) measureAvoid();
    if (now >= nextGlint && stars.length) { glints.push({ st: stars[Math.floor(Math.random() * stars.length)], t: now }); nextGlint = now + 1200 + Math.random() * 2000; }
    if (now >= nextMeteor) { spawn(now); nextMeteor = now + 4000 + Math.random() * 5000; }
    draw(now);
  }
  function update() {
    var go = visible && !document.hidden && !still.matches;
    if (go && !running) { running = true; last = 0; if (!nextMeteor) nextMeteor = performance.now() + 1200 + Math.random() * 1500; raf = requestAnimationFrame(frame); }
    if (!go && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    if (!running && W) draw(performance.now());                   // reduced motion / paused: one still frame
  }

  function place() {
    var mt = main.getBoundingClientRect(), hr = anchor.getBoundingClientRect(), fr = foot.getBoundingClientRect();
    // home: the H1's split line; elsewhere: the top of the shared dark backdrop
    var top = (probe ? hr.top + probe.getBoundingClientRect().height : hr.top) - mt.top, bottom = fr.bottom + 4 - mt.top;
    if (!(bottom - top > 40)) return false;
    band.style.top = Math.round(top) + "px"; band.style.height = Math.round(bottom - top) + "px";
    return true;
  }
  function refresh() { if (band && build()) { measureAvoid(); update(); } }

  function off() { root.classList.remove("ag-sky-on", "ag-sky-" + V); visible = false; update(); }
  function mount() {
    if (isAbout()) return off();
    var m = document.querySelector("main.super-content"), f = m && m.querySelector(".site-footer.ag-strip"), a = null, home = false;
    if (m && m.classList.contains("page__index")) { a = m.querySelector("h1.portfolio-has-make-lines"); home = true; }
    else if (m) { a = m.querySelector(".portfolio-dark-backdrop"); if (a && getComputedStyle(a).display === "none") a = null; }
    if (!a || !f) { if (!m || !m.querySelector(".ag-skyband")) off(); return; }
    if (band && band.parentNode === m && a === anchor) { refresh(); return; }
    if (band && band.parentNode) band.parentNode.removeChild(band);
    if (io) io.disconnect(); if (ro) ro.disconnect();
    main = m; anchor = a; foot = f; probe = null;
    if (home) {
      probe = document.createElement("i");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = "position:absolute;top:0;left:0;width:0;height:var(--ag-split);visibility:hidden;pointer-events:none";
      anchor.appendChild(probe);
    }
    band = document.createElement("div"); band.className = "ag-skyband"; band.setAttribute("aria-hidden", "true");
    cv = document.createElement("canvas"); band.appendChild(cv); main.appendChild(band);
    bd = band; ctx = cv.getContext("2d"); W = H = 0;
    root.classList.add("ag-sky-on", "ag-sky-" + V);
    if (!build()) return;
    io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; update(); }); io.observe(band);
    if (window.ResizeObserver) { ro = new ResizeObserver(refresh); ro.observe(main); ro.observe(foot); }
    if (!window.__agSkyRs) { window.__agSkyRs = 1; addEventListener("resize", function () { refresh(); }); }
    [500, 1500, 3500].forEach(function (t) { setTimeout(refresh, t); });
    update();
  }

  window.__agSkyShoot = function () { if (W) { spawn(performance.now()); nextMeteor = performance.now() + 6000; } }; // review aid
  function start() {
    var s = document.createElement("style"); s.setAttribute("data-ag-sky", ""); s.textContent = css; document.head.appendChild(s);
    document.addEventListener("visibilitychange", update);
    if (still.addEventListener) still.addEventListener("change", update);
    var pend = false;
    new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; mount(); }); })
      .observe(document.body, { childList: true, subtree: true });
    mount();
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
