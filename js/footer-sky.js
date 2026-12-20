/* Footer sky · albertglosada.com (TEST, 20 Dec 2026)
   The home's dark closing band becomes a quiet night sky: tiny fixed stars (a few twinkle slowly) and, now and
   then, a shooting star that crosses and leaves a soft fading trail. Shooting stars never cross the closing copy.
   Inert unless the URL carries ?sky=… (kept for the tab in sessionStorage agSky; ?sky=0 turns it off):
     ?sky=a (or 1)  "Tinta": the band keeps the site ink (#111), stars only.
     ?sky=b         "Noche": the band fades gently from ink to a deep blue-violet towards the bottom.
   Home only. Reduced motion = the same stars, still, no shooting stars. The canvas sleeps while the band is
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
  var TINTS = [[255, 247, 236], [255, 247, 236], [255, 247, 236], [255, 247, 236], [246, 206, 214], [244, 214, 184], [222, 230, 255]];

  /* Seeded random, so a resize keeps the same sky instead of reshuffling it. */
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

  var main, band, h1, probe, foot, bd, cv, ctx, layer, W = 0, H = 0, DPR = 1, btns = [], stars = [], twinkle = [], meteors = [], avoid = [];
  var running = false, visible = false, raf = 0, last = 0, nextMeteor = 0, t0 = performance.now();
  var still = matchMedia("(prefers-reduced-motion: reduce)");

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
    var rand = rng(20261220), n = Math.round(W * H / (W < 700 ? 2300 : 2900));
    stars = []; twinkle = [];
    for (var i = 0; i < n; i++) {
      var x = rand() * W, y = rand() * H, s = rand(), c = TINTS[Math.floor(rand() * TINTS.length)];
      var st = {
        x: x, y: y,
        r: s < 0.75 ? 0.35 + rand() * 0.3 : s < 0.97 ? 0.6 + rand() * 0.3 : 0.9 + rand() * 0.25,
        a: (0.22 + rand() * 0.5) * topFade(y),
        c: "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")",
        sp: 0.35 + rand() * 0.9, ph: rand() * 6.283
      };
      if (st.a < 0.02) continue;
      (rand() < 0.22 ? twinkle : stars).push(st);
    }
    cv.style.width = W + "px"; cv.style.left = "calc(50% - " + W / 2 + "px)";
    var g = layer.getContext("2d");
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    if (LIFT) {
      var lg = g.createLinearGradient(0, 0, 0, H);
      LIFT.forEach(function (s) { lg.addColorStop(s[0], s[1]); });
      g.globalAlpha = 1; g.fillStyle = lg; g.fillRect(0, 0, W, H);
    }
    measureAvoid();
    stars = stars.filter(function (st) { return !onButton(st); }); twinkle = twinkle.filter(function (st) { return !onButton(st); });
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
    document.querySelectorAll(".portfolio-footer-text, .portfolio-dark-copy.notion-text, .site-footer.ag-strip > *").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width && r.height && (el.textContent || "").trim()) avoid.push({ l: r.left - o.left - 32, t: r.top - o.top - 24, r: r.right - o.left + 32, b: r.bottom - o.top + 24 });
    });
    btns = [];
    document.querySelectorAll(".portfolio-dark-copy a, .portfolio-dark-copy button, .site-footer.ag-strip button, .site-footer.ag-strip a").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width && r.height) btns.push({ l: r.left - o.left - 3, t: r.top - o.top - 3, r: r.right - o.left + 3, b: r.bottom - o.top + 3 });
    });
  }
  /* No stars on the dark buttons (LinkedIn, Back to top): screen would print them on the button. */
  function onButton(st) {
    for (var i = 0; i < btns.length; i++) { var b = btns[i]; if (st.x > b.l && st.x < b.r && st.y > b.t && st.y < b.b) return true; }
    return false;
  }
  function crosses(x0, y0, x1, y1) {
    for (var i = 0; i < avoid.length; i++) {
      var b = avoid[i];
      for (var k = 0; k <= 12; k++) {
        var x = x0 + (x1 - x0) * k / 12, y = y0 + (y1 - y0) * k / 12;
        if (x > b.l && x < b.r && y > b.t && y < b.b) return true;
      }
    }
    return false;
  }

  function spawn(now) {
    measureAvoid();
    for (var tries = 0; tries < 40; tries++) {
      var dir = Math.random() < 0.5 ? -1 : 1;
      var ang = (14 + Math.random() * 20) * Math.PI / 180;      // 14-34° below the horizon
      var speed = 380 + Math.random() * 200;                     // px/s
      var life = 0.55 + Math.random() * 0.4;                      // s
      var len = 70 + Math.random() * 90;                          // trail, px
      var x0 = Math.random() * W, y0 = 24 + Math.random() * H * 0.6;
      var dx = Math.cos(ang) * dir, dy = Math.sin(ang), dist = speed * life;
      var x1 = x0 + dx * dist, y1 = y0 + dy * dist;
      if (x1 < 0 || x1 > W || y1 > H - 8) continue;
      if (crosses(x0 - dx * len, y0 - dy * len, x1, y1)) continue;
      meteors.push({ x: x0, y: y0, dx: dx, dy: dy, sp: speed, life: life, len: len, t: now, w: 0.7 + Math.random() * 0.5 });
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
      var st = twinkle[i], k = still.matches ? 0.8 : 0.55 + 0.45 * Math.sin(t * st.sp + st.ph);
      dot(ctx, st, st.a * k);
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
      var grad = ctx.createLinearGradient(hx, hy, tx, ty);
      grad.addColorStop(0, "rgba(255,248,240," + (0.75 * a) + ")");
      grad.addColorStop(0.25, "rgba(246,214,222," + (0.28 * a) + ")");
      grad.addColorStop(1, "rgba(246,214,222,0)");
      ctx.globalAlpha = 1; ctx.strokeStyle = grad; ctx.lineWidth = me.w;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
      var glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 4);
      glow.addColorStop(0, "rgba(255,250,244," + (0.55 * a) + ")"); glow.addColorStop(1, "rgba(255,250,244,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(hx, hy, 4, 0, 6.283); ctx.fill();
    }
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (now - last < 33) return;                                  // 30 fps is plenty for this
    last = now;
    if (now >= nextMeteor) { spawn(now); nextMeteor = now + 5000 + Math.random() * 7000; }
    draw(now);
  }
  function update() {
    var go = visible && !document.hidden && !still.matches;
    if (go && !running) { running = true; last = 0; if (!nextMeteor) nextMeteor = performance.now() + 1500 + Math.random() * 2500; raf = requestAnimationFrame(frame); }
    if (!go && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    if (!running && W) draw(performance.now());                   // reduced motion / paused: one still frame
  }

  function place() {
    var mt = main.getBoundingClientRect(), hr = h1.getBoundingClientRect(), fr = foot.getBoundingClientRect();
    var top = hr.top + probe.getBoundingClientRect().height - mt.top, bottom = fr.bottom + 4 - mt.top;
    if (!(bottom - top > 40)) return false;
    band.style.top = Math.round(top) + "px"; band.style.height = Math.round(bottom - top) + "px";
    return true;
  }
  function refresh() { if (band && build()) { measureAvoid(); update(); } }

  function mount() {
    if (!isHome()) { root.classList.remove("ag-sky-on", "ag-sky-" + V); visible = false; update(); return; }
    var m = document.querySelector("main.super-content.page__index"), h = m && m.querySelector("h1.portfolio-has-make-lines"),
        f = m && m.querySelector(".site-footer.ag-strip");
    if (!h || !f) return;
    if (band && band.parentNode === m && h === h1) { refresh(); return; }
    main = m; h1 = h; foot = f;
    probe = document.createElement("i");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:absolute;top:0;left:0;width:0;height:var(--ag-split);visibility:hidden;pointer-events:none";
    h1.appendChild(probe);
    band = document.createElement("div"); band.className = "ag-skyband"; band.setAttribute("aria-hidden", "true");
    cv = document.createElement("canvas"); band.appendChild(cv); main.appendChild(band);
    bd = band; ctx = cv.getContext("2d"); W = H = 0;
    root.classList.add("ag-sky-on", "ag-sky-" + V);
    if (!build()) return;
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; update(); }).observe(band);
    if (window.ResizeObserver) { var ro = new ResizeObserver(refresh); ro.observe(main); ro.observe(foot); }
    addEventListener("resize", refresh);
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
