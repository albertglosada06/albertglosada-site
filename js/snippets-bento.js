/* SNIPPETS BENTO (home, EXPLORATION 2026-12-17, only with ?snb=1 or ?snb=2)
   ?snb=3 = two rows drifting in opposite directions (drag, pause). ?snb=2 = full window width, justified
   rows (see WIDE / BEST below). ?snb=1 = the column bento.
   Instead of the Snippets carousel, one bento grid with many pieces at once. The 2:1 snippets that are
   really several pieces (Nescafé, La Vuelta, Font Vella) are split into their single pieces, and the
   other ones get a crop that fits their tile. Nothing new is uploaded: every tile reads the same Notion
   image as the carousel (2400px) and frames part of it.
   - Desktop / tablet (column >= 600px): 12 columns, square row unit, hand-placed tiles (LAYOUT).
   - Phones: 2 columns, wide / square / tall tiles packed in order.
   - Hover: the tile's Notion tags appear and the image eases in a little. Click / Enter: the whole
     snippet opens in a viewer (arrows, Esc, swipe), same order as Notion.
   - The Donettes 3D tile plays the same MP4 as the carousel (muted loop, only on screen, never with
     reduced motion).
   The carousel stays in the page, hidden, so ?snb=0 or no flag = the site as it is.
   Tiles without f show the Notion media (GIF, video) framed by crop, in the source's pixels. */
