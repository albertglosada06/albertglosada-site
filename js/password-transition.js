/* PASSWORD TRANSITION (TEST 17 Dec 2026, only with ?pwt=1; sessionStorage agPwt, ?pwt=0 off).
   Home card -> case password page as one movement: the card's picture stays where it was while the home fades to white,
   the case page opens with that same picture in the same place, and it flies into its frame on the gate (the 4:5 frame on
   wide screens, the slot above the text on phones and tablets). Then the gate's texts come in, in reading order.
   The site opens cases with a full page load (js/site-body.js NAVIGATION), so the picture is handed over in sessionStorage
   (agPwtHand: slug, picture, position, rect) and drawn on the new page before its first paint.
   On the case page the picture is html::before, driven only by a <style> in the head (no element and no class added to the
   markup React hydrates, same rule as CASE HERO HOLD). js/password-media.js calls window.__agPwT.land(fig) when its frame
   is ready. Direct visits, reloads, reduced motion and unlocked cases: no handover, the page loads as before.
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
        rad: cs.borderRadius && cs.borderRadius !== "0px" ? cs.borderRadius : "12px 12px 0 0",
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

  var st = document.createElement("style");
  st.id = "agpwt";
  var box = { x: h.rect[0], y: h.rect[1], w: h.rect[2], h: h.rect[3], r: h.rad, o: 1, ms: 0, fade: 0 };
  function draw() {
    st.textContent =
      "html::before{content:'';position:fixed;z-index:" + Z + ";pointer-events:none;box-sizing:border-box;" +
      "left:" + box.x + "px;top:" + box.y + "px;width:" + box.w + "px;height:" + box.h + "px;border-radius:" + box.r + ";opacity:" + box.o + ";" +
      "background:#f5f5f3 url(\"" + h.src + "\") " + h.pos + "/cover no-repeat;" +
      "transition:left " + box.ms + "ms " + EASE + ",top " + box.ms + "ms " + EASE + ",width " + box.ms + "ms " + EASE + ",height " + box.ms + "ms " + EASE +
      ",border-radius " + box.ms + "ms " + EASE + ",opacity " + box.fade + "ms ease}" +
      /* the gate's own loading mark would sit under the picture: the picture is the loading state now */
      ".super-password-protection__wrapper>svg.super-loader__spinner,.super-page-loader{visibility:hidden!important}";
  }
  draw();
  (document.head || document.documentElement).appendChild(st);

  var done = false;
  function out(ms) {
    if (done) return; done = true;
    box.fade = ms; box.o = 0; draw();
    setTimeout(function () { st.remove(); }, ms + 50);
  }
  window.__agPwT = {
    d: 0,
    /* fig = the gate's media frame, laid out and ready to show. Returns false when there is nothing to land. */
    land: function (fig) {
      if (done || !st.isConnected) return false;
      done = true;
      var wide = innerWidth >= 1024, D = wide ? 640 : 520;
      this.d = D;
      fig.style.opacity = "0";
      /* measured after layout settles (two frames), and followed while it flies: the gate can still resize its text block */
      var t0 = 0, last = "";
      function aim() {
        var r = fig.getBoundingClientRect();
        if (!r.width) return;
        var k = [r.left, r.top, r.width, r.height].map(Math.round).join();
        if (k === last) return;
        last = k;
        box.ms = t0 ? Math.max(120, D - (performance.now() - t0)) : D;
        box.x = r.left; box.y = r.top; box.w = r.width; box.h = r.height; box.r = "12px"; draw();
      }
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        aim(); t0 = performance.now();
        (function follow() { if (performance.now() - t0 < D) { aim(); requestAnimationFrame(follow); } })();
        /* landed: the real frame (its own crop, loop or 4:5 art) takes over under the picture, which fades away */
        setTimeout(function () {
          fig.style.opacity = "";
          box.fade = 220; box.o = 0; draw();
          setTimeout(function () { st.remove(); }, 270);
        }, D);
      }); });
      return true;
    }
  };
  /* nothing to land on (the case is already unlocked in this browser, or the media never came): fade out */
  function check() {
    if (done) return;
    if (!document.querySelector(".super-password-protection") && document.querySelector("article.notion-root")) out(250);
  }
  addEventListener("load", function () { setTimeout(check, 300); setTimeout(check, 1200); });
  setTimeout(function () { if (st.isConnected && !box.ms) { done = false; out(250); } }, 7000);
})();
