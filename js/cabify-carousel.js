/* Cabify carousel on the home (TEST COPY ONLY, 2026-12-12).
   The Cabify cards leave the page scroll and sit in one horizontal carousel, so the Noa work keeps the
   visual weight. Variants via ?cc=
     a  small vertical cards, ~2.5 visible, arrows
     b  same big card, one at a time, next one peeks, arrows + "1 of 3"
     c  b + autoplay (7 s, progress bar, Pause), like Snippets
   Without ?cc= the script does nothing. Arrows loop like the Snippets carousel. */
(function () {
  var q = location.search, m = /[?&]cc=([abc])\b/.exec(q), V = m && m[1];
  if (!V) return; /* does nothing without ?cc= (safe to load on the live home) */
  var AUTO = V === "c", DUR = 7000;
  /* ?cw=NN card width as % of the column (b, c). c defaults to 80 so the next card shows more; b to 100 */
  /* Card width (b, c). Default "auto": as wide as the column (same as the Noa cards) whenever the margin beside
     the column leaves at least PEEK px of the next card in view; narrower only where it doesn't (phones).
     ?cw=NN forces NN% of the column instead. */
  var CWm = /[?&]cw=(\d{2,3})/.exec(q), CW = CWm ? +CWm[1] / 100 : 0;
  var CSS =
    "main.page__index.page__index.page__index.page__index .cc{position:relative;--cc-l:calc(50vw - 600px);--cc-w:1200px}" +
    "main.page__index.page__index.page__index.page__index .cc-track{width:100%!important;max-width:none!important;box-sizing:border-box!important;display:flex!important;flex-direction:row!important;gap:24px!important;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 var(--cc-l);padding:2px var(--cc-l) 14px!important;margin:0!important;scrollbar-width:none;overscroll-behavior-x:contain;outline:0}" +
    "main.page__index.page__index.page__index.page__index .cc-track::-webkit-scrollbar{display:none}" +
    "main.page__index.page__index.page__index.page__index .cc-track:focus-visible{outline:2px solid #111;outline-offset:2px}" +
    "main.page__index.page__index.page__index.page__index .cc-track > .notion-collection-card{flex:0 0 auto!important;scroll-snap-align:none;margin:0!important}" +
    /* Snap points live on untransformed markers, not on the cards: the hover shrink (scale .98) changes a card's snap
       area, so the track re-snapped to its left edge and every card moved. */
    "main.page__index.page__index.page__index.page__index .cc-track{position:relative!important}" +
    "main.page__index.page__index.page__index.page__index .cc-track > .cc-snap{position:absolute;top:0;width:1px;height:1px;pointer-events:none;scroll-snap-align:start}" +
    /* b, c: the big card as it is today */
    "main.page__index.page__index.page__index.page__index .cc-b .cc-track > .notion-collection-card.notion-collection-card{width:var(--cc-card)!important}" +
    /* b, c: every card text left, image right (Super alternates them in the page) */
    "@media (min-width:769px){main.page__index.page__index.page__index.page__index .cc-b .cc-track > .notion-collection-card.notion-collection-card{direction:ltr!important;grid-template-columns:1fr 1fr!important;grid-template-areas:none!important}" +
    "main.page__index.page__index.page__index.page__index .cc-b .cc-track > .notion-collection-card.notion-collection-card .notion-collection-card__content{grid-column:1!important;grid-row:1!important;order:0!important}" +
    "main.page__index.page__index.page__index.page__index .cc-b .cc-track > .notion-collection-card.notion-collection-card img.notion-collection-card__cover{grid-column:2!important;grid-row:1!important;order:0!important}}" +
    /* b, c: controls as wide as the visible card, so Play/Pause ends at its right edge */
    "main.page__index.page__index.page__index.page__index .cc-b .cc-ctl.cc-ctl{width:var(--cc-card)!important;margin-left:var(--cc-l)!important;margin-right:0!important;box-sizing:border-box}" +
    /* a: small vertical cards */
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card.notion-collection-card{width:calc((var(--cc-w) - 48px) / 2.4)!important;height:auto!important;min-height:0!important;display:flex!important;flex-direction:column!important}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card.notion-collection-card img.notion-collection-card__cover.notion-collection-card__cover{width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;flex:none!important;aspect-ratio:800/612!important;object-fit:cover!important;order:-1}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card .notion-collection-card__content{width:100%!important;padding:24px 24px 28px!important;gap:0!important;flex:1 1 auto!important;justify-content:flex-start!important}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card .notion-property__title,main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card .notion-property__title *{font-size:20px!important;line-height:28px!important;letter-spacing:-.01em!important;width:auto!important;margin:0 0 12px!important}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card .notion-collection-card__property:not(.notion-property__title):not(.ht-scope){display:none!important}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card .notion-collection-card__property.ht-scope{display:flex!important;margin-top:auto!important}" +
    /* controls, same look as the Snippets ones */
    "main.page__index.page__index.page__index.page__index .cc-ctl{display:flex;align-items:center;gap:8px;width:var(--cc-w);margin:14px auto 0;padding:0}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl button{font:500 14px/1 inherit;font-family:inherit;height:36px;min-width:36px;padding:0 12px;border:0;background:#fff;color:#111;border-radius:8px;cursor:pointer;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 1px 2px -1px rgba(0,0,0,.06),0 2px 4px 0 rgba(0,0,0,.04)}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl :is(.cc-prev,.cc-next){width:36px;padding:0;display:inline-flex;align-items:center;justify-content:center;flex:none}" +
    "main.page__index.page__index.page__index.page__index .cc-b .cc-track > .notion-collection-card.cc-peek.cc-peek:hover{transform:none!important}" +
      "@media (hover:hover){main.page__index.page__index.page__index.page__index .cc-ctl button:hover{background:#f5f5f5}}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl button:focus-visible{outline:2px solid #111;outline-offset:2px}" +
    "main.page__index.page__index.page__index.page__index .cc-n{margin-left:8px;font-size:14px;line-height:20px;color:#a3a3a3;font-variant-numeric:tabular-nums;white-space:nowrap}" +
    "main.page__index.page__index.page__index.page__index .cc-bar{flex:1;height:2px;background:rgba(0,0,0,.1);border-radius:2px;overflow:hidden;margin:0 8px}" +
    "main.page__index.page__index.page__index.page__index .cc-bar i{display:block;height:100%;width:0;background:#111}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl.is-stopped .cc-bar{opacity:0}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl .cc-pause{margin-left:auto;display:inline-flex!important;align-items:center;justify-content:center;text-align:center!important;min-width:72px!important;padding:0 14px!important;box-sizing:border-box}" +
    "@media (max-width:768px){main.page__index.page__index.page__index.page__index .cc{--cc-l:16px;--cc-w:calc(100vw - 32px)}" +
    "main.page__index.page__index.page__index.page__index .cc-track{gap:12px!important}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card.notion-collection-card{width:calc(100vw - 72px)!important}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl button{height:44px;min-width:44px;font-size:16px;border-radius:10px}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl :is(.cc-prev,.cc-next){width:44px}}";

  function go() {
    var main = document.querySelector("main.page__index.ht-ready") || (k > 60 && document.querySelector("main.page__index"));
    var gal = document.querySelector("main.page__index .notion-root .notion-collection-gallery:not(.notion-callout *)");
    if (!main || !gal || document.querySelector(".cc")) return !!document.querySelector(".cc");
    var hs = gal.querySelectorAll(":scope > .ht-rh"), h = null;
    [].forEach.call(hs, function (x) { if (/cabify/i.test(x.textContent)) h = x; });
    if (!h) return false;
    var cards = [], n = h.nextElementSibling;
    while (n && n.classList.contains("notion-collection-card")) { cards.push(n); n = n.nextElementSibling; }
    if (cards.length < 2) return false;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var box = document.createElement("div");
    box.className = "cc " + (V === "a" ? "cc-a" : "cc-b");
    var tr = document.createElement("div");
    tr.className = "notion-collection-gallery large cc-track";
    tr.tabIndex = 0; tr.setAttribute("role", "region"); tr.setAttribute("aria-roledescription", "carousel"); tr.setAttribute("aria-label", "Cabify projects");
    h.parentNode.insertBefore(box, h.nextSibling);
    box.appendChild(tr);
    cards.forEach(function (c) { tr.appendChild(c); c.classList.remove("reveal-blur"); c.style.opacity = ""; c.style.filter = ""; c.style.transform = ""; });
    /* The site's reveal-on-scroll leaves an inline "transition: none" on cards it never revealed, which kills the
       smooth hover shrink the Noa cards have. Keep the stylesheet transition. */
    var unfreeze = function (c) { if (/none/.test(c.style.transition)) c.style.removeProperty("transition"); };
    cards.forEach(function (c) { unfreeze(c); new MutationObserver(function () { unfreeze(c); }).observe(c, { attributes: true, attributeFilter: ["style"] }); });
    var N = cards.length;
    var ctl = document.createElement("div");
    ctl.className = "cc-ctl";
    ctl.innerHTML = '<button type="button" class="cc-prev" aria-label="Previous project">←</button><button type="button" class="cc-next" aria-label="Next project">→</button><span class="cc-n" aria-live="polite"></span>' + (AUTO ? '<span class="cc-bar"><i></i></span><button type="button" class="cc-pause">Pause</button>' : "");
    box.appendChild(ctl);
    var cnt = ctl.querySelector(".cc-n");

    function lay() {
      var r = h.getBoundingClientRect();
      var w = Math.round(r.width), l = Math.round(r.left);
      var bl = box.parentElement.getBoundingClientRect().left, vw = document.documentElement.clientWidth;
      box.style.setProperty("margin-left", -Math.round(bl) + "px", "important");
      box.style.width = vw + "px";
      box.style.setProperty("--cc-l", l + "px"); box.style.setProperty("--cc-w", w + "px");
      var ph = innerWidth <= 768, PEEK = ph ? 40 : 48, gap = ph ? 12 : 24;
      var cw = CW ? Math.round(w * CW) : Math.min(w, vw - l - gap - PEEK);
      box.style.setProperty("--cc-card", cw + "px");
      requestAnimationFrame(function () { snaps.forEach(function (m, i) { m.style.left = cards[i].offsetLeft + "px"; }); });
    }
    var snaps = cards.map(function () { var m = document.createElement("span"); m.className = "cc-snap"; m.setAttribute("aria-hidden", "true"); tr.appendChild(m); return m; });
    lay(); addEventListener("resize", lay);

    function step() { return cards[1].offsetLeft - cards[0].offsetLeft; }
    function maxS() { return tr.scrollWidth - tr.clientWidth; }
    /* positions the track can stop at: one per card for b/c; for a only as many as the track can scroll */
    function P() { return V === "a" ? Math.max(1, Math.ceil(maxS() / step() - .05) + 1) : N; }
    var ix = 0, busy = 0, rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    function from() { var i = Math.round(tr.scrollLeft / step()); if (tr.scrollLeft >= maxS() - 2) i = P() - 1; return Math.max(0, Math.min(P() - 1, i)); }
    function to(i) {
      var n = P(); ix = (i + n) % n; upd();
      busy = Date.now();
      tr.scrollTo({ left: Math.min(ix * step(), maxS()), behavior: rm ? "auto" : "smooth" });
    }
    function upd() {
      if (cnt) cnt.textContent = ix + 1 + " of " + N;
      if (V !== "a") cards.forEach(function (c, i) { c.classList.toggle("cc-peek", i !== ix); });
    }
    /* b/c: a card that only peeks is not a link. No hover shrink, no "View" pill; a click brings it into view. */
    if (V !== "a") {
      /* window capture: the site's NAVIGATION script listens on document in capture and ignores defaultPrevented */
      addEventListener("click", function (e) {
        var c = e.target && e.target.closest && e.target.closest(".cc-peek"), i = cards.indexOf(c);
        if (i < 0 || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault(); e.stopImmediatePropagation(); stop(); to(i);
      }, true);
      addEventListener("mousemove", function (e) { /* runs after the home's pill listener, so it wins */
        var c = e.target && e.target.closest && e.target.closest(".cc-peek"), vp = c && document.querySelector(".ht-vp");
        if (vp) vp.classList.remove("is-on");
      }, { passive: true });
    }
    if (V === "a") { cnt.remove(); cnt = null; }
    upd();
    var sT = 0;
    tr.addEventListener("scroll", function () {
      clearTimeout(sT);
      sT = setTimeout(function () { if (Date.now() - busy > 900) { ix = from(); upd(); } }, 120);
    }, { passive: true });
    ctl.querySelector(".cc-prev").onclick = function () { stop(); to(ix - 1); };
    ctl.querySelector(".cc-next").onclick = function () { stop(); to(ix + 1); };
    tr.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); stop(); to(ix + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); stop(); to(ix - 1); }
    });

    /* autoplay (c only) */
    var bar = ctl.querySelector(".cc-bar i"), pb = ctl.querySelector(".cc-pause");
    var playing = AUTO && !matchMedia("(prefers-reduced-motion:reduce)").matches, hov = false, vis = false, t0 = 0, acc = 0, raf = 0;
    function stop() { if (!AUTO) return; playing = false; ctl.classList.add("is-stopped"); if (pb) pb.textContent = "Play"; }
    function tick(t) {
      raf = requestAnimationFrame(tick);
      if (!playing || hov || !vis || document.hidden) { t0 = 0; return; }
      if (t0) acc += t - t0; t0 = t;
      bar.style.width = Math.min(100, acc / DUR * 100) + "%";
      if (acc >= DUR) { acc = 0; bar.style.width = "0"; to(ix + 1); }
    }
    if (AUTO) {
      if (!playing) stop();
      pb.onclick = function () { if (playing) stop(); else { playing = true; acc = 0; ctl.classList.remove("is-stopped"); pb.textContent = "Pause"; } };
      box.addEventListener("mouseenter", function () { hov = true; });
      box.addEventListener("mouseleave", function () { hov = false; });
      tr.addEventListener("focusin", function () { hov = true; });
      tr.addEventListener("focusout", function () { hov = false; });
      tr.addEventListener("pointerdown", stop); tr.addEventListener("wheel", function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, { passive: true });
      new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: .5 }).observe(tr);
      raf = requestAnimationFrame(tick);
    }
    if (/ccdbg2/.test(q)) setTimeout(function () {
      var o = "";
      [box, tr, cards[0]].concat([].slice.call(cards[0].children)).concat([].slice.call(cards[0].querySelectorAll(".notion-collection-card__content > *"))).forEach(function (e) {
        var r = e.getBoundingClientRect(), s = getComputedStyle(e);
        o += e.tagName + "." + String(e.className).slice(0, 60) + " x" + Math.round(r.left) + " w" + Math.round(r.width) + " h" + Math.round(r.height) + " disp " + s.display + " pad " + s.padding + " mar " + s.margin + " ov " + s.overflow + " pos " + s.position + " gtc " + s.gridTemplateColumns + "\n";
      });
      var p = box.parentElement; while (p && p !== document.body) { var s2 = getComputedStyle(p); if (s2.overflow !== "visible" || s2.clipPath !== "none" || s2.contain !== "none") o += "CLIP " + p.tagName + "." + String(p.className).slice(0, 50) + " ov " + s2.overflow + " cp " + s2.clipPath + "\n"; p = p.parentElement; }
      var pre = document.createElement("pre"); pre.style.cssText = "position:fixed;inset:0;z-index:99999;background:#fff;color:#000;font:11px/1.4 monospace;padding:10px;white-space:pre-wrap"; pre.textContent = o; document.body.appendChild(pre);
    }, 3000);
    return true;
  }
  /* ?shot=cc|sn&off=N adds a 1px marker (#cc-shot) 320px + off below the Cabify or Snippets header; a capture tool that
     clicks it centres it, which puts that header just under the navbar (review captures only) */
  var sh = /[?&]shot=(cc|sn)/.exec(q), off = +((/[?&]off=(-?\d+)/.exec(q) || [])[1] || 0);
  if (sh) (function place(n) {
    var t = sh[1] === "sn" ? document.querySelector(".ht-rh-s") : document.querySelector(".cc") && document.querySelector(".cc").previousElementSibling;
    if (!t) { if (n < 100) setTimeout(function () { place(n + 1); }, 100); return; }
    setTimeout(function () {
      var d = document.getElementById("cc-shot") || document.createElement("div");
      d.id = "cc-shot"; d.style.cssText = "position:absolute;left:50%;width:1px;height:1px;z-index:1;top:" + Math.round(t.getBoundingClientRect().top + scrollY + 320 + off) + "px";
      document.body.appendChild(d);
    }, 600);
  })(0);
  var k = 0, iv = setInterval(function () { if (go() || ++k > 150) clearInterval(iv); }, 100);
})();
