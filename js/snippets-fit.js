/* SNIPPETS FIT (home)
   The Snippets carousel (header + card + dots) fits the viewport at every size.
   Desktop (>768px): the card is as wide as the column and between 2:1 and 16:11, as tall
   as the window allows; on short windows it stays 2:1 and gets narrower so the dots stay on screen.
   Phones: 16:11 card (as before), which shows the central ~1745x1200 of each 2400x1200 image.
   The Taza Roja GIF stays as it is: its frames change background colour, so it keeps the
   cover crop (at 2:1 only its plain top and bottom edges are cut).
   TEST: only with ?snf=1 (layout + new 2400x1200 images from this repo) or ?snf=lay
   (layout only, images as they are in Notion). */
(function () {
  var q = new URLSearchParams(location.search).get("snf");
  if (q !== "1" && q !== "lay") return;
  var SWAP = q === "1";
  var BASE = "https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@a95ff4db53d7a10d576b52927317380e8ee80b72/img/snippets/";
  // Notion file name (lower case, part of the Super URL) -> new image. The GIF is left alone.
  var MAP = {
    "donutspocket.png": "snippet-01-donuts-pocket.webp",
    "donuts_pocket_v3.png": "snippet-02-donuts-pocket-ad.webp",
    "nescafe.png": "snippet-04-nescafe.webp",
    "3d_donettes_mupi_1185x1750_acoplado.png": "snippet-05-donettes-mupi-3d.webp",
    "lavuelta_present_cba_esp2_01-05.jpg": "snippet-06-lavuelta-logo.webp",
    "lavuelta.png": "snippet-07-lavuelta.webp",
    "donettes_mupi-mockup_f1_v3.jpg": "snippet-08-donettes-mupi.webp",
    "fontvella.png": "snippet-09-fontvella.webp",
    "milkana.png": "snippet-10-milkana.webp"
  };
  var AIR = 24, MIN_W = 0.6;
  var P = "main.page__index:not(#sf-a):not(#sf-b):not(#sf-c)";

  function css() {
    if (document.getElementById("snf-css")) return;
    var s = document.createElement("style");
    s.id = "snf-css";
    s.textContent =
      P + " .ht-snips .ht-sn{width:var(--ht-sw)!important;height:var(--snf-h)!important;aspect-ratio:auto!important}";
    document.head.appendChild(s);
  }

  function swap(s) {
    [].forEach.call(s.querySelectorAll(".ht-sn img"), function (i) {
      var u = (i.currentSrc || i.src || "").split("?")[0], n = u.split("/").pop().toLowerCase();
      if (!SWAP || !MAP[n] || i.dataset.snf) return;
      i.dataset.snf = "1";
      i.removeAttribute("srcset"); i.removeAttribute("sizes");
      i.src = BASE + MAP[n];
      var pic = i.closest("picture");
      if (pic) [].forEach.call(pic.querySelectorAll("source"), function (x) { x.remove(); });
    });
  }

  function fit() {
    var s = document.querySelector("main.page__index .ht-snips");
    if (!s) return false;
    var rh = s.querySelector(".ht-rh-s"), ctl = s.querySelector(".ht-ctl"), card = s.querySelector(".ht-sn");
    var gal = document.querySelector("main.page__index .notion-collection-gallery:not(.notion-callout *)");
    if (!rh || !ctl || !card || !gal) return false;
    css(); swap(s);
    var nav = document.querySelector(".super-navbar");
    var col = gal.getBoundingClientRect(), colW = col.width;
    if (!colW) return false;
    var cr = card.getBoundingClientRect(), kr = ctl.getBoundingClientRect();
    var navH = nav ? nav.getBoundingClientRect().height : 52;
    var head = rh.getBoundingClientRect().height + (parseFloat(getComputedStyle(rh).marginBottom) || 0) + 2;
    var below = Math.max(0, kr.bottom - cr.bottom);
    var avail = innerHeight - navH - head - below - AIR;
    var phone = matchMedia("(max-width:768px)").matches, TALL = 16 / 11, ratio = phone ? TALL : 2;
    var w = colW, h = w / ratio;
    if (h > avail) { w = Math.max(colW * MIN_W, avail * ratio); h = w / ratio; }
    // Room to spare (tall laptops, iPad): grow up to 16:11 (the old card shape). That shows the
    // central 1745x1200 of each 2400x1200 image, where every snippet keeps its content.
    else if (!phone) h = Math.min(avail, w / TALL);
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
})();
