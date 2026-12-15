/* A11Y FIXES (15 Dec 2026, from the design-system audit). TEST: only runs with ?a11y=1 (kept per tab in sessionStorage agA11y; ?a11y=0 turns it off).
   Loaded on every page from the Super SITE BODY. Fixes the four blockers of the interface audit:
   1. Home project cards on touch screens: the card loop starts by itself when the card is 60% visible and repeats forever.
      With "reduce motion" on, it now stays on its first frame (the poster). Desktop only plays on hover, unchanged.
   2-3. Grey text that fails 4.5:1. Three greys are swapped only where they fail against their own background:
      #8a8a8a (Resume dates and places), #777 (case hero table header), rgb(120,118,115) (concept card labels).
      Light backgrounds get the darkest of #737373 / #6b6b6b / #5c5c5c it needs; dark ones get white 55%.
      The footer and the dark closing band are left alone (their grey already passes on #111).
   4. White 13px text on a 40% black scrim (Before / After chips, Snippets tags): scrim raised to 62%, like the View pill. */
(function(){
  try {
    var q = location.search, ss = window.sessionStorage;
    if (/[?&]a11y=0/.test(q)) { ss && ss.removeItem("agA11y"); return; }
    if (/[?&]a11y=1/.test(q)) ss && ss.setItem("agA11y", "1");
    if (!ss || ss.getItem("agA11y") !== "1") return;
  } catch (e) { if (!/[?&]a11y=1/.test(location.search)) return; }
  document.documentElement.classList.add("ag-a11y");

  /* 4. Scrims behind white text */
  var s = document.createElement("style"); s.id = "ag-a11y-fixes";
  s.textContent = "html.ag-a11y .portfolio-compare .compare-chip,html.ag-a11y main.page__index .ht-sn-tag{background:rgba(0,0,0,.62)!important}";
  document.head.appendChild(s);

  /* 1. Card loops with reduced motion on touch screens */
  var RM = matchMedia("(prefers-reduced-motion: reduce)"), HOVER = matchMedia("(hover:hover) and (pointer:fine)");
  document.addEventListener("play", function(e){
    var v = e.target;
    if (!RM.matches || HOVER.matches || !v || v.tagName !== "VIDEO") return;
    if (!v.closest("main.page__index .notion-collection-card, main.page__index .notion-collection-gallery")) return;
    v.pause(); try { v.currentTime = 0; } catch (x) {}
  }, true);

  /* 2-3. Failing greys */
  var BAD = { "rgb(138, 138, 138)": 1, "rgb(119, 119, 119)": 1, "rgb(120, 118, 115)": 1 };
  var LIGHT = ["#737373", "#6b6b6b", "#5c5c5c"];
  function rgb(c){ var m = c.match(/[\d.]+/g); return m ? m.map(Number) : null; }
  function lum(a){ return a.slice(0, 3).map(function(v){ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); })
    .reduce(function(s, v, i){ return s + v * [.2126, .7152, .0722][i]; }, 0); }
  function ratio(a, b){ var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function hex(h){ return [1, 3, 5].map(function(i){ return parseInt(h.substr(i, 2), 16); }); }
  function bg(el){
    for (; el && el.nodeType === 1; el = el.parentElement) {
      var c = rgb(getComputedStyle(el).backgroundColor);
      if (c && (c.length < 4 || c[3] > .5)) return c;
    }
    return [255, 255, 255];
  }
  function ownText(el){
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.data.trim()) return true;
    return false;
  }
  var DBG = /[?&]a11ydbg=1/.test(location.search), seen = {};
  function fix(){
    var root = document.querySelector("main") || document.body;
    var els = root.querySelectorAll("*"), i, el, cs, b, fg, pick, k;
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (!ownText(el) || el.closest("footer, .site-footer, .portfolio-dark-backdrop, .ag-board")) continue;
      cs = getComputedStyle(el);
      if (DBG && /^rgb\((1[0-4]\d|9\d), /.test(cs.color)) seen[cs.color + " on " + getComputedStyle(el).backgroundColor] = (seen[cs.color + " on " + getComputedStyle(el).backgroundColor] || 0) + 1;
      if (!BAD[cs.color]) continue;
      fg = rgb(cs.color); b = bg(el);
      if (DBG) seen["BAD " + cs.color + " bg " + b.join(",") + " " + ratio(fg, b).toFixed(2)] = 1;
      if (ratio(fg, b) >= 4.5) continue;
      if (lum(b) < .2) pick = "rgba(255,255,255,.55)";
      else for (k = 0; k < LIGHT.length; k++) { pick = LIGHT[k]; if (ratio(hex(pick), b) >= 4.5) break; }
      el.style.setProperty("color", pick, "important");
      el.setAttribute("data-ag-a11y", cs.color);
    }
    if (DBG) {
      var d = document.getElementById("ag-a11y-dbg") || document.body.appendChild(Object.assign(document.createElement("pre"), { id: "ag-a11y-dbg" }));
      d.style.cssText = "position:fixed;left:8px;top:60px;z-index:2147483647;background:#ff0;color:#000;font:11px/14px monospace;padding:6px;max-width:90vw;white-space:pre-wrap;pointer-events:none";
      var tx = "fixed " + document.querySelectorAll("[data-ag-a11y]").length + "\n" + Object.keys(seen).slice(0, 30).join("\n");
      if (d.textContent !== tx) d.textContent = tx;
    }
  }
  // Wait for React hydration (article.notion-root carries a __reactFiber key), or React #418 wipes the change. Give up after 4 s.
  var t0 = Date.now(), raf = 0;
  function hydrated(){
    var a = document.querySelector("article.notion-root");
    return a && Object.keys(a).some(function(k){ return k.indexOf("__reactFiber") === 0; });
  }
  function start(){
    if (!hydrated() && Date.now() - t0 < 4000) return setTimeout(start, 60);
    fix(); [800, 2000, 4000].forEach(function(t){ setTimeout(fix, t); }); addEventListener("load", fix);
    // Page scripts restyle late (home texts, About layout, Resume callout) and pages change on navigation: re-check after DOM changes.
    var mo = new MutationObserver(function(){ if (!raf) raf = setTimeout(function(){ raf = 0; fix(); }, 120); });
    mo.observe(document.body, { childList: true, subtree: true });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
