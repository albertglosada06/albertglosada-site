/* Labs · albertglosada.com/labs (22 Dec 2026)
   The closing of the Labs page: a grid of pixels that lights up under the pointer.
   - moving leaves a trail of about a second; a click or tap sends a ring; a pixel twinkles now and then
   - pixels keep away from the copy, each one by a different distance, so the dark area has a ragged edge
   - still with reduced motion, and stopped while it is off screen
   Also adds the strip (© year name · Back to top) and opens the résumé card on its "For agents" side.
   Text and links come from the Notion page "Labs"; the look is css/labs.css. */
(function () {
  "use strict";
  if (window.__agLabs) return;
  window.__agLabs = true;

  var GRID = 16, REACH = 104, FADE = 900, WAVE = 0.75; // px, px, ms, px per ms
  var still = matchMedia("(prefers-reduced-motion: reduce)");

  function pixels(band) {
    var canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
    canvas.className = "ag-labs-px";
    canvas.setAttribute("aria-hidden", "true");
    band.insertBefore(canvas, band.firstChild);
    var cells = [], waves = [], W = 0, H = 0, last = null, raf = 0, prev = 0, nextTwinkle = 0, visible = false;

    /* one box per line of copy, so the dark area follows the words and not a rectangle */
    function copyBoxes(box) {
      var out = [];
      band.querySelectorAll("h2,.notion-text,.ag-labs-strip>*").forEach(function (el) {
        var links = el.querySelectorAll("a"), rects;
        if (links.length) rects = Array.prototype.map.call(links, function (a) { return a.getBoundingClientRect(); });
        else { var r = document.createRange(); r.selectNodeContents(el); rects = Array.prototype.slice.call(r.getClientRects()); }
        rects.forEach(function (q) { if (q.width) out.push({ l: q.left - box.left, r: q.right - box.left, t: q.top - box.top, b: q.bottom - box.top }); });
      });
      return out;
    }
    function layout() {
      var box = band.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), n = 7;
      function rnd() { return (n = n * 16807 % 2147483647) / 2147483647; }
      W = box.width; H = box.height;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var copy = copyBoxes(box);
      cells = [];
      for (var y = 0; y < H; y += GRID) for (var x = 0; x < W; x += GRID) {
        var a = rnd(), b = rnd(), h = y / H, gap = 1e4;
        var density = Math.pow(Math.abs(x / W - .5) * 2, 1.5) * .5 + h * h * .45;
        copy.forEach(function (t) { gap = Math.min(gap, Math.hypot(Math.max(t.l - x - GRID, 0, x - t.r), Math.max(t.t - y - GRID, 0, y - t.b))); });
        var quiet = gap < 12 + Math.pow(rnd(), 1.5) * 76;
        cells.push({ x: x, y: y, quiet: quiet, base: quiet || a > density * .75 ? 17 : b > .97 ? 140 : b > .85 ? 58 : 30, grain: (.35 + rnd() * .65) * Math.min(1, .3 + gap / 130), e: 0, w: 0 });
      }
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i], v = Math.round(c.base + (235 - c.base) * Math.max(c.e, c.w));
        if (v < 19) continue;
        ctx.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
        ctx.fillRect(c.x + 1, c.y + 1, GRID - 2, GRID - 2);
      }
    }
    function light(x, y) {
      cells.forEach(function (c) {
        if (c.quiet) return;
        var d = Math.hypot(c.x + 8 - x, c.y + 8 - y);
        if (d < REACH) c.e = Math.max(c.e, Math.pow(1 - d / REACH, 1.4) * c.grain);
      });
    }
    function frame(now) {
      raf = 0;
      if (!canvas.isConnected) return stop();
      var dt = Math.min(now - prev, 50), k = Math.exp(-dt * 3 / FADE), kw = Math.exp(-dt / 90);
      prev = now;
      waves.forEach(function (w) {
        w.r += dt * WAVE;
        var power = Math.max(0, 1 - w.r / w.max);
        cells.forEach(function (c) {
          if (!c.quiet && c.grain > .55 && Math.abs(Math.hypot(c.x + 8 - w.x, c.y + 8 - w.y) - w.r) < 14) c.w = Math.max(c.w, power * .6 * c.grain);
        });
      });
      waves = waves.filter(function (w) { return w.r < w.max; });
      if (now > nextTwinkle) {
        var t = cells[Math.random() * cells.length | 0];
        if (t && !t.quiet) t.e = Math.max(t.e, .45);
        nextTwinkle = now + 260;
      }
      draw();
      cells.forEach(function (c) { c.e = c.e < .01 ? 0 : c.e * k; c.w = c.w < .01 ? 0 : c.w * kw; });
      start(true);
    }
    function start(running) {
      if (raf || !visible || still.matches) return;
      if (!running) prev = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function at(e) { var b = band.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
    function onStill() { cells.forEach(function (c) { c.e = c.w = 0; }); draw(); start(); }

    band.addEventListener("pointermove", function (e) {
      if (still.matches) return;
      var p = at(e), from = last || p, steps = Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / 24) || 1;
      for (var i = 1; i <= steps; i++) light(from.x + (p.x - from.x) * i / steps, from.y + (p.y - from.y) * i / steps);
      last = p; start();
    });
    band.addEventListener("pointerleave", function () { last = null; });
    band.addEventListener("click", function (e) {
      if (still.matches || e.target.closest("a,button")) return;
      var p = at(e);
      waves.push({ x: p.x, y: p.y, r: 0, max: Math.max(420, Math.min(W * .6, 900)) }); start();
    });
    still.addEventListener("change", onStill);
    var io = new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; start(); });
    var ro = new ResizeObserver(layout);
    io.observe(band); ro.observe(band);
    if (document.fonts) document.fonts.ready.then(layout);
    function stop() { io.disconnect(); ro.disconnect(); still.removeEventListener("change", onStill); }
  }

  function strip(band) {
    var s = document.createElement("div"), name = document.createElement("span"), up = document.createElement("button");
    var brand = document.querySelector(".super-navbar__logo-text");
    s.className = "ag-labs-strip";
    name.textContent = "\u00a9 " + new Date().getFullYear() + " " + ((brand && brand.textContent.trim()) || "Albert Garcia");
    up.type = "button"; up.textContent = "Back to top \u2191"; up.setAttribute("aria-label", "Back to top");
    up.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: still.matches ? "auto" : "smooth" });
      var first = document.querySelector(".super-navbar a[href]"); // keyboard users continue from the top too
      if (first) first.focus({ preventScroll: true });
    });
    s.appendChild(name); s.appendChild(up); band.appendChild(s);
  }

  /* The résumé opens in the site's modal, always on "For humans": from this card, switch it to the agents file.
     The modal keeps the press and the click to itself, so this notes what the pointer or the keyboard was on last
     and acts when the modal opens. */
  function agents(root) {
    var a = root.querySelector('h2 a[href$="/about/resume"]'), ours = false, was = false;
    if (!a) return;
    a.addEventListener("pointerover", function (e) { ours = true; e.agLabs = true; });
    a.addEventListener("focus", function () { ours = true; });
    root.ownerDocument.addEventListener("pointerover", function (e) { if (!e.agLabs) ours = false; });
    root.ownerDocument.addEventListener("focusin", function (e) { if (e.target !== a && !e.target.closest("dialog")) ours = false; });
    new MutationObserver(function () {
      var tab = document.querySelector('dialog[open] .ag-rv-seg button[data-v="ai"]'), on = !!tab;
      if (on && !was && ours) setTimeout(function () { if (tab.getAttribute("aria-selected") !== "true") tab.click(); }, 60);
      was = on;
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
  }

  /* Links to a section of another page load it in full, as the site's other links do: the in-app change
     leaves the home without its layout for several seconds. The pieces are both the closing of their page, and the
     address lands a screen above it, so the next page goes to its end and stays there until it settles. */
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("main.page__labs h2 a[href*='#']");
    if (!a || a.pathname === location.pathname) return;
    e.preventDefault(); e.stopPropagation();
    try { sessionStorage.setItem("agLabsEnd", a.pathname); } catch (err) {}
    location.href = a.href;
  }, true);
  (function arrive() {
    var to = null, t0 = Date.now(), stop = false;
    try { to = sessionStorage.getItem("agLabsEnd"); sessionStorage.removeItem("agLabsEnd"); } catch (err) {}
    if (!to || to !== location.pathname) return;
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (n) {
      window.addEventListener(n, function () { stop = true; }, { passive: true, once: true });
    });
    (function end() {
      if (stop || Date.now() - t0 > 4000) return;
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
      setTimeout(end, 100);
    })();
  })();

  /* The sky and the bricks can be used in their own card: js/labs-play.js, fetched only here. */
  var here = document.currentScript && document.currentScript.src;
  function play(root) {
    var cards = [["sky", '/#block'], ["bricks", '/about#block']].map(function (k) {
      var a = root.querySelector('.notion-callout h2 a[href*="' + k[1] + '"]');
      return a && [k[0], a.closest(".notion-callout__content")];
    }).filter(Boolean);
    if (!cards.length || !here) return;
    function put() {
      if (!root.isConnected || !window.__agLabsPlay) return;
      cards.forEach(function (c) {
        var host = document.createElement("div"), cap = c[0] === "bricks" && c[1].querySelector("figcaption"), hint;
        host.className = "ag-labs-play";
        c[1].insertBefore(host, c[1].firstChild);
        window.__agLabsPlay[c[0]](host);
        if (cap && cap.textContent.trim()) { // the image's caption in Notion doubles as the hint, until it is used
          hint = document.createElement("span"); hint.className = "ag-labs-hint"; hint.textContent = cap.textContent.trim(); host.appendChild(hint);
          host.addEventListener("pointerdown", function (e) { if (e.target.closest(".ag-labs-brick")) host.classList.add("ag-labs-used"); });
        }
        c[1].classList.add("ag-labs-live");
      });
    }
    if (window.__agLabsPlay) return put();
    var s = document.createElement("script");
    s.src = here.replace(/labs(\.min)?\.js/, "labs-play$1.js"); s.onload = put; document.head.appendChild(s);
  }

  function mount() {
    var root = document.querySelector("main.page__labs article.notion-root");
    if (!root || root.hasAttribute("data-ag-labs")) return;
    // wait for React to take over the page, or it would undo what we add
    if (!Object.keys(root).some(function (k) { return k.indexOf("__reactFiber") === 0; }) && Date.now() - born < 4000) return void setTimeout(mount, 80);
    root.setAttribute("data-ag-labs", "");
    root.querySelectorAll('.notion-image img[alt="image"]').forEach(function (i) { i.alt = ""; }); // the title next to it says what it is
    root.querySelectorAll("h2 a").forEach(function (a) { // "Name ↗": the arrow gets its own smaller, grey span
      var t = a.lastChild, m = t && t.nodeType === 3 && /^(.*?)\s*\u2197$/.exec(t.data), s;
      if (!m) return;
      t.data = m[1]; s = document.createElement("span"); s.className = "ag-labs-go"; s.textContent = "\u2197"; a.appendChild(s);
    });
    var name = root.querySelector("h1 strong"), end = name && name.lastChild; // "Labs.": the full stop gets a span, to blink
    if (end && end.nodeType === 3 && /\.$/.test(end.data)) {
      var dot = document.createElement("span");
      end.data = end.data.slice(0, -1); dot.className = "ag-labs-dot"; dot.textContent = "."; name.appendChild(dot);
    }
    agents(root);
    play(root);
    var band = root.querySelector(".notion-callout.bg-gray-light");
    if (band) { strip(band); pixels(band); }
  }
  var born = Date.now();
  function again() { born = Date.now(); requestAnimationFrame(mount); }
  mount();
  document.addEventListener("routeChangeComplete", again);
  window.addEventListener("popstate", again);
})();
