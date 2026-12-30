/* PASSWORD PAGE MEDIA (live for everyone 17 Dec 2026; tested from 16 Dec behind ?pwm=1). ?pwm=0 turns it off for the tab.
   Wide screens (1024px+): two columns, the gate (eyebrow, headline, field, contact line) on the left in a 500px column
   (410px up to 1180) that keeps the headline on three lines, and on the right the case's media in a 4:5 frame rounded on
   all corners, capped at the window height. Phones and tablets: the home card's own media, low, above the text.
   The image is the case's home card cover, read from the home page (it lives in Notion), so nothing is copied here; the
   Noa cards play their home loops. A few cases have art made for the tall frame (Notion "Password image", see REPO below). Cases with no home
   card keep the one-column gate. On load the media shows first, then the texts in reading order.
   Works on top of js/password-page.js, which builds the gate. */
(function () {
  var KEY = "agPwmOff";
  var q = (location.search.match(/[?&]pwm=([^&]*)/) || [])[1];
  try {
    if (q === "0") sessionStorage.setItem(KEY, "1");
    else if (q != null) sessionStorage.removeItem(KEY);
    if (sessionStorage.getItem(KEY) === "1") return;
  } catch (e) { if (q === "0") return; }

  var slug = (location.pathname.match(/^\/work\/([^/?#]+)/) || [])[1];
  if (!slug) {
    /* home: the card you press hands its pictures to the case page (same tab), so the gate does not have to fetch the
       whole home page before it can show them (17 Dec: on a phone the texts came first and the picture seconds later) */
    if (location.pathname === "/") {
      var keep = function (e) {
        var card = e.target && e.target.closest && e.target.closest(".notion-collection-card");
        var a = card && (card.matches("a[href]") ? card : card.querySelector('a[href^="/work/"]'));
        var s = a && ((a.getAttribute("href") || "").match(/^\/work\/([^/?#]+)\/?$/) || [])[1];
        if (!s) return;
        var img = card.querySelector(".notion-collection-card__cover img, img.notion-collection-card__cover"),
          t = card.querySelector(".property-7c473e4c img");
        var o = {
          cover: img ? (img.getAttribute("src") || "").replace(/([?&])width=\d+/, "$1width=1200") : "",
          tall: t ? (t.getAttribute("src") || "").replace(/([?&])width=\d+/, "$1width=1600") : ""
        };
        try { o.cover && !/file\.notion|amazonaws/.test(o.cover + o.tall) && sessionStorage.setItem("agPwmCard:" + s, JSON.stringify(o)); } catch (err) {}
      };
      addEventListener("pointerdown", keep, true);
      addEventListener("click", keep, true);
    }
    return;
  }

  /* home cards that play a loop (same files and framing as js/home-head.js CARDS) */
  var CDN = "https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@";
  var LOOPS = {
    "noa-notes": [CDN + "30b6ed0b0c1e33aebdc3d44a292bc873ca967b92/media/home/noa-notes-card", "50% 92%"],
    "noa-evidence": [CDN + "4a827f6d2ac6fd75b3514359483968488319d021/media/home/noa-evidence-card", "50% 50%"]
  };
  /* Tall art for the 4:5 frame lives in Notion: the Content Database files property "Password image" (shown on the home
     gallery view and hidden there by home-head's :has(img) rule), read from the home card like the cover. If its file
     name matches a loop below, that loop plays over it (videos stay in the repo; 17 Dec, Albert picked "images to Notion,
     videos in repo"). Evidence: loop and background are one video made from the card loop (a background painted in the
     browser never matched the video's colours). */
  var PWPROP = "property-7c473e4c";
  var REPO = { "noa-evidence-4x5": [CDN + "ec013b23a382b1f178cd40fc2ea25a2c733b8ee5/media/password/noa-evidence-4x5", "50% 50%"] };
  /* loops that zoom a little less than "cover" (frame width x this); Notes: Albert wanted it to breathe (16 Dec) */
  var LOOSE = { "noa-notes": 1.3 };
  var WIDE = matchMedia("(min-width:1024px)");
  var CARD = false, COLS = "var(--agpwm-tc,500px) minmax(0,1fr)";
  /* frame shape 4:5, never taller than the window under the navbar */
  var RATIO = "4/5";
  var CALM = matchMedia("(prefers-reduced-motion:reduce)");

  /* Reading order on load (17 Dec): the media first, then eyebrow, headline, field and contact line. The gate's texts
     (password-page.js, staggered .agpw-in) wait paused until the media shows; never longer than 2.5s. */
  var root = document.documentElement;
  root.classList.add("agpwm-hold");
  function release() { setTimeout(function () { root.classList.remove("agpwm-hold"); }, 120); }
  var holdTimer = 0, slow = false;
  /* hide the frame until its picture is ready; once the picture is slow (see mount), keep the frame showing as a placeholder */
  function hide(fig) { fig.classList.remove("agpwm-in"); fig.classList.add(slow ? "agpwm-ph" : "agpwm-wait"); }
  /* the frame is ready: it fades in, or, coming from a home card (js/password-transition.js, test ?pwt=1), the card's
     picture flies into it and the texts start halfway through the flight */
  function reveal(fig) {
    /* the frame is already showing as a placeholder (slow picture): the picture just fades in inside it */
    if (fig.classList.contains("agpwm-ph")) { fig.classList.remove("agpwm-ph", "agpwm-wait"); return; }
    fig.classList.remove("agpwm-wait");
    var T = window.__agPwT;
    if (T && T.land(fig)) return setTimeout(release, T.d * .5);
    fig.classList.add("agpwm-in"); release();
  }

  var G = "html.agpw-m .super-password-protection";
  var CSS =
    "@media (min-width:1024px){" +
    /* the gate becomes a two-column grid as wide as the home cards (1200px) */
    G + ":not(#agpwm){display:grid!important;grid-template-columns:" + COLS + ";column-gap:clamp(40px,4vw,56px);align-items:center;justify-content:stretch;width:min(1200px,100%);margin:0 auto;box-sizing:border-box}" +
    G + ":not(#agpwm) .super-password-protection__wrapper{grid-column:1;grid-row:1;width:auto!important;max-width:none!important;margin:0!important;box-sizing:border-box!important}" +
    G + ":not(#agpwm) .agpwm-media{display:block}" +
    /* the text column is only as wide as the headline, the media takes the rest of the 1200px row */
    (CARD ? "" : G + ":not(#agpwm) .agpwm-media{aspect-ratio:" + RATIO + ";width:100%;height:auto;max-height:calc(100svh - 52px - 48px);margin:24px 0}") +
    "}" +
    "@media (min-width:1024px) and (max-width:1180px){" + G + ":not(#agpwm){--agpwm-tc:410px}" + G + ":not(#agpwm) .agpw-h{font-size:36px!important;line-height:42px!important}}" +
    G + " .agpwm-media{display:none;grid-column:2;grid-row:1;position:relative;margin:0;aspect-ratio:800/612;border-radius:12px;overflow:hidden;background:var(--surface-subtle,#f5f5f3);isolation:isolate}" +
    /* Safari does not clip a playing video with the parent's radius: the video gets its own */
    G + " .agpwm-media>img," + G + " .agpwm-media>video{position:absolute;inset:0;display:block;width:100%;height:100%;max-width:none;object-fit:cover;border-radius:12px;clip-path:inset(0 round 12px)}" +
    G + " .agpwm-media>video{opacity:0;transition:opacity 200ms ease}" +
    G + " .agpwm-media>video.is-on{opacity:1}" +
    G + " .agpwm-media.agpwm-wait{opacity:0}" +
    /* slow picture (18 Dec, Albert): the frame shows empty in the cards' grey and the picture fades in inside it */
    G + " .agpwm-media>img{transition:opacity 400ms ease}" +
    /* the same 1px line inside the edge as every case image (case-system A10, --line), on top of picture and video */
    G + " .agpwm-media::after{content:'';position:absolute;inset:0;z-index:2;border-radius:12px;box-shadow:inset 0 0 0 1px var(--line,rgba(0,0,0,.1));pointer-events:none}" +
    G + " .agpwm-media.agpwm-ph>img," + G + " .agpwm-media.agpwm-ph>video{opacity:0!important}" +
    G + " .agpwm-media.agpwm-in{animation:agpwIn 600ms cubic-bezier(.22,1,.36,1) both}" +
    /* phones and tablets: the gate stacks, the card's media first, low like a case hero (phones = the home card's phone crop) */
    "@media (max-width:1023px){" +
    G + ":not(#agpwm){flex-direction:column;justify-content:center;align-items:center}" +
    G + ":not(#agpwm) .agpwm-mob{display:block;max-width:100%;aspect-ratio:3/2;margin:0 0 32px;flex:none}" +
    "}" +
    /* phones: 16px sides like the cases (the text drops the wrapper's 24px padding), content starts under the navbar */
    "@media (max-width:768px){" + G + ":not(#agpwm){justify-content:flex-start;min-height:0!important}" +
    G + ":not(#agpwm) .agpwm-mob{aspect-ratio:358/250;margin:16px 0 28px}" +
    G + ":not(#agpwm) .agpwm-mob~.super-password-protection__wrapper{padding-left:0!important;padding-right:0!important}}" +
    "html.agpwm-hold .super-password-protection .agpw-in{animation-play-state:paused!important}" +
    "@media (min-width:1024px){" + G + " .agpwm-mob{display:none!important}}" +
    "@media (prefers-reduced-motion:reduce){" + G + " .agpwm-media.agpwm-in{animation:none}}";

  var cache = {};
  /* the case's home card: cover (card image) and tall (Password image), from the home page HTML, kept for the tab */
  function cardFor(s) {
    if (cache[s]) return cache[s];
    var K = "agPwmCard:" + s;
    try { var c = JSON.parse(sessionStorage.getItem(K) || "null"); if (c) return (cache[s] = Promise.resolve(c)); } catch (e) {}
    return (cache[s] = fetch("/", { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(function (h) {
      var d = new DOMParser().parseFromString(h, "text/html"), o = { cover: "", tall: "" };
      [].some.call(d.querySelectorAll(".notion-collection-card a[href], a.notion-collection-card[href]"), function (a) {
        if (!new RegExp("^/work/" + s + "/?$").test(a.getAttribute("href") || "")) return false;
        var card = a.closest(".notion-collection-card") || a,
          img = card.querySelector(".notion-collection-card__cover img, img.notion-collection-card__cover, img"),
          t = card.querySelector("." + PWPROP + " img");
        /* Super serves the Notion image resized: 2x the column (~570px) for the cover, 2x the 800px frame for the tall art */
        o.cover = img ? (img.getAttribute("src") || "").replace(/([?&])width=\d+/, "$1width=1200") : "";
        o.tall = t ? (t.getAttribute("src") || "").replace(/([?&])width=\d+/, "$1width=1600") : "";
        return !!o.cover;
      });
      /* a Notion file URL that Super has not copied yet is signed and short-lived: use it, but don't keep it */
      try { o.cover && !/file\.notion|amazonaws/.test(o.tall) && sessionStorage.setItem(K, JSON.stringify(o)); } catch (e) {}
      return o;
    }).catch(function () { return { cover: "", tall: "" }; }));
  }
  /* start reading the home card now, not once the gate is built */
  try { cardFor(slug); } catch (e) {}
  function stem(u) { return ((u.split("?")[0].split("/").pop() || "").replace(/\.[a-z0-9]+$/i, "")); }

  /* Tall frame without cropping the artwork: when the card's top and/or bottom edge is one flat colour, the image keeps its
     full width and that colour carries on above / below it (aligned to the edge that is not flat, e.g. a phone that touches
     the top). Photos and art that touch both edges are zoomed to fill (cover). */
  function rowColour(d, w, y) {
    var r = 0, g = 0, b = 0, mn = [255, 255, 255], mx = [0, 0, 0];
    for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4, c = [d[i], d[i + 1], d[i + 2]];
      for (var k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], c[k]); mx[k] = Math.max(mx[k], c[k]); }
      r += c[0]; g += c[1]; b += c[2];
    }
    var flat = mx[0] - mn[0] < 8 && mx[1] - mn[1] < 8 && mx[2] - mn[2] < 8;
    return flat ? "rgb(" + Math.round(r / w) + "," + Math.round(g / w) + "," + Math.round(b / w) + ")" : "";
  }
  function extend(fig, img) {
    var top = "", bot = "";
    try {
      var W = 120, H = Math.max(2, Math.round(W * img.naturalHeight / img.naturalWidth)), cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var cx = cv.getContext("2d"); cx.drawImage(img, 0, 0, W, H);
      var d = cx.getImageData(0, 0, W, H).data;
      top = rowColour(d, W, 1); bot = rowColour(d, W, H - 2);
    } catch (e) { return; }
    if (!top && !bot) return;
    fig.style.background = "linear-gradient(" + (top || bot) + " 50%," + (bot || top) + " 50%)";
    var pos = top && bot ? "50% 50%" : top ? "50% 100%" : "50% 0%";
    var ar = img.naturalWidth / img.naturalHeight;
    function fit() {
      var r = fig.getBoundingClientRect();
      /* only when the frame is taller than the card; a wider frame would need flat sides too, so it zooms instead */
      var tall = r.height && r.width / r.height <= ar;
      img.style.objectFit = tall ? "contain" : "";
      img.style.objectPosition = tall ? pos : "";
    }
    fit(); addEventListener("resize", fit);
  }

  /* Paints, behind a loop shown smaller than "cover", the loop's own picture (src) where the loop sits, and carries its top
     and bottom rows on to the frame edges: sharp next to the loop, blurred further away. z = loop width / frame width,
     sw = src width / loop width (the Evidence background is a bit wider than its card);
     low = loop sits on the bottom edge, only its top row is carried on. */
  function extendBehind(fig, src, z, sw, low, done) {
    var bgi = src;
    if (typeof src === "string") { bgi = new Image(); bgi.crossOrigin = "anonymous"; bgi.src = src; }
    function paint() {
      var r = fig.getBoundingClientRect(), nw = bgi.naturalWidth || bgi.videoWidth; if (!r.width || !nw) return;
      var d = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * d), H = Math.round(r.height * d);
      var vw = Math.round(W * z), vh = Math.round(vw * 612 / 800), left = Math.round((W - vw) / 2), top = low ? H - vh : Math.round((H - vh) / 2);
      var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      var cx = cv.getContext("2d");
      cx.drawImage(bgi, left, top, vw * sw, vh);
      if (top > 0) {
        /* carry a row a little inside the loop: a video's outermost rows are often darker (encoder edge) */
        var e = Math.max(1, Math.round(vh * .04));
        cx.drawImage(cv, 0, top + e, W, 1, 0, 0, W, top + e); cx.drawImage(cv, 0, top + vh - e, W, 1, 0, top + vh - e, W, H - top - vh + e);
        /* only blurred: a sharp copy of that row drew vertical streaks wherever the photo's top edge has objects (17 Dec,
           Albert saw them on Notes); the photo's own soft top (mask) melts into this */
        /* blur by shrinking and enlarging: canvas filter blur does nothing in Safari, which left the streaks sharp there */
        var sw2 = Math.max(4, Math.round(W / 48)), sh2 = Math.max(4, Math.round(H / 48));
        var sm = document.createElement("canvas"); sm.width = sw2; sm.height = sh2;
        var smx = sm.getContext("2d"); smx.imageSmoothingEnabled = true; smx.imageSmoothingQuality = "high"; smx.drawImage(cv, 0, 0, sw2, sh2);
        var md = document.createElement("canvas"); md.width = sw2 * 4; md.height = sh2 * 4;
        var mdx = md.getContext("2d"); mdx.imageSmoothingEnabled = true; mdx.imageSmoothingQuality = "high"; mdx.drawImage(sm, 0, 0, md.width, md.height);
        var b2 = document.createElement("canvas"); b2.width = W; b2.height = H;
        var bx = b2.getContext("2d"); bx.imageSmoothingEnabled = true; bx.imageSmoothingQuality = "high"; bx.drawImage(md, 0, 0, W, H);
        cx.drawImage(b2, 0, 0, W, top, 0, 0, W, top); cx.drawImage(b2, 0, top + vh, W, H - top - vh, 0, top + vh, W, H - top - vh);
        /* and the blur runs on into the first third of the photo underneath, fading out, so the loop's soft top melts into
           a blur instead of meeting a sharp edge */
        var k = Math.round(vh * .35), fx = document.createElement("canvas"); fx.width = W; fx.height = k;
        var fc = fx.getContext("2d"); fc.drawImage(b2, 0, top, W, k, 0, 0, W, k);
        fc.globalCompositeOperation = "destination-in";
        var fg = fc.createLinearGradient(0, 0, 0, k); fg.addColorStop(0, "#000"); fg.addColorStop(1, "rgba(0,0,0,0)");
        fc.fillStyle = fg; fc.fillRect(0, 0, W, k);
        cx.drawImage(fx, 0, top);
      }
      try { fig.style.background = "url(" + cv.toDataURL("image/jpeg", .92) + ") 0 0/100% 100%"; } catch (e) {}
      done && done(); done = null;
    }
    if (typeof src === "string") bgi.onload = paint; else paint();
    addEventListener("resize", paint);
  }

  /* The frame stays hidden until the loop plays (and, for a loop shown smaller than "cover", z, until the background around it
     is painted from the loop's own frame), so everything appears at once (17 Dec: Evidence showed in two steps).
     Reduced motion or a slow video: the poster. */
  function ready(fig, z, low) {
    var v = fig.querySelector("video"), img = fig.querySelector("img"), shown = false;
    fig.dataset.r = "1"; hide(fig);
    function show() { if (shown) return; shown = true; reveal(fig); }
    function fromPoster() { if (shown) return; var go = function () { z ? extendBehind(fig, img.src, z, 1, low, show) : show(); }; img.complete && img.naturalWidth ? go() : img.addEventListener("load", go); }
    if (!v) return fromPoster();
    img.style.visibility = "hidden";
    v.addEventListener("playing", function () {
      if (shown) return;
      v.classList.add("is-on");
      /* Notes' background stays painted from the poster (what Albert reviewed on 16 Dec); the photo's soft top hides any shift */
      if (!z) return show();
      var go = function () { extendBehind(fig, img.src, z, 1, low, show); };
      img.complete && img.naturalWidth ? go() : img.addEventListener("load", go);
    }, { once: true });
    setTimeout(function () { if (!shown) { img.style.visibility = ""; fromPoster(); } }, 4000);
  }

  /* the media above the text is as wide as the text block (the gate sizes that block to its headline from 769px) */
  function sizeMob(g) {
    var f = g.querySelector(".agpwm-mob"), w = g.querySelector(".super-password-protection__wrapper");
    if (!f || !w) return;
    var cs = getComputedStyle(w);
    /* the text's own width (the wrapper has side padding), so image and text share both edges */
    f.style.width = (w.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) + "px";
  }
  addEventListener("resize", function () { var g = document.querySelector(".super-password-protection"); g && sizeMob(g); });

  /* nar = phones and tablets (under 1024px): the home card's own media (same crop and loop as the card), low, above the text */
  function mount(g, nar) {
    var K = nar ? ".agpwm-media.agpwm-mob" : ".agpwm-media:not(.agpwm-mob)";
    if (g.querySelector(K)) return;
    /* the texts wait for the picture, at most 2.5s from here (the gate is built) */
    if (!holdTimer) holdTimer = setTimeout(release, 2500);
    /* the picture is slow (direct link, slow phone): after 600ms the frame shows empty, in its place, and the texts come in;
       the picture fades in inside it when it arrives (Albert, 17 Dec: no blank page, nothing moves) */
    setTimeout(function () {
      if (slow || !document.documentElement.classList.contains("agpw-m") || !document.contains(g)) return;
      slow = true; release();
      var f = g.querySelector(K);
      if (f) { if (f.classList.contains("agpwm-wait")) { f.classList.remove("agpwm-wait"); f.classList.add("agpwm-ph", "agpwm-in"); } return; }
      var ph = document.createElement("figure");
      ph.className = "agpwm-media agpwm-ph agpwm-in" + (nar ? " agpwm-mob" : "");
      ph.setAttribute("aria-hidden", "true"); ph.setAttribute("data-ph", "");
      if (nar) { g.insertBefore(ph, g.firstChild); sizeMob(g); } else g.appendChild(ph);
    }, 600);
    /* the two-column / picture-on-top layout from the start, so the texts never move when the picture arrives */
    if (!document.getElementById("agpwm-style")) {
      var st0 = document.createElement("style"); st0.id = "agpwm-style"; st0.textContent = CSS; document.head.appendChild(st0);
    }
    document.documentElement.classList.add("agpw-m");
    var card = CARD || nar;
    var loop, own, tall;
    var p = card && LOOPS[slug] ? Promise.resolve(LOOPS[slug][0] + "-poster.webp") : cardFor(slug).then(function (o) {
      if (!card && o.tall) {
        if (REPO[stem(o.tall)]) { loop = REPO[stem(o.tall)]; tall = true; } else own = true;
        return o.tall;
      }
      if (LOOPS[slug]) return LOOPS[slug][0] + "-poster.webp";
      return o.cover;
    });
    if (card && LOOPS[slug]) loop = LOOPS[slug];
    p.then(function (src) {
      if (!loop && LOOPS[slug] && !own) loop = LOOPS[slug];
      if (!src) { document.documentElement.classList.remove("agpw-m"); return release(); }
      var old = g.querySelector(K);
      if (!document.contains(g) || (old && !old.hasAttribute("data-ph"))) return;
      if (!document.getElementById("agpwm-style")) {
        var st = document.createElement("style"); st.id = "agpwm-style"; st.textContent = CSS; document.head.appendChild(st);
      }
      var fig = document.createElement("figure");
      fig.className = "agpwm-media agpwm-in" + (nar ? " agpwm-mob" : "");
      fig.setAttribute("aria-hidden", "true");
      /* site-body's sharp-images upgrade must not swap the src while the frame fades in (17 Dec: Albert saw the Super App
         picture vanish for a moment and come back): the frame asks for its final size itself */
      fig.setAttribute("data-no-hq", "");
      var img = new Image();
      img.alt = ""; img.decoding = "async";
      if (!loop && !own && !card) { img.crossOrigin = "anonymous"; img.addEventListener("load", function () { extend(fig, img); }); }
      /* 2x of the 4:5 frame (up to ~650px wide) and of the phone slot */
      img.src = /assets\.super\.so\//.test(src) ? src.replace(/([?&])width=\d+/, "$1width=1600") : src;
      if (loop) img.style.objectPosition = loop[1];
      fig.appendChild(img);
      if (loop && !CALM.matches) {
        var v = document.createElement("video");
                v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = "auto";
        v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
        v.style.objectPosition = loop[1];
        /* MP4 first: iPhone stalls on the VP9 WebM */
        (tall ? ["mp4"] : ["mp4", "webm"]).forEach(function (x) { var so = document.createElement("source"); so.src = loop[0] + "." + x; so.type = "video/" + x; v.appendChild(so); });
        v.addEventListener("playing", function () { v.classList.add("is-on"); });
        fig.appendChild(v);
        var pl = v.play(); pl && pl.catch(function () {});
      }
      if (tall) ready(fig);
      if (loop && !tall && LOOSE[slug] && !card) {
        /* a little less zoom than "cover": its top and bottom edges fade into its own first frame carried on (see extendBehind) */
        var z = LOOSE[slug];
        [img, fig.querySelector("video")].forEach(function (m) {
          if (!m) return;
          /* sits on the bottom edge (the recorder stays whole); the soft top of the photo carries on upwards */
          m.style.cssText += ";inset:auto;left:50%;bottom:0;width:" + (z * 100) + "%;height:auto;aspect-ratio:800/612;transform:translateX(-50%);object-fit:cover;object-position:50% 50%;clip-path:none;border-radius:0;" +
            "-webkit-mask-image:linear-gradient(transparent 2%,#000 26%);mask-image:linear-gradient(transparent 2%,#000 26%)";
        });
        ready(fig, z, true);
      }
      /* the layout rules apply from here on, before the frame is shown (or measured by the transition) */
      document.documentElement.classList.add("agpw-m");
      if (old) { hide(fig); old.replaceWith(fig); nar && sizeMob(g); }
      if (nar) {
        old || g.insertBefore(fig, g.firstChild); sizeMob(g);
        /* the gate sizes its text block after fonts load and the headline is measured: follow it */
        var wr = g.querySelector(".super-password-protection__wrapper");
        window.ResizeObserver && wr && new ResizeObserver(function () { sizeMob(g); }).observe(wr);
      } else if (!old) g.appendChild(fig);
      /* a still image shows as soon as it has loaded; loops wait in ready() */
      if (!fig.dataset.r) {
        hide(fig);
        var go = function () { reveal(fig); };
        img.complete && img.naturalWidth ? go() : (img.addEventListener("load", go), img.addEventListener("error", go));
      }
    });
  }

  function tick() {
    var g = document.querySelector(".super-password-protection");
    var ready = g && g.querySelector(".super-password-protection__wrapper[data-agpw]");
    if (!g) { document.documentElement.classList.remove("agpw-m"); return; }
    if (ready) mount(g, !WIDE.matches);
  }
  new MutationObserver(tick).observe(document.documentElement, { childList: true, subtree: true });
  WIDE.addEventListener && WIDE.addEventListener("change", tick);
  tick();
})();
