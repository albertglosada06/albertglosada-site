/* PASSWORD TRANSITION (TEST 17 Dec 2026, only with ?pwt=1; sessionStorage agPwt, ?pwt=0 off).
   Home card -> case password page as one movement: the card's picture stays where it was while the home fades to white,
   the case page opens with that same picture in the same place, and it flies into its frame on the gate (the 4:5 frame on
   wide screens, the slot above the text on phones and tablets). Then the gate's texts come in, in reading order.
   The site opens cases with a full page load (js/site-body.js NAVIGATION), so the picture is handed over in sessionStorage
   (agPwtHand: slug, picture, position, rect) and drawn on the new page before its first paint.
   On the case page the picture is first html::before, driven only by a <style> in the head (no element in the markup React
   hydrates, same rule as CASE HERO HOLD). As soon as its target is laid out it becomes a real element and flies there,
   decelerating, while it cross-fades into the target's own picture: the gate's media frame (js/password-media.js adds it)
   or, when the case is already unlocked in this browser, the case's hero image. The target shows once it is ready and the
   flight is over (password-media calls window.__agPwT.land(fig) when its frame is ready). v2 17 Dec: Albert found v1 abrupt
   (picture waited, then jumped; it cross-faded only after landing; unlocked cases just faded it away).
   Direct visits, reloads and reduced motion: no handover, the page loads as before.
   Loaded with a plain <script src> in the Super SITE head (no defer), so it runs before the first paint. */