(function () {
  var MODE = (location.search.match(/[?&]snb=([123])\b/) || [])[1];
  if (!MODE) return;

  var P = "main.page__index.page__index.page__index";
  var GAP = 12, GAP_S = 8;

  /* Tiles. k = start of the image file name. c/w = first column / columns, r/h = first row / rows (desktop).
     f = crop exported from Figma at 2x the desktop tile (file "Portfolio · Case study images", Snippets ·
     Explorations page, section "Bento · recortes 2x"), served from img/snippets-bento/ in this repo. The
     first cuts were CSS crops of the 2400px Notion images and looked soft on retina (17 Dec 2026).
     m = phone shape: w wide (2 cols, 2:1), s square, t tall (1:2); the order is chosen so the 2 columns pack
     without holes. Phones show no tags on the tiles (no hover); the viewer shows them. crop = [x, y, w, h] in source pixels. */
  var LAYOUT = [
    { k: "snippet-08-donettes-grafica", f: "bento-01-donettes-grafica", c: 1, w: 8, r: 1, h: 4, m: "w" },
    { k: "snippet-06-lavuelta-logo", f: "bento-02-lavuelta-logo", c: 9, w: 4, r: 1, h: 4, m: "s" },
    { k: "snippet-04-nescafe", f: "bento-03-nescafe-box", c: 1, w: 4, r: 5, h: 3, m: "w" },
    { k: "snippet-07-lavuelta", f: "bento-04-lavuelta-poster", c: 5, w: 4, r: 5, h: 3, m: "s" },
    { k: "snippet-02-donuts-pocket-ad", f: "bento-05-donuts-ad", c: 9, w: 4, r: 5, h: 6, m: "t" },
    { k: "snippet-11-donettes-3d", c: 1, w: 3, r: 8, h: 3, m: "s", crop: [540, 0, 1080, 1080], video: 1 },
    { k: "snippet-09-fontvella", f: "bento-07-fontvella-logos", c: 4, w: 5, r: 8, h: 3, m: "w" },
    { k: "snippet-05-donettes-mupi", f: "bento-08-donettes-mupi", c: 1, w: 4, r: 11, h: 6, m: "t" },
    { k: "snippet-04-nescafe", f: "bento-09-nescafe-pos", c: 5, w: 4, r: 11, h: 3, m: "s" },
    { k: "snippet-09-fontvella", f: "bento-10-fontvella-bottles", c: 9, w: 4, r: 11, h: 3, m: "s" },
    { k: "snippet-07-lavuelta", f: "bento-11-lavuelta-banners", c: 5, w: 5, r: 14, h: 3, m: "w" },
    { k: "snippet-01-donuts-pocket", f: "bento-12-donuts-pocket", c: 10, w: 3, r: 14, h: 3, m: "s" },
    { k: "cba_design_tazaroja", c: 1, w: 5, r: 17, h: 3, m: "w" },
    { k: "snippet-10-milkana", f: "bento-14-milkana", c: 6, w: 3, r: 17, h: 3, m: "s" },
    { k: "snippet-04-nescafe", f: "bento-15-nescafe-posters", c: 9, w: 4, r: 17, h: 3, m: "s" }
  ];

  var css =
    P + " .ht-snips.snb-on>.ht-sn-wrap," + P + " .ht-snips.snb-on>.ht-ctl{display:none!important}" +
    P + " .snb{container-type:inline-size;box-sizing:border-box;margin:0 auto}" +
    P + " .snb-g{display:grid;gap:" + GAP + "px;grid-template-columns:repeat(12,minmax(0,1fr));grid-auto-rows:calc((100cqi - " + (11 * GAP) + "px)/12)}" +
    P + " .snb-t{position:relative;overflow:hidden;border-radius:12px;background:#ececea;cursor:zoom-in;outline:none;-webkit-tap-highlight-color:transparent;isolation:isolate}" +
    P + " .snb-t>img," + P + " .snb-t>video{position:absolute;left:0;top:0;max-width:none!important;margin:0!important;border-radius:0!important;clip-path:none!important;transform-origin:var(--o,50% 50%);transition:transform .6s cubic-bezier(.22,1,.36,1),opacity .4s ease-out;opacity:0}" +
    P + " .snb-t>.snb-in{opacity:1}" +
    P + " .snb-t::after{content:'';position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);pointer-events:none;z-index:2}" +
    P + " .snb-tags{position:absolute;left:12px;bottom:12px;right:12px;z-index:3;display:flex;flex-wrap:wrap;gap:6px;pointer-events:none;opacity:0;transform:translateY(4px);transition:opacity .2s ease-out,transform .2s ease-out}" +
    P + " .snb-tags span," + ".snb-v-tags span{padding:5px 12px;border-radius:999px;background:rgba(1,1,1,.4);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff;font:500 13px/20px var(--font-reading,sans-serif);white-space:nowrap}" +
    "@media (hover:hover){" + P + " .snb-t:hover>img," + P + " .snb-t:hover>video{transform:scale(1.03)}" + P + " .snb-t:hover .snb-tags{opacity:1;transform:none}}" +
    P + " .snb-t:focus-visible{box-shadow:0 0 0 2px #f5f5f3,0 0 0 4px var(--ink,#111)}" +
    P + " .snb-t:focus-visible .snb-tags{opacity:1;transform:none}" +
    "@container (max-width:599px){" + P + " .snb-g{gap:" + GAP_S + "px;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:calc((100cqi - " + (3 * GAP_S) + "px)/4);grid-auto-flow:row dense}" +
    P + " .snb-g>.snb-t{grid-column:auto!important;grid-row:auto!important}" +
    P + " .snb-g>.snb-m-w{grid-column:span 2!important;grid-row:span 2!important}" +
    P + " .snb-g>.snb-m-s{grid-row:span 2!important}" +
    P + " .snb-g>.snb-m-t{grid-row:span 4!important}" +
    P + " .snb-tags{display:none}}" +
    "@media (prefers-reduced-motion:reduce){" + P + " .snb-t>img," + P + " .snb-t>video{transition:none}}" +
    /* viewer: close alone top right (like the resume), the rest at the bottom: tags left, ‹ n of N › centred.
       The piece takes the space between: 68px top and bottom, 16px sides, up to 2x of its file. */
    ".snb-v{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:68px 16px;box-sizing:border-box;background:rgba(245,245,243,.94);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);opacity:0;transition:opacity .2s ease-out}" +
    ".snb-v.snb-in{opacity:1}" +
    ".snb-v-f{position:relative;width:min(100%,calc((100dvh - 136px)*var(--r,2)),var(--mw,1200px));aspect-ratio:var(--r,2);border-radius:12px;overflow:hidden;background:#ececea;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 20px 60px rgba(0,0,0,.10)}" +
    ".snb-v-f img,.snb-v-f video{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover;margin:0!important;border-radius:0!important}" +
    ".snb-v-c{position:fixed;top:16px;right:16px;z-index:2}" +
    ".snb-v-b{position:fixed;left:16px;right:16px;bottom:16px;display:flex;align-items:center;min-height:44px;pointer-events:none}" +
    ".snb-v-b>*{pointer-events:auto}" +
    ".snb-v-tags{display:flex;flex-wrap:wrap;gap:6px;flex:1;min-width:0;padding-right:200px}" +
    ".snb-v-tags span{background:rgba(1,1,1,.55)}" +
    ".snb-v-nav{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:12px}" +
    ".snb-v-n{min-width:64px;text-align:center;font:500 14px/20px var(--font-reading,sans-serif);color:var(--muted,#6b6b6b);font-variant-numeric:tabular-nums;white-space:nowrap}" +
    /* same family as the resume close and the home controls: 44px square, 8px radius, white, 1px #e0e0e0, no shadow */
    ".snb-v button{display:inline-flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;padding:0;border:1px solid #e0e0e0;border-radius:8px;background:#fff;color:var(--ink,#111);cursor:pointer;box-shadow:none;box-sizing:border-box;transition:background-color .15s ease-out;-webkit-tap-highlight-color:transparent}" +
    "@media (hover:hover){.snb-v button:hover{background:#f5f5f5}}" +
    ".snb-v button:focus-visible{outline:2px solid var(--ink,#111);outline-offset:2px}" +
    ".snb-v button svg{width:20px;height:20px}" +
    /* full screen: white page, no frame; the piece sits on the white (most snippets have a white ground) */
    ".snb-v.snb-v-full{background:#fff;backdrop-filter:none;-webkit-backdrop-filter:none}" +
    ".snb-v-full .snb-v-f{border-radius:0;box-shadow:none;background:transparent}" +
    "@media (max-width:640px){.snb-v-tags{display:none}.snb-v{padding:68px 0}.snb-v-f{width:min(100%,calc((100dvh - 136px)*var(--r,2)))}.snb-v:not(.snb-v-full) .snb-v-f{width:min(calc(100% - 32px),calc((100dvh - 136px)*var(--r,2)))}}";

  /* Material Symbols Rounded 600 (vendor/material-symbols/0.49.0/rounded/600), like every icon on the site */
  var IC = {
    l: '<svg viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="m419.57-481 170.21 170.22q11.83 11.82 11.33 27.78t-12.33 27.78q-11.82 11.83-28.28 11.83t-28.28-11.83L334.78-452.65q-6.13-6.13-9.26-13.39-3.13-7.26-3.13-14.96 0-7.7 3.13-14.96 3.13-7.26 9.26-13.39l198.44-198.43q11.82-11.83 28.28-11.83t28.28 11.83q11.83 11.82 11.83 28.28t-11.83 28.28L419.57-481Z"/></svg>',
    r: '<svg viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M516.43-481 346.22-651.22q-11.83-11.82-11.33-27.78t12.33-27.78q11.82-11.83 28.28-11.83t28.28 11.83l197.44 197.43q6.13 6.13 9.26 13.39 3.13 7.26 3.13 14.96 0 7.7-3.13 14.96-3.13 7.26-9.26 13.39L402.78-254.22q-11.82 11.83-27.78 11.33t-27.78-12.33q-11.83-11.82-11.83-28.28t11.83-28.28L516.43-481Z"/></svg>',
    x: '<svg viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M480-424.43 276.78-221.22q-11.82 11.83-27.78 11.83t-27.78-11.83q-11.83-11.82-11.83-27.78t11.83-27.78L424.43-480 221.22-683.22q-11.83-11.82-11.83-27.78t11.83-27.78q11.82-11.83 27.78-11.83t27.78 11.83L480-535.57l203.22-203.21q11.82-11.83 27.78-11.83t27.78 11.83q11.83 11.82 11.83 27.78t-11.83 27.78L535.57-480l203.21 203.22q11.83 11.82 11.83 27.78t-11.83 27.78q-11.82 11.83-27.78 11.83t-27.78-11.83L480-424.43Z"/></svg>'
  };
  var BASE = (function () {
    if (window.__snbBase) return window.__snbBase;
    var cs = document.currentScript && document.currentScript.src;
    return cs ? cs.replace(/\/js\/snippets-bento\.js.*$/, "/img/snippets-bento/") : "";
  })();
  var RM = matchMedia("(prefers-reduced-motion: reduce)");
  /* Viewer look: card (default) or full screen (?snf=1: white page, the piece without frame, as big as its file allows) */
  var FULL = /[?&]snf=1\b/.test(location.search);

  function stem(u) {
    return ((u || "").split("?")[0].split("/").pop() || "").toLowerCase();
  }
  function big(u) {
    // Super's image CDN serves the original export at width=2400; the GIF host takes no width.
    return /assets\.super\.so/.test(u) ? u.split("?")[0] + "?width=2400" : u.split("?")[0];
  }

  /* One entry per Notion row, in Notion order: { key, src, tags, video } */
  function readSnippets(snips) {
    var vids = [].map.call(document.querySelectorAll("main.page__index video"), function (v) {
      return v.currentSrc || v.getAttribute("src") || (v.querySelector("source") || {}).src || "";
    }).filter(function (s) { return /\/snippet-[^/]*\.mp4/i.test(s); });
    return [].map.call(snips.querySelectorAll(".ht-sn"), function (card) {
      var img = card.querySelector(".notion-collection-card__cover img, img");
      var src = img ? (img.getAttribute("src") || img.currentSrc) : "";
      var name = stem(src);
      var tags = [].map.call(card.querySelectorAll(".ht-sn-tags .ht-sn-tag"), function (t) { return t.textContent.trim(); });
      var video = vids.filter(function (v) { return name.indexOf(stem(v).replace(/\.mp4$/, "")) === 0; })[0] || "";
      return { key: name, src: src, tags: tags, video: video };
    }).filter(function (s) { return s.src; });
  }

  /* Frame crop [x,y,w,h] of a media of natural size nw x nh into a tile of tw x th (cover, centred). */
  function frame(el, crop, nw, nh, tw, th) {
    var c = crop || [0, 0, nw, nh];
    var s = Math.max(tw / c[2], th / c[3]);
    var W = nw * s, H = nh * s;
    var x = (c[0] + c[2] / 2) * s - tw / 2, y = (c[1] + c[3] / 2) * s - th / 2;
    x = Math.min(Math.max(x, 0), W - tw);
    y = Math.min(Math.max(y, 0), H - th);
    el.style.width = W + "px";
    el.style.height = H + "px";
    el.style.left = -x + "px";
    el.style.top = -y + "px";
    el.style.setProperty("--o", (x + tw / 2) + "px " + (y + th / 2) + "px");
  }

  function build(snips, list) {
    var V = Viewer(list.map(function (s) {
      return { src: big(s.src), video: s.video, tags: s.tags, r: 2, mw: 1200 };
    }));
    function open(i) { V.open(i); }
    var st = document.createElement("style");
    st.id = "snb-css";
    st.textContent = css;
    document.head.appendChild(st);

    var head = snips.querySelector(".ht-rh");
    var cs = getComputedStyle(head || snips);
    var box = document.createElement("div");
    box.className = "snb";
    var grid = document.createElement("div");
    grid.className = "snb-g";
    grid.setAttribute("role", "list");
    grid.setAttribute("aria-label", "Snippets");
    box.appendChild(grid);

    function pad() {
      // Same column as the project cards: the header row carries the column's left edge as padding.
      var l = parseFloat(getComputedStyle(head || snips).paddingLeft) || 0;
      var card = document.querySelector("main.page__index .notion-collection-gallery.large .notion-collection-card");
      var w = card ? card.getBoundingClientRect().width : Math.min(1200, snips.clientWidth - 2 * l);
      box.style.width = w + "px";
      box.style.marginLeft = l + "px";
      box.style.marginRight = "0";
    }

    var tiles = [];
    LAYOUT.forEach(function (t) {
      var s = list.filter(function (x) { return x.key.indexOf(t.k) === 0; })[0];
      if (!s) return;
      var el = document.createElement("div");
      el.className = "snb-t snb-m-" + t.m;
      el.setAttribute("role", "listitem");
      el.tabIndex = 0;
      el.style.gridColumn = t.c + " / span " + t.w;
      el.style.gridRow = t.r + " / span " + t.h;
      var label = s.tags.length ? s.tags.join(", ") : "Snippet";
      el.setAttribute("aria-label", label + ". Open snippet");
      var m, rec0 = 0;
      if (t.video && s.video && !RM.matches) {
        m = document.createElement("video");
        m.muted = true; m.loop = true; m.playsInline = true; m.preload = "metadata";
        m.setAttribute("muted", ""); m.setAttribute("playsinline", "");
        m.poster = big(s.src);
        m.src = s.video;
        m.setAttribute("aria-hidden", "true");
      } else {
        m = document.createElement("img");
        m.alt = label;
        m.decoding = "async";
        m.loading = "lazy";
        m.src = t.f && BASE ? BASE + t.f + ".webp" : big(s.src);
        if (t.f && BASE) rec0 = 1;
      }
      el.appendChild(m);
      if (s.tags.length) {
        var g = document.createElement("span");
        g.className = "snb-tags";
        g.setAttribute("aria-hidden", "true");
        s.tags.forEach(function (x) { var p = document.createElement("span"); p.textContent = x; g.appendChild(p); });
        el.appendChild(g);
      }
      grid.appendChild(el);
      var rec = { el: el, m: m, t: t, s: s, own: rec0 };
      tiles.push(rec);
      function ready() {
        var nw = m.videoWidth || m.naturalWidth, nh = m.videoHeight || m.naturalHeight;
        if (!nw) return;
        rec.nw = nw; rec.nh = nh;
        place(rec);
        m.classList.add("snb-in");
      }
      m.addEventListener(m.tagName === "VIDEO" ? "loadedmetadata" : "load", ready);
      if (m.complete) ready();
      el.addEventListener("click", function () { open(list.indexOf(s)); });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(list.indexOf(s)); }
      });
    });

    function place(rec) {
      if (!rec.nw) return;
      var r = rec.el.getBoundingClientRect();
      if (!r.width) return;
      // Crops are written for the 2400px export; scale them when the browser got another size.
      var k = rec.nw / (rec.t.video ? 2160 : /tazaroja/.test(rec.t.k) ? 2112 : 2400);
      var c = !rec.own && rec.t.crop && rec.t.crop.map(function (v) { return v * k; });
      frame(rec.m, c, rec.nw, rec.nh, r.width, r.height);
    }

    head ? head.insertAdjacentElement("afterend", box) : snips.prepend(box);
    snips.classList.add("snb-on");
    pad();
    function all() { pad(); tiles.forEach(place); }
    if (window.ResizeObserver) new ResizeObserver(all).observe(grid);
    addEventListener("resize", all);

    // The video plays only while its tile is on screen.
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var v = e.target.querySelector("video");
          if (!v) return;
          if (e.isIntersecting && !RM.matches) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.pause();
        });
      }, { threshold: 0.35 });
      tiles.forEach(function (r) { if (r.m.tagName === "VIDEO") io.observe(r.el); });
    }

  }

  /* Viewer (both modes): items = [{ src, video, tags, r: width/height, mw: max CSS width }], arrows go
     through them in order. Notion snippets open at 2:1 up to 1200px; old-portfolio pieces open their own
     larger file (view-NN, up to 2400x1400) at half its pixels so they stay sharp. */
  function Viewer(items) {
    var vw, cur, back;
    function open(i) {
      back = document.activeElement;
      vw = document.createElement("div");
      vw.className = "snb-v" + (FULL ? " snb-v-full" : "");
      vw.setAttribute("role", "dialog");
      vw.setAttribute("aria-modal", "true");
      vw.setAttribute("aria-label", "Snippet");
      vw.innerHTML = '<div class="snb-v-f"></div>' +
        '<button type="button" class="snb-v-c" aria-label="Close">' + IC.x + '</button>' +
        '<div class="snb-v-b"><div class="snb-v-tags"></div><div class="snb-v-nav">' +
        '<button type="button" class="snb-v-p" aria-label="Previous snippet">' + IC.l + '</button>' +
        '<span class="snb-v-n" aria-live="polite"></span>' +
        '<button type="button" class="snb-v-x" aria-label="Next snippet">' + IC.r + '</button></div></div>';
      document.body.appendChild(vw);
      document.documentElement.style.overflow = "hidden";
      vw.querySelector(".snb-v-p").onclick = function () { show(cur - 1); };
      vw.querySelector(".snb-v-x").onclick = function () { show(cur + 1); };
      vw.querySelector(".snb-v-c").onclick = close;
      vw.addEventListener("click", function (e) { if (e.target === vw) close(); });
      vw.addEventListener("keydown", key);
      var sx = null;
      vw.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
      vw.addEventListener("touchend", function (e) {
        if (sx === null) return;
        var d = e.changedTouches[0].clientX - sx; sx = null;
        if (Math.abs(d) > 40) show(cur + (d < 0 ? 1 : -1));
      });
      show(i);
      requestAnimationFrame(function () { vw.classList.add("snb-in"); });
      vw.querySelector(".snb-v-c").focus();
    }
    function show(i) {
      cur = (i + items.length) % items.length;
      var s = items[cur], f = vw.querySelector(".snb-v-f");
      vw.style.setProperty("--r", s.r);
      vw.style.setProperty("--mw", s.mw + "px");
      f.textContent = "";
      var m;
      if (s.video && !RM.matches) {
        m = document.createElement("video");
        m.muted = true; m.loop = true; m.playsInline = true; m.autoplay = true;
        m.setAttribute("muted", ""); m.setAttribute("playsinline", "");
        m.poster = s.src; m.src = s.video;
      } else {
        m = document.createElement("img");
        m.src = s.src;
        m.alt = s.tags.join(", ") || "Snippet";
      }
      f.appendChild(m);
      var g = vw.querySelector(".snb-v-tags");
      g.textContent = "";
      s.tags.forEach(function (x) { var p = document.createElement("span"); p.textContent = x; g.appendChild(p); });
      vw.querySelector(".snb-v-n").textContent = (cur + 1) + " of " + items.length;
    }
    function key(e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(cur - 1);
      else if (e.key === "ArrowRight") show(cur + 1);
      else if (e.key === "Tab") {
        var b = vw.querySelectorAll("button"), f = b[0], l = b[b.length - 1];
        if (e.shiftKey && document.activeElement === f) { e.preventDefault(); l.focus(); }
        else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f.focus(); }
      }
    }
    function close() {
      if (!vw) return;
      var v = vw;
      vw = null;
      v.classList.remove("snb-in");
      document.documentElement.style.overflow = "";
      setTimeout(function () { v.remove(); }, RM.matches ? 0 : 200);
      if (back && back.focus) back.focus();
    }
    return { open: open, isOpen: function () { return !!vw; } };
  }

  /* ---------- ?snb=2: full window width, justified rows (17 Dec 2026, after Albert's note on Breno) ----------
     Every piece keeps its own shape (no crop): rows are filled left to right and each row is scaled so it
     touches both sides of the window (16px margins), like brenofrias.com/cases. Target row height by window:
     270 desktop, 210 tablet, 120 phone with the BEST 19 (190/150/92 with all=1; ?snh=NNN forces one). Files are 600px tall = 2x up to 300px rows.
     f = file in img/snippets-bento/ (Figma section "Bento ancho" and "piezas del portfolio antiguo"), a =
     width/height. k = Notion snippet it comes from: tags + viewer come from Notion. Pieces with no Notion row
     yet (old portfolio PDF, 2020) carry their tags here and open their own view-NN file: if this direction
     is chosen they become Notion rows (content rule) and this list goes away. */
  var WIDE = [
    ["01-donettes-grafica", 1200, "snippet-08-donettes-grafica"],
    ["27-eagle-logo", 1152, 0, "Brand identity", 1885, 982],
    ["05-donuts-ad", 396, "snippet-02-donuts-pocket-ad"],
    ["13-lavuelta-poster", 960, "snippet-07-lavuelta"],
    ["32-qe-range", 1772, 0, "Packaging", 2400, 813],
    ["10-milkana", 600, "snippet-10-milkana"],
    ["video", 1200, "snippet-11-donettes-3d"],
    ["24-weikis-packs", 1178, 0, "Packaging", 2400, 1222],
    ["20-donettes-web-phones", 366, 0, "Web design", 854, 1400],
    ["34-yoggi-range", 1661, 0, "Packaging", 2400, 867],
    ["02-nescafe-box", 947, "snippet-04-nescafe"],
    ["03-fontvella-logos", 971, "snippet-09-fontvella"],
    ["29-bimbo-logo", 1035, 0, "Brand identity", 2400, 1392],
    ["25-weikis-web", 418, 0, "Web design", 974, 1400],
    ["40-jackdaniels-display", 1089, 0, "Point of sale", 1910, 1052],
    ["09-lavuelta-banners", 960, "snippet-07-lavuelta"],
    ["35-milkana-discos", 1220, 0, "Packaging", 2034, 1000],
    ["28-eagle-range", 1376, 0, "Packaging", 2400, 1046],
    ["07-donettes-mupi", 396, "snippet-05-donettes-mupi"],
    ["06-nescafe-posters", 947, "snippet-04-nescafe"],
    ["31-qe-logo", 801, 0, "Brand identity", 1687, 1263],
    ["38-bimbo-artesano-mupi", 1035, 0, "Out of home", 2400, 1391],
    ["15-fontvella-colours", 972, "snippet-09-fontvella"],
    ["gif", 946, "cba_design_tazaroja"],
    ["22-donettes-challenges", 1162, 0, "Brand identity", 2400, 1239],
    ["33-yoggi-logo", 739, 0, "Brand identity", 1513, 1228],
    ["26-weikis-landing", 849, 0, "Web design", 1980, 1400],
    ["14-donuts-pocket", 600, "snippet-01-donuts-pocket"],
    ["12-nescafe-pos", 947, "snippet-04-nescafe"],
    ["30-bimbo-range", 988, 0, "Packaging", 2306, 1400],
    ["04-lavuelta-logo", 900, "snippet-06-lavuelta-logo"],
    ["21-donettes-web-screens", 799, 0, "Web design", 1864, 1400],
    ["08-fontvella-bottles", 809, "snippet-09-fontvella"],
    ["37-bimbo-artesano-frames", 1123, 0, "Advertising", 2232, 1193],
    ["36-milkana-character", 952, 0, "Packaging", 2222, 1400],
    ["23-donettes-challenge-packs", 415, 0, "Packaging", 968, 1400],
    ["18-nescafe-magazine", 947, "snippet-04-nescafe"],
    ["17-lavuelta-guidelines", 960, "snippet-07-lavuelta"],
    ["39-bimbo-artesano-busstop", 1035, 0, "Out of home", 2400, 1391],
    ["19-fontvella-merch", 973, "snippet-09-fontvella"]
  ];

  /* 17 Dec 19:51 Albert: too many pieces, keep the best and show them bigger. ?snb=2 shows these 19 in
     this order; ?snb=2&all=1 shows all 40. */
  var BEST = ["01-donettes-grafica", "28-eagle-range", "05-donuts-ad", "04-lavuelta-logo", "32-qe-range",
    "video", "24-weikis-packs", "20-donettes-web-phones", "34-yoggi-range", "13-lavuelta-poster",
    "03-fontvella-logos", "40-jackdaniels-display", "35-milkana-discos", "12-nescafe-pos", "22-donettes-challenges",
    "gif", "30-bimbo-range", "38-bimbo-artesano-mupi", "19-fontvella-merch"];

  var cssWide =
    P + " .ht-snips.snb-on>.ht-sn-wrap," + P + " .ht-snips.snb-on>.ht-ctl{display:none!important}" +
    P + " .snw{position:relative;box-sizing:border-box}" +
    P + " .snw>.snb-t{position:absolute}" +
    P + " .snw>.snb-t>img," + P + " .snw>.snb-t>video{inset:0;width:100%!important;height:100%!important;object-fit:cover;transform-origin:50% 50%}" +
    P + " .snw.snw-s>.snb-t{border-radius:8px}" +
    P + " .snw.snw-s .snb-tags{display:none}";

  /* Pieces for ?snb=2 and ?snb=3: BEST (or all 40 with &all=1) with their file, shape, tags and viewer entry. */
  function wideItems(list) {
    var items = [];
    var pool = /[?&]all=1\b/.test(location.search) ? WIDE : BEST.map(function (id) {
      return WIDE.filter(function (w) { return w[0] === id; })[0];
    }).filter(Boolean);
    pool.forEach(function (w) {
      var s = w[2] ? list.filter(function (x) { return x.key.indexOf(w[2]) === 0; })[0] : null;
      if (w[2] && !s) return;
      var it = { a: w[1] / 600, s: s };
      if (w[0] === "video") {
        it.a = 2; it.video = s.video; it.src = big(s.src);
      } else if (w[0] === "gif") {
        it.a = 2112 / 1340; it.src = big(s.src);
      } else it.src = BASE + "wide-" + w[0] + ".webp";
      it.tags = s ? s.tags : [w[3]];
      it.view = s ? { src: big(s.src), video: s.video, tags: s.tags, r: 2, mw: 1200 }
                  : { src: BASE + "view-" + w[0] + ".webp", tags: [w[3]], r: w[4] / w[5], mw: Math.round(w[4] / 2) };
      items.push(it);
    });
    return { items: items, pool: pool };
  }

  /* One tile (image or looping video, hover tags); open(i) runs on click / Enter. */
  function wideTile(it, i, open) {
    var el = document.createElement("div");
    el.className = "snb-t";
    el.setAttribute("role", "listitem");
    el.tabIndex = 0;
    var label = it.tags.join(", ") || "Snippet";
    el.setAttribute("aria-label", label + ". Open");
    var m;
    if (it.video && !RM.matches) {
      m = document.createElement("video");
      m.muted = true; m.loop = true; m.playsInline = true; m.preload = "metadata";
      m.setAttribute("muted", ""); m.setAttribute("playsinline", "");
      m.poster = it.src; m.src = it.video;
      m.setAttribute("aria-hidden", "true");
    } else {
      m = document.createElement("img");
      m.alt = label; m.decoding = "async"; m.loading = "lazy";
      m.src = it.src;
    }
    function shown() { m.classList.add("snb-in"); }
    m.addEventListener(m.tagName === "VIDEO" ? "loadeddata" : "load", shown);
    if (m.complete && m.naturalWidth) shown();
    el.appendChild(m);
    if (it.tags.length) {
      var g = document.createElement("span");
      g.className = "snb-tags";
      g.setAttribute("aria-hidden", "true");
      it.tags.forEach(function (x) { var p = document.createElement("span"); p.textContent = x; g.appendChild(p); });
      el.appendChild(g);
    }
    el.addEventListener("click", function () { open(i); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); }
    });
    return el;
  }

  function buildWide(snips, list) {
    var st = document.createElement("style");
    st.id = "snb-css";
    st.textContent = css + cssWide;
    document.head.appendChild(st);

    var W2 = wideItems(list), items = W2.items, pool = W2.pool;
    var V = Viewer(items.map(function (i) { return i.view; }));

    var box = document.createElement("div");
    box.className = "snw";
    box.setAttribute("role", "list");
    box.setAttribute("aria-label", "Snippets");
    items.forEach(function (it, i) {
      it.el = wideTile(it, i, V.open);
      box.appendChild(it.el);
    });

    var head = snips.querySelector(".ht-rh");
    head ? head.insertAdjacentElement("afterend", box) : snips.prepend(box);
    snips.classList.add("snb-on");

    var forced = +((location.search.match(/[?&]snh=(\d+)/) || [])[1] || 0);
    var lastW = 0;
    function layout() {
      var vw = document.documentElement.clientWidth;
      var side = 16, W = vw - 2 * side;
      var gap = vw < 600 ? 6 : 12;
      var H = forced || (pool === WIDE ? (vw >= 1200 ? 190 : vw >= 768 ? 150 : 92) : (vw >= 1200 ? 270 : vw >= 768 ? 210 : 120));
      // Full bleed: the band may sit inside a padded column, so move the box to the window's edge.
      box.style.width = W + "px";
      box.style.marginLeft = "0";
      var left = box.getBoundingClientRect().left;
      box.style.marginLeft = (side - left) + "px";
      box.classList.toggle("snw-s", vw < 600);
      if (W === lastW) return;
      lastW = W;
      // Rows: add pieces until the row at height h is wider than W, then scale it to fit exactly. The
      // target height is nudged (±10%) to the value whose last row comes out closest to full, so the
      // band ends on a row like the others; if it still falls short it joins the row before.
      function pack(h) {
        var rows = [], row = [], sum = 0;
        items.forEach(function (it) {
          row.push(it); sum += it.a;
          if (sum * h + (row.length - 1) * gap >= W) { rows.push(row); row = []; sum = 0; }
        });
        var fill = row.length ? (sum * h + (row.length - 1) * gap) / W : 1;
        return { rows: rows, last: row, fill: fill };
      }
      var best = null;
      for (var t = 0.9; t <= 1.101; t += 0.01) {
        var pk = pack(H * t);
        var sc = Math.abs(1 - pk.fill) + Math.abs(1 - t) * 0.5;
        if (!best || sc < best.sc) { best = pk; best.sc = sc; }
      }
      var rows = best.rows;
      if (best.last.length) {
        if (best.fill < 0.85 && rows.length) rows[rows.length - 1] = rows[rows.length - 1].concat(best.last);
        else rows.push(best.last);
      }
      var y = 0;
      rows.forEach(function (r) {
        var a = r.reduce(function (t, it) { return t + it.a; }, 0);
        var h = (W - (r.length - 1) * gap) / a;
        var x = 0;
        r.forEach(function (it, j) {
          var w = j === r.length - 1 ? W - x : Math.round(it.a * h);
          var s = it.el.style;
          s.left = x + "px"; s.top = Math.round(y) + "px";
          s.width = w + "px"; s.height = Math.round(h) + "px";
          x += w + gap;
        });
        y += Math.round(h) + gap;
      });
      box.style.height = (y - gap) + "px";
    }
    layout();
    addEventListener("resize", layout);
    if (window.ResizeObserver) new ResizeObserver(function () { lastW = 0; layout(); }).observe(snips);

    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var v = e.target.querySelector("video");
          if (!v) return;
          if (e.isIntersecting && !RM.matches) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.pause();
        });
      }, { threshold: 0.35 });
      items.forEach(function (it) { if (it.el.querySelector("video")) io.observe(it.el); });
    }
  }

  /* ---------- ?snb=3: two rows that drift on their own (22 Dec 2026, ref valdivia.works) ----------
     The BEST pieces split in two full-bleed rows at their natural shape (300px tall desktop = 2x of the
     600px files, 220 tablet, 160 phone). Top row drifts left, bottom row right, 40px/s. Drag either row
     (pointer, with inertia); a click that did not drag opens the viewer. A Pause/Play button under the rows
     (needed: WCAG 2.2.2, motion longer than 5s); no drift with reduced motion, off screen or in a hidden
     tab; keyboard focus on a tile stops the drift and brings the tile into view. Each row repeats its
     pieces until it is long enough to loop; the copies are hidden from screen readers and the tab order. */
  var cssMarq =
    P + " .ht-snips.snb-on>.ht-sn-wrap," + P + " .ht-snips.snb-on>.ht-ctl{display:none!important}" +
    P + " .snq{display:flex;flex-direction:column;gap:var(--snq-g,16px)}" +
    P + " .snq-r{position:relative;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}" +
    P + " .snq-r.snq-drag{cursor:grabbing}" +
    P + " .snq-t{display:flex;gap:var(--snq-g,16px);width:max-content;will-change:transform}" +
    P + " .snq-t>.snb-t{position:relative;flex:none;height:var(--snq-h,300px);cursor:inherit}" +
    P + " .snq-t>.snb-t>img," + P + " .snq-t>.snb-t>video{inset:0;width:100%!important;height:100%!important;object-fit:cover;-webkit-user-drag:none;pointer-events:none}" +
    P + " .snq-r.snq-drag .snb-t>img," + P + " .snq-r.snq-drag .snb-t>video{transform:none!important}" +
    P + " .snq-c{display:flex;justify-content:flex-end}" +
    P + " .snq-c button{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border:0;border-radius:999px;background:rgba(0,0,0,.06);color:var(--ink,#111);cursor:pointer}" +
    P + " .snq-c button:hover{background:rgba(0,0,0,.1)}" +
    P + " .snq-c button:focus-visible{outline:2px solid var(--ink,#111);outline-offset:2px}" +
    P + " .snq-c svg{width:16px;height:16px}" +
    P + " .snq-s .snb-t{border-radius:8px}" + P + " .snq-s .snb-tags{display:none}";

  function buildMarquee(snips, list) {
    var st = document.createElement("style");
    st.id = "snb-css";
    st.textContent = css + cssMarq;
    document.head.appendChild(st);

    var items = wideItems(list).items;
    var V = Viewer(items.map(function (i) { return i.view; }));
    var SPEED = 40;
    var paused = RM.matches, onScreen = true, focusStop = false, byPointer = false;
    addEventListener("pointerdown", function () { byPointer = true; }, true);
    addEventListener("keydown", function () { byPointer = false; }, true);

    var box = document.createElement("div");
    box.className = "snq";
    box.setAttribute("aria-label", "Snippets");
    box.setAttribute("role", "region");
    var rows = [[], []];
    items.forEach(function (it, i) { rows[i % 2].push(i); });

    var R = rows.map(function (idx, r) {
      var row = document.createElement("div");
      row.className = "snq-r";
      var track = document.createElement("div");
      track.className = "snq-t";
      track.setAttribute("role", "list");
      row.appendChild(track);
      box.appendChild(row);
      return { row: row, track: track, idx: idx, dir: r ? 1 : -1, x: 0, v: 0, set: 0, copies: 0, drag: null };
    });

    var ctl = document.createElement("div");
    ctl.className = "snq-c";
    var btn = document.createElement("button");
    btn.type = "button";
    ctl.appendChild(btn);
    box.appendChild(ctl);
    var IP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    var IY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z"/></svg>';
    function paintBtn() {
      btn.innerHTML = paused ? IY : IP;
      btn.setAttribute("aria-label", paused ? "Play snippets" : "Pause snippets");
    }
    btn.onclick = function () { paused = !paused; paintBtn(); };
    paintBtn();

    var head = snips.querySelector(".ht-rh");
    head ? head.insertAdjacentElement("afterend", box) : snips.prepend(box);
    snips.classList.add("snb-on");

    var H = 0, gap = 16;
    function fill(r, vw) {
      // One set = the row's pieces once. Copies until the track covers the window plus one set.
      var w = r.idx.reduce(function (t, i) { return t + items[i].a * H + gap; }, 0);
      var need = Math.max(2, Math.ceil((vw + w) / w));
      if (r.set === w && r.copies === need) return;
      r.track.textContent = "";
      for (var c = 0; c < need; c++) {
        r.idx.forEach(function (i) {
          var el = wideTile(items[i], i, V.open);
          el.style.width = Math.round(items[i].a * H) + "px";
          var im = el.querySelector("img");
          if (im) im.loading = "eager";   // the copies reuse the same files; lazy would flash grey as they slide in
          if (c) { el.setAttribute("aria-hidden", "true"); el.tabIndex = -1; el.removeAttribute("role"); }
          else el.addEventListener("focus", function () {
            // Only keyboard focus stops the drift (a mouse press focuses the tile too).
            if (!byPointer) { focusStop = true; show(r, el); }
          });
          el.addEventListener("blur", function () { focusStop = false; });
          r.track.appendChild(el);
        });
      }
      r.set = w; r.copies = need;
      r.x = r.dir > 0 ? -w : 0;
    }
    function layout() {
      var vw = document.documentElement.clientWidth;
      H = vw >= 1200 ? 300 : vw >= 768 ? 220 : 160;
      gap = vw < 600 ? 10 : 16;
      box.style.setProperty("--snq-h", H + "px");
      box.style.setProperty("--snq-g", gap + "px");
      box.classList.toggle("snq-s", vw < 600);
      // Full bleed rows; the button stays on the column's right edge.
      box.style.width = vw + "px";
      box.style.marginLeft = "0";
      box.style.marginLeft = -box.getBoundingClientRect().left + "px";
      var card = document.querySelector("main.page__index .notion-collection-gallery.large .notion-collection-card");
      var cr = card ? card.getBoundingClientRect() : null;
      ctl.style.paddingRight = (cr ? Math.max(16, vw - cr.right) : 16) + "px";
      R.forEach(function (r) { fill(r, vw); });
      paint();
    }
    function wrap(r) {
      while (r.x > 0) r.x -= r.set;
      while (r.x <= -r.set) r.x += r.set;
    }
    function paint() { R.forEach(function (r) { wrap(r); r.track.style.transform = "translate3d(" + r.x + "px,0,0)"; }); }
    function show(r, el) {
      // Keyboard: bring the focused tile fully into view.
      var vr = r.row.getBoundingClientRect(), er = el.getBoundingClientRect();
      if (er.left < vr.left + 16) r.x += vr.left + 16 - er.left;
      else if (er.right > vr.right - 16) r.x -= er.right - (vr.right - 16);
      r.row.scrollLeft = 0;
      paint();
    }

    // Drag with inertia. A pointer that moves less than 6px is a click.
    R.forEach(function (r) {
      var moved = 0, lastX = 0, lastT = 0;
      r.row.addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        r.drag = { id: e.pointerId, x0: e.clientX, start: r.x };
        moved = 0; lastX = e.clientX; lastT = e.timeStamp; r.v = 0;
      });
      r.row.addEventListener("pointermove", function (e) {
        if (!r.drag || e.pointerId !== r.drag.id) return;
        var d = e.clientX - r.drag.x0;
        if (!moved && Math.abs(d) > 6) { moved = 1; r.row.classList.add("snq-drag"); try { r.row.setPointerCapture(e.pointerId); } catch (_) {} }
        if (!moved) return;
        var dt = Math.max(1, e.timeStamp - lastT);
        r.v = 0.8 * ((e.clientX - lastX) / dt * 1000) + 0.2 * r.v;
        lastX = e.clientX; lastT = e.timeStamp;
        r.x = r.drag.start + d;
        paint();
      });
      function end(e) {
        if (!r.drag || (e && e.pointerId !== r.drag.id)) return;
        r.drag = null;
        r.row.classList.remove("snq-drag");
        if (moved) {
          // Swallow the click that ends a drag.
          var stop = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
          r.row.addEventListener("click", stop, { capture: true, once: true });
          setTimeout(function () { r.row.removeEventListener("click", stop, true); }, 0);
        } else r.v = 0;
      }
      r.row.addEventListener("pointerup", end);
      r.row.addEventListener("pointercancel", end);
    });

    var last = 0;
    function tick(t) {
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      var drift = !paused && onScreen && !focusStop && !document.hidden && !V.isOpen();
      R.forEach(function (r) {
        if (r.drag) return;
        if (Math.abs(r.v) > 5) { r.x += r.v * dt; r.v *= Math.pow(0.05, dt); }   // inertia, ~95% gone in 1s
        else r.v = 0;
        if (drift) r.x += r.dir * SPEED * dt;
      });
      paint();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        onScreen = es[0].isIntersecting;
        box.querySelectorAll("video").forEach(function (v) {
          if (onScreen && !RM.matches) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
        });
      }, { threshold: 0 }).observe(box);
    }
    layout();
    var rw = 0;
    addEventListener("resize", function () { clearTimeout(rw); rw = setTimeout(layout, 120); });
  }

  /* home-head builds the carousel and snippets-tags fills the labels a moment later: wait for both. */
  var n = 0;
  var iv = setInterval(function () {
    n++;
    var snips = document.querySelector("main.page__index .ht-snips");
    if (!snips || snips.classList.contains("snb-on")) { if (n > 60) clearInterval(iv); return; }
    var cards = snips.querySelectorAll(".ht-sn");
    var tagged = snips.querySelectorAll(".ht-sn .ht-sn-tags[data-snt]").length;
    if (cards.length && (tagged >= cards.length - 1 || n > 20)) {
      clearInterval(iv);
      try { (MODE === "3" ? buildMarquee : MODE === "2" ? buildWide : build)(snips, readSnippets(snips)); } catch (e) { if (window.console) console.warn("snippets-bento", e); }
    }
    if (n > 60) clearInterval(iv);
  }, 250);
})();
