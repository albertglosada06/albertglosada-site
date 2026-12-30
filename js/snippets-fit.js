/* SNIPPETS FIT (home)
   The Snippets carousel (header + card + dots) fits the viewport at every size.
   Desktop (>768px): the card is as wide as the column (like the project cards) and between 2:1
   and 16:11, as tall as the window allows; short windows go wider (up to 2.22:1) before the card
   gets narrower, so the dots always stay on screen.
   Phones: 16:11 card (as before), which shows the central ~1745x1200 of each 2400x1200 image.
   The Taza Roja GIF stays as it is: its frames change background colour, so it keeps the
   cover crop (at 2:1 only its plain top and bottom edges are cut).
   Images live in Notion (Snippets database, first image of each row), exported at 2400x1200.
   ?snf=0 turns this off (old card shape). ?snfdbg=1 prints the measured size in a corner box. */
(function () {
  if (new URLSearchParams(location.search).get("snf") === "0") return;
  var AIR = 24, MIN_W = 0.6, MAXR = 2.22;
  var P = "main.page__index:not(#sf-a):not(#sf-b):not(#sf-c)";

  function css() {
    if (document.getElementById("snf-css")) return;
    var s = document.createElement("style");
    s.id = "snf-css";
    s.textContent =
      P + " .ht-snips .ht-sn{width:var(--ht-sw)!important;height:var(--snf-h)!important;aspect-ratio:auto!important}";
    document.head.appendChild(s);
  }

  function flat(e) {
    /* where e sits in the layout, without the transforms of the scroll reveals (transform or translate, 6-8px) or the hover shrink:
       measuring mid-animation gave a gap a few px off and the page moved seconds later (22 Dec 2026) */
    var r = e.getBoundingClientRect(), h = r.height, y = (r.top + r.bottom) / 2, p = e, c, m;
    for (; p && p !== document.documentElement; p = p.parentElement) {
      c = getComputedStyle(p); m = c.transform; y -= parseFloat(c.translate.split(" ")[1]) || 0; /* the closing lines move with "translate" */
      if (m && m !== "none") { m = new DOMMatrixReadOnly(m); y -= m.m42; if (p === e && m.m22 !== 1) h = e.offsetHeight; }
    }
    return { top: y - h / 2, bottom: y + h / 2 };
  }

  function fit() {
    var s = document.querySelector("main.page__index .ht-snips");
    if (!s) return false;
    var rh = s.querySelector(".ht-rh-s"), ctl = s.querySelector(".ht-ctl"), card = s.querySelector(".ht-sn");
    var gal = document.querySelector("main.page__index .notion-collection-gallery:not(.notion-callout *)");
    if (!rh || !ctl || !card || !gal) return false;
    css();
    var nav = document.querySelector(".super-navbar");
    var col = gal.getBoundingClientRect(), colW = col.width;
    if (!colW) return false;
    var cr = flat(card), kr = flat(ctl);
    var navH = nav ? nav.getBoundingClientRect().height : 52;
    var head = rh.getBoundingClientRect().height + (parseFloat(getComputedStyle(rh).marginBottom) || 0) + 2;
    var below = Math.max(0, kr.bottom - cr.bottom);
    var avail = innerHeight - navH - head - below - AIR;
    var phone = matchMedia("(max-width:768px)").matches, TALL = 16 / 11, ratio = phone ? TALL : 2;
    var w = colW, h;
    if (phone) { h = w / ratio; if (h > avail) { w = Math.max(colW * MIN_W, avail * ratio); h = w / ratio; } }
    else {
      // Desktop: keep the column width (same as the project cards) and give the card the height the
      // window has, from 16:11 (tall laptops, iPad) down to MAXR:1 on short windows. MAXR keeps every
      // export's content: the grids start 66-100px from the top/bottom of the 2400x1200 canvas, and
      // 2.22:1 crops 60px each side. Only below that the card gets narrower, so the dots stay visible.
      h = Math.min(avail, w / TALL);
      if (w / h > MAXR) { w = Math.max(colW * MIN_W, h * MAXR); h = w / MAXR; }
    }
    w = Math.round(w); h = Math.round(h);
    var left = Math.round(col.left + (colW - w) / 2);
    s.style.setProperty("--ht-sw", w + "px");
    s.style.setProperty("--ht-sl", left + "px");
    s.style.setProperty("--snf-h", h + "px");
    if (ctl.parentElement) ctl.style.setProperty("margin-left", Math.round(left - ctl.parentElement.getBoundingClientRect().left) + "px", "important");
    ctl.style.setProperty("width", w + "px", "important");
    if (new URLSearchParams(location.search).get("snfdbg")) {
      var b = document.getElementById("snf-dbg") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "snf-dbg" }));
      b.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:99999;background:#ff0;color:#000;font:12px/1.4 monospace;padding:6px 8px;border-radius:6px";
      b.textContent = innerWidth + "x" + innerHeight + " card " + w + "x" + h + " avail " + Math.round(avail);
    }
    return true;
  }

  var t;
  function later() { clearTimeout(t); t = setTimeout(function () { requestAnimationFrame(fit); }, 60); }
  addEventListener("resize", later);
  // home-head builds the carousel after hydration and re-measures at 300ms; keep trying until it exists.
  var tries = 0;
  (function wait() { if (!fit() && tries++ < 60) return setTimeout(wait, 250); [400, 1200, 3000].forEach(function (d) { setTimeout(fit, d); }); })();
  // Client-side navigation back to the home rebuilds the carousel without our sizes: refit it.
  setInterval(function () {
    var s = document.querySelector("main.page__index .ht-snips");
    if (s && !s.style.getPropertyValue("--snf-h")) fit();
  }, 700);
})();
