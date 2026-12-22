/* Labs, playable pieces · albertglosada.com/labs
   Two experiments can be used inside their own card: the Barcelona sky (day / night switch, specks that make way for
   the pointer, a shooting star on click at night) and the brick baseplate (press, drag, release).
   Smaller, self-contained versions of js/footer-sky.js and js/footer-lego.js, which are tied to the closing of their page.
   js/labs.js loads this file only on /labs and calls __agLabsPlay.sky(host) or .bricks(host), where host is an empty box
   of the card's size. Each returns nothing and stops by itself when its box leaves the page.
   Reduced motion: a still sky, instant switch, no snapping. Both sleep off screen. Styles in css/labs.css. */
(function () {
  "use strict";
  if (window.__agLabsPlay) return;
  var still = matchMedia("(prefers-reduced-motion:reduce)");
  function el(tag, cls, parent) { var e = document.createElement(tag); e.className = cls; if (parent) parent.appendChild(e); return e; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- Barcelona sky ---------- */
  var DAY = [[0, "#1f8aa2"], [.35, "#15798f"], [.6, "#117189"], [.8, "#0e6a82"], [1, "#0c6680"]];
  var NIGHT = [[0, "#1d2b45"], [.35, "#172339"], [.7, "#121c2f"], [1, "#0f1828"]];
  var TINTS = ["255,247,236", "255,247,236", "255,247,236", "252,200,212", "246,208,168", "214,224,255"];
  var SUN = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="2.75" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  var MOON = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M13.2 9.6A5.4 5.4 0 0 1 6.4 2.8a5.4 5.4 0 1 0 6.8 6.8z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  /* 1 between Barcelona's sunrise and sunset, else 0 (NOAA's short formula, good to a few minutes). */
  function isDayInBarcelona() {
    var d = new Date(), lat = 41.39 * Math.PI / 180, lon = 2.17;
    var n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1);
    var eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
    var de = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g);
    var ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(lat) * Math.cos(de)) - Math.tan(lat) * Math.tan(de)) * 180 / Math.PI;
    var m = d.getUTCHours() * 60 + d.getUTCMinutes(), noon = 720 - 4 * lon - eq;
    return Math.abs(m - noon) < 4 * ha ? 1 : 0;
  }
  function picked() {
    var k; try { k = sessionStorage.getItem("agSkyPick"); } catch (e) {} // shared with the closing of the home
    return k === "dia" ? 1 : k === "noche" ? 0 : null;
  }

  function sky(host) {
    var cv = el("canvas", "ag-labs-sky", host), ctx = cv.getContext("2d");
    var clock = el("span", "ag-labs-clock", host), sw = el("button", "ag-labs-switch", host);
    clock.setAttribute("role", "img"); clock.innerHTML = "<span></span><i>:</i><span></span>";
    sw.type = "button"; sw.setAttribute("role", "switch"); sw.setAttribute("aria-label", "Daytime sky");
    sw.innerHTML = "<b></b><span>" + SUN + "</span><span>" + MOON + "</span>";

    var W = 0, H = 0, D = 1, day = document.createElement("canvas"), night = document.createElement("canvas"), specks = [], stars = [];
    var p0 = picked(), mix = p0 === null ? isDayInBarcelona() : p0, from = mix, to = mix, at = 0;
    var mouse = null, trails = [], visible = false, raf = 0, last = 0, next = 0, minute = "";

    function gradient(c, stops) {
      c.width = cv.width; c.height = cv.height;
      var g = c.getContext("2d"), l = g.createLinearGradient(0, 0, 0, c.height);
      stops.forEach(function (s) { l.addColorStop(s[0], s[1]); });
      g.fillStyle = l; g.fillRect(0, 0, c.width, c.height);
      return g;
    }
    function mist(g, k, rgb) {
      var c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
      var m = c.getContext("2d"), o, x, y, r, a;
      m.setTransform(D, 0, 0, D, 0, 0);
      for (var i = 0; i < 18; i++) {
        x = Math.random() * W; y = Math.random() * H * (x < W * .3 ? .8 : .25); r = (.12 + Math.random() * .22) * W; a = .1 + Math.random() * .1;
        o = m.createRadialGradient(x, y, 0, x, y, r);
        o.addColorStop(0, "rgba(" + rgb + "," + a + ")"); o.addColorStop(.5, "rgba(" + rgb + "," + a * .42 + ")"); o.addColorStop(1, "rgba(" + rgb + ",0)");
        m.fillStyle = o; m.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      // none behind the clock and the switch: their small white text needs the darker sky
      m.setTransform(D * 2.2, 0, 0, D, (W - 130) * D, 34 * D); m.globalCompositeOperation = "destination-out";
      o = m.createRadialGradient(0, 0, 0, 0, 0, 150); o.addColorStop(0, "#000"); o.addColorStop(.45, "rgba(0,0,0,.9)"); o.addColorStop(1, "rgba(0,0,0,0)");
      m.fillStyle = o; m.fillRect(-150, -150, 300, 300);
      g.globalAlpha = k; g.drawImage(c, 0, 0); g.globalAlpha = 1;
      // a faint grain breaks the banding of such soft gradients
      var im = g.getImageData(0, 0, cv.width, cv.height), d = im.data;
      for (var q = 0; q < d.length; q += 4) { var n = Math.random() * 3 - 1.5; d[q] += n; d[q + 1] += n; d[q + 2] += n; }
      g.putImageData(im, 0, 0);
    }
    function dots(n, dayTime) {
      var o = [];
      for (var i = 0; i < n; i++) {
        var s = Math.random(), big = s > .95;
        o.push({ x: Math.random() * W, y: Math.random() * H, dx: 0, dy: 0, soft: big, r: s < .72 ? .4 + Math.random() * .35 : big ? 1.3 + Math.random() * .8 : .75 + Math.random() * .45,
          a: dayTime ? .3 + Math.random() * .5 : .25 + Math.random() * .5, c: dayTime ? "255,255,255" : TINTS[Math.floor(Math.random() * TINTS.length)],
          vx: dayTime ? (Math.random() - .5) * 3 : 0, vy: dayTime ? -1 - Math.random() * 3.5 : 0, sp: .4 + Math.random() * .9, ph: Math.random() * 6.28 });
      }
      return o;
    }
    function size() {
      var w = host.clientWidth, h = host.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      W = w; H = h; D = Math.min(2, Math.max(1, devicePixelRatio || 1));
      cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      mist(gradient(day, DAY), 1, "225,246,246"); mist(gradient(night, NIGHT), .3, "120,155,215");
      specks = dots(Math.round(W * H / 1900), true); stars = dots(Math.round(W * H / 2300), false);
      draw(performance.now());
    }
    function paint(list, t, k) {
      if (k < .005) return;
      list.forEach(function (p) {
        var x = ((p.x + p.vx * t) % W + W) % W, y = ((p.y + p.vy * t) % H + H) % H, tx = 0, ty = 0;
        if (mouse) { // they make way for the pointer, and drift back
          var ex = x - mouse.x, ey = y - mouse.y, d = Math.sqrt(ex * ex + ey * ey) || 1;
          if (d < 110) { var f = Math.pow(1 - d / 110, 2) * 46; tx = ex / d * f; ty = ey / d * f; }
        }
        p.dx += (tx - p.dx) * .14; p.dy += (ty - p.dy) * .14; x += p.dx; y += p.dy;
        var a = Math.min(1, p.a * (.72 + .28 * Math.sin(t * p.sp + p.ph)) + Math.min(.3, Math.hypot(p.dx, p.dy) / 60)) * k;
        if (p.soft) {
          var g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 1.8);
          g.addColorStop(0, "rgba(" + p.c + "," + a + ")"); g.addColorStop(1, "rgba(" + p.c + ",0)"); ctx.fillStyle = g;
        } else ctx.fillStyle = "rgba(" + p.c + "," + a + ")";
        ctx.beginPath(); ctx.arc(x, y, p.r * (p.soft ? 1.8 : 1), 0, 6.283); ctx.fill();
      });
    }
    function star(x, y, now) {
      var dir = x > W / 2 ? -1 : 1, an = (16 + Math.random() * 18) * Math.PI / 180;
      trails.push({ x: x, y: y, dx: Math.cos(an) * dir, dy: Math.sin(an), sp: Math.min(260, W * .4), len: Math.min(190, W * .3), t: now, life: 1.3 });
    }
    function draw(now) {
      var t = still.matches ? 0 : now / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(night, 0, 0);
      if (mix > 0) { ctx.globalAlpha = mix; ctx.drawImage(day, 0, 0); ctx.globalAlpha = 1; }
      ctx.setTransform(D, 0, 0, D, 0, 0);
      paint(stars, t, 1 - mix); paint(specks, t, mix);
      trails = trails.filter(function (m) {
        var p = (now - m.t) / 1000 / m.life; if (p >= 1) return false;
        if (p < 0) return true;
        var e = (1 - Math.pow(1 - p, 2)) * m.sp * m.life, a = Math.min(1, p / .12) * (p > .55 ? 1 - (p - .55) / .45 : 1) * (1 - mix);
        var x = m.x + m.dx * e, y = m.y + m.dy * e, L = m.len * Math.min(1, .3 + p * 2), tx = x - m.dx * L, ty = y - m.dy * L;
        var g = ctx.createLinearGradient(x, y, tx, ty);
        g.addColorStop(0, "rgba(255,250,246," + .9 * a + ")"); g.addColorStop(.3, "rgba(255,240,244," + .32 * a + ")"); g.addColorStop(1, "rgba(255,240,244,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - m.dy * .6, y + m.dx * .6); ctx.lineTo(tx, ty); ctx.lineTo(x + m.dy * .6, y - m.dx * .6); ctx.fill();
        ctx.fillStyle = "rgba(255,252,248," + a + ")"; ctx.beginPath(); ctx.arc(x, y, .9, 0, 6.283); ctx.fill();
        return true;
      });
    }
    function frame(now) {
      raf = 0;
      if (!host.isConnected) return stop();
      if (!visible || still.matches) return;
      raf = requestAnimationFrame(frame);
      if (now - last < 30) return;
      last = now;
      if (mix !== to) { var k = Math.min(1, (now - at) / 900); mix = k === 1 ? to : from + (to - from) * k * k * (3 - 2 * k); }
      if (!to && now > next) { if (next) star(Math.random() * W, Math.random() * H * .4, now); next = now + 6000 + Math.random() * 6000; }
      draw(now);
    }
    function start() { if (!raf && visible && !still.matches) raf = requestAnimationFrame(frame); }
    function go(v) {
      from = mix; to = v; at = performance.now();
      if (still.matches || !visible) { mix = v; if (W) draw(at); }
      host.classList.toggle("is-day", !!v); sw.setAttribute("aria-checked", v ? "true" : "false"); start();
    }
    function tell() {
      if (!host.isConnected) return stop();
      var t = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
      if (t === minute) return;
      minute = t;
      clock.firstChild.textContent = "Barcelona \u00b7 " + t.slice(0, 2); clock.lastChild.textContent = t.slice(3, 5);
      clock.setAttribute("aria-label", "Barcelona, " + t);
      if (picked() === null) { var v = isDayInBarcelona(); if (v !== to) go(v); }
    }
    sw.addEventListener("click", function () {
      var v = to ? 0 : 1;
      try { sessionStorage.setItem("agSkyPick", v ? "dia" : "noche"); } catch (e) {}
      go(v);
    });
    function spot(e) { var r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    host.addEventListener("pointermove", function (e) { mouse = spot(e); });
    ["pointerleave", "pointercancel"].forEach(function (n) { host.addEventListener(n, function () { mouse = null; }); });
    host.addEventListener("click", function (e) {
      if (still.matches || to || sw.contains(e.target)) return;
      var p = spot(e); star(p.x, p.y, performance.now()); start();
    });
    var beat = setInterval(tell, 1000);
    var io = new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; start(); });
    var ro = new ResizeObserver(size);
    function stop() { clearInterval(beat); io.disconnect(); ro.disconnect(); }
    io.observe(host); ro.observe(host);
    go(mix); tell(); size();
  }

  /* ---------- bricks ---------- */
  var PAL = {
    yellow: ["#FFD43B", "#FFE066", "#D99A00"], red: ["#F0473C", "#FF6B60", "#B5221D"],
    blue: ["#3B82F0", "#5D9BFF", "#1A4FAE"], white: ["#F4F3EF", "#FFFFFF", "#C9C8C2"]
  };
  var SHAPES = [[4, 2], [2, 2], [2, 2], [4, 2], [2, 1], [1, 2], [2, 2], [1, 1], [2, 1], [1, 1]], TOP = 4;

  function bricks(host) {
    var plate = el("div", "ag-labs-plate", host), ghost = el("div", "ag-labs-ghost", host);
    var U = 0, cols = 0, rows = 0, ox = 0, oy = 0, list = [], held = null, hx = 0, hy = 0, id = null, key = "";

    // a brick covers columns c..c+w-1 and rows r..r+h-1, from the top left
    function hit(a, c, r, b) { return c < b.c + b.w && c + a.w > b.c && r < b.r + b.h && r + a.h > b.r; }
    function level(b, c, r) { return list.reduce(function (z, o) { return o !== b && hit(b, c, r, o) ? Math.max(z, o.z + 1) : z; }, 0); }
    function covered(b) { return list.some(function (o) { return o !== b && o.z > b.z && hit(b, b.c, b.r, o); }); }
    function spot(b, c, r) { return c >= 0 && r >= 0 && c + b.w <= cols && r + b.h <= rows && level(b, c, r) <= TOP ? { c: c, r: r } : null; }
    /* It lands where it is projected; if that spot is not allowed, on the nearest one that is. */
    function target(b, x, y) {
      var c0 = Math.round((x - ox) / U), r0 = Math.round((y - oy) / U), best = null, bd = 1e9;
      for (var c = 0; c < cols; c++) for (var r = 0; r < rows; r++) {
        var d = (c - c0) * (c - c0) + (r - r0) * (r - r0);
        if (d < bd && spot(b, c, r)) { best = { c: c, r: r }; bd = d; }
      }
      return best || { c: b.c, r: b.r };
    }
    function move(b, x, y, up) { b.el.style.transform = b.sh.style.transform = "translate(" + x + "px," + y + "px)" + (up ? " scale(1.06)" : ""); }
    function rest(b) {
      var z = b.z;
      b.el.style.zIndex = 11 + 2 * z; b.sh.style.zIndex = 10 + 2 * z;
      b.sh.style.boxShadow = z ? "0 1px 1.5px rgba(0,0,0,.55)," + (2 + 3 * z) + "px " + (5 + 6 * z) + "px " + (10 + 6 * z) + "px rgba(0,0,0,.38)" : "";
      move(b, ox + b.c * U, oy + b.r * U);
    }
    function make(d) {
      var p = PAL[d.col], s = "", k = U / 24;
      d.sh = el("div", "ag-labs-shade", host); d.el = el("div", "ag-labs-brick", host);
      [d.el, d.sh].forEach(function (e) { e.style.width = d.w * U + "px"; e.style.height = d.h * U + "px"; });
      d.el.style.background = p[0];
      d.el.style.boxShadow = "inset 0 -1.5px 0 " + p[2] + "66,inset 0 1px 0 rgba(255,255,255,.3),inset 0 0 0 .5px " + p[2] + "88";
      for (var i = 0; i < d.w; i++) for (var j = 0; j < d.h; j++)
        s += '<i style="left:' + (i * U + 5 * k) + "px;top:" + (j * U + 5 * k) + "px;width:" + 14 * k + "px;height:" + 14 * k + "px;background:radial-gradient(circle at 40% 35%," + p[1] + "," + p[0] + " 70%);box-shadow:1px 1.5px 1.5px " + p[2] + 'cc,inset 0 0 0 .5px rgba(255,255,255,.25)"></i>';
      d.el.innerHTML = s; d.z = 0; list.push(d); rest(d);
      d.el.addEventListener("pointerdown", function (e) {
        if (held || e.button > 0) return;
        e.preventDefault();
        if (covered(d)) { d.el.classList.remove("no"); void d.el.offsetWidth; d.el.classList.add("no"); return; } // one is on top of it
        var R = host.getBoundingClientRect();
        held = d; id = e.pointerId; hx = e.clientX - R.left - ox - d.c * U; hy = e.clientY - R.top - oy - d.r * U;
        try { d.el.setPointerCapture(id); } catch (err) {}
        [d.el, d.sh].forEach(function (n) { n.classList.remove("snap"); n.classList.add("up"); });
        host.classList.add("holding"); follow(e);
      });
      d.el.addEventListener("pointermove", function (e) { if (held === d && e.pointerId === id) follow(e); });
      d.el.addEventListener("pointerup", function (e) { if (held === d && e.pointerId === id) { follow(e); drop(true); } });
      d.el.addEventListener("pointercancel", function (e) { if (held === d && e.pointerId === id) drop(false); });
    }
    function follow(e) {
      var R = host.getBoundingClientRect(), x = e.clientX - R.left - hx, y = e.clientY - R.top - hy;
      move(held, x, y - 6, true);
      var t = held.t = target(held, x, y);
      ghost.style.cssText = "display:block;width:" + held.w * U + "px;height:" + held.h * U + "px;transform:translate(" + (ox + t.c * U) + "px," + (oy + t.r * U) + "px)";
    }
    function drop(keep) {
      var b = held; if (!b) return;
      held = null; id = null; ghost.style.display = "none"; host.classList.remove("holding");
      if (keep && b.t) { b.z = level(b, b.t.c, b.t.r); b.c = b.t.c; b.r = b.t.r; }
      [b.el, b.sh].forEach(function (n) { n.classList.remove("up"); n.classList.add("snap"); });
      rest(b);
    }
    /* Loose bricks in small groups, close but never touching; one colour never twice in a group. */
    function scatter() {
      var n = cols < 18 ? 6 : 10, groups = cols < 18 ? 2 : 3, cs = [], out = [];
      for (var g = 0; g < groups; g++) cs.push(shuffle(Object.keys(PAL)));
      SHAPES.slice(0, n).sort(function (a, b) { return b[0] * b[1] - a[0] * a[1]; }).forEach(function (s, i) {
        var turn = Math.random() < .3, d = { w: s[turn ? 1 : 0], h: s[turn ? 0 : 1], col: cs[i % groups][Math.floor(i / groups) % 4] }, best = null, bs = -1;
        var mx = cols * (i % groups + .5) / groups, my = rows * (i % groups % 2 ? .4 : .6);
        for (var k = 0; k < 300; k++) {
          var c = Math.round(mx + (Math.random() * 2 - 1) * cols / groups * .38 - d.w / 2), r = Math.round(my + (Math.random() * 2 - 1) * rows * .3 - d.h / 2), gap = 99;
          if (c < 1 || r < 1 || c + d.w > cols - 1 || r + d.h > rows - 1) continue;
          out.forEach(function (o) { gap = Math.min(gap, Math.max(o.c - c - d.w, c - o.c - o.w, o.r - r - d.h, r - o.r - o.h)); });
          if (gap < 1) continue;
          var sc = (gap <= 3 ? 1 : 0) + Math.random();
          if (sc > bs) { bs = sc; best = { c: c, r: r }; }
        }
        if (best) { d.c = best.c; d.r = best.r; out.push(d); }
      });
      return out;
    }
    function size() {
      var w = host.clientWidth, h = host.clientHeight, u = w < 600 ? 24 : 32;
      if (!w || !h || key === w + "x" + h) return;
      key = w + "x" + h;
      var nc = Math.floor(w / u), nr = Math.floor(h / u), same = list.length && u === U && nc === cols && nr === rows;
      drop(false); U = u; cols = nc; rows = nr; ox = Math.round((w - nc * u) / 2); oy = Math.round((h - nr * u) / 2);
      plate.style.setProperty("--u", u + "px"); plate.style.backgroundPosition = ox + "px " + oy + "px";
      if (same) return list.forEach(rest);
      list.forEach(function (b) { b.el.remove(); b.sh.remove(); }); list = [];
      scatter().forEach(make);
    }
    host.setAttribute("aria-hidden", "true"); // a toy for the pointer: the card's text says what it is
    host.addEventListener("dragstart", function (e) { e.preventDefault(); });
    var ro = new ResizeObserver(function () { host.isConnected ? size() : ro.disconnect(); });
    ro.observe(host); size();
  }

  window.__agLabsPlay = { sky: sky, bricks: bricks };
})();
