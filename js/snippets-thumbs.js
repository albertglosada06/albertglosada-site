/* Snippets carousel with a row of thumbnails under it, like X's media viewer (TEST COPY ONLY, 2026-12-12).
   Replaces the arrows + progress bar, so the home doesn't show two carousels with the same controls.
     ?sn=t   thumbnails, no autoplay
     ?sn=tp  thumbnails + autoplay; the active thumbnail fills a thin line while it waits; Pause stays
     ?sn=d   dots like the Smart Personalization case carousel: the active dot is a pill that fills while it
             waits, then the carousel moves on; an icon-only Pause/Play (Material Symbols, site icons) follows
             the last dot (2026-12-15)
     ?sn=r   thumbnails + autoplay; a ring around the active thumbnail draws itself while it waits and the
             carousel moves on when it closes (2026-12-15). Paused or stopped = full ring. Pause stays.
   Any other value (or none) leaves the Snippets carousel as it is. */
(function () {
  /* LIVE 2026-12-15 (Albert's pick): d is the default; ?sn=0 keeps the original arrows + bar, ?sn=t|tp|r still compare. */
  var m = /[?&]sn=(tp|t|r|d|0)\b/.exec(location.search) || [0, "d"];
  if (m[1] === "0") return;
  var RING = m[1] === "r", AUTO = m[1] === "tp" || RING;
  var P = "main.page__index.page__index.page__index";
  if (m[1] === "d") return dots();
  var CSS =
    P + " .ht-snips .ht-ctl.ht-ctl{justify-content:center;gap:0!important;position:relative}" +
    P + " .ht-snips .ht-ctl :is(.ht-prev,.ht-next,.ht-bar,.ht-count){display:none!important}" +
    P + " .ht-snips .ht-ctl .ht-pause{position:absolute;right:0;top:50%;transform:translateY(-50%)}" +
    P + " .sn-th{display:flex;gap:8px;align-items:center;justify-content:center;padding:4px 0;margin:0}" +
    P + " .sn-th button{position:relative;flex:none;width:52px;height:36px;padding:0;border:0;border-radius:6px;overflow:hidden;cursor:pointer;background:#e5e5e5;opacity:.45;filter:saturate(.6);transition:opacity .2s ease-out,filter .2s ease-out,transform .2s var(--ease-out,cubic-bezier(.22,1,.36,1));box-shadow:none}" +
    P + " .sn-th button img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}" +
    P + " .sn-th button::after{content:'';position:absolute;inset:0;border-radius:6px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.1);pointer-events:none}" +
    P + " .sn-th button[aria-current=true]{opacity:1;filter:none;transform:scale(1.12)}" +
    "@media (hover:hover){" + P + " .sn-th button:hover{opacity:.85;filter:none}}" +
    P + " .sn-th button:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}" +
    P + " .sn-th button i{position:absolute;left:0;bottom:0;height:2px;width:0;background:#fff;box-shadow:0 0 0 .5px rgba(0,0,0,.2);pointer-events:none}" +
    "@media (max-width:768px){" + P + " .sn-th{gap:4px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;justify-content:flex-start;padding:4px 2px}" + P + " .sn-th::-webkit-scrollbar{display:none}" + P + " .sn-th button{width:40px;height:28px}" + P + " .ht-snips .ht-ctl .ht-pause{position:static;transform:none;margin-left:8px;flex:none}}";

  var RCSS =
    P + " .sn-th.sn-r{gap:14px;padding:8px 6px}" +
    P + " .sn-th.sn-r button{overflow:visible;background:none;opacity:.5}" +
    P + " .sn-th.sn-r button img{border-radius:6px;background:#e5e5e5}" +
    P + " .sn-th.sn-r button[aria-current=true]{transform:none}" +
    P + " .sn-th.sn-r button>i{display:none}" +
    P + " .sn-th.sn-r svg{position:absolute;left:-5px;top:-5px;overflow:visible;pointer-events:none;opacity:0;transition:opacity .2s ease-out}" +
    P + " .sn-th.sn-r button[aria-current=true] svg{opacity:1}" +
    P + " .sn-th.sn-r svg rect{fill:none;stroke-width:2}" +
    P + " .sn-th.sn-r svg .t{stroke:rgba(0,0,0,.14)}" +
    P + " .sn-th.sn-r svg .p{stroke:#111;stroke-linecap:round}" +
    "@media (max-width:768px){" + P + " .sn-th.sn-r{gap:10px;padding:8px 6px}}";
  var NS = "http://www.w3.org/2000/svg";
  function ring(b) { /* track + progress rect 3px outside the thumbnail; pathLength 100 so dashoffset = 100 - % */
    var v = document.createElementNS(NS, "svg"); v.setAttribute("aria-hidden", "true");
    ["t", "p"].forEach(function (k) { var r = document.createElementNS(NS, "rect"); r.setAttribute("class", k); r.setAttribute("pathLength", "100"); if (k === "p") { r.setAttribute("stroke-dasharray", "100 100"); r.setAttribute("stroke-dashoffset", "100"); } v.appendChild(r); });
    b.appendChild(v); return v;
  }
  function fit(v, b) {
    var w = b.offsetWidth + 10, h = b.offsetHeight + 10;
    v.setAttribute("width", w); v.setAttribute("height", h); v.setAttribute("viewBox", "0 0 " + w + " " + h);
    [].forEach.call(v.children, function (r) { r.setAttribute("x", 1); r.setAttribute("y", 1); r.setAttribute("width", w - 2); r.setAttribute("height", h - 2); r.setAttribute("rx", 10); });
  }

  function dots() { /* ?sn=d */
    var Q = "main.page__index:not(#ht-a):not(#ht-b):not(#sn-c)"; /* beats the home button rule (2 ids) */
    var DCSS =
      P + " .ht-snips .ht-ctl.ht-ctl{justify-content:center;gap:0!important}" +
      P + " .ht-snips .ht-ctl :is(.ht-prev,.ht-next,.ht-bar,.ht-count,.ht-pause){display:none!important}" +
      P + " .sn-d{display:flex;align-items:center;justify-content:center;gap:0;margin:0;padding:0}" +
      Q + " .ht-snips .ht-ctl .sn-d :is(.d,.pp){box-shadow:none!important;min-width:0!important;max-width:none!important;border:0!important;border-radius:99px!important;background-color:transparent!important;padding:0!important}" +
      P + " .sn-d .d{position:relative;flex:none;height:44px;margin:-6px 0;padding:0;border:0;background:none;cursor:pointer;display:flex;align-items:center;justify-content:center}" +
      P + " .sn-d .d span{position:relative;display:block;width:6px;height:6px;border-radius:3px;background:rgba(0,0,0,.16);overflow:hidden;transition:background-color .2s ease}" +
      P + " .sn-d .d span i{position:absolute;inset:0;background:#111;border-radius:3px;transform:scaleX(0);transform-origin:left center;opacity:0;will-change:transform}" +
      "@media (hover:hover){" + P + " .sn-d .d:not([aria-current=true]):hover span{background:rgba(0,0,0,.32)}}" +
      Q + " .ht-snips .ht-ctl .sn-d .d{width:auto!important;height:44px!important;margin:-6px 0!important;padding:0 4px!important}" + Q + " .ht-snips .ht-ctl .sn-d .pp{width:32px!important;height:32px!important}" +
      
      P + " .sn-d .pp{flex:none;width:32px;height:32px;margin-left:8px;padding:0;border:0;border-radius:99px;background:none;color:#111;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;font-size:20px;transition:background-color .2s ease-out}" +
      "@media (hover:hover){" + Q + " .ht-snips .ht-ctl .sn-d .pp.pp:hover{background-color:rgba(0,0,0,.06)!important}}" +
      P + " .sn-d :is(.d,.pp):focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px);border-radius:99px}" +
      P + " .sn-d .pp .ag-i{--ag-i-play:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960'%3E%3Cpath d='M320-258v-450q0-14 9-22t21-8q4 0 8 1t8 3l354 226q7 5 10.5 11t3.5 14q0 8-3.5 14T720-458L366-232q-4 2-8 3t-8 1q-12 0-21-8t-9-22Z'/%3E%3C/svg%3E\");--ag-i-pause:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960'%3E%3Cpath d='M615-200q-24.75 0-42.37-17.63Q555-235.25 555-260v-440q0-24.75 17.63-42.38Q590.25-760 615-760h55q24.75 0 42.38 17.62Q730-724.75 730-700v440q0 24.75-17.62 42.37Q694.75-200 670-200h-55Zm-325 0q-24.75 0-42.37-17.63Q230-235.25 230-260v-440q0-24.75 17.63-42.38Q265.25-760 290-760h55q24.75 0 42.38 17.62Q405-724.75 405-700v440q0 24.75-17.62 42.37Q369.75-200 345-200h-55Z'/%3E%3C/svg%3E\")}" +
      P + " .sn-d .pp .ag-i{display:inline-block;width:1em;height:1em;background:currentColor;-webkit-mask:var(--ag-i) center/contain no-repeat;mask:var(--ag-i) center/contain no-repeat}" +
      P + " .sn-d .pp .ag-i--pause{--ag-i:var(--ag-i-pause)}" + P + " .sn-d .pp .ag-i--play{--ag-i:var(--ag-i-play)}" +
      /* both icons are always there and one fades into the other, as in the Lab band (css/home-lab.css): keep them equal.
         Each in a box of its own, because the mask would cut the blur */
      P + " .sn-d .pp{position:relative}" +
      P + " .sn-d .pp>span{position:absolute;inset:0;display:grid;place-items:center;transition:opacity .3s var(--ease-out,ease-out),scale .3s var(--ease-out,ease-out),filter .3s var(--ease-out,ease-out)}" +
      P + " .sn-d .pp:not(.is-paused)>.play," + P + " .sn-d .pp.is-paused>.pause{opacity:0;scale:.25;filter:blur(4px)}" +
      "@media (prefers-reduced-motion:reduce){" + P + " .sn-d .pp>span{transition:none}}" +
      "";
    function build() {
      var s = document.querySelector("main.page__index .ht-snips"), tr = s && s.querySelector(".ht-sn-track"), ctl = s && s.querySelector(".ht-ctl");
      if (!tr || !ctl) return false; if (s.querySelector(".sn-d")) return true;
      var cards = [].slice.call(tr.querySelectorAll(":scope > .ht-sn"));
      if (cards.length < 2) return false;
      var st = document.createElement("style"); st.textContent = DCSS; document.head.appendChild(st);
      var pause = ctl.querySelector(".ht-pause"), bar = ctl.querySelector(".ht-bar i");
      var row = document.createElement("div"); row.className = "sn-d"; row.setAttribute("role", "group"); row.setAttribute("aria-label", "Choose a snippet");
      var ds = cards.map(function (c, i) {
        var b = document.createElement("button"), t = (c.querySelector(".notion-property__title") || {}).textContent || "";
        b.type = "button"; b.className = "d"; b.setAttribute("aria-label", "Snippet " + (i + 1) + " of " + cards.length + (t ? ": " + t.trim() : ""));
        b.innerHTML = "<span><i></i></span>";
        b.onclick = function () {
          if (pause && /pause/i.test(pause.textContent)) pause.click(); /* a choice stops autoplay, like the arrows did */
          var r = c.getBoundingClientRect(), tc = tr.getBoundingClientRect();
          tr.scrollTo({ left: tr.scrollLeft + r.left + r.width / 2 - (tc.left + tr.clientWidth / 2), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
        };
        row.appendChild(b); return b;
      });
      var pp = document.createElement("button"); pp.type = "button"; pp.className = "pp"; pp.innerHTML = '<span class="pause" aria-hidden="true"><span class="ag-i ag-i--pause"></span></span><span class="play" aria-hidden="true"><span class="ag-i ag-i--play"></span></span>';
      pp.onclick = function () { if (pause) pause.click(); };
      row.appendChild(pp);
      ctl.insertBefore(row, ctl.firstChild);
      var cur = -1;
      function near() {
        var tc = tr.getBoundingClientRect(), mid = tc.left + tr.clientWidth / 2, k = 0, d = 1e9;
        cards.forEach(function (c, i) { var r = c.getBoundingClientRect(), x = Math.abs(r.left + r.width / 2 - mid); if (x < d) { d = x; k = i; } });
        return k;
      }
      function upd() { var k = near(); if (k === cur) return; cur = k; ds.forEach(function (b, i) { b.setAttribute("aria-current", i === k ? "true" : "false"); }); }
      upd(); tr.addEventListener("scroll", function () { requestAnimationFrame(upd); }, { passive: true }); addEventListener("resize", upd);
      /* Same stepper as the Smart Personalization case carousels: every frame, each pill's length (6 -> 28px) and its
         fill opacity follow how close its card is to the centre, so the dots move exactly with the scroll. The current
         pill fills with the autoplay timer (full when paused); an outgoing fill fades out and resets only once invisible. */
      /* A jump of more than one card (a far dot, or autoplay wrapping from the last to the first) scrolls past every
         card. The dots don't: during that scroll only the outgoing and incoming pills morph, by the scroll's progress. */
      var jump = null, st0 = tr.scrollTo;
      tr.scrollTo = function (o) {
        var L = o && typeof o === "object" ? o.left : o;
        if (typeof L === "number") {
          var a = Math.round(pos()), b = Math.round(pos() + (L - tr.scrollLeft) / stp());
          b = Math.max(0, Math.min(cards.length - 1, b));
          jump = Math.abs(b - a) > 1 ? { a: a, b: b, f0: pos(), t: Date.now() } : null;
        }
        return st0.apply(this, arguments);
      };
      function stp() { return (cards[1].offsetLeft - cards[0].offsetLeft) || 1; }
      function pos() { var tc = tr.getBoundingClientRect(), r0 = cards[0].getBoundingClientRect(); return (tc.left + tr.clientWidth / 2 - (r0.left + r0.width / 2)) / stp(); }
      var g20 = function () { gap20(ctl, cards[0], ds[0].firstChild); }; g20(); setTimeout(g20, 300); setTimeout(g20, 1500); /* first pass right away: the page is still behind the loader */ addEventListener("resize", function () { setTimeout(g20, 100); });
      var was = null;
      (function loop() {
        requestAnimationFrame(loop);
        var playing = !!(pause && /pause/i.test(pause.textContent)) && !ctl.classList.contains("is-stopped");
        if (playing !== was) { was = playing; pp.classList.toggle("is-paused", !playing); pp.setAttribute("aria-label", playing ? "Pause autoplay" : "Play autoplay"); }
        var f = pos(), J = jump;
        if (J && (Math.abs(f - J.b) < .02 || Date.now() - J.t > 2500)) J = jump = null;
        var jp = J ? Math.max(0, Math.min(1, (f - J.f0) / (J.b - J.f0))) : 0;
        var p = playing ? (parseFloat((bar && bar.style.width) || "0") || 0) / 100 : 1;
        ds.forEach(function (b, i) {
          var k = J ? (i === J.a ? 1 - jp : i === J.b ? jp : 0) : Math.max(0, 1 - Math.abs(f - i)), sp = b.firstChild, fi = sp.firstChild;
          sp.style.width = (6 + 22 * k).toFixed(2) + "px"; fi.style.opacity = k.toFixed(3);
          var on = J ? i === J.b : i === cur;
          if (on) fi.style.transform = "scaleX(" + p + ")"; else if (k < .01) fi.style.transform = "scaleX(0)";
        });
      })();
      return true;
    }
    var n = 0, iv = setInterval(function () { if (build() || ++n > 200) clearInterval(iv); }, 100);
  }

  function go() {
    var s = document.querySelector("main.page__index .ht-snips"), tr = s && s.querySelector(".ht-sn-track"), ctl = s && s.querySelector(".ht-ctl");
    if (!tr || !ctl || s.querySelector(".sn-th")) return !!(s && s.querySelector(".sn-th"));
    var cards = [].slice.call(tr.querySelectorAll(":scope > .ht-sn"));
    if (cards.length < 2) return false;
    var st = document.createElement("style"); st.textContent = CSS + (RING ? RCSS : ""); document.head.appendChild(st);
    var pause = ctl.querySelector(".ht-pause");
    if (!AUTO) { if (pause && /pause/i.test(pause.textContent)) pause.click(); if (pause) pause.style.setProperty("display", "none", "important"); }
    var row = document.createElement("div");
    row.className = "sn-th" + (RING ? " sn-r" : ""); row.setAttribute("role", "group"); row.setAttribute("aria-label", "Choose a snippet");
    var bs = cards.map(function (c, i) {
      var b = document.createElement("button"), im = c.querySelector("img"), t = (c.querySelector(".notion-property__title") || {}).textContent || "";
      b.type = "button"; b.setAttribute("aria-label", "Snippet " + (i + 1) + " of " + cards.length + (t ? ": " + t.trim() : ""));
      if (im) { var x = document.createElement("img"); x.alt = ""; x.src = im.currentSrc || im.src; x.decoding = "async"; b.appendChild(x); }
      b.appendChild(document.createElement("i"));
      if (RING) b._v = ring(b);
      b.onclick = function () {
        if (pause && /pause/i.test(pause.textContent)) pause.click(); /* a choice stops autoplay, like the arrows did */
        var r = c.getBoundingClientRect(), tc = tr.getBoundingClientRect();
        tr.scrollTo({ left: tr.scrollLeft + r.left + r.width / 2 - (tc.left + tr.clientWidth / 2), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
      };
      row.appendChild(b); return b;
    });
    ctl.insertBefore(row, ctl.firstChild);
    var cur = -1, bar = ctl.querySelector(".ht-bar i");
    function near() {
      var tc = tr.getBoundingClientRect(), mid = tc.left + tr.clientWidth / 2, k = 0, d = 1e9;
      cards.forEach(function (c, i) { var r = c.getBoundingClientRect(), x = Math.abs(r.left + r.width / 2 - mid); if (x < d) { d = x; k = i; } });
      return k;
    }
    function upd() {
      var k = near(); if (k === cur) return; cur = k;
      bs.forEach(function (b, i) { b.setAttribute("aria-current", i === k ? "true" : "false"); var f = b.querySelector("i"); if (f) f.style.width = "0"; });
      var b = bs[k], rr = row.getBoundingClientRect(), br = b.getBoundingClientRect(); /* phones: keep the active thumbnail in view */
      if (row.scrollWidth > row.clientWidth && (br.left < rr.left || br.right > rr.right)) row.scrollTo({ left: row.scrollLeft + br.left - rr.left - rr.width / 2 + br.width / 2, behavior: "smooth" });
    }
    upd(); tr.addEventListener("scroll", function () { requestAnimationFrame(upd); }, { passive: true }); addEventListener("resize", upd);
    if (RING) {
      var fitAll = function () { bs.forEach(function (b) { fit(b._v, b); }); };
      fitAll(); addEventListener("resize", fitAll);
      (function loop() { /* mirror the hidden progress bar; stopped or reduced motion = closed ring */
        requestAnimationFrame(loop);
        var b = bs[cur], p = b && b._v.lastChild; if (!p) return;
        var done = ctl.classList.contains("is-stopped") || /play/i.test((pause || {}).textContent || "");
        var pc = done ? 100 : parseFloat((bar && bar.style.width) || "0") || 0;
        p.setAttribute("stroke-dashoffset", String(100 - pc));
        bs.forEach(function (o) { if (o !== b) o._v.lastChild.setAttribute("stroke-dashoffset", "100"); });
      })();
    } else if (AUTO && bar) (function loop() { requestAnimationFrame(loop); var f = bs[cur] && bs[cur].querySelector("i"); if (f) f.style.width = bar.style.width || "0"; })();
    return true;
  }
  var k = 0, iv = setInterval(function () { if (go() || ++k > 200) clearInterval(iv); }, 100);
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
  function gap20(ctl, card, dot) { /* every carousel on the site: 20px from the image's bottom edge to the top of the dots */
    if (!card || !dot || !card.offsetHeight) return;
    var d = flat(dot).top - flat(card).bottom - 20;
    if (Math.abs(d) < .5) return;
    var mt = parseFloat(getComputedStyle(ctl).marginTop) || 0;
    ctl.style.setProperty("margin-top", (mt - d) + "px", "important");
  }
})();
