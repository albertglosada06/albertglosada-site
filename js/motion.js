/* MOTION TEST (22 Dec 2026) · the improvements of the motion review, all together, behind a link.
   ?mo=1 turns them on for the tab, ?mo=0 off. Without the flag this file does nothing.
   Loaded first in the Super site HEAD, with no defer: it has to run before the scripts it replaces.
     1. The scripts whose motion changed are read from this same commit instead of the live pin (SWAP).
     2. The CSS below: duration tokens, phone menu, page change, press, copied, index sheet, pointer light.
     3. One glide for every carousel, and the loader mark fades out.
   When it ships: pin the scripts in Super, move the CSS to its files (site-components, site-menu, site-buttons) and
   delete this one. The phone menu also needs its old rule removed from the Super site style. */
(function () {
  var D = document.documentElement, on = false, me = document.currentScript;
  try {
    var f = new URLSearchParams(location.search).get("mo");
    if (f === "1") sessionStorage.setItem("agMo", "1");
    if (f === "0") sessionStorage.removeItem("agMo");
    on = sessionStorage.getItem("agMo") === "1";
  } catch (e) {}
  if (!on || window.__agMotion) return;
  window.__agMotion = true;
  D.classList.add("ag-mo");

  /* ---------- 1. scripts from this commit ----------
     A <script> in the HTML is created with its attributes and prepared at its closing tag; observers run in between. */
  var base = me && me.src ? me.src.replace(/dist\/[^/]*$/, "") : "";
  var SWAP = /\/albertglosada-site@[0-9a-f]{40}\/((?:dist\/(?:home-head|site-head|about-body|site-buttons|resume-modal)\.min|js\/(?:snippets-thumbs|cabify-carousel))\.js)$/;
  function swap(u) { var hit = base && SWAP.exec(String(u)); return hit ? base + hit[1] : u; }
  if (base) {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeName === "SCRIPT" && n.src && swap(n.src) !== n.src) n.src = swap(n.src);
        });
      });
    }).observe(D, { childList: true, subtree: true });
    /* the page slots are added by Super's own loader, which sets src and appends: by then an observer is too late */
    var S = HTMLScriptElement.prototype, src = Object.getOwnPropertyDescriptor(S, "src"), set0 = S.setAttribute;
    Object.defineProperty(S, "src", { configurable: true, enumerable: true, get: src.get, set: function (u) { src.set.call(this, swap(u)); } });
    S.setAttribute = function (k, u) { return set0.call(this, k, String(k).toLowerCase() === "src" ? swap(u) : u); };
  }

  /* ---------- 2. styles ---------- */
  var OK = "@media (prefers-reduced-motion:no-preference)";
  var OUT = "var(--ease-out,cubic-bezier(.22,1,.36,1))";
  var ID = ":not(#mo-a):not(#mo-b):not(#mo-c):not(#mo-d):not(#mo-e)"; /* beats the page rules that carry ids */
  var MENU = "html.ag-mo body .super-navbar__menu" + ID;
  var EXIT = "html.ag-mo:has(.super-navbar__menu-wrapper:is(.exit,.exit-active)) body ";
  var CSS = [
    /* proposed tokens: answers to a press or hover / pieces that open / content that arrives */
    ":root{--dur-fast:150ms;--dur-med:250ms;--dur-slow:560ms}",

    /* phone menu: the sheet is the only white, so it can be seen coming down and folding back */
    "@media (max-width:768px) and (prefers-reduced-motion:no-preference){" +
      MENU + "{background:transparent!important;box-shadow:none!important}" +
      /* 8px up: the menu starts a few px under the navbar and the page showed through that slit */
      MENU + "::before{top:-8px;animation:ag-sheet-open 420ms " + OUT + " both}" +
      /* iOS 26 Safari never paints fixed layers behind its floating address bar, so the sheet stops above it and the page
         stayed visible down there until it was hidden: the page fades out while the sheet comes down */
      "html.ag-mo:has(.super-navbar__menu-wrapper:not(.exit):not(.exit-active):not(.exit-done) .super-navbar__menu) body :is(main.super-content,.site-footer,.super-footer)" + ID + "{transition:opacity 240ms var(--ease-in-out,cubic-bezier(.65,0,.35,1)) 40ms,visibility 0s linear 280ms!important}" +
      MENU + " .super-navigation-menu__item{animation-delay:calc(60ms + var(--mo-i,0)*40ms)}" +
      MENU + " .super-navigation-menu__item:nth-child(2){--mo-i:1}" + MENU + " .super-navigation-menu__item:nth-child(3){--mo-i:2}" + MENU + " .super-navigation-menu__item:nth-child(n+4){--mo-i:3}" +
      "html.ag-mo body .super-navbar__menu-wrapper:is(.exit,.exit-active)" + ID + " .super-navigation-menu__item{animation:ag-menu-item-out 90ms " + OUT + " both!important}" +
      EXIT + ".ag-mc-box" + ID + "{animation:ag-menu-item-out 90ms " + OUT + " both!important}" +
      EXIT + ":is(main.super-content,.site-footer,.super-footer)" + ID + "{opacity:1!important;visibility:visible!important;transition:none!important}" +
    "}",
    "html.ag-mo :is(.super-navbar__menu-open,.super-navbar__menu-close,.super-navigation-menu__item){-webkit-tap-highlight-color:transparent}",

    /* page change: the navbar stays, the content dissolves (browsers without it change page as before) */
    OK + "{@view-transition{navigation:auto}}",
    ".super-navbar{view-transition-name:ag-nav}",
    "::view-transition-group(ag-nav){animation-duration:.24s;z-index:2}",
    "::view-transition-old(ag-nav),::view-transition-new(ag-nav){animation-duration:.24s}",
    "::view-transition-old(root){animation:mo-out .2s " + OUT + " both}",
    "::view-transition-new(root){animation:mo-in .24s " + OUT + " both}",
    "@keyframes mo-out{to{opacity:0}}@keyframes mo-in{from{opacity:0}}",

    /* press: the same .96 as the rest of the site where the home had none. A split button gives as one piece. */
    /* (not while the sky changes: footer-sky.js runs its own 900ms colour transition on these) */
    ":is(html.ag-mo:not(.ag-sky-swap) main :is(.ht-split,.at-split,.ht-ghost,.at-ghost,.ht-peek,.at-peek,.pp,.cc-prev,.cc-next),html.ag-mo main .ag-skytoggle)" + ID + "{transition-property:scale,background-color,color,opacity,border-color!important;transition-duration:var(--dur-fast),var(--dur-fast),var(--dur-fast),var(--dur-fast),var(--dur-fast)!important;transition-timing-function:" + OUT + "!important}",
    "html.ag-mo main :is(.ht-split,.at-split,.ht-ghost,.at-ghost,.ht-peek,.at-peek,.pp,.cc-prev,.cc-next,.ag-skytoggle)" + ID + ":active{scale:.96!important}",
    "html.ag-mo main :is(.ht-split,.at-split)" + ID + " :is(.ht-btn,.at-btn):active{scale:none!important}",

    /* copied: the label changes through a short blur instead of being replaced */
    OK + "{" +
      "html.ag-mo main :is(.ht-split,.at-split).is-copied :is(.ht-mail,.at-mail)>*{animation:mo-swap var(--dur-med) " + OUT + " both}" +
      "html.ag-mo main :is(.ht-split,.at-split).mo-was:not(.is-copied) :is(.ht-mail,.at-mail),html.ag-mo main :is(.ht-split,.at-split).mo-was:not(.is-copied) :is(.ht-copy,.at-copy) svg{animation:mo-swap var(--dur-med) " + OUT + "}" +
    "}",
    "@keyframes mo-swap{from{opacity:0;filter:blur(4px);translate:0 4px}}",

    /* pointer light: a fixed 100px circle that fades and grows with scale; js/site-buttons.js moves it */
    "html.ag-mo .ag-lt i" + ID + "{left:0!important;top:0!important;width:100px!important;height:100px!important;margin:-50px 0 0 -50px!important;transform:none!important;scale:.6;transition:opacity .3s,scale var(--dur-med) " + OUT + "!important}",
    "@media (hover:hover){html.ag-mo :is(.ag-lt-on,.ag-next):hover .ag-lt i" + ID + "{scale:1}}",

    /* case index: the sheet grows out of its pill and leaves faster than it came */
    OK + "{" +
      "html.ag-mo .ag-toc-sheet" + ID + "{transform-origin:50% 100%;scale:.97;transition:opacity var(--dur-fast) " + OUT + ",transform var(--dur-fast) " + OUT + ",scale var(--dur-fast) " + OUT + ",visibility 0s linear var(--dur-fast)!important}" +
      "html.ag-mo .ag-toc-sheet.is-open" + ID + "{scale:1;transition:opacity var(--dur-med) " + OUT + ",transform var(--dur-med) " + OUT + ",scale var(--dur-med) " + OUT + "!important}" +
      "@media (min-width:1240px){html.ag-mo .ag-toc-sheet" + ID + "{transform-origin:100% 100%}}" +
    "}",

    /* while a carousel glides, its snapping and the browser's own smoothing wait */
    "html.ag-mo .mo-glide" + ID + "{scroll-snap-type:none!important;scroll-behavior:auto!important}",

    ".mo-mark{position:fixed;z-index:60;left:50%;top:50%;width:clamp(32px,3vw,44px);height:clamp(32px,3vw,44px);translate:-50% -50%;background:var(--agl-wave) center/contain no-repeat;pointer-events:none}"
  ].join("\n");
  var st = document.createElement("style"); st.id = "ag-motion"; st.textContent = CSS;
  document.head.appendChild(st);

  /* ---------- 3. behaviour ---------- */
  var reduce = matchMedia("(prefers-reduced-motion:reduce)");

  /* the reveals of home-head and about-body skip their stagger while the reader scrolls fast */
  var sy = 0, sty = 0, v = 0;
  addEventListener("scroll", function () {
    var n = performance.now(), dt = n - sty;
    v = dt > 200 ? 0 : Math.abs(scrollY - sy) / Math.max(8, dt); sy = scrollY; sty = n;
  }, { passive: true });
  window.__agFast = function () { return v > 1.5 && performance.now() - sty < 200; };

  /* carousels: every "smooth" scroll of a track takes 640ms with the site's ease-in-out, in every browser.
     A jump of more than one slide fades the track while it passes over the ones in between. */
  var TRACK = ".ht-sn-track,.cc-track,.notion-callout[data-carousel-ready] .notion-callout__content";
  var DUR = 640, live = new WeakMap(), P = Element.prototype, to0 = P.scrollTo, by0 = P.scrollBy;
  function bezier(x1, y1, x2, y2) { /* cubic-bezier as a function of time */
    return function (x) {
      var a = 0, b = 1, t = x, i, c;
      for (i = 0; i < 24; i++) { c = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t; if (Math.abs(c - x) < 1e-4) break; if (c < x) a = t; else b = t; t = (a + b) / 2; }
      return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
    };
  }
  var travel = bezier(.65, 0, .35, 1), settle = bezier(.22, 1, .36, 1);
  /* after a drag the track is already moving: it settles (ease-out) instead of starting again from zero */
  var px = null, let0 = 0;
  addEventListener("pointerdown", function (e) { px = e.clientX; }, { passive: true, capture: true });
  addEventListener("pointerup", function (e) { if (px !== null && Math.abs(e.clientX - px) > 6) let0 = performance.now(); px = null; }, { passive: true, capture: true });
  function glide(el, left) {
    var old = live.get(el); if (old) old(true);
    var x0 = el.scrollLeft, x1 = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, left)), dx = x1 - x0;
    if (Math.abs(dx) < 1) return;
    var kid = [].filter.call(el.children, function (c) { return c.offsetWidth > 40; })[0], raf = 0, t0 = 0, fade = null, dragged = performance.now() - let0 < 80, ease = dragged ? settle : travel;
    if (kid && !dragged && Math.abs(dx) > kid.offsetWidth * 1.6) fade = el.animate([{ opacity: 1, easing: "ease-in" }, { opacity: 0, offset: .28 }, { opacity: 0, offset: .72, easing: "cubic-bezier(.22,1,.36,1)" }, { opacity: 1 }], { duration: DUR + 120 });
    function stop(keep) {
      cancelAnimationFrame(raf); live.delete(el);
      ["pointerdown", "touchstart", "wheel"].forEach(function (t) { el.removeEventListener(t, user); });
      if (!keep) el.classList.remove("mo-glide");
      if (fade && keep) fade.cancel();
    }
    function user(e) { if (e.type === "wheel" && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; if (fade) fade.cancel(); stop(); }
    ["pointerdown", "touchstart", "wheel"].forEach(function (t) { el.addEventListener(t, user, { passive: true }); });
    el.classList.add("mo-glide"); live.set(el, stop);
    raf = requestAnimationFrame(function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / DUR);
      el.scrollLeft = x0 + dx * ease(p);
      if (p < 1) raf = requestAnimationFrame(step); else stop();
    });
  }
  function mine(el, o) { return o && typeof o === "object" && o.behavior === "smooth" && typeof o.left === "number" && !reduce.matches && el.matches(TRACK); }
  P.scrollTo = function (o) { if (mine(this, o)) return glide(this, o.left); var s = live.get(this); if (s) s(); return to0.apply(this, arguments); };
  P.scrollBy = function (o) { return mine(this, o) ? glide(this, this.scrollLeft + o.left) : by0.apply(this, arguments); };

  /* the label only animates back on a button that was used */
  document.addEventListener("click", function (e) {
    var s = e.target.closest && e.target.closest(".ht-split,.at-split"); if (s) s.classList.add("mo-was");
  }, true);

  /* loader: the mark is a ::after that disappears in one frame when the page is ready; a copy fades out in its place */
  var seen = 0, born = performance.now(), quiet = 0;
  function mark() {
    var m = 0;
    [D, document.body].forEach(function (el) {
      if (!el) return; var c = getComputedStyle(el, "::after");
      if (c.content !== "none" && /svg/.test(c.backgroundImage) && c.visibility !== "hidden") m = Math.max(m, parseFloat(c.opacity) || 0);
    });
    return m;
  }
  function gone() {
    if (seen < .05 || mark() > 0) return;
    var g = document.createElement("div"); g.className = "mo-mark"; g.setAttribute("aria-hidden", "true"); D.appendChild(g);
    var o = seen; seen = 0;
    g.animate([{ opacity: o }, { opacity: 0 }], { duration: 150, easing: "ease-out", fill: "forwards" }).finished.then(function () { g.remove(); }, function () { g.remove(); });
  }
  if (!reduce.matches) {
    var mo = new MutationObserver(function (ms) {
      if (seen >= .05 && ms.some(function (m) { return m.target === D || m.target === document.head || m.target.nodeName === "MAIN"; })) gone();
    });
    mo.observe(D, { attributes: true, attributeFilter: ["class", "data-at-reveal"], childList: true, subtree: true });
    (function watch() {
      seen = mark(); quiet = seen ? 0 : quiet + 1;
      if (performance.now() - born > 12000 || (document.readyState === "complete" && quiet > 60)) return mo.disconnect();
      requestAnimationFrame(watch);
    })();
  }
})();
