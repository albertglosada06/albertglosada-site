/* Case page body scripts · albertglosada.com (Noa-style case pages that load css/case-system.css).
   Moved out of the Super page body slots on 4 Dec 2026 (it was the same script, pasted in each case page).
   Loaded by one <script src> in each case page body slot. */

/* B3 · CAROUSEL (3 Dec 2026): a video slide that only peeks in (under 60% visible in the track) gets .cs-peek, which hides its play/restart buttons (style in css/case-system.css). */
try {
  (function() {
    if (window.__csPeek) return;
    window.__csPeek = 1;
    function hydrated(a) {
      return a && Object.keys(a).some(function(k) {
        return k.indexOf("__reactFiber") === 0;
      });
    }
    var tracks = [], raf = 0;
    function check() {
      raf = 0;
      var vw = document.documentElement.clientWidth;
      tracks.forEach(function(t) {
        var tr = t.getBoundingClientRect(), L = Math.max(tr.left, 0), R = Math.min(tr.right, vw);
        t.querySelectorAll(":scope>.notion-video").forEach(function(v) {
          var r = v.getBoundingClientRect(), w = r.width || 1, vis = Math.max(0, Math.min(r.right, R) - Math.max(r.left, L));
          v.classList.toggle("cs-peek", vis / w < .6);
        });
      });
    }
    function req() {
      if (!raf) raf = requestAnimationFrame(check);
    }
    function scan() {
      document.querySelectorAll(".super-content .notion-callout.bg-brown-light>.notion-callout__content").forEach(function(t) {
        if (t.__csPeek || !t.querySelector(":scope>.notion-video")) return;
        t.__csPeek = 1;
        tracks.push(t);
        t.addEventListener("scroll", req, {
          passive: true
        });
      });
      req();
    }
    function start() {
      var a = document.querySelector("main.parent-page__work article.notion-root");
      if (!hydrated(a)) return setTimeout(start, 60);
      scan();
      setTimeout(scan, 1500);
      addEventListener("resize", req);
      addEventListener("load", req);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  })();
} catch (e) {}
