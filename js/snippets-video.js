/* SNIPPETS VIDEO (home)
   A Snippets slide can be a video with the same autoplay player as the case studies
   (Pause always visible, restart + timer on hover; muted loop; plays only while it is the
   current slide and on screen;
   respects reduced motion). Content lives in Notion:
   - the Snippets row keeps a still as its first image (the card cover / poster), and
   - the video is a Notion video block inside the Snippets callout on the Home page, right
     under the gallery. Its file name stem must be the start of the cover's file name:
     snippet-11-donettes-3d.mp4 -> cover snippet-11-donettes-3d-poster.jpg.
   site-body.js already turns videos inside coloured callouts into the autoplay player
   (.portfolio-video-frame); this script hides the block and moves that player into the card.
   ?snv=0 turns it off (the card shows the still). */
(function () {
  if (new URLSearchParams(location.search).get("snv") === "0") return;
  var P = "main.page__index:not(#sv-a):not(#sv-b):not(#sv-c)";
  var VID = 'video[src*="/snippet-"],video:has(source[src*="/snippet-"])';

  function css() {
    if (document.getElementById("snv-css")) return;
    var s = document.createElement("style");
    s.id = "snv-css";
    s.textContent =
      // The Notion block stays hidden where Notion put it.
      P + " .notion-callout .notion-video:has(" + VID + "),"
      + P + " .notion-callout .notion-video.snv-moved{display:none!important}"
      + P + " .ht-sn .snv-frame{position:absolute!important;inset:0!important;z-index:3;width:auto!important;max-width:none!important;line-height:0;border-radius:inherit;overflow:hidden}"
      + P + " .ht-sn .snv-frame>video{position:absolute!important;inset:0;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover!important;border-radius:inherit}"
      + P + " .ht-sn:has(.snv-frame){position:relative}";
    document.head.appendChild(s);
  }

  function stem(u) {
    return ((u || "").split("?")[0].split("/").pop() || "").toLowerCase().replace(/\.[a-z0-9]+$/, "");
  }

  function run() {
    var snips = document.querySelector("main.page__index .ht-snips");
    if (!snips) return;
    css();
    [].forEach.call(document.querySelectorAll("main.page__index .notion-callout .notion-video video"), function (v) {
      var src = v.currentSrc || v.getAttribute("src") || (v.querySelector("source") || {}).src || "";
      var name = stem(src);
      if (name.indexOf("snippet-") !== 0) return;
      var frame = v.closest(".portfolio-video-frame");
      if (!frame || !frame.querySelector(".video-playback-toggle")) return; // site-body not ready yet
      var card = [].filter.call(snips.querySelectorAll(".ht-sn"), function (c) {
        var img = c.querySelector("img");
        return img && stem(img.currentSrc || img.src).indexOf(name) === 0;
      })[0];
      if (!card || card.contains(frame)) return;
      var block = v.closest(".notion-video");
      var img = card.querySelector("img");
      if (img && !v.poster) v.poster = img.currentSrc || img.src;
      v.setAttribute("aria-label", img && img.alt ? img.alt : "Video");
      frame.classList.add("snv-frame");
      card.appendChild(frame);
      if (block) block.classList.add("snv-moved");
      // Buttons inside the card must not start the carousel drag or follow the card.
      frame.addEventListener("click", function (e) { if (e.target.closest("button")) e.stopPropagation(); });
      // Play only while this is the slide in view (the case player only knows about the viewport,
      // and neighbouring slides can be on screen). A Pause by the visitor is kept.
      function onSlide() {
        var tr = card.parentElement, r = card.getBoundingClientRect(), t = tr.getBoundingClientRect();
        var seen = Math.min(r.right, t.right, innerWidth) - Math.max(r.left, t.left, 0);
        return r.width > 0 && seen / r.width > 0.6 && r.bottom > 0 && r.top < innerHeight;
      }
      function sync() {
        if (!onSlide()) { if (!v.paused) v.pause(); return; }
        if (v.paused && !frame.classList.contains("video-autoplay-paused") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        }
      }
      v.addEventListener("play", function () { if (!onSlide()) v.pause(); });
      var st;
      function later() { clearTimeout(st); st = setTimeout(sync, 120); }
      card.parentElement.addEventListener("scroll", later, { passive: true });
      addEventListener("scroll", later, { passive: true });
      addEventListener("resize", later);
      sync();
    });
  }

  var tries = 0;
  (function wait() { run(); if (tries++ < 40) setTimeout(wait, 250); })();
  // Client-side navigation back to the home builds a new carousel: move the player again.
  setInterval(run, 1000);
})();
