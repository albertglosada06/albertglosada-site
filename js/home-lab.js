/* HOME LAB · the Lab section of the home (Albert, 24 Dec 2026)
   A black band between Snippets and "What I bring": the names on the left, one piece on the right. The line above each
   name is a progress bar; when it fills, the next piece comes in. A name can be picked, and the pause button stops it all.
   Nothing is typed here: title, line, names, texts, images and videos come from the Notion page "Lab" (read from /lab), so
   a new experiment there is a new row here. The Home texts callout of the home has the rest: "Lab button: ..." is the button's
   label, and "Lab Panot: ..." the home's own line for a piece (without it, the first sentence of its text on /lab).
   - an experiment with a video: its bar follows the video (it lasts what the video lasts, 10 s at most); the rest, 7 s
   - Panot comes in as its own site loads: the drawings trace themselves and the stone appears under them (8 s). The lines are
     dist/home-lab-panot.json, laid over the pictures of the Lab page by scripts/home-lab; with another picture there is no drawing.
     Where the frame is wide it takes a copy of the picture with its stones further apart (dist/panot-phone-wide.webp, by spread.py)
   - the piece opens its project, with the pill by the pointer of the case cards, here "Explore" or "Play"; the link in the text is the
     row's own link on the Lab page (its button there), label included
   - it sleeps off screen; with reduced motion nothing moves by itself and each piece shows finished
   Styles in css/home-lab.css, loaded from here. LIVE since 26 Dec 2026.
   TEST: ?lab=1 (kept in the tab, ?lab=0 off) adds what is still being tried: the rows of dist/lab-draft.html and "How I work". */
