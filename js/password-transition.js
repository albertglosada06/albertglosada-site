/* PASSWORD TRANSITION (TEST 17 Dec 2026, only with ?pwt=1; sessionStorage agPwt, ?pwt=0 off).
   v5 (Albert's pick, 17 Dec 15:21: "Quitar el vuelo, fundido limpio"). The card picture no longer flies into the gate:
   cross-fading two different compositions (landscape card, tall Password image) always showed a double exposure. Now a
   click on a locked case card fades the home to white while the case loads (no wait: the case starts loading on the same
   frame), and the gate comes in with its own entrance (js/password-media.js: picture, then texts in reading order).
   Cases this browser has already unlocked open as before, no fade (localStorage agPwtOpen, learnt on the case page).
   Loaded with a plain <script src> in the Super SITE head. */
(function () {
  try {
    var q = (location.search.match(/[?&]pwt=([^&]*)/) || [])[1];
    if (q === "0") sessionStorage.removeItem("agPwt");
    else if (q != null) sessionStorage.setItem("agPwt", "1");
    if (sessionStorage.getItem("agPwt") !== "1") return;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  } catch (e) { return; }

  var OPEN = "agPwtOpen", Z = 39; /* under the navbar (z 40), which stays */
  function opened() { try { return JSON.parse(localStorage.getItem(OPEN) || "{}"); } catch (e) { return {}; } }
  function setOpen(slug, on) {
    try { var o = opened(); if (!!o[slug] === on) return; if (on) o[slug] = 1; else delete o[slug]; localStorage.setItem(OPEN, JSON.stringify(o)); } catch (e) {}
  }

  /* ---------- home ---------- */
  if (location.pathname === "/") {
    var cardOf = function (t) {
      var card = t && t.closest && t.closest(".page__index .notion-collection-gallery > .notion-collection-card");
      if (!card || card.closest(".notion-callout") || card.classList.contains("cc-peek") || card.classList.contains("ht-sn")) return null;
      var a = card.matches("a[href]") ? card : card.querySelector('a[href^="/work/"]');
      var href = a && a.getAttribute("href"), slug = (href && href.match(/^\/work\/([^/?#]+)\/?$/) || [])[1];
      return slug ? { href: href, slug: slug } : null;
    };
    var fetched = {};
    var warm = function (e) {
      var c = cardOf(e.target); if (!c || fetched[c.href]) return;
      fetched[c.href] = 1;
      var l = document.createElement("link"); l.rel = "prefetch"; l.href = c.href; document.head.appendChild(l);
    };
    addEventListener("pointerover", warm, true);
    var down = null;
    addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY }; warm(e); }, true);
    addEventListener("click", function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      if (down && Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 6) return; /* a drag */
      if (e.target.closest && e.target.closest("button, [role=button], .ht-tip, [data-tip]")) return;
      var c = cardOf(e.target);
      if (!c || opened()[c.slug]) return; /* unlocked here: opens as before */
      e.preventDefault(); e.stopImmediatePropagation();
      var veil = document.createElement("div");
      veil.style.cssText = "position:fixed;inset:0;z-index:" + Z + ";background:#fff;opacity:0;transition:opacity 220ms cubic-bezier(.22,1,.36,1);pointer-events:none";
      document.body.appendChild(veil);
      veil.getBoundingClientRect();
      veil.style.opacity = "1";
      requestAnimationFrame(function () { location.assign(c.href); });
      addEventListener("pageshow", function back(ev) { if (ev.persisted) { veil.remove(); removeEventListener("pageshow", back); } });
    }, true);
    return;
  }

  /* ---------- case page: remember whether this browser has the case unlocked ---------- */
  var slug = (location.pathname.match(/^\/work\/([^/?#]+)\/?$/) || [])[1];
  if (!slug) return;
  (function watch() {
    /* the content wins: an unlocked page can keep the gate's markup around */
    var gate = document.querySelector(".super-password-protection"), art = document.querySelector("article.notion-root");
    if (art) setOpen(slug, true);
    else if (gate && gate.querySelector("input[type=password]") && gate.getBoundingClientRect().height) setOpen(slug, false);
    setTimeout(watch, 500);
  })();
})();
