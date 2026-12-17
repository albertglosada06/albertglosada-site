/* SNIPPETS BENTO (home, EXPLORATION 2026-12-17, only with ?snb=1)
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
  if (!/[?&]snb=1\b/.test(location.search)) return;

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
    /* viewer */
    ".snb-v{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;background:rgba(245,245,243,.94);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);opacity:0;transition:opacity .2s ease-out}" +
    ".snb-v.snb-in{opacity:1}" +
    ".snb-v-f{position:relative;width:min(100%,calc((100vh - 140px)*2),1200px);aspect-ratio:2/1;border-radius:12px;overflow:hidden;background:#ececea;box-shadow:0 20px 60px rgba(0,0,0,.12)}" +
    ".snb-v-f img,.snb-v-f video{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover;margin:0!important;border-radius:0!important}" +
    ".snb-v-b{display:flex;align-items:center;gap:12px;width:min(100%,calc((100vh - 140px)*2),1200px)}" +
    ".snb-v-tags{display:flex;flex-wrap:wrap;gap:6px;flex:1}" +
    ".snb-v-tags span{background:rgba(1,1,1,.55)}" +
    ".snb-v-n{font:500 14px/20px var(--font-reading,sans-serif);color:var(--muted,#6b6b6b);font-variant-numeric:tabular-nums;white-space:nowrap}" +
    ".snb-v button{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:0;border-radius:999px;background:#fff;color:var(--ink,#111);cursor:pointer;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 1px 2px rgba(0,0,0,.06)}" +
    ".snb-v button:hover{background:#fafafa}" +
    ".snb-v button:focus-visible{outline:2px solid var(--ink,#111);outline-offset:2px}" +
    ".snb-v button svg{width:20px;height:20px}" +
    "@media (max-width:640px){.snb-v{padding:16px}.snb-v-b{flex-wrap:wrap}.snb-v-tags{flex-basis:100%;order:-1}}";

  var IC = {
    l: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    r: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  var BASE = (function () {
    if (window.__snbBase) return window.__snbBase;
    var cs = document.currentScript && document.currentScript.src;
    return cs ? cs.replace(/\/js\/snippets-bento\.js.*$/, "/img/snippets-bento/") : "";
  })();
  var RM = matchMedia("(prefers-reduced-motion: reduce)");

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

    /* Viewer: the whole snippet, in Notion order. */
    var vw, cur, back;
    function open(i) {
      back = document.activeElement;
      vw = document.createElement("div");
      vw.className = "snb-v";
      vw.setAttribute("role", "dialog");
      vw.setAttribute("aria-modal", "true");
      vw.setAttribute("aria-label", "Snippet");
      vw.innerHTML = '<div class="snb-v-f"></div><div class="snb-v-b"><div class="snb-v-tags"></div><span class="snb-v-n" aria-live="polite"></span>' +
        '<button type="button" class="snb-v-p" aria-label="Previous snippet">' + IC.l + '</button>' +
        '<button type="button" class="snb-v-x" aria-label="Next snippet">' + IC.r + '</button>' +
        '<button type="button" class="snb-v-c" aria-label="Close">' + IC.x + '</button></div>';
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
      cur = (i + list.length) % list.length;
      var s = list[cur], f = vw.querySelector(".snb-v-f");
      f.textContent = "";
      var m;
      if (s.video && !RM.matches) {
        m = document.createElement("video");
        m.muted = true; m.loop = true; m.playsInline = true; m.autoplay = true;
        m.setAttribute("muted", ""); m.setAttribute("playsinline", "");
        m.poster = big(s.src); m.src = s.video;
      } else {
        m = document.createElement("img");
        m.src = big(s.src);
        m.alt = s.tags.join(", ") || "Snippet";
      }
      f.appendChild(m);
      var g = vw.querySelector(".snb-v-tags");
      g.textContent = "";
      s.tags.forEach(function (x) { var p = document.createElement("span"); p.textContent = x; g.appendChild(p); });
      vw.querySelector(".snb-v-n").textContent = (cur + 1) + " of " + list.length;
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
      try { build(snips, readSnippets(snips)); } catch (e) { if (window.console) console.warn("snippets-bento", e); }
    }
    if (n > 60) clearInterval(iv);
  }, 250);
})();