(function () {
  "use strict";
  if (window.__agHomeLab) return;
  window.__agHomeLab = true;
  var TEST = false;
  try {
    var q = /[?&]lab=([01])/.exec(location.search);
    if (q) q[1] === "1" ? sessionStorage.setItem("agLab", "1") : sessionStorage.removeItem("agLab");
    TEST = sessionStorage.getItem("agLab") === "1";
  } catch (e) {}

  var SVG = "http://www.w3.org/2000/svg", here = document.currentScript.src, TIME = 7000, DRAWN = 8000, LONGEST = 10, WAIT = 2500;
  /* where a loop starts here, in seconds: the bricks loop opens on the finished building and takes it apart first */
  var START = { "bricks-loop": 4.2, "bricks-builds": 21.4 }; // the second goes through several: here, the Sagrada Família going up, the last stretch
  var ICON = {
    pause: "M615-200q-24.75 0-42.37-17.63Q555-235.25 555-260v-440q0-24.75 17.63-42.38Q590.25-760 615-760h55q24.75 0 42.38 17.62Q730-724.75 730-700v440q0 24.75-17.62 42.37Q694.75-200 670-200h-55Zm-325 0q-24.75 0-42.37-17.63Q230-235.25 230-260v-440q0-24.75 17.63-42.38Q265.25-760 290-760h55q24.75 0 42.38 17.62Q405-724.75 405-700v440q0 24.75-17.62 42.37Q369.75-200 345-200h-55Z",
    play: "M320-258v-450q0-14 9-22t21-8q4 0 8 1t8 3l354 226q7 5 10.5 11t3.5 14q0 8-3.5 14T720-458L366-232q-4 2-8 3t-8 1q-12 0-21-8t-9-22Z"
  };
  var TALL = matchMedia("(max-width:768px),(min-width:901px)"); // where the picture captioned "Phone" fits better: the same widths as in the CSS
  var WIDE = matchMedia("(min-width:1281px)"); // where the frame is clearly wider than the tall picture; below, the opened one would lose its margins
  var still = matchMedia("(prefers-reduced-motion:reduce)"), data = null, drawings = {};

  function el(tag, cls, parent, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function lines(e) { return e.textContent.replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n"); } // keeps the line breaks typed in Notion
  function words(e) { return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }

  /* ---------- the Lab page, as data ---------- */
  function big(i) { return i.getAttribute("src").replace(/\?width=\d+$/, "?width=2400"); }
  function only(p) { // a paragraph made only of links ("Explore the tiles", "Case study"): the first one, which opens the piece
    var a = p.querySelectorAll("a[href]"), rest = p.textContent;
    a.forEach(function (x) { rest = rest.replace(x.textContent, ""); });
    return a.length && !/[^\s\u00b7|]/.test(rest) ? a[0] : null;
  }
  function texts(c) { return [].slice.call(c.querySelectorAll("p.notion-text:not(.color-gray)")); }
  function first(c) { // the first sentence of the description: neither the grey date line nor the link
    var p = texts(c).filter(function (p) { return words(p) && !only(p); })[0];
    return (/^.*?[.?!](?=\s|$)/.exec(words(p)) || [words(p)])[0];
  }
  function read(html) {
    var art = new DOMParser().parseFromString(html, "text/html").querySelector("article.notion-root");
    var h1 = art && art.querySelector("h1"), name = h1 && h1.querySelector("strong");
    if (!name) return null;
    var title = words(name), items = [];
    art.querySelectorAll(".notion-callout:not(.bg-gray-light)").forEach(function (c) {
      var h = c.querySelector("h2"), imgs = c.querySelectorAll(".notion-image img"), img = imgs[imgs.length - 1], v = c.querySelector(".notion-video source[src], .notion-video video[src]");
      if (!h || !img) return;
      var phone = imgs.length > 1 && /^phone$/i.test(imgs[0].alt) && imgs[0]; // a first image captioned "Phone" is the picture for phones
      var go = texts(c).map(only).filter(Boolean)[0];
      items.push({
        href: go && go.getAttribute("href"), label: words(go),
        name: words(h).replace(/\s*\u2197$/, ""), text: first(c), // the home has a line of its own for each piece: see line()
        img: big(img), phone: phone && big(phone), alt: img.alt === "image" ? "" : img.alt,
        video: v && v.getAttribute("src")
      });
    });
    art.querySelectorAll("[data-ag-line]").forEach(function (p) { // TEST only: the home's lines, from dist/lab-draft.html
      items.forEach(function (it) { if (it.name === p.getAttribute("data-ag-line")) it.line = words(p); });
    });
    return items.length > 1 ? { title: title, line: lines(h1).slice(title.length).trim(), items: items } : null;
  }

  function file(url) { return (/([^/]+)\.\w+(\?|$)/.exec(url || "") || [])[1]; } // its name, without folder or extension
  function folder() { return here.replace(/js\/home-lab\.js.*$/, "dist/").replace(/[^/]*$/, ""); }

  /* ---------- the section ---------- */
  function build(d) {
    var s = el("section", "ag-hl"), box = el("div", "ag-hl-in", s), head = el("div", "ag-hl-head", box);
    var h = el("h2", "", head, d.title.replace(/\.$/, "")), x = window.__HTX && window.__HTX().s || {};
    h.id = "ag-hl-title"; s.setAttribute("aria-labelledby", h.id);
    if (/\.$/.test(d.title)) el("span", "ag-hl-dot", h, ".");
    el("p", "", head, d.line);
    var stage = el("div", "ag-hl-stage", box), wrap = el("div", "ag-hl-names", box), list = el("ul", "", wrap);
    var rows = d.items.map(function (it) {
      var r = { item: it, li: el("li", "", list), piece: el(it.href ? "a" : "div", "ag-hl-piece", stage) };
      if (it.href) { out(r.piece, it.href); r.piece.tabIndex = -1; r.piece.setAttribute("aria-hidden", "true"); r.piece.setAttribute("data-verb", it.label.trim().split(/\s/)[0]); } // the link in the text is the one for keyboards and screen readers
      r.btn = el("button", "ag-hl-row", r.li); r.btn.type = "button";
      r.fill = el("i", "", el("span", "ag-hl-bar", r.btn));
      el("span", "ag-hl-name", r.btn, it.name);
      r.text = el("div", "", el("div", "ag-hl-text", r.li)); el("p", "", r.text, x["Lab " + it.name] || it.line || it.text); // "Lab Panot: ..." in the Home texts of Notion; without it, the first sentence of /lab
      if (it.href) { var go = el("a", "ag-hl-go", r.text, it.label + "\u00a0"); out(go, it.href); el("span", "ag-i ag-i--arrow-outward", go).setAttribute("aria-hidden", "true"); }
      var host = it.video ? r.piece : el("div", "ag-hl-frame", r.piece);
      if (it.video) {
        r.piece.classList.add("ag-hl-loose");
        r.video = el("video", "", host); r.video.muted = r.video.playsInline = true;
        r.video.setAttribute("muted", ""); r.video.setAttribute("playsinline", ""); r.video.setAttribute("aria-hidden", "true");
        r.video.preload = "none"; r.video.src = it.video;
        r.from = START[(/([^/]+)\.\w+$/.exec(it.video) || [])[1]] || 0;
      }
      var img = el("img", "", host); img.loading = "lazy"; img.decoding = "async"; img.alt = it.alt;
      var open = it.phone && file(it.phone) + "-wide", wide = open && drawings[open] && folder() + open + ".webp"; // named after the picture: a new one in Notion does without it
      /* the picture and its drawing are chosen together, here and not by a <picture>: Safari kept the wide stone under the drawing of the tall one */
      var views = [it.img, it.phone, wide].map(function (u) { return u && { url: u, svg: !it.video && draw(r, host, u) }; });
      if (it.phone) r.piece.classList.add("has-phone");
      function choose() {
        var on = views[wide && WIDE.matches ? 2 : it.phone && TALL.matches ? 1 : 0];
        views.forEach(function (v) { if (v && v.svg) v.svg.style.display = v === on ? "block" : "none"; });
        img.src = on.url;
      }
      choose(); if (it.phone) TALL.addEventListener("change", choose); if (wide) WIDE.addEventListener("change", choose);
      return r;
    });
    var pp = el("button", "ag-hl-pp"); pp.type = "button"; // both icons are always there: one fades into the other
    pp.innerHTML = ["pause", "play"].map(function (k) { return '<svg class="' + k + '" viewBox="0 -960 960 960" aria-hidden="true"><path d="' + ICON[k] + '"/></svg>'; }).join("");
    el("a", "ag-btn-light ag-hl-btn", box, x["Lab button"] || "Visit the Lab").href = "/lab";
    pill(stage);
    return { el: s, rows: rows, stage: stage, pp: pp };
  }

  function out(a, href) { a.href = href; a.target = "_blank"; a.rel = "noopener"; } // the projects are sites of their own: another tab, and the arrow says so

  /* the "View" pill of the case cards (js/home-head.js makes it and moves it with the pointer): here it is only shown, with
     the first word of the project's link ("Explore", "Play"), as on /lab; the cases get their own word back */
  function pill(stage) {
    var word, timer = 0;
    function show(a) {
      var v = document.querySelector(".ht-vp"), on = !!a;
      if (!v || !on && !v.classList.contains("is-lab")) return;
      if (word === undefined) word = v.textContent;
      clearTimeout(timer);
      if (on) v.textContent = a.getAttribute("data-verb") || word;
      else timer = setTimeout(function () { v.textContent = word; }, 150); // once it has faded out
      v.classList.toggle("is-lab", on);
    }
    stage.addEventListener("mousemove", function (e) { show(e.target.closest("a")); }, { passive: true });
    stage.addEventListener("mouseleave", function () { show(); });
    window.addEventListener("scroll", function () { if (!stage.matches(":hover")) show(); }, { passive: true });
  }

  /* the drawing of a picture, as large as the picture: one SVG over it, so the lines are sharp on any screen */
  function draw(r, host, url) {
    var d = drawings[file(url)];
    if (!d) return;
    var svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("class", "ag-hl-lines"); svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 " + d.size.join(" ")); svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    d.lines.forEach(function (l) { var p = document.createElementNS(SVG, "path"); p.setAttribute("pathLength", 1); p.setAttribute("d", l[1]); p.style.animationDelay = l[0] * 1.6 + "ms"; svg.appendChild(p); });
    host.appendChild(svg); host.style.background = d.ground; r.drawn = true;
    new ResizeObserver(function () { var b = host.getBoundingClientRect(); if (b.width) svg.style.strokeWidth = 1 / Math.max(b.width / d.size[0], b.height / d.size[1]); }).observe(host); // 1px at any size
    return svg;
  }

  /* It comes out of the blur on the way down like the rest of the home (.reveal-blur in the home style), block by block in
     reading order, the names one by one. It starts once a block is well inside the screen, the picture with a quarter of it
     showing: started at the edge, as the cases do, it was over before it could be seen (Albert, 25 Dec).
     What is already on screen, or above, stays as it is. */
  function reveal(s, one) {
    if (still.matches) return;
    var last = 0, seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting || e.target.matches(".ag-hl-stage") && e.intersectionRatio < .25) return;
        seen.unobserve(e.target);
        var now = performance.now(), at = last = Math.max(now, last + 90); // side by side they come one after the other
        setTimeout(function () {
          e.target.classList.add("is-visible");
          setTimeout(function () { e.target.classList.remove("reveal-blur", "is-visible"); }, 900); // nothing of it is left behind
        }, at - now);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: [0, .25] });
    (one ? [one] : s.querySelectorAll("h2,.ag-hl-head p,.ag-hl-btn,.ag-hl-stage,.ag-hl-names li")).forEach(function (b) {
      if (b.getBoundingClientRect().top < innerHeight) return;
      b.classList.add("reveal-blur"); seen.observe(b);
    });
  }

  /* ---------- how it moves ---------- */
  function run(ui) {
    var rows = ui.rows, pp = ui.pp, now = -1, playing = !still.matches, full = !playing, visible = false, seen = false, t = 0, last = 0, raf = 0, mode = "clock";
    function bar(r, v) { r.fill.style.transform = "scaleX(" + v + ")"; }
    function running() { return playing && visible && seen && !document.hidden; }
    function end(r) { return Math.min(r.video.duration || 0, r.from + LONGEST); }

    /* If the video cannot play (blocked or too slow) the clock takes over and the image stays. */
    function roll(r) {
      mode = "wait";
      try { r.video.currentTime = r.from; } catch (e) {}
      var p = r.video.play();
      if (p) p.catch(function (e) { if (e.name !== "AbortError" && rows[now] === r) mode = "clock"; });
    }
    rows.forEach(function (r) {
      if (r.video) r.video.addEventListener("timeupdate", function () {
        if (rows[now] !== r || mode !== "wait" || r.video.paused || r.video.seeking || r.video.currentTime < r.from - .1) return;
        mode = "video"; r.piece.classList.add("is-moving");
      });
    });

    function select(i, done) {
      var old = rows[now], r = rows[i];
      if (old) {
        old.li.classList.remove("is-on"); old.piece.classList.remove("is-on"); old.btn.removeAttribute("aria-current");
        if (old.video) old.video.pause();
        if (old !== r) setTimeout(function () { if (rows[now] !== old) bar(old, 0); }, 450); // empties once it has faded out
      }
      now = i; t = 0; mode = "clock";
      if (pp.previousSibling !== r.btn) { // the pause goes with the active row: it fades out of one and into the other
        var held = document.activeElement === pp, gone = old && !still.matches && pp.cloneNode(true);
        if (gone) {
          gone.classList.add("is-leaving"); gone.setAttribute("aria-hidden", "true"); gone.tabIndex = -1;
          pp.replaceWith(gone); setTimeout(function () { gone.remove(); }, 200);
        }
        r.btn.after(pp); if (held) pp.focus({ preventScroll: true });
      }
      r.li.classList.add("is-on"); r.piece.classList.add("is-on"); r.btn.setAttribute("aria-current", "true");
      bar(r, done ? 1 : 0);
      if (r.drawn) { r.piece.classList.remove("is-drawing"); if (!done) { void r.piece.offsetWidth; r.piece.classList.add("is-drawing"); } }
      if (r.video) { r.piece.classList.remove("is-moving"); if (!done && visible) roll(r); }
    }
    function frame(ts) {
      raf = 0;
      if (!ui.el.isConnected || !running()) return;
      t += Math.min(ts - last, 60); last = ts;
      if (mode === "wait" && t > WAIT) { mode = "clock"; t = 0; rows[now].video.pause(); }
      var r = rows[now], v = mode === "video" ? (r.video.ended ? 1 : (r.video.currentTime - r.from) / (end(r) - r.from)) : mode === "wait" ? 0 : t / (r.drawn ? DRAWN : TIME);
      bar(r, Math.max(0, Math.min(v, 1)));
      if (v >= 1) select((now + 1) % rows.length);
      raf = requestAnimationFrame(frame);
    }
    function sync() { // starts or stops everything after a change
      pp.classList.toggle("is-paused", !playing);
      pp.setAttribute("aria-label", playing ? "Pause" : "Play");
      var r = rows[now];
      ui.el.classList.toggle("is-running", running()); // off screen the drawing waits; paused, it goes straight to the stone
      if (!playing) r.piece.classList.remove("is-drawing");
      if (running()) {
        if (mode === "video") r.video.play().catch(function () {});
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      } else if (r.video) r.video.pause();
    }
    pp.addEventListener("click", function () { playing = !playing; if (playing && full) { full = false; select(now); } sync(); });
    rows.forEach(function (r, i) { r.btn.addEventListener("click", function () { full = !playing; select(i, full); sync(); }); });

    /* every text opens to the height of the tallest one, so the section never changes size */
    function measure() {
      ui.el.style.setProperty("--hl-t", Math.ceil(Math.max.apply(null, rows.map(function (r) { return r.text.offsetHeight; }))) + "px");
    }
    measure(); new ResizeObserver(measure).observe(ui.el);
    if (document.fonts) document.fonts.ready.then(measure);
    select(0, full); sync();
    new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting; sync();
    }, { threshold: .3 }).observe(ui.el);
    var first = new IntersectionObserver(function (es) { // the first piece starts when half of it is in sight
      if (!es[es.length - 1].isIntersecting) return;
      first.disconnect(); seen = true; if (playing) select(now); sync();
    }, { threshold: .5 });
    first.observe(ui.stage);
    document.addEventListener("visibilitychange", sync);
  }

  /* It starts exactly where the grey band of the projects ends. Both are positioned from the article, so nothing here
     depends on the scroll reveals (see "home jumped seconds after loading", 22 Dec 2026). */
  function dock(s) {
    var band = document.querySelector("main.page__index .ht-caseband"), art = s.closest("article");
    if (!band) return;
    var name = document.querySelector("main.page__index .ht-sw"); // its side margin is the one the rest of the home has (16px on phones)
    function fit() {
      var edge = name && innerWidth <= 768 ? Math.round(name.getBoundingClientRect().left) : 0;
      if (edge > 0) s.style.setProperty("--hl-edge", edge + "px"); else s.style.removeProperty("--hl-edge");
      var nav = document.querySelector(".super-navbar"); // it sticks to the top and covers that much of the window
      if (nav && nav.offsetHeight) s.style.setProperty("--hl-nav", nav.offsetHeight + "px");
      var gap = band.offsetTop + band.offsetHeight - s.offsetTop - 1; // one pixel over it: these are whole numbers and the real edges are not, so a white line showed between them on iPhone
      if (Math.abs(gap) >= 1) s.style.setProperty("margin-top", (parseFloat(getComputedStyle(s).marginTop) || 0) + gap + "px", "important");
    }
    fit(); new ResizeObserver(fit).observe(band); new ResizeObserver(fit).observe(art);
  }

  /* TEST only (Albert, 26 Dec): the home without "What I bring", which would move to About. The big closing lines get a small title,
     so that they answer something, and a link to the detail. If it stays, the two texts go to Notion and this to js/home-body.js. */
  function how(main, band) {
    var h1 = main.querySelector("h1.portfolio-has-make-lines"), lines = h1 && h1.querySelector(".portfolio-make-lines"), old = main.querySelector(".ht-rb");
    if (!lines || !old) { if (Date.now() - born < 15000) setTimeout(function () { how(main, band); }, 120); return; }
    var e = band, box = el("div", "ag-how"), title = el("h2", "", box, "How I work"), more = el("a", "ag-how-more", null, "More about how I work\u00a0");
    while ((e = e.nextElementSibling) && e !== h1) if (!e.matches(".portfolio-dark-lead-in")) e.classList.add("ag-how-off");
    more.href = "/about?how=1"; el("span", "ag-i ag-i--arrow-forward", more).setAttribute("aria-hidden", "true"); // ?how=1: the cards are a test there too
    band.after(box); lines.appendChild(more);
    /* js/home-head.js keeps the first line at a fixed distance from whatever comes before it: the padding under the lines.
       Same sum here, so that nothing moves when it does it again; the title comes down over that distance. */
    function flat(x) { return (window.__htFlat || function (n) { return n.getBoundingClientRect(); })(x); }
    function fit() {
      var air = parseFloat(getComputedStyle(lines).paddingBottom) || 0, gap = flat(lines.querySelector("span")).top - flat(box).bottom;
      box.style.setProperty("--how-air", air + "px");
      if (Math.abs(gap - air) >= 1) h1.style.setProperty("margin-top", (parseFloat(getComputedStyle(h1).marginTop) || 0) - (gap - air) + "px", "important");
    }
    fit(); requestAnimationFrame(fit); new ResizeObserver(fit).observe(band);
    dispatchEvent(new Event("resize")); // the dark band and the sky measure again; all of it is below the screen
    if (!still.matches) reveal(box, title), reveal(lines, more);
  }

  /* TEST only: rows still being tried, not in Notion (dist/lab-draft.html), read as if they closed the Lab page */
  function drafts() {
    return fetch(folder() + "lab-draft.html").then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { return t.split("{here}").join(folder()); }).catch(function () { return ""; });
  }

  var born = 0;
  function mount() {
    var main = document.querySelector("main.page__index"), snips = main && main.querySelector(".ht-snips"), after = main && main.querySelector(".ht-rbh");
    if (!main || main.querySelector(".ag-hl")) return;
    if (!snips || !after || !main.querySelector(".ht-caseband") || !data) { if (Date.now() - born < 15000) setTimeout(mount, 120); return; }
    // before the empty lines and the anchor that lead to "What I bring"
    var at = after, prev;
    while ((prev = at.previousElementSibling) && !prev.textContent.trim() && !prev.querySelector("img,video") && !prev.matches(".ht-bandbg,.notion-collection")) at = prev;
    var ui = build(data);
    at.parentNode.insertBefore(ui.el, at);
    dock(ui.el); reveal(ui.el); run(ui); if (TEST) how(main, ui.el);
  }
  function begin() {
    if (!document.querySelector("main.page__index")) return;
    born = Date.now(); mount();
    if (data || begin.asked) return;
    begin.asked = true;
    var css = el("link"); css.rel = "stylesheet"; css.href = here.replace(/js(?=\/home-lab\.js)/, "css").replace(/\.js(?=$|\?)/, ".css");
    Promise.all([
      new Promise(function (ok, no) { css.onload = ok; css.onerror = no; document.head.appendChild(css); }),
      fetch("/lab").then(function (r) { if (!r.ok) throw r.status; return r.text(); }),
      fetch(folder() + "home-lab-panot.json").then(function (r) { return r.json(); }).then(function (d) { drawings = d; }).catch(function () {}), // without them, the still
      TEST ? drafts() : ""
    ]).then(function (r) { data = read(r[1].replace(/<\/article>(?![\s\S]*<\/article>)/, function (end) { return r[3] + end; })); }).catch(function () { begin.asked = false; }); // without the page there is no section
  }
  begin();
  document.addEventListener("routeChangeComplete", function () { requestAnimationFrame(begin); });
  window.addEventListener("popstate", function () { requestAnimationFrame(begin); });
})();