(function () {
  try {
    var q = (location.search.match(/[?&]pwt=([^&]*)/) || [])[1];
    if (q === "0") sessionStorage.removeItem("agPwt");
    else if (q != null) sessionStorage.setItem("agPwt", "1");
    if (sessionStorage.getItem("agPwt") !== "1") return;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  } catch (e) { return; }

  var HAND = "agPwtHand";
  var EASE = "cubic-bezier(.65,0,.35,1)";
  var VEIL_MS = 200;
  var Z = 39; /* under the navbar (z 40), which stays on screen through the whole change */

  /* ---------- home: hand the clicked card's picture over ---------- */
  if (location.pathname === "/") {
    var down = null;
    addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY }; }, true);
    addEventListener("click", function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      if (down && Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 6) return; /* a drag, not a click */
      var t = e.target;
      var card = t && t.closest && t.closest(".page__index .notion-collection-gallery > .notion-collection-card");
      if (!card || card.closest(".notion-callout") || card.classList.contains("cc-peek") || card.classList.contains("ht-sn")) return;
      if (t.closest("button, [role=button], .ht-tip, [data-tip]")) return;
      var a = card.matches("a[href]") ? card : card.querySelector('a[href^="/work/"]');
      var href = a && a.getAttribute("href"), slug = (href && href.match(/^\/work\/([^/?#]+)\/?$/) || [])[1];
      var img = card.querySelector("img.notion-collection-card__cover, .notion-collection-card__cover img");
      if (!slug || !img) return;
      var v = card.querySelector("video"), shown = v && v.offsetWidth ? v : img;
      var r = img.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
      var cs = getComputedStyle(img);
      var hand = {
        slug: slug,
        src: (v && v.poster) || img.currentSrc || img.src,
        pos: getComputedStyle(shown).objectPosition || "50% 50%",
        rect: [r.left, r.top, r.width, r.height],
        rad: "12px", /* all four corners: the card image is only rounded on top because the card text sits under it (Albert, 17 Dec) */
        t: Date.now()
      };
      try { sessionStorage.setItem(HAND, JSON.stringify(hand)); } catch (err) { return; }
      e.preventDefault(); e.stopImmediatePropagation();

      /* the home fades to white around the picture, which stays put; the new page opens with the same picture there */
      var veil = document.createElement("div"), ghost = document.createElement("div");
      veil.className = "agpwt-veil"; ghost.className = "agpwt-ghost";
      veil.style.cssText = "position:fixed;inset:0;z-index:" + Z + ";background:#fff;opacity:0;transition:opacity " + VEIL_MS + "ms ease;pointer-events:none";
      ghost.style.cssText = "position:fixed;z-index:" + Z + ";pointer-events:none;overflow:hidden;background:#f5f5f3 url(\"" + hand.src + "\") " + hand.pos + "/cover no-repeat;" +
        "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px;border-radius:" + hand.rad;
      document.body.appendChild(veil); document.body.appendChild(ghost);
      veil.getBoundingClientRect(); veil.style.opacity = "1";
      setTimeout(function () { location.assign(href); }, VEIL_MS);
      /* back from the case (page restored from the cache): the home as it was */
      addEventListener("pageshow", function f(ev) { if (!ev.persisted) return; veil.remove(); ghost.remove(); removeEventListener("pageshow", f); });
    }, true);
    return;
  }

  /* ---------- case page: the picture arrives where it left, then flies into the gate ---------- */
  var slug = (location.pathname.match(/^\/work\/([^/?#]+)\/?$/) || [])[1];
  if (!slug) return;
  var h = null;
  try { h = JSON.parse(sessionStorage.getItem(HAND) || "null"); sessionStorage.removeItem(HAND); } catch (e) {}
  if (!h || h.slug !== slug || Date.now() - h.t > 5000) return;

  var EASE2 = "cubic-bezier(.32,.72,0,1)"; /* flight: quick start, long soft landing */
  var st = document.createElement("style");
  st.id = "agpwt";
  var R = h.rect;
  st.textContent =
    "html::before{content:'';position:fixed;z-index:" + Z + ";pointer-events:none;left:" + R[0] + "px;top:" + R[1] + "px;width:" + R[2] + "px;height:" + R[3] + "px;" +
    "border-radius:12px;background:#f5f5f3 url(\"" + h.src + "\") " + h.pos + "/cover no-repeat}" +
    /* the loading marks would sit under the picture: the picture is the loading state now */
    ".super-password-protection__wrapper>svg.super-loader__spinner,.super-page-loader,body::after{visibility:hidden!important}";
  (document.head || document.documentElement).appendChild(st);

  var g = null, A = null, B = null, tgt = null, kind = "", flying = false, flown = false, isReady = false, ended = false, D = 0;
  function finish() {
    if (ended) return; ended = true;
    if (tgt) tgt.style.opacity = "";
    var kill = function () { st.remove(); g && g.remove(); };
    if (g) { g.style.transition = "opacity 240ms ease"; g.style.opacity = "0"; setTimeout(kill, 280); }
    else { st.textContent = st.textContent.replace("html::before{", "html::before{opacity:0;transition:opacity 240ms ease;"); setTimeout(kill, 280); }
  }
  function maybeEnd() { if (flown && isReady) finish(); }
  function layer(src, pos, fit) {
    var i = new Image(); i.alt = ""; i.decoding = "sync"; i.src = src;
    i.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:" + (fit || "cover") + ";object-position:" + (pos || "50% 50%");
    return i;
  }
  function rectOf(el) { var r = el.getBoundingClientRect(); return r.width && r.height ? r : null; }
  function fly(el, k) {
    if (flying || ended) return;
    var r = rectOf(el); if (!r) return;
    flying = true; tgt = el; kind = k;
    var wide = innerWidth >= 1024; D = wide ? 760 : 620;
    window.__agPwT.d = D;
    if (k === "fig") el.style.opacity = "0";
    /* the head picture becomes an element with two layers: the card's picture and the target's own */
    var ti = k === "fig" ? el.querySelector("img") : el, tcs = ti && getComputedStyle(ti);
    /* the picture never zooms past its final size: when the frame shows its picture whole ("contain", with the card's flat
       colour carried on above and below), the card picture in flight does the same over that colour (Albert, 17 Dec) */
    var fit = tcs && tcs.objectFit === "contain" ? "contain" : "cover";
    var fbg = k === "fig" && el.style.background;
    g = document.createElement("div");
    g.style.cssText = "position:fixed;z-index:" + Z + ";pointer-events:none;overflow:hidden;isolation:isolate;background:#f5f5f3;" +
      "left:" + R[0] + "px;top:" + R[1] + "px;width:" + R[2] + "px;height:" + R[3] + "px;border-radius:12px";
    if (fbg) g.style.background = fbg;
    A = layer(h.src, fit === "contain" ? tcs.objectPosition : h.pos, fit); g.appendChild(A);
    var bsrc = ti && (ti.currentSrc || ti.src), other = bsrc && bsrc.split("?")[0] !== h.src.split("?")[0];
    if (bsrc) {
      B = layer(bsrc, tcs.objectPosition, fit);
      B.style.opacity = "0"; g.appendChild(B);
    }
    document.body.appendChild(g);
    st.textContent = st.textContent.replace(/html::before\{[^}]*\}/, "");
    var rad = (tcs && tcs.borderRadius && tcs.borderRadius !== "0px") ? tcs.borderRadius : "12px";
    g.getBoundingClientRect();
    var t0 = performance.now(), last = "";
    function aim() {
      var q = rectOf(el); if (!q) return;
      var key = [q.left, q.top, q.width, q.height].map(Math.round).join(); if (key === last) return; last = key;
      var left = Math.max(160, D - (performance.now() - t0));
      g.style.transition = ["left", "top", "width", "height", "border-radius"].map(function (p) { return p + " " + left + "ms " + EASE2; }).join(",");
      g.style.left = q.left + "px"; g.style.top = q.top + "px"; g.style.width = q.width + "px"; g.style.height = q.height + "px"; g.style.borderRadius = rad;
    }
    aim();
    /* a different picture (art made for the frame) takes over early, before the card picture has been stretched far */
    if (B) { B.style.transition = other ? "opacity " + Math.round(D * .4) + "ms ease" : "opacity " + Math.round(D * .55) + "ms ease " + Math.round(D * .2) + "ms"; B.style.opacity = "1"; }
    (function follow() { if (performance.now() - t0 < D + 100 && !ended) { aim(); requestAnimationFrame(follow); } })();
    setTimeout(function () { flown = true; maybeEnd(); }, D + 40);
    /* the hero: ready when the case shows (CASE HERO HOLD in site-head lets go once the picture has decoded) */
    if (k === "hero") (function wait() { if (ended) return; if (!document.getElementById("ag-hero-hold") && el.complete) { isReady = true; maybeEnd(); } else setTimeout(wait, 60); })();
  }
  window.__agPwT = {
    d: 600,
    /* password-media: its frame is ready to show (it leaves the showing to us). Returns false when not ours. */
    land: function (fig) {
      if (ended) return false;
      if (!flying) fly(fig, "fig");
      if (tgt !== fig) return false;
      isReady = true; maybeEnd();
      return true;
    }
  };
  /* find the target as soon as it is laid out, and wait until its box holds still for a few frames: the first boxes can be
     far too big (the hero is a square until the case CSS gives it its 3:1 shape; the frame before the gate grid applies),
     and flying there first made the picture grow huge, then shrink (Albert, 17 Dec) */
  var t00 = Date.now(), noHero = 0, prev = "", still = 0;
  function steady(el, hero) {
    var r = rectOf(el); if (!r) { still = 0; return false; }
    if (hero && (r.width / r.height < 2 || !(el.naturalWidth > 0))) { still = 0; return false; }
    var k = [r.left, r.top, r.width, r.height].map(Math.round).join();
    still = k === prev ? still + 1 : 0; prev = k;
    return still >= 3;
  }
  (function seek() {
    if (flying || ended) return;
    var wide = innerWidth >= 1024;
    var fig = document.documentElement.classList.contains("agpw-m") && document.querySelector(".super-password-protection .agpwm-media" + (wide ? ":not(.agpwm-mob)" : ".agpwm-mob"));
    if (fig) { var fi = fig.querySelector("img"); if (fi && fi.complete && fi.naturalWidth && steady(fig)) fly(fig, "fig"); }
    else if (!document.querySelector(".super-password-protection")) {
      var hero = document.querySelector("article.notion-root .notion-callout.bg-green-light .notion-image img");
      if (hero) { if (steady(hero, true)) fly(hero, "hero"); }
      else if (document.querySelector("article.notion-root")) { noHero = noHero || Date.now(); if (Date.now() - noHero > 400) return finish(); }
    }
    if (flying) return;
    if (Date.now() - t00 > 6000) return finish();
    requestAnimationFrame(seek);
  })();
  /* safety: never leave the picture on screen */
  setTimeout(function () { if (!ended) finish(); }, 9000);
})();
