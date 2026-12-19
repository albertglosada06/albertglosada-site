/* Home intro · albertglosada.com (9 Dec 2026).
   A caret waits 0.6 s at the centre of a white screen, then "¡Hola! I'm Albert, a product designer from Barcelona." is typed
   (about 50 ms a letter, 330 ms after "!" and ",", timings measured on louisavisse.com), holds 1.5 s, and blurs out while the
   home blurs in. Geist Sans 450, 36px on desktop down to 28px on phones (three lines there).

   When: only on a full load of the home ("/"), the first time that day in that browser (localStorage agIntroDay).
   Never with reduced motion, never for automated browsers (unless forced). A click, key, wheel or touch skips it; skipping never scrolls the page.
   ?intro=e always shows it, ?intro=off never does.

   Loaded with a plain <script src> (no defer, no async) at the end of the Super SITE head, so it hides the page before first paint.
   Works with the site style's PAGE LOAD HOLD: its loader mark (html::after) is hidden while the intro is on screen, and the page
   fades in only once the home script has built the page (html.ht-in), capped at 7 s. */
(function () {
  try {
    if (location.pathname !== "/") return;
    var q = (location.search.match(/[?&]intro=([a-z]+)/) || [])[1];
    if (q === "off" || (q !== "e" && navigator.webdriver)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var day = new Date().toDateString();
    if (q !== "e" && localStorage.getItem("agIntroDay") === day) return;
    localStorage.setItem("agIntroDay", day);
  } catch (e) { return; }

  var H = document.documentElement;
  H.setAttribute("data-ag-intro", "e");

  var css =
    "html[data-ag-intro] .super-root{opacity:0}" +
    "html[data-ag-intro] main.super-content{filter:blur(8px)}" +
    "html[data-ag-intro].ag-intro-out .super-root{opacity:1;transition:opacity .6s ease}" +
    "html[data-ag-intro].ag-intro-out main.super-content{filter:blur(0);transition:filter .7s ease}" +
    "html[data-ag-intro]::after{display:none!important}" + /* the PAGE LOAD HOLD loader mark */
    ".ag-intro{position:fixed;inset:0;z-index:2147483000;pointer-events:none;background:#fff;color:#0d0d0d;-webkit-font-smoothing:antialiased}" +
    ".ag-intro,.ag-intro *{font-family:\"Geist Sans\",system-ui,sans-serif!important;font-weight:450!important;font-feature-settings:normal!important}" +
    ".ag-intro.is-fading{background:transparent;transition:background-color .5s ease}" +
    ".ag-intro__sent{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:clamp(21px,2.8vw,36px);letter-spacing:-.015em;line-height:1.3;width:max-content;max-width:calc(100% - 32px);text-align:center}" +
    ".ag-intro__sent i{font-style:normal;display:none}.ag-intro__sent i.on{display:inline-block}.ag-intro__sent i.ag-sp.on{display:inline}" +
    /* lines: inline on desktop (one sentence), stacked blocks on phones. A line with no typed letter has no height,
       so the caret starts centred and drops to the next line only when typing reaches it. No toggled breaks: iOS Safari ignored them. */
    ".ag-w{white-space:nowrap}.ag-line{display:inline}" +
    "@media(max-width:600px){.ag-line{display:block}.ag-intro__sent i.ag-nb{display:none!important}.ag-intro__sent{font-size:min(28px,7.2vw)}}" +
    ".ag-intro.is-leaving .ag-intro__sent{opacity:0;filter:blur(8px);transition:opacity .3s ease,filter .3s ease}" +
    ".ag-caret{display:inline-block;width:0;height:1em;position:relative;vertical-align:-.12em}" +
    ".ag-caret::after{content:\"\";position:absolute;left:1px;top:0;bottom:0;width:2px;border-radius:1px;background:rgb(140,140,140)}" +
    ".ag-caret.blink::after{animation:ag-blink 1s steps(1) infinite}" +
    "@keyframes ag-blink{50%{opacity:0}}";
  var st = document.createElement("style");
  st.textContent = css;
  (document.head || H).appendChild(st);

  var TEXT = "¡Hola! I’m Albert, a product designer from Barcelona.";
  var ov, keep, timers = [], gone = false;
  var EV = ["pointerdown", "keydown", "wheel", "touchstart"];
  var SCROLL_KEYS = /^( |Spacebar|ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/;

  function later(f, ms) { timers.push(setTimeout(f, ms)); }

  function finish() {
    if (keep) keep.disconnect();
    H.removeAttribute("data-ag-intro");
    H.classList.remove("ag-intro-out");
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    EV.forEach(function (e) { removeEventListener(e, skip, true); });
  }

  function leave(fast) {
    if (gone) return;
    gone = true;
    timers.forEach(clearTimeout);
    if (!ov) return finish();
    var c = ov.querySelector(".ag-caret");
    if (c) c.remove();
    ov.classList.add("is-leaving");
    /* show the page only once the home has built itself (html.ht-in): an early skip keeps a white screen, not the loader */
    var n = 0;
    (function wait() {
      if (!H.classList.contains("ht-in") && n++ < 140) return setTimeout(wait, 50);
      setTimeout(function () { ov.classList.add("is-fading"); H.classList.add("ag-intro-out"); }, fast ? 0 : 120);
      setTimeout(finish, fast ? 700 : 900);
    })();
  }

  function skip(e) {
    /* skipping must not scroll the page underneath */
    if (e && e.cancelable && (e.type === "wheel" || e.type === "touchstart" || (e.type === "keydown" && SCROLL_KEYS.test(e.key)))) e.preventDefault();
    leave(true);
  }

  function start() {
    if (gone) return;
    ov = document.createElement("div");
    ov.className = "ag-intro";
    ov.setAttribute("aria-hidden", "true");

    /* letters as hidden <i>, grouped in no-wrap words; on phones a line break after "Albert," and before "from" */
    var tok = Array.from(TEXT), h = '<span class="ag-line">', w = "";
    function flush() { if (w) h += '<span class="ag-w">' + w + "</span>"; w = ""; }
    tok.forEach(function (ch, i) {
      if (ch === " ") {
        flush();
        h += tok[i - 1] === "," || TEXT.substr(i + 1, 5) === "from " ? '</span><i class="ag-sp ag-nb"> </i><span class="ag-line">' : '<i class="ag-sp"> </i>';
      } else w += "<i>" + ch + "</i>";
    });
    flush();
    ov.innerHTML = '<div class="ag-intro__sent">' + h + "</span></div>";
    document.body.appendChild(ov);

    /* React hydration drops nodes it did not render: put the overlay back whenever it is removed */
    keep = new MutationObserver(function () { if (!ov.isConnected && document.body) document.body.appendChild(ov); });
    keep.observe(H, { childList: true, subtree: true });

    var sent = ov.firstChild, chs = [].slice.call(sent.querySelectorAll("i"));
    var caret = document.createElement("span");
    caret.className = "ag-caret";
    sent.firstChild.insertBefore(caret, sent.firstChild.firstChild);

    var t = 600;
    chs.forEach(function (ch, i) {
      var pv = chs[i - 1] && chs[i - 1].textContent;
      t += (pv === "," || pv === "!") ? 330 : 40 + (i * 37) % 25;
      later(function () {
        ch.classList.add("on");
        /* the space between two lines moves the caret to the start of the next line */
        if (ch.classList.contains("ag-nb")) ch.nextElementSibling.insertBefore(caret, ch.nextElementSibling.firstChild);
        else ch.parentNode.insertBefore(caret, ch.nextSibling);
      }, t);
    });
    later(function () { caret.classList.add("blink"); }, t + 60);
    later(function () { leave(false); }, t + 1500);
  }

  EV.forEach(function (e) { addEventListener(e, skip, { capture: true, passive: false }); });
  setTimeout(function () { leave(true); }, 12000); /* safety net */

  (function boot() {
    if (!document.body) return requestAnimationFrame(boot);
    var f = document.fonts && document.fonts.load ? document.fonts.load('450 36px "Geist Sans"') : Promise.resolve();
    var go = function () { start(); };
    Promise.race([f, new Promise(function (r) { setTimeout(r, 800); })]).then(go, go);
  })();
})();
