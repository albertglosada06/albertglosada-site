/* Labs · albertglosada.com/lab (22 Dec 2026)
   The closing of the Labs page: a grid of pixels that lights up under the pointer.
   - moving leaves a trail of about a second; a click or tap sends a ring; a pixel twinkles now and then
   - pixels keep away from the copy, each one by a different distance, so the dark area has a ragged edge
   - still with reduced motion, and stopped while it is off screen
   Also draws Panot's picture (lines, then stone), lights the resume modal's buttons over the black page, and opens the résumé card on its "For agents" side.
   Text and links come from the Notion page "Lab"; the look is css/labs.css. */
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
    var foot = null, tries = 0, cells = [], waves = [], W = 0, H = 0, last = null, raf = 0, prev = 0, nextTwinkle = 0, visible = false;

    /* one box per line of copy, so the dark area follows the words and not a rectangle */
    function copyBoxes(box) {
      var out = [];
      var copy = Array.prototype.slice.call(band.querySelectorAll("h2,.notion-text"));
      if (foot) copy = copy.concat(Array.prototype.slice.call(foot.querySelectorAll(".site-footer__content,.ag-btt-btn")));
      copy.forEach(function (el) {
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
    (function strip() { // the site's footer strip lies over the pixels: they keep away from it too, once it is there
      foot = document.querySelector(".site-footer.ag-strip");
      if (foot) ro.observe(foot); else if (canvas.isConnected && tries++ < 50) setTimeout(strip, 200);
    })();
    if (document.fonts) document.fonts.ready.then(layout);
    function stop() { io.disconnect(); ro.disconnect(); still.removeEventListener("change", onStill); }
  }

  /* The résumé opens in the site's modal, always on "For humans": from this card, switch it to the agents file.
     The modal keeps the press and the click to itself, so this notes what the pointer or the keyboard was on last
     and acts when the modal opens. */
  function agents(root) {
    var a = root.querySelector('.notion-callout a[href$="/about/resume"]'), ours = false, was = false;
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
    var a = e.target.closest && e.target.closest("main:is(.page__lab,.page__labs) .notion-callout a[href*='#']");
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

  /* The sky can be used in its own row: js/labs-play.js, fetched only here. */
  var here = document.currentScript && document.currentScript.src;
  function play(root) {
    var a = root.querySelector('.notion-callout a[href*="/#block"]'), row = a && a.closest(".notion-callout__content");
    if (!row || !here) return;
    function put() {
      if (!root.isConnected || !window.__agLabsPlay) return;
      var host = document.createElement("div");
      host.className = "ag-labs-play";
      row.insertBefore(host, row.firstChild);
      window.__agLabsPlay.sky(host);
      row.classList.add("ag-labs-live");
    }
    if (window.__agLabsPlay) return put();
    var s = document.createElement("script");
    s.src = here.replace(/labs(\.min)?\.js/, "labs-play$1.js"); s.onload = put; document.head.appendChild(s);
  }

  /* A caption with several names, "Sagrada Família / Barcelona taxi / Duck", goes with a video that shows one after another, the same
     time each: the name changes with them. SWAP = the seconds in which each one leaves; the next goes up after that. */
  var SWAP = 3.4;
  function builds(v, name) {
    var all = name.textContent.split(/\s+\/\s+/), now = 0;
    if (all.length < 2) return;
    name.textContent = all[0];
    v.addEventListener("timeupdate", function () {
      var each = v.duration / all.length, i = each && Math.floor((v.currentTime - SWAP) / each + 1) % all.length;
      if (i === now || !(i >= 0)) return;
      now = i; name.classList.add("is-off");
      setTimeout(function () { name.textContent = all[now]; name.classList.remove("is-off"); }, 200);
    });
  }

  /* A Notion video in an experiment becomes a silent loop that fills the piece. It plays while it is on screen; the image next
     to it in Notion is its first frame, and all there is with reduced motion. A press on it does what the row's button does. */
  function films(root) {
    root.querySelectorAll(".notion-callout:not(.bg-gray-light) .notion-callout__content").forEach(function (c) {
      var from = c.querySelector(".notion-video video"), img = c.querySelector(".notion-image img"), cap = c.querySelector(".notion-image figcaption"), src, host, v, name;
      src = from && (from.currentSrc || from.src || (from.querySelector("source") || {}).src);
      if (!src) return;
      host = document.createElement("div"); host.className = "ag-labs-play ag-labs-film";
      v = document.createElement("video");
      v.setAttribute("aria-hidden", "true"); v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "none";
      if (img) v.poster = img.currentSrc || img.src;
      v.src = src; from.removeAttribute("src"); from.textContent = ""; from.load(); // the hidden original must not download the file too
      host.appendChild(v);
      if (cap && cap.textContent.trim()) { name = document.createElement("span"); name.className = "ag-labs-name"; name.textContent = cap.textContent.trim(); host.appendChild(name); } // what it shows: the image's caption in Notion
      if (name) builds(v, name);
      c.insertBefore(host, c.firstChild); c.classList.add("ag-labs-live");
      host.addEventListener("click", function () { var a = c.querySelector(".ag-labs-btn"); if (a) a.click(); });
      var seen = false;
      function run() { if (seen && !still.matches) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }
      new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; run(); }, { threshold: .3 }).observe(host);
      still.addEventListener("change", run);
    });
  }

  // the brick of the same button on the About board (js/footer-lego.js), lit for a white button: light on top, dark sides (Albert)
  var BRICK = '<svg width="24" height="24" aria-hidden="true" viewBox="-1.85 -1.6 3.7 3.7"><path d="M0-1.2 1.73-.2 0 .8-1.73-.2Z" fill="#b9b9b9"/><path d="M-1.73-.2 0 .8V2L-1.73 1Z" fill="#6b6b6b"/><path d="M1.73-.2 0 .8V2L1.73 1Z" fill="#272727"/><path d="M-0.36 -0.96v.26a.36.21 0 0 0 .72 0v-.26z" fill="#6b6b6b"/><ellipse cx="0" cy="-0.96" rx=".36" ry=".21" fill="#dcdcdc"/><path d="M0.51 -0.46v.26a.36.21 0 0 0 .72 0v-.26z" fill="#6b6b6b"/><ellipse cx="0.87" cy="-0.46" rx=".36" ry=".21" fill="#dcdcdc"/><path d="M-1.23 -0.46v.26a.36.21 0 0 0 .72 0v-.26z" fill="#6b6b6b"/><ellipse cx="-0.87" cy="-0.46" rx=".36" ry=".21" fill="#dcdcdc"/><path d="M-0.36 0.04v.26a.36.21 0 0 0 .72 0v-.26z" fill="#6b6b6b"/><ellipse cx="0" cy="0.04" rx=".36" ry=".21" fill="#dcdcdc"/></svg>';

  /* A paragraph that is only links is the experiment's buttons: the first in the light style, any other (the case study) in the
     tonal one, the same pair as in the closing. "Play in 3D" gets its brick, and a press on the row's image does the same. */
  function buttons(root) {
    root.querySelectorAll(".notion-callout:not(.bg-gray-light) .notion-text").forEach(function (p) {
      var a = p.querySelectorAll("a"), words = "";
      a.forEach(function (l) { words += l.textContent; });
      if (!a.length || words.replace(/\s/g, "") !== p.textContent.replace(/\s/g, "")) return;
      p.classList.add("ag-labs-cta");
      a.forEach(function (l, i) { l.classList.add(i ? "ag-btn-tonal" : "ag-btn-light", "ag-labs-btn"); });
      p.parentNode.querySelectorAll(".notion-image").forEach(function (i) {
        i.classList.add("ag-labs-open");
        i.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); a[0].click(); }, true);
      });
      if (/(^|\.)albertglosada\.com$/.test(a[0].hostname)) a[0].removeAttribute("target"); // Super opens the subdomains in a new tab; they have their own way back to Labs
      if (/^Play in 3D/.test(a[0].textContent.trim())) a[0].insertAdjacentHTML("afterbegin", BRICK);
    });
  }

  /* over the dark veil the resume's dark download buttons become the site's light ones (phones keep them: white page) */
  var wide = matchMedia("(min-width:601px)"), watching = false;
  function resume() {
    var light = wide.matches && !!document.querySelector("main:is(.page__lab,.page__labs)");
    [].forEach.call(document.querySelectorAll("dialog.agr .ag-rv-a.ag-btn-dark,dialog.agr .ag-rv-a.ag-btn-light"), function (a) {
      if (a.classList.contains("ag-btn-light") === light) return;
      a.classList.toggle("ag-btn-light", light);
      a.classList.toggle("ag-btn-dark", !light);
    });
  }

  function overDark() {
    if (watching) return;
    watching = true;
    new MutationObserver(resume).observe(document.body, { childList: true, subtree: true });
    wide.addEventListener("change", resume); resume();
  }

  /* Panot's picture draws itself, lines first and stone after, 8 s a turn, as in the Lab section of the home (js/home-lab.js):
     same lines (dist/home-lab-panot.json), one SVG over each picture. It sleeps off screen; with reduced motion, only the stone. */
  var SVG = "http://www.w3.org/2000/svg", TURN = 8000, drawings;
  function trace(box, d) {
    var svg = document.createElementNS(SVG, "svg"), seen = false, timer = 0;
    svg.setAttribute("class", "ag-labs-lines"); svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 " + d.size.join(" ")); svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    d.lines.forEach(function (l) {
      var p = document.createElementNS(SVG, "path");
      p.setAttribute("pathLength", 1); p.setAttribute("d", l[1]); p.style.animationDelay = l[0] * 1.6 + "ms"; svg.appendChild(p);
    });
    box.appendChild(svg);
    box.style.setProperty("background", d.ground, "important");
    new ResizeObserver(function () { // 1px at any size
      var b = box.getBoundingClientRect();
      if (b.width) svg.style.strokeWidth = 1 / Math.max(b.width / d.size[0], b.height / d.size[1]);
    }).observe(box);
    function turn() {
      clearTimeout(timer);
      box.classList.remove("is-drawing");
      if (!seen || still.matches || !box.isConnected) return;
      if (!document.documentElement.classList.contains("ag-lab-in")) return; // behind the mark; it starts with the content
      void box.offsetWidth;
      box.classList.add("is-drawing");
      timer = setTimeout(turn, TURN);
    }
    new IntersectionObserver(function (es) {
      var on = es[es.length - 1].isIntersecting;
      if (on !== seen) { seen = on; turn(); }
    }, { threshold: .4 }).observe(box);
    still.addEventListener("change", turn);
    document.addEventListener("ag-lab-in", turn);
  }
  function drawn(root) {
    if (!here) return;
    drawings = drawings || fetch(here.replace(/labs(\.min)?\.js.*$/, "home-lab-panot.json")).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
    drawings.then(function (all) {
      root.querySelectorAll(".notion-image").forEach(function (box) {
        var img = box.querySelector("img"), name = img && (/([^/]+)\.\w+(\?|$)/.exec(img.getAttribute("src") || "") || [])[1];
        if (all[name]) trace(box, all[name]);
      });
    }).catch(function () { drawings = null; }); // without the lines, the still picture
  }

  /* the pill beside the pointer of the home's cards (js/home-head.js), over a picture that opens its project; mouse only.
     There it says "View"; here, the first word of the row's own button in Notion: "Explore" the tiles, "Play" in 3D */
  function view(root) {
    if (!matchMedia("(hover:hover) and (pointer:fine)").matches || document.querySelector(".ag-labs-view")) return;
    var v = document.createElement("div");
    v.className = "ag-labs-view"; v.setAttribute("aria-hidden", "true");
    root.appendChild(v);
    var S = ".ag-labs-open,.ag-labs-film";
    function on(e) {
      var a = e && e.closest(".notion-callout__content").querySelector(".ag-labs-btn");
      if (a) v.textContent = a.textContent.trim().split(/\s/)[0];
      v.classList.toggle("is-on", !!a);
    }
    root.addEventListener("mousemove", function (e) {
      v.style.transform = "translate(" + (e.clientX + 14) + "px," + (e.clientY + 18) + "px)";
      on(e.target.closest(S));
    }, { passive: true });
    root.addEventListener("mouseleave", function () { on(false); });
    addEventListener("scroll", function () { if (!root.querySelector(":is(" + S + "):hover")) on(false); }, { passive: true });
  }

  function mount() {
    var root = document.querySelector("main:is(.page__lab,.page__labs) article.notion-root");
    if (!root || root.hasAttribute("data-ag-labs")) return;
    // wait for React to take over the page, or it would undo what we add
    if (!Object.keys(root).some(function (k) { return k.indexOf("__reactFiber") === 0; }) && Date.now() - born < 4000) return void setTimeout(mount, 80);
    root.setAttribute("data-ag-labs", "");
    root.querySelectorAll('.notion-image img[alt="Phone"]').forEach(function (i) { i.setAttribute("aria-hidden", "true"); }); // the alt only marks it for css/labs.css
    root.querySelectorAll('.notion-image img[alt="image"]').forEach(function (i) { i.alt = ""; }); // the title next to it says what it is
    var name = root.querySelector("h1 strong"), end = name && name.lastChild; // "Labs.": the full stop gets a span, to blink
    if (end && end.nodeType === 3 && /\.$/.test(end.data)) {
      var dot = document.createElement("span");
      end.data = end.data.slice(0, -1); dot.className = "ag-labs-dot"; dot.textContent = "."; name.appendChild(dot);
    }
    buttons(root);
    films(root);
    view(root);
    agents(root);
    play(root);
    drawn(root);
    overDark();
    var band = root.querySelector(".notion-callout.bg-gray-light");
    if (band) pixels(band);
    enter();
  }
  /* only a change of page fades to black: the first paint is already dark */
  addEventListener("load", function () { setTimeout(function () { document.documentElement.classList.add("ag-lab-fade"); }, 300); });
  /* the way in (css/labs.css): the lights go down on a click towards the Lab, then the mark, then the content.
     The browser freezes the old page as soon as the new one answers, in the middle of the fade: so the page is fetched
     during the fade and opened when it ends */
  var LEAVE = 300, HOLD = 900, html = document.documentElement; // ms of the fade, and of the mark: long enough to be seen
  function enter() {
    var nav = performance.getEntriesByType("navigation")[0], paint = performance.getEntriesByType("paint")[0];
    var back = nav && nav.type === "back_forward"; // going back is not an entrance
    var wait = back || still.matches ? 0 : Math.max(0, HOLD - (performance.now() - (paint ? paint.startTime : 0)));
    var after = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    html.classList.remove("ag-lab-leave");
    // Panot's lines too, or its picture showed for a moment before drawing itself
    Promise.all([after(wait), still.matches ? 0 : Promise.race([drawings, after(1500)])]).then(function () {
      html.classList.add("ag-lab-in"); document.dispatchEvent(new Event("ag-lab-in"));
    });
  }
  addEventListener("click", function (e) { // on window, capturing: the navbar's own script stops the click there
    var a = e.target.closest && e.target.closest("a[href]"), lab = /^\/labs?\/?$/;
    if (!a || still.matches || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
    if (a.origin !== location.origin || !lab.test(a.pathname) || lab.test(location.pathname)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (html.classList.contains("ag-lab-leave")) return;
    var next = document.createElement("link");
    next.rel = "prefetch"; next.href = a.href; document.head.appendChild(next);
    html.classList.add("ag-lab-leave");
    setTimeout(function () { location.assign(a.href); }, LEAVE);
    setTimeout(function () { html.classList.remove("ag-lab-leave"); }, 8000); // the page never came
  }, true);
  addEventListener("pageshow", function () { html.classList.remove("ag-lab-leave"); }); // back from the Lab
  var born = Date.now();
  function again() { born = Date.now(); requestAnimationFrame(mount); }
  mount();
  document.addEventListener("routeChangeComplete", again);
  window.addEventListener("popstate", again);
})();
