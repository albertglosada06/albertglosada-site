/* Snippets carousel with a row of thumbnails under it, like X's media viewer (TEST COPY ONLY, 2026-12-12).
   Replaces the arrows + progress bar, so the home doesn't show two carousels with the same controls.
     ?sn=t   thumbnails, no autoplay
     ?sn=tp  thumbnails + autoplay; the active thumbnail fills a thin line while it waits; Pause stays
   Any other value (or none) leaves the Snippets carousel as it is. */
(function () {
  var m = /[?&]sn=(tp|t)\b/.exec(location.search);
  if (!m) return;
  var AUTO = m[1] === "tp";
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

  function go() {
    var s = document.querySelector("main.page__index .ht-snips"), tr = s && s.querySelector(".ht-sn-track"), ctl = s && s.querySelector(".ht-ctl");
    if (!tr || !ctl || s.querySelector(".sn-th")) return !!(s && s.querySelector(".sn-th"));
    var cards = [].slice.call(tr.querySelectorAll(":scope > .ht-sn"));
    if (cards.length < 2) return false;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var pause = ctl.querySelector(".ht-pause");
    if (!AUTO) { if (pause && /pause/i.test(pause.textContent)) pause.click(); if (pause) pause.style.setProperty("display", "none", "important"); }
    var row = document.createElement("div");
    row.className = "sn-th"; row.setAttribute("role", "group"); row.setAttribute("aria-label", "Choose a snippet");
    var bs = cards.map(function (c, i) {
      var b = document.createElement("button"), im = c.querySelector("img"), t = (c.querySelector(".notion-property__title") || {}).textContent || "";
      b.type = "button"; b.setAttribute("aria-label", "Snippet " + (i + 1) + " of " + cards.length + (t ? ": " + t.trim() : ""));
      if (im) { var x = document.createElement("img"); x.alt = ""; x.src = im.currentSrc || im.src; x.decoding = "async"; b.appendChild(x); }
      b.appendChild(document.createElement("i"));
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
    if (AUTO && bar) (function loop() { requestAnimationFrame(loop); var f = bs[cur] && bs[cur].querySelector("i"); if (f) f.style.width = bar.style.width || "0"; })();
    return true;
  }
  var k = 0, iv = setInterval(function () { if (go() || ++k > 200) clearInterval(iv); }, 100);
})();
