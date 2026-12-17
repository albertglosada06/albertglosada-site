/* PASSWORD TRANSITION (TEST 17 Dec 2026, only with ?pwt=1; sessionStorage agPwt, ?pwt=0 off).
   Home card -> case password page as one movement: the card's picture leaves the card the moment you click and flies
   towards where the gate's media frame will be, while the home fades to white; the case page opens with the picture where
   the flight has got to, finishes the flight into the real frame and cross-fades into the frame's own picture. Then the
   gate's texts come in, in reading order.
   v3 (Albert, 17 Dec): no pause after the click (v1/v2 waited for the new page before moving, it read as lag); no zoom
   (the picture keeps the frame's fit: an illustration on a flat colour is shown whole over that colour); 12px on all
   corners; no animation into cases this browser has already unlocked (the click just opens the case, as before).
   v4 (Albert, 17 Dec 12:35: the zoom-in was back): the pictures never use cover while the box changes shape. Every layer is
   scaled by the box WIDTH only (background-size:100% auto), so a landscape card growing into the tall frame just gets
   taller around the picture instead of zooming into it; the frame's own tall art (Notion "Password image") cross-fades
   in from the click, scaled the same way, so at the end it fills the 4:5 frame exactly.
   The site opens cases with a full page load (js/site-body.js NAVIGATION), so the flight is handed over in
   sessionStorage (agPwtHand) and the new page carries on from the right point in time, before its first paint, as
   html::before driven by a <style> in the head (no element in the markup React hydrates, as CASE HERO HOLD). Once the
   frame (js/password-media.js) is laid out the picture becomes an element; password-media calls window.__agPwT.land(fig)
   when the frame is ready to show. Unlocked cases are remembered in localStorage agPwtOpen when a case shows its content.
   Loaded with a plain <script src> in the Super SITE head (no defer), so it runs before the first paint. */
