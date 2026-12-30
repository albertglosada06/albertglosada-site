/* Footer Lego · albertglosada.com (live for everyone since 15 Dec 2026)
   1. Every page with the dark closing, and the Lab, ends with a strip: "© <year> <name> · Made with ♥" on the left, "Back to top ↑" on
      the right (since 18 Dec 2026; phones: on its own line), spanning the navbar's content on wider screens. The year comes
      from the visitor's clock and the name from the navbar, so neither is typed here.
   2. About gets a baseplate: the whole dark band is studs (from 740px) with a smooth tile under the copy, and loose bricks
      on the board below the buttons (8 pieces, 10 from 1200px, 12 from 1600px; phones 6), in small random groups.
      Press a brick, drag it, release: it lands on the nearest free studs, stacking up to 4 high.
   3. On that board, "Play in 3D" (23 Dec 2026): a button at the right that opens bricks.albertglosada.com, as big as
      the closing's other buttons (phones: a brick and "3D" only, so it does not compete with them).
      No brick starts on it or can be dropped on it. Where it fits beside the tile it stands at the top right of the
      band, in the fade where no brick can go, so the whole board is free (Albert 27 Dec 2026).
   Styles in css/footer-lego.css; the script adds their <link> itself, so the site loads only one line. */
(function () {
  "use strict";
  if (window.__agLego) return;
  window.__agLego = true;

  document.documentElement.classList.add("ag-lego-on");
  /* The stylesheet is only fetched when the feature runs: same folder and commit as this script. */
  try {
    var me = document.currentScript && document.currentScript.src;
    if (me && !document.querySelector("link[data-ag-lego]")) {
      var l = document.createElement("link");
      l.rel = "stylesheet"; l.href = me.replace(/footer-lego\.min\.js.*$/, "footer-lego.min.css"); l.setAttribute("data-ag-lego", "");
      // once the board has its real height, let the site's dark-band script measure again
      l.onload = function () { window.dispatchEvent(new Event("resize")); };
      document.head.appendChild(l);
    }
  } catch (e) {}

  var U = 24, MAXZ = 4;
  var BOARD_PATHS = { "/about": 1 }; // About only: its headline is the LEGO line (Albert 12-12)
  var PAL = {
    yellow: ["#FFD43B", "#FFE066", "#D99A00"],
    red: ["#F0473C", "#FF6B60", "#B5221D"],
    blue: ["#3B82F0", "#5D9BFF", "#1A4FAE"],
    white: ["#F4F3EF", "#FFFFFF", "#C9C8C2"]
  };
  /* Shapes come in pairs, one of each pair per side, so both sides weigh the same. */
  var PAIRS = [[[4, 2], [4, 2]], [[2, 2], [2, 2]], [[2, 1], [1, 2]], [[1, 1], [2, 1]]];

  function path() { return location.pathname.replace(/\/+$/, "") || "/"; }
  /* Touch the page only once React has hydrated it (else React error #418 re-renders it), or after 4s. */
  var t0 = Date.now();
  function ready() {
    var a = document.querySelector("article.notion-root");
    if (!a || Date.now() - t0 > 4000 || Object.keys(a).some(function (k) { return k.indexOf("__reactFiber") === 0; })) return true;
    setTimeout(schedule, 80);
    return false;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- back to top (live for everyone since 18 Dec 2026, Albert's pick C) ----------
     Strip reads "© <year> <name> · Made with ♥" on the left and "Back to top ↑" on the right (phones: on its own
     line under it). ?btt=0 turns it off in the tab for comparison (sessionStorage agBttOff), ?btt=1 back on. */
  var BTT = (function () {
    try {
      var m = location.search.match(/[?&]btt=([^&#]*)/);
      if (m) { if (m[1] === "0") sessionStorage.setItem("agBttOff", "1"); else sessionStorage.removeItem("agBttOff"); }
      return sessionStorage.getItem("agBttOff") ? "" : "c";
    } catch (e) { return "c"; }
  })();
  var UP = '<svg viewBox="0 -960 960 960" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false"><path d="M440.39-662.82v477.34q0 16.89 11.33 28.53Q463.04-145.3 480-145.3t28.28-11.65q11.33-11.64 11.33-28.53v-477.34l210.61 210.6q11.82 11.83 28.16 12.16 16.34.32 28.31-11.55 12.05-11.87 11.77-28.29-.29-16.42-12.11-28.45l-278-278q-6.23-6.08-13.5-9.23-7.28-3.16-14.91-3.16-7.64 0-14.87 3.16-7.23 3.15-13.42 9.23l-278 278.57q-12.39 12.67-12.39 28.49 0 15.81 12.52 27.64 11.87 11.82 27.74 11.82t27.7-11.82l211.17-211.17Z"/></svg>';
  function toTop() {
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduce ? "auto" : "smooth" });
    // keyboard and screen reader users continue from the top of the page, not from the footer
    var first = document.querySelector(".super-navbar a[href], .super-navbar button");
    if (first) try { first.focus({ preventScroll: true }); } catch (e) {}
  }
  function backToTop(f, y) {
    if (!BTT) return;
    document.documentElement.classList.add("ag-btt", "ag-btt-" + BTT);
    var b = f.querySelector(".ag-btt-btn");
    if (!b) {
      b = document.createElement("button");
      b.type = "button";
      b.className = "ag-btt-btn";
      b.setAttribute("aria-label", "Back to top");
      b.innerHTML = '<span class="ag-btt-label">Back to top</span>' + UP;
      b.addEventListener("click", toTop);
      f.appendChild(b);
    }
    // c: "© <year> <name> · Made with ♥" on the left (copyright goes with the name, Albert 12-18),
    // the link on the right. The name is the navbar's, so it is never typed in code.
    var c = f.querySelector(".site-footer__content");
    if (c) {
      if (c.firstChild !== y) c.insertBefore(y, c.firstChild);
      var nm = document.querySelector(".super-navbar__logo"), n = nm && nm.textContent.replace(/\s+/g, " ").trim();
      var t = "© " + new Date().getFullYear() + (n ? " " + n : "");
      if (y.textContent !== t) y.textContent = t;
      [].forEach.call(c.children, function (el) { if (/^by\s/i.test(el.textContent.trim()) && !el.classList.contains("ag-by-off")) el.classList.add("ag-by-off"); });
    }
  }

  /* ---------- strip ---------- */
  // the dark closing the strip belongs to; the Lab has its own (pixels)
  var DARK = ".portfolio-dark-backdrop,main:is(.page__lab,.page__labs) .bg-gray-light";
  function strip() {
    var f = document.querySelector(".super-content .site-footer");
    if (!f || !document.querySelector(DARK)) return null;
    if (!f.classList.contains("ag-strip")) f.classList.add("ag-strip");
    var y = f.querySelector(".ag-year");
    if (!y) { y = document.createElement("span"); y.className = "ag-year"; f.appendChild(y); }
    var t = "© " + new Date().getFullYear();
    if (BTT !== "c" && y.textContent !== t) y.textContent = t;
    backToTop(f, y);
    // phones: line the strip up with the closing's text (Albert 12-11: it sat further in).
    // Reference = where the headline's text starts inside the dark band; the right edge mirrors it.
    var bd = document.querySelector(DARK), pad = "";
    if (bd && matchMedia("(max-width:768px)").matches && !wallWanted()) {
      var top = bd.getBoundingClientRect().top, F = f.getBoundingClientRect(), rg = document.createRange(), x = 0;
      [].some.call(document.querySelectorAll(".super-content h1, .super-content h2, .super-content h3"), function (h) {
        var r = h.getBoundingClientRect();
        if (r.top < top || r.bottom > F.top || !h.textContent.trim()) return false;
        rg.selectNodeContents(h); var q = rg.getClientRects()[0]; if (!q) return false;
        x = q.left; return true;
      });
      if (x) pad = Math.max(0, Math.round(x - F.left)) + "px";
    }
    var padR = pad;
    // wider screens: the strip spans the navbar's content, logo to last link (Albert 12-15),
    // so the page's chrome is framed the same top and bottom
    if (!pad) {
      var nav = document.querySelector(".super-navbar"), l = 1e9, rr = -1e9, G = f.getBoundingClientRect();
      if (nav) nav.querySelectorAll("a, button").forEach(function (a) {
        // the link's content box, not its padded box (the E-mail arrow sat 15px in); not a text range
        // either, which leaves out the arrow drawn by CSS
        var r = a.getBoundingClientRect(), cs = getComputedStyle(a);
        if (!r.width || !r.height || cs.visibility === "hidden") return;
        l = Math.min(l, r.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth));
        rr = Math.max(rr, r.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth));
      });
      if (rr > l && rr - l > G.width / 2) { pad = Math.max(0, Math.round(l - G.left)) + "px"; padR = Math.max(0, Math.round(G.right - rr)) + "px"; }
    }
    if (f.style.paddingLeft !== pad || f.style.paddingRight !== padR) {
      if (pad) { f.style.setProperty("padding-left", pad, "important"); f.style.setProperty("padding-right", padR, "important"); }
      else { f.style.removeProperty("padding-left"); f.style.removeProperty("padding-right"); }
    }
    return f;
  }

  /* ---------- board ---------- */
  var board = null, bricks = [], cols = 0, H = 0, rows = 0, maxr = 0, held = null, hx = 0, hy = 0, touchId = null, built = "";

  function cells(b, c, r, w, h) {
    c = c == null ? b.c : c; r = r == null ? b.r : r; w = w || b.w; h = h || b.h;
    var o = []; for (var i = 0; i < w; i++) for (var k = 0; k < h; k++) o.push((c + i) + "," + (r - k)); return o;
  }
  function under(b, c, r) {
    var mine = {}; cells(b, c, r).forEach(function (k) { mine[k] = 1; });
    return bricks.filter(function (o) { return o !== b && cells(o).some(function (k) { return mine[k]; }); });
  }
  function levelAt(b, c, r) { var u = under(b, c, r); return u.length ? 1 + Math.max.apply(null, u.map(function (o) { return o.z; })) : 0; }
  function covered(b) {
    var mine = {}; cells(b).forEach(function (k) { mine[k] = 1; });
    return bricks.some(function (o) { return o !== b && o.z > b.z && cells(o).some(function (k) { return mine[k]; }); });
  }
  // desktop with the whole band as baseplate: bricks may go anywhere on it, up to the fade at the top,
  // but never on the smooth tile that holds the copy (Albert 12-11)
  var wallTop = 0, tile = null;
  function onTile(b, c, r) {
    return !!tile && c < tile.c1 && c + b.w > tile.c0 && r - b.h + 1 <= tile.r1 && r >= tile.r0;
  }
  // "Play in 3D" stands at the page margin (24px from the right edge at every width), two rows high and one row above
  // the strip. c and end = the studs under it (set in build), w = its width in px; "air" = studs to keep around it
  var PLAY = { gap: 24, w: 148, c: 0, end: 0, h: 2, r: 3, up: false };
  // a 2 x 2 brick seen from the corner
  var BRICK = '<svg width="24" height="24" aria-hidden="true" viewBox="-1.85 -1.6 3.7 3.7" fill="currentColor"><path d="M0.00 -1.20L1.73 -0.20L0.00 0.80L-1.73 -0.20Z" opacity=".95"/><path d="M-1.73 -0.20L0.00 0.80L0.00 2.00L-1.73 1.00Z" opacity=".62"/><path d="M1.73 -0.20L0.00 0.80L0.00 2.00L1.73 1.00Z" opacity=".38"/><path d="M-0.36 -0.7v-0.26h0.72v0.26a0.36 0.21 0 0 1 -0.72 0z" fill="#8d8d8d"/><ellipse cx="0" cy="-0.96" rx="0.36" ry="0.21" fill="#fff"/><path d="M0.51 -0.2v-0.26h0.72v0.26a0.36 0.21 0 0 1 -0.72 0z" fill="#8d8d8d"/><ellipse cx="0.87" cy="-0.46" rx="0.36" ry="0.21" fill="#fff"/><path d="M-1.23 -0.2v-0.26h0.72v0.26a0.36 0.21 0 0 1 -0.72 0z" fill="#8d8d8d"/><ellipse cx="-0.87" cy="-0.46" rx="0.36" ry="0.21" fill="#fff"/><path d="M-0.36 0.3v-0.26h0.72v0.26a0.36 0.21 0 0 1 -0.72 0z" fill="#8d8d8d"/><ellipse cx="0" cy="0.04" rx="0.36" ry="0.21" fill="#fff"/></svg>';
  function onPlay(c, r, w, h, air) {
    return !PLAY.up && c < PLAY.end + air && c + w > PLAY.c - air && r - h < PLAY.r + air && r > PLAY.r - PLAY.h - air;
  }
  function okAt(b, c, r) {
    var z = levelAt(b, c, r);
    return { c: c, r: r, z: z, ok: r - b.h + 1 >= 1 && r <= (wallTop || maxr) && c >= 0 && c + b.w <= cols && z <= MAXZ && !onTile(b, c, r) && !onPlay(c, r, b.w, b.h, 0) };
  }
  /* A brick lands where it is projected; if that spot is not allowed it takes the nearest allowed one. */
  function target(b, x, y) {
    var c0 = Math.round(x / U), r0 = Math.round((H - y) / U), t = okAt(b, c0, r0);
    if (t.ok) return t;
    var best = null, bd = 1e9;
    for (var dc = -12; dc <= 12; dc++) for (var dr = -14; dr <= 14; dr++) {
      var d = dc * dc + dr * dr; if (d >= bd) continue;
      var u = okAt(b, c0 + dc, r0 + dr); if (u.ok) { best = u; bd = d; }
    }
    return best || t;
  }
  function px(b) { return { x: b.c * U, y: H - U * b.r }; }
  function place(b, x, y, lift) {
    var t = "translate(" + x + "px," + y + "px)" + (lift ? " scale(1.06)" : "");
    b.el.style.transform = t; b.sh.style.transform = t;
  }
  function lvl(b) {
    var z = b.z;
    b.el.style.zIndex = 10 + 2 * z + 1; b.sh.style.zIndex = 10 + 2 * z;
    b.sh.style.boxShadow = z ? "0 1px 1.5px rgba(0,0,0,.55)," + (2 + 3 * z) + "px " + (5 + 6 * z) + "px " + (10 + 6 * z) + "px rgba(0,0,0,.38)" : "";
  }
  function paint(b) {
    var p = PAL[b.col], s = "";
    [b.el, b.sh].forEach(function (e) { e.style.width = b.w * U + "px"; e.style.height = b.h * U + "px"; });
    b.el.style.background = p[0];
    b.el.style.boxShadow = "inset 0 -1.5px 0 " + p[2] + "66,inset 0 1px 0 rgba(255,255,255,.3),inset 0 0 0 .5px " + p[2] + "88";
    for (var i = 0; i < b.w; i++) for (var j = 0; j < b.h; j++)
      s += '<i style="left:' + (i * U + 5) + "px;top:" + (j * U + 5) + "px;background:radial-gradient(circle at 40% 35%," + p[1] + "," + p[0] + " 70%);box-shadow:1px 1.5px 1.5px " + p[2] + 'cc,inset 0 0 0 .5px rgba(255,255,255,.25)"></i>';
    b.el.innerHTML = s;
  }

  function layout() {
    var narrow = cols < 40;
    var pairs = shuffle(PAIRS.slice());
    if (narrow) pairs = pairs.filter(function (p) { return p[0][0] * p[0][1] < 8; });
    var cl = shuffle(["yellow", "red", "blue", "white"]), cr = shuffle(["yellow", "red", "blue", "white"]);
    // phones use 3 colours per half: the second half always brings the colour the first one lacks,
    // so all four colours show (Albert 12-11: no blue on his iPhone)
    if (narrow) cr = shuffle([cl[3]].concat(shuffle(cl.slice(0, 3)).slice(0, 2))).concat(cl[3]);
    var raw = [];
    pairs.forEach(function (pr, i) {
      var s = shuffle(pr.slice());
      raw.push({ w: s[0][0], h: s[0][1], col: cl[i], left: true }, { w: s[1][0], h: s[1][1], col: cr[i], left: false });
    });
    // Wide screens get a few more pieces so the board doesn't look empty (Albert 12-15: "faltan
    // algunas piezas más, sin pasarnos"): 8 up to 1199px, 10 from 1200, 12 from 1600. Extra pieces are
    // small/medium pairs (no more 4x2), in fresh colours.
    var extra = narrow ? 0 : cols >= 66 ? 2 : cols >= 50 ? 1 : 0;
    if (extra) {
      var ex = shuffle(PAIRS.filter(function (p) { return p[0][0] * p[0][1] < 8; })).slice(0, extra);
      var xl = shuffle(["yellow", "red", "blue", "white"]), xr = shuffle(["yellow", "red", "blue", "white"]);
      ex.forEach(function (pr, i) {
        var s = shuffle(pr.slice());
        raw.push({ w: s[0][0], h: s[0][1], col: xl[i], left: true }, { w: s[1][0], h: s[1][1], col: xr[i], left: false });
      });
    }
    // Small groups placed anywhere on the board (Albert 12-11: not only at the edges,
    // but evenly spread looked too loose). Desktop 3 groups (3+3+2), 4 groups once there are 10+ pieces,
    // phones 2 (3+3).
    // Inside a group bricks sit close (1-3 studs apart) without touching; no colour twice in a group.
    var k = narrow ? 2 : extra ? 4 : 3, groups = [];
    for (var t = 0; t < 80; t++) {
      raw = shuffle(raw); groups = [];
      for (var g = 0; g < k; g++) groups.push([]);
      raw.forEach(function (p, i) { groups[i % k].push(p); });
      if (groups.every(function (gr) { return gr.every(function (p, i) { return gr.indexOf(gr.filter(function (q) { return q.col === p.col; })[0]) === i; }); })) break;
    }
    var occ = {}, out = [], top = Math.min(maxr, narrow ? 8 : 6), slot = (cols - 2) / k, reach = narrow ? 5 : 7;
    function fits(c, r, w, h) {
      // bottom row stays free on load so bricks never sit on the strip (Albert 12-11); people can still drop them there
      if (r - h + 1 < 2 || r > top || c < 1 || c + w > cols - 1 || onPlay(c, r, w, h, 1)) return false;
      for (var i = 0; i < w; i++) for (var j = 0; j < h; j++) if (occ[(c + i) + "," + (r - j)]) return false;
      return true;
    }
    function near(c, r, w, h, d) {
      for (var i = -d; i < w + d; i++) for (var j = -d; j < h + d; j++) if (occ[(c + i) + "," + (r - j)]) return true;
      return false;
    }
    shuffle(groups).forEach(function (gr, gi) {
      var centre = Math.round(1 + slot * (gi + 0.2 + Math.random() * 0.6));
      gr.sort(function (a, b) { return b.w * b.h - a.w * a.h; }).forEach(function (p, pi) {
        if (Math.random() < 0.35) { var t = p.w; p.w = p.h; p.h = t; }
        var best = null, bs = -1;
        for (var n = 0; n < 200; n++) {
          var c = centre + Math.round((Math.random() * 2 - 1) * reach) - Math.floor(p.w / 2);
          c = Math.max(1, Math.min(cols - 1 - p.w, c));
          var r = p.h + 1 + Math.floor(Math.pow(Math.random(), 1.3) * (top - p.h));
          if (!fits(c, r, p.w, p.h)) continue;
          var sc = (pi === 0 ? 1 : near(c, r, p.w, p.h, 1) ? 0 : near(c, r, p.w, p.h, 3) ? 2.2 : 0) + Math.random();
          if (sc > bs) { bs = sc; best = { c: c, r: r }; }
        }
        if (!best) return;
        for (var i = 0; i < p.w; i++) for (var j = 0; j < p.h; j++) occ[(best.c + i) + "," + (best.r - j)] = 1;
        out.push({ w: p.w, h: p.h, col: p.col, c: best.c, r: best.r, z: 0 });
      });
    });
    return out;
  }

  function measureBoard() {
    var W = board.clientWidth; H = board.clientHeight; cols = Math.floor(W / U); rows = Math.round(H / U); maxr = rows - 2;
    PLAY.w = matchMedia("(max-width:739px)").matches ? 68 : 148;
    PLAY.c = Math.floor((W - PLAY.gap - PLAY.w) / U); PLAY.end = Math.ceil((W - PLAY.gap) / U);
  }
  // Runs after wall(): up in the band when there is a stud of plate between the tile and the button, else on the board
  function placePlay() {
    var play = board.querySelector(".ag-play"), y = H - (PLAY.r - PLAY.h / 2) * U;
    PLAY.up = !!tile && PLAY.c > tile.c1;
    if (PLAY.up) {
      var bd = document.querySelector(".portfolio-dark-backdrop").getBoundingClientRect();
      // as far from the top as from the right edge, like the sun and moon switch of the other closings
      y = Math.round(bd.top - board.getBoundingClientRect().top) + PLAY.gap + play.offsetHeight / 2;
    }
    play.style.right = PLAY.gap + "px"; play.style.top = y + "px";
  }

  function buildBricks() {
    var key = cols + "x" + rows + (PLAY.up ? "u" : "");
    if (key === built) return;
    built = key;
    var layer = board.querySelector(".ag-bricks");
    layer.innerHTML = ""; bricks = []; held = null;
    layout().forEach(function (d) {
      var b = { w: d.w, h: d.h, col: d.col, c: d.c, r: d.r, z: 0, el: document.createElement("div"), sh: document.createElement("div") };
      b.el.className = "ag-br"; b.sh.className = "ag-sh";
      b.el.setAttribute("aria-hidden", "true");
      layer.appendChild(b.sh); layer.appendChild(b.el);
      paint(b); lvl(b); var p = px(b); place(b, p.x, p.y);
      bind(b); bricks.push(b);
    });
  }

  function follow(e) {
    if (!held) return;
    var R = board.getBoundingClientRect(), x = e.clientX - R.left - hx, y = e.clientY - R.top - hy;
    place(held, x, y - 6, 1);
    var t = target(held, x, y), g = board.querySelector(".ag-ghost");
    g.style.cssText = "display:block;width:" + held.w * U + "px;height:" + held.h * U + "px;transform:translate(" + t.c * U + "px," + (H - U * t.r) + "px)";
    g.classList.toggle("bad", !t.ok);
    held.t = t;
  }
  function pick(b, e) {
    held = b; var p = px(b), R = board.getBoundingClientRect();
    hx = e.clientX - R.left - p.x; hy = e.clientY - R.top - p.y;
    b.el.classList.remove("snap"); b.sh.classList.remove("snap");
    b.el.classList.add("up"); b.sh.classList.add("up");
    board.classList.add("holding"); follow(e);
  }
  function drop(cancel) {
    var b = held; if (!b) return;
    held = null; touchId = null;
    board.querySelector(".ag-ghost").style.display = "none"; board.classList.remove("holding");
    b.el.classList.remove("up"); b.sh.classList.remove("up"); b.el.classList.add("snap"); b.sh.classList.add("snap");
    if (!cancel && b.t && b.t.ok) { b.c = b.t.c; b.r = b.t.r; b.z = b.t.z; }
    lvl(b); var p = px(b); place(b, p.x, p.y);
  }
  function bind(b) {
    b.el.addEventListener("pointerdown", function (e) {
      e.preventDefault(); e.stopPropagation();
      if (held) return;
      if (covered(b)) { b.el.classList.remove("no"); void b.el.offsetWidth; b.el.classList.add("no"); return; }
      pick(b, e);
      touchId = e.pointerId; // mouse and touch alike: press, drag, release = drop (Albert 12-11)
    });
  }

  function makeBoard() {
    var b = document.createElement("div");
    b.className = "ag-board";
    // the bricks are a toy for the pointer; the link is for everyone
    b.innerHTML = '<div class="ag-plate" aria-hidden="true"></div><div class="ag-bricks" aria-hidden="true"></div><div class="ag-ghost" aria-hidden="true"></div>' +
      '<div class="ag-play"><a class="ag-btn-tonal" href="https://bricks.albertglosada.com/" aria-label="Play in 3D">' + BRICK + '<span><span class="ag-play-more">Play in </span>3D</span></a></div>';
    return b;
  }

  window.addEventListener("pointermove", function (e) { if (touchId === e.pointerId) follow(e); }, { passive: true });
  window.addEventListener("pointerup", function (e) { if (touchId !== e.pointerId) return; follow(e); drop(false); });
  window.addEventListener("pointercancel", function (e) { if (touchId === e.pointerId) drop(true); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") drop(true); });

  /* ---------- run ---------- */
  /* ---------- reveal in step with the page (Albert 12-11: on a fast scroll the board showed before the copy) ----------
     The site fades the closing in as it scrolls into view. The baseplate and tile appear together with the headline,
     the board once the last button is in, then the bricks one by one (100ms apart, 700ms at most). */
  var lastBtn = null, shown = 0, seenAt = 0;
  function seen(el) {
    if (!el) return 1;
    var o = 1;
    for (var n = el; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) {
      var cs = getComputedStyle(n); o *= parseFloat(cs.opacity); if (cs.visibility === "hidden") return 0;
    }
    return o;
  }
  function headline() {
    var bd = document.querySelector(".portfolio-dark-backdrop"); if (!bd) return null;
    var top = bd.getBoundingClientRect().top, hit = null;
    [].some.call(document.querySelectorAll(".super-content h1, .super-content h2, .super-content h3"), function (h) {
      var r = h.getBoundingClientRect(); if (r.top >= top && h.textContent.trim() && (!board || r.bottom <= board.getBoundingClientRect().top)) { hit = h; return true; }
    });
    return hit;
  }
  function reveal() {
    if (!board || shown === 2) return;
    var R = board.getBoundingClientRect(), onScreen = R.top < innerHeight && R.bottom > 0;
    if (onScreen && !seenAt) seenAt = Date.now();
    var late = seenAt && Date.now() - seenAt > 6000;
    if (shown === 0 && (seen(headline()) > .5 || late)) { shown = 1; document.documentElement.classList.add("ag-wall-in"); }
    if (shown === 1 && onScreen && (seen(lastBtn) > .9 || late)) {
      shown = 2;
      shuffle([].slice.call(board.querySelectorAll(".ag-br"))).forEach(function (el, i) {
        var d = Math.min(i * 100, 700); el.style.transitionDelay = d + "ms"; el.previousSibling && (el.previousSibling.style.transitionDelay = (d + 120) + "ms");
      });
      board.classList.add("ag-in");
      setTimeout(function () { if (!board) return; board.classList.add("ag-done"); board.querySelectorAll(".ag-br, .ag-sh").forEach(function (el) { el.style.transitionDelay = ""; }); }, 1400);
    }
  }
  setInterval(reveal, 100);

  function run() {
    if (!ready()) return;
    var f = strip();
    var want = f && BOARD_PATHS[path()];
    if (!want) { if (board) { board.remove(); board = null; built = ""; } document.documentElement.classList.remove("ag-has-board"); return; }
    if (!board) board = makeBoard();
    if (board.nextElementSibling !== f) f.parentNode.insertBefore(board, f);
    document.documentElement.classList.add("ag-has-board");
    fitGap();
    measureBoard();
    wall();
    placePlay();
    buildBricks();
  }
  // Desktop: the whole dark closing becomes baseplate (Albert 12-11). Studs are drawn inside the
  // site's dark backdrop (so they sit under the copy), on the same 24px grid as the board, fading
  // in from the top of the band. The copy sits on a smooth tile snapped to that grid ("placa lisa").
  // Bricks stay on the board below the buttons. Phones keep the board alone.
  // Vertical offset that transforms add to an element (the page's scroll reveal slides blocks up
  // while they fade in). Measuring without it keeps the board and tile from moving once the
  // reveal ends (Albert 12-15: the footer "shrank" a few pixels a moment after load).
  function shiftY(el) {
    var y = 0;
    for (var n = el; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) {
      var cs = getComputedStyle(n);
      if (cs.transform && cs.transform !== "none") { try { y += new DOMMatrixReadOnly(cs.transform).m42; } catch (e) {} }
      if (cs.translate && cs.translate !== "none") { var p = cs.translate.split(" "); if (p[1]) y += parseFloat(p[1]) || 0; }
    }
    return y;
  }
  var wallEl = null, tileEl = null;
  // The baseplate starts at 740px (Albert 12-12: 700 was tight; 12-11: 768 portrait tablets got the phone look with a lot of empty band).
  // Between 740 and 768 the closing copy is centred like on desktop (css), so the tile sits in the middle.
  function wallWanted() { return !!BOARD_PATHS[path()] && !matchMedia("(max-width:739px)").matches; }
  function wall() {
    var bd = document.querySelector(".portfolio-dark-backdrop");
    var on = bd && wallWanted();
    document.documentElement.classList.toggle("ag-has-wall", !!on);
    if (!on) { wallTop = 0; tile = null; if (wallEl) { wallEl.remove(); tileEl.remove(); wallEl = tileEl = null; } return; }
    if (!wallEl) {
      wallEl = document.createElement("div"); wallEl.className = "ag-wall";
      tileEl = document.createElement("div"); tileEl.className = "ag-tile";
    }
    if (wallEl.parentNode !== bd) { bd.appendChild(wallEl); bd.appendChild(tileEl); }
    var B = bd.getBoundingClientRect(), R = board.getBoundingClientRect();
    wallTop = Math.max(maxr, Math.floor((R.bottom - B.top - 160) / U));
    var h = Math.max(0, Math.round(R.top - B.top)), dx = Math.round(R.left - B.left);
    var css = "height:" + h + "px;background-position:" + dx + "px 100%";
    if (wallEl.style.cssText !== css) wallEl.style.cssText = css;
    // union of the copy's text and buttons
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, rg = document.createRange();
    function add(r, dy) {
      if (!r.width || !r.height) return;
      x0 = Math.min(x0, r.left); x1 = Math.max(x1, r.right); y0 = Math.min(y0, r.top - dy); y1 = Math.max(y1, r.bottom - dy);
    }
    document.querySelectorAll(".portfolio-dark-copy:not(.portfolio-closing-empty)").forEach(function (el) {
      // the text itself (not its full-width blocks) and the buttons
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (!n.nodeValue.trim()) continue;
        var dy = shiftY(n.parentElement); rg.selectNodeContents(n);
        Array.prototype.forEach.call(rg.getClientRects(), function (r) { add(r, dy); });
      }
      el.querySelectorAll("a, button").forEach(function (a) { add(a.getBoundingClientRect(), shiftY(a)); });
    });
    if (x1 < x0) { tileEl.style.display = "none"; tile = null; return; }
    // snap to the grid, whose origin is the board's bottom-left corner; 40px of air round the copy
    var gx = R.left, gy = R.bottom, pad = 40;
    var l = gx + Math.floor((x0 - pad - gx) / U) * U, r = gx + Math.ceil((x1 + pad - gx) / U) * U;
    var t = gy + Math.floor((y0 - pad - gy) / U) * U, b = gy + Math.ceil((y1 + pad - gy) / U) * U;
    b = Math.min(b, R.top - U);
    // keep at least one stud column of plate showing on each side
    while (l < B.left + U - 0.5) l += U;
    while (r > B.right - U + 0.5) r -= U;
    // the tile in board cells: columns [c0, c1), rows r0..r1 counted up from the board's bottom
    tile = { c0: Math.round((l - gx) / U), c1: Math.round((r - gx) / U), r0: Math.round((gy - b) / U) + 1, r1: Math.round((gy - t) / U) };
    var tc = "left:" + Math.round(l - B.left) + "px;top:" + Math.round(t - B.top) + "px;width:" + Math.round(r - l) + "px;height:" + Math.round(b - t) + "px";
    if (tileEl.style.cssText !== tc) tileEl.style.cssText = tc;
  }
  // The closing is sized for the old footer, so it can leave a tall empty gap above the
  // board. Pull the board up until the gap under the last closing button is 96px
  // (64px on phones). Only ever shrinks the gap, never grows it (Albert 12-11).
  var shift = 0;
  function fitGap() {
    // last button or link of the closing: anything clickable between the top of the dark band and the board
    var bd = document.querySelector(".portfolio-dark-backdrop"), last = 0;
    var natural = board.getBoundingClientRect().top - shift, top = bd ? bd.getBoundingClientRect().top : -1e9;
    document.querySelectorAll(".super-content a, .super-content button").forEach(function (el) {
      if (board.contains(el) || el.closest(".site-footer")) return;
      var r = el.getBoundingClientRect(); if (!r.height) return;
      var dy = shiftY(el), t = r.top - dy, b = r.bottom - dy;
      if (t >= top && b <= natural && b > last) { last = b; lastBtn = el; }
    });
    if (!last) return;
    // with the baseplate the board must start below the taller tile (+ one stud row)
    // (Albert 12-12: 120 left too much air; 96 lets the tile reach ~2 rows under the buttons)
    var gap = wallWanted() ? 96 : matchMedia("(max-width:768px)").matches ? 64 : 96;
    // shrink only, except with the baseplate, where the board may also move down to clear the tile
    var next = Math.round(last + gap - natural); if (!wallWanted()) next = Math.min(0, next);
    if (Math.abs(next - shift) < 1) return;
    shift = next;
    board.style.marginTop = shift ? "calc(var(--ag-mt) + " + shift + "px)" : "";
  }
  var queued = false;
  function schedule() {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; try { run(); } catch (e) { console.error("[footer-lego]", e); } });
  }
  new MutationObserver(function (m) {
    if (board && m.every(function (x) { return board.contains(x.target); })) return;
    schedule();
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("resize", function () { if (!held) schedule(); });
  // the page's own scripts restyle the closing late (inline padding and margins, after our load
  // timers on desktop), which the MutationObserver above can't see: watch the copy's size instead
  if (window.ResizeObserver) (function () {
    var ro = new ResizeObserver(function () { if (!held) schedule(); }), seen = [];
    setInterval(function () {
      document.querySelectorAll(".portfolio-dark-copy, .portfolio-dark-backdrop, .super-content article.notion-root").forEach(function (el) {
        if (seen.indexOf(el) < 0) { seen.push(el); ro.observe(el); }
      });
    }, 500);
  })();
  schedule();
  // measure again once late layout (reveal animations, fonts) has settled
  window.addEventListener("load", function () { setTimeout(schedule, 600); setTimeout(schedule, 2000); });
})();
