/* Snippets carousel with a row of thumbnails under it, like X's media viewer (TEST COPY ONLY, 2026-12-12).
   Replaces the arrows + progress bar, so the home doesn't show two carousels with the same controls.
     ?sn=t   thumbnails, no autoplay
     ?sn=tp  thumbnails + autoplay; the active thumbnail fills a thin line while it waits; Pause stays
     ?sn=r   thumbnails + autoplay; a ring around the active thumbnail draws itself while it waits and the
             carousel moves on when it closes (2026-12-15). Paused or stopped = full ring. Pause stays.
   Any other value (or none) leaves the Snippets carousel as it is. */
(function () {
  var m = /[?&]sn=(tp|t|r)\b/.exec(location.search);
  if (!m) return;
  var RING = m[1] === "r", AUTO = m[1] === "tp" || RING;
  var P = "main.page__index.page__index.page__index";
  var CSS =
    P + " .ht-snips .ht-ctl.ht-ctl{justify-content:center;gap:0!important;position:relative}" +
    P + " .ht-snips .ht-ctl :is(.ht-prev,.ht-next,.ht-bar,.ht-count){display:none!important}" +
    P + " .ht-snips .ht-ctl .ht-pause{position:absolute;right:0;top:50%;transform:translateY(-50%)}" +
    P + " .sn-th{display:flex;gap:8px;align-items:center;justify-content:center;padding:4px 0;margin:0}" +
    P + " .sn-th button{position:relative;flex:none;width:52px;height:36px;padding:0;border:0;border-radius:6px;overflow:hidden;cursor:pointer;background:#e5e5e5;opacity:.45;filter:saturate(.6);transition:opacity .2s ease-out,filter .2s ease-out,transform .2s cubic-bezier(.22,1,.36,1);box-shadow:none}" +
    P + " .sn-th button img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}" +
    P + " .sn-th button::after{content:'';position:absolute;inset:0;border-radius:6px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.1);pointer-events:none}" +
    P + " .sn-th button[aria-current=true]{opacity:1;filter:none;transform:scale(1.12)}" +
    "@media (hover:hover){" + P + " .sn-th button:hover{opacity:.85;filter:none}}" +
    P + " .sn-th button:focus-visible{outline:2px solid #111;outline-offset:2px}" +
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
})();