(function () {
  try {
    var q = (location.search.match(/[?&]pwt=([^&]*)/) || [])[1];
    if (q === "0") sessionStorage.removeItem("agPwt");
    else if (q != null) sessionStorage.setItem("agPwt", "1");
    if (sessionStorage.getItem("agPwt") !== "1") return;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  } catch (e) { return; }

  var HAND = "agPwtHand", OPEN = "agPwtOpen";
  var D = 680;                                   /* the whole flight, from the click */
  var EASE = [.32, .72, 0, 1];                   /* quick start, long soft landing */
  var CSS_EASE = "cubic-bezier(" + EASE.join(",") + ")";
  var Z = 39;                                    /* under the navbar (z 40), which stays on screen throughout */
  var NAV = 52;                                  /* navbar height */
  var XF = .55;                                  /* the tall art is fully in at 55% of the flight */
  var TALL = "property-7c473e4c";                /* Content Database "Password image" on the home cards */
  /* a picture layer scaled by the box width only (no zoom while the box changes shape) */
  function bgCss(src, pos) { return "url(\"" + src + "\") " + (pos || "50% 50%") + "/100% auto no-repeat"; }
  function bgLayer(src, pos, op) {
    var d = document.createElement("div");
    d.style.cssText = "position:absolute;inset:0;background:" + bgCss(src, pos) + ";opacity:" + op;
    return d;
  }
  function xf(t) { return Math.min(1, Math.max(0, t / (D * XF))); }

  function opened() { try { return JSON.parse(localStorage.getItem(OPEN) || "{}"); } catch (e) { return {}; } }
  function setOpen(slug, on) {
    try { var o = opened(); if (!!o[slug] === on) return; if (on) o[slug] = 1; else delete o[slug]; localStorage.setItem(OPEN, JSON.stringify(o)); } catch (e) {}
  }
  /* y of a cubic-bezier at time x (Newton on x(t)) */
  function ease(x) {
    var p1 = EASE[0], q1 = EASE[1], p2 = EASE[2], q2 = EASE[3], t = x;
    for (var i = 0; i < 8; i++) {
      var xt = 3 * p1 * t * (1 - t) * (1 - t) + 3 * p2 * t * t * (1 - t) + t * t * t - x;
      var dx = 3 * p1 * (1 - t) * (1 - t) + 6 * (p2 - p1) * t * (1 - t) + 3 * (1 - p2) * t * t;
      if (Math.abs(xt) < 1e-4 || !dx) break;
      t = Math.min(1, Math.max(0, t - xt / dx));
    }
    return 3 * q1 * t * (1 - t) * (1 - t) + 3 * q2 * t * t * (1 - t) + t * t * t;
  }
  function lerp(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }

  /* ---------- home ---------- */
  if (location.pathname === "/") {
    /* where the gate will put the media frame (same numbers as js/password-media.js); the case page corrects the rest */
    var predict = function () {
      var vw = innerWidth, vh = innerHeight; /* the case page has no classic scrollbar, the home may */
      if (innerWidth >= 1024) {
        var gw = Math.min(1200, vw), tc = innerWidth <= 1180 ? 410 : 500, gap = Math.min(56, Math.max(40, innerWidth * .04));
        var w = gw - tc - gap, h = Math.min(w * 5 / 4, vh - NAV - 48);
        return [(vw - gw) / 2 + tc + gap, NAV + 24 + Math.max(0, (vh - NAV - 48 - h) / 2), w, h];
      }
      var mw = Math.min(vw - 32, 700), mh = mw * (innerWidth <= 768 ? 250 / 358 : 2 / 3);
      return [(vw - mw) / 2, innerWidth <= 768 ? 64 : Math.max(64, (vh - mh) / 2 - 140), mw, mh];
    };
    /* the card pictures that are an illustration on a flat colour (flat top or bottom row) are shown whole in the tall
       frame, the colour carried on (password-media extend()): learn that here, so the flight does the same from the start */
    var FITS = {};
    var rowColour = function (d, w, y) {
      var r = 0, g = 0, b = 0, mn = [255, 255, 255], mx = [0, 0, 0];
      for (var x = 0; x < w; x++) {
        var i = (y * w + x) * 4, c = [d[i], d[i + 1], d[i + 2]];
        for (var k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], c[k]); mx[k] = Math.max(mx[k], c[k]); }
        r += c[0]; g += c[1]; b += c[2];
      }
      return mx[0] - mn[0] < 8 && mx[1] - mn[1] < 8 && mx[2] - mn[2] < 8 ? "rgb(" + Math.round(r / w) + "," + Math.round(g / w) + "," + Math.round(b / w) + ")" : "";
    };
    var learn = function (slug, src) {
      if (FITS[slug] || !src) return;
      FITS[slug] = { fit: "cover" };
      var im = new Image(); im.crossOrigin = "anonymous";
      im.onload = function () {
        try {
          var W = 120, H = Math.max(2, Math.round(W * im.naturalHeight / im.naturalWidth)), cv = document.createElement("canvas");
          cv.width = W; cv.height = H; var cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, W, H);
          var d = cx.getImageData(0, 0, W, H).data, top = rowColour(d, W, 1), bot = rowColour(d, W, H - 2);
          if (top || bot) FITS[slug] = { fit: "contain", bg: "linear-gradient(" + (top || bot) + " 50%," + (bot || top) + " 50%)", pos: top && bot ? "50% 50%" : top ? "50% 100%" : "50% 0%" };
        } catch (e) {}
      };
      im.src = src;
    };
    var cardOf = function (t) {
      var card = t && t.closest && t.closest(".page__index .notion-collection-gallery > .notion-collection-card");
      if (!card || card.closest(".notion-callout") || card.classList.contains("cc-peek") || card.classList.contains("ht-sn")) return null;
      var a = card.matches("a[href]") ? card : card.querySelector('a[href^="/work/"]');
      var href = a && a.getAttribute("href"), slug = (href && href.match(/^\/work\/([^/?#]+)\/?$/) || [])[1];
      var img = card.querySelector("img.notion-collection-card__cover, .notion-collection-card__cover img");
      var t = card.querySelector("." + TALL + " img"), tall = t ? (t.getAttribute("src") || "").replace(/([?&])width=\d+/, "$1width=1600") : "";
      return slug && img ? { card: card, href: href, slug: slug, img: img, video: card.querySelector("video"), tall: tall } : null;
    };
    var srcOf = function (c) { return (c.video && c.video.poster) || c.img.currentSrc || c.img.src; };
    /* learn every card's fit once the home has settled; start loading the case as soon as the pointer is on its card */
    addEventListener("load", function () {
      setTimeout(function () {
        [].forEach.call(document.querySelectorAll(".page__index .notion-collection-gallery > .notion-collection-card"), function (el) {
          var c = cardOf(el); if (!c) return; learn(c.slug, srcOf(c));
          if (c.tall && innerWidth >= 1024 && !opened()[c.slug]) new Image().src = c.tall;
        });
      }, 1200);
    });
    var fetched = {};
    var warm = function (e) {
      var c = cardOf(e.target); if (!c || fetched[c.href] || opened()[c.slug]) return;
      fetched[c.href] = 1;
      var l = document.createElement("link"); l.rel = "prefetch"; l.href = c.href; document.head.appendChild(l);
    };
    addEventListener("pointerover", warm, true);

    var down = null;
    addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY }; warm(e); }, true);
    addEventListener("click", function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      if (down && Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 6) return; /* a drag, not a click */
      if (e.target.closest && e.target.closest("button, [role=button], .ht-tip, [data-tip]")) return;
      var c = cardOf(e.target);
      if (!c || opened()[c.slug]) return; /* already unlocked here: the case opens as before, no animation */
      var r = c.img.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
      var from = [r.left, r.top, r.width, r.height], to = predict();
      var wide = innerWidth >= 1024, f = wide && FITS[c.slug] && FITS[c.slug].fit === "contain" ? FITS[c.slug] : null;
      var hand = {
        slug: c.slug, src: srcOf(c),
        pos: f ? f.pos : getComputedStyle(c.video && c.video.offsetWidth ? c.video : c.img).objectPosition || "50% 50%",
        fit: f ? "contain" : "cover", bg: f ? f.bg : "#f5f5f3", tall: wide ? c.tall : "",
        from: from, to: to, t0: Date.now(), d: D
      };
      try { sessionStorage.setItem(HAND, JSON.stringify(hand)); } catch (err) { return; }
      e.preventDefault(); e.stopImmediatePropagation();

      var veil = document.createElement("div"), ghost = document.createElement("div");
      veil.style.cssText = "position:fixed;inset:0;z-index:" + Z + ";background:#fff;opacity:0;transition:opacity 240ms ease;pointer-events:none";
      ghost.style.cssText = "position:fixed;z-index:" + Z + ";pointer-events:none;overflow:hidden;border-radius:12px;background:" + hand.bg + ";" +
        "left:" + from[0] + "px;top:" + from[1] + "px;width:" + from[2] + "px;height:" + from[3] + "px";
      ghost.appendChild(bgLayer(hand.src, hand.pos, 1));
      var T = hand.tall ? bgLayer(hand.tall, "50% 50%", 0) : null;
      if (T) ghost.appendChild(T);
      document.body.appendChild(veil); document.body.appendChild(ghost);
      ghost.getBoundingClientRect();
      veil.style.opacity = "1";
      if (T) { T.style.transition = "opacity " + Math.round(D * XF) + "ms linear"; T.style.opacity = "1"; }
      ghost.style.transition = ["left", "top", "width", "height"].map(function (p) { return p + " " + D + "ms " + CSS_EASE; }).join(",");
      ghost.style.left = to[0] + "px"; ghost.style.top = to[1] + "px"; ghost.style.width = to[2] + "px"; ghost.style.height = to[3] + "px";
      /* the case starts loading at once (the picture keeps flying on this page until the new one takes over) */
      requestAnimationFrame(function () { location.assign(c.href); });
      addEventListener("pageshow", function back(ev) { if (!ev.persisted) return; veil.remove(); ghost.remove(); removeEventListener("pageshow", back); });
    }, true);
    return;
  }

  /* ---------- case page ---------- */
  var slug = (location.pathname.match(/^\/work\/([^/?#]+)\/?$/) || [])[1];
  if (!slug) return;
  /* remember whether this browser has the case unlocked (content shown) or not (gate shown) */
  (function watch() {
    /* the case's content wins: an unlocked page can keep the gate's markup around after it shows the case (17 Dec: Albert's
       unlocked cases were never remembered) */
    var gate = document.querySelector(".super-password-protection"), art = document.querySelector("article.notion-root");
    if (art) setOpen(slug, true);
    else if (gate && gate.querySelector("input[type=password]") && gate.getBoundingClientRect().height) setOpen(slug, false);
    setTimeout(watch, 500);
  })();

  var h = null;
  try { h = JSON.parse(sessionStorage.getItem(HAND) || "null"); sessionStorage.removeItem(HAND); } catch (e) {}
  if (!h || h.slug !== slug || Date.now() - h.t0 > 6000) return;

  /* carry on the flight from where it has got to by now */
  var k0 = Math.min(1, (Date.now() - h.t0) / h.d), now = lerp(h.from, h.to, ease(k0)), rest = Math.max(0, h.d - (Date.now() - h.t0));
  var st = document.createElement("style"); st.id = "agpwt";
  var g = null, tgt = null, flown = false, isReady = false, ended = false;
  function pseudo(r, ms) {
    var tr = ms ? "transition:" + ["left", "top", "width", "height"].map(function (p) { return p + " " + ms + "ms cubic-bezier(.2,.7,.3,1)"; }).join(",") + ";" : "";
    st.textContent =
      "html::before{content:'';position:fixed;z-index:" + Z + ";pointer-events:none;border-radius:12px;" +
      "left:" + r[0] + "px;top:" + r[1] + "px;width:" + r[2] + "px;height:" + r[3] + "px;" +
      "background:" + bgCss(h.src, h.pos) + "," + h.bg + ";" + tr + "}" +
      /* the tall art on top, cross-fading in on the same clock as the home */
      (h.tall ? "html::after{content:'';position:fixed;z-index:" + Z + ";pointer-events:none;border-radius:12px;" +
        "left:" + r[0] + "px;top:" + r[1] + "px;width:" + r[2] + "px;height:" + r[3] + "px;" +
        "background:" + bgCss(h.tall) + ";opacity:" + (ms ? 1 : xf(Date.now() - h.t0)) + ";" + tr.replace(/;$/, "") +
        (ms ? (tr ? "," : "transition:") + "opacity " + Math.round(Math.max(0, D * XF - (Date.now() - h.t0))) + "ms linear" : "") + "}" : "") +
      /* the loading marks would sit under the picture: the picture is the loading state now */
      ".super-password-protection__wrapper>svg.super-loader__spinner,.super-page-loader,body::after{visibility:hidden!important}";
  }
  pseudo(now, 0);
  (document.head || document.documentElement).appendChild(st);
  if (rest > 30) requestAnimationFrame(function () { requestAnimationFrame(function () { if (!g && !ended) pseudo(h.to, rest); }); });

  function finish(ms) {
    if (ended) return; ended = true;
    if (tgt) tgt.style.opacity = "";
    ms = ms || 240;
    if (g) { g.style.transition = "opacity " + ms + "ms ease"; g.style.opacity = "0"; }
    else st.textContent = st.textContent.replace(/html::(before|after)\{/g, "html::$1{opacity:0!important;transition:opacity " + ms + "ms ease!important;");
    setTimeout(function () { st.remove(); g && g.remove(); }, ms + 40);
  }
  function maybeEnd() { if (flown && isReady) finish(); }
  function layer(src, pos, fit) {
    var i = new Image(); i.alt = ""; i.decoding = "sync"; i.src = src;
    i.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:" + fit + ";object-position:" + (pos || "50% 50%");
    return i;
  }
  function rectOf(el) { var r = el.getBoundingClientRect(); return r.width && r.height ? r : null; }
  /* the frame is laid out: the picture becomes an element and lands on it */
  function land(el) {
    if (g || ended) return;
    var r = rectOf(el); if (!r) return;
    tgt = el; el.style.opacity = "0";
    var b = getComputedStyle(document.documentElement, "::before");
    var at = [parseFloat(b.left), parseFloat(b.top), parseFloat(b.width), parseFloat(b.height)];
    if (at.some(isNaN)) at = h.to;
    var ti = el.querySelector("img"), tcs = ti && getComputedStyle(ti);
    var fit = tcs && tcs.objectFit === "contain" ? "contain" : "cover";
    g = document.createElement("div");
    g.style.cssText = "position:fixed;z-index:" + Z + ";pointer-events:none;overflow:hidden;isolation:isolate;border-radius:12px;" +
      "background:" + (el.style.background || h.bg) + ";left:" + at[0] + "px;top:" + at[1] + "px;width:" + at[2] + "px;height:" + at[3] + "px";
    g.appendChild(bgLayer(h.src, h.pos, 1));
    /* the frame's own picture: when it is the tall art already fading in, it carries on from where that fade is */
    var bsrc = ti && (ti.currentSrc || ti.src), B = null, v0 = h.tall ? xf(Date.now() - h.t0) : 0;
    if (bsrc) { B = fit === "contain" || h.tall ? bgLayer(bsrc, fit === "contain" ? tcs.objectPosition : "50% 50%", v0) : layer(bsrc, tcs.objectPosition, fit); B.style.opacity = String(v0); g.appendChild(B); }
    document.body.appendChild(g);
    st.textContent = st.textContent.replace(/html::(before|after)\{[^}]*\}/g, "");
    g.getBoundingClientRect();
    var left = Math.max(260, h.d - (Date.now() - h.t0)), t0 = performance.now(), last = "";
    function aim() {
      var q = rectOf(el); if (!q) return;
      var key = [q.left, q.top, q.width, q.height].map(Math.round).join(); if (key === last) return; last = key;
      var ms = Math.max(160, left - (performance.now() - t0));
      g.style.transition = ["left", "top", "width", "height"].map(function (p) { return p + " " + ms + "ms cubic-bezier(.2,.7,.3,1)"; }).join(",");
      g.style.left = q.left + "px"; g.style.top = q.top + "px"; g.style.width = q.width + "px"; g.style.height = q.height + "px";
    }
    aim();
    if (B) { B.style.transition = "opacity " + Math.round(h.tall ? Math.max(120, D * XF - (Date.now() - h.t0)) : Math.min(left, 360)) + "ms " + (h.tall ? "linear" : "ease"); B.style.opacity = "1"; }
    (function follow() { if (performance.now() - t0 < left + 80 && !ended) { aim(); requestAnimationFrame(follow); } })();
    setTimeout(function () { flown = true; maybeEnd(); }, left + 30);
  }
  window.__agPwT = {
    d: 400,
    /* password-media: its frame is ready to show (it leaves the showing to us). Returns false when not ours. */
    land: function (fig) {
      if (ended) return false;
      if (!g) land(fig);
      if (tgt !== fig) return false;
      isReady = true; maybeEnd();
      return true;
    }
  };
  var t00 = Date.now(), prev = "", still = 0;
  (function seek() {
    if (g || ended) return;
    var wide = innerWidth >= 1024;
    var fig = document.documentElement.classList.contains("agpw-m") && document.querySelector(".super-password-protection .agpwm-media" + (wide ? ":not(.agpwm-mob)" : ".agpwm-mob"));
    if (fig) {
      var r = rectOf(fig), fi = fig.querySelector("img");
      var key = r ? [r.left, r.top, r.width, r.height].map(Math.round).join() : "";
      still = key && key === prev ? still + 1 : 0; prev = key;
      if (fi && fi.complete && fi.naturalWidth && still >= 2) return land(fig);
    } else if (document.querySelector("article.notion-root")) {
      return finish(180); /* unlocked after all (now remembered): the picture just goes */
    }
    if (Date.now() - t00 > 6000) return finish();
    requestAnimationFrame(seek);
  })();
  setTimeout(function () { if (!ended) finish(); }, 9000);
})();
