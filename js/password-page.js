/* PASSWORD PAGE (4 Dec 2026) · editorial design for the case password gate.
   Eyebrow with the case name, two-tone headline (lead in ink, rest in grey on its own line), a rounded field as wide as the
   headline's longest line, our own square submit button with a spinner while Super validates, and a red field + message on error.
   Super's own title, lock icon and arrow stay in the DOM but hidden; the arrow is clicked for us so Super keeps doing the check.
   Loaded by its own <script src> in the Super site body. The site style keeps the gate hidden until this script marks the wrapper
   (data-agpw), shown anyway after 3s, so the stock page does not flash. */
(function () {
  var V = "a";

  var MAIL = ["albert.glosada", "gmail.com"].join(String.fromCharCode(64));
  var LINKEDIN = "https://www.linkedin.com/in/albertglosada";
  var LEAD = "Almost there.";
  var REST = "This case is private, ask me for the password.";
  var NAMES = {
    "noa-notes": "Noa Notes", "noa-evidence": "Noa Evidence", "smart-personalization-preview": "Smart Personalization",
    "cabify-super-app": "Cabify Super App", "cabify-hubs": "Cabify Hubs", "cabify-offer": "Make your Offer",
    "make-your-offer": "Make your Offer", "cabify-design-ops": "Cabify Design Ops"
  };
  var LOCK = '<svg viewBox="0 -960 960 960" aria-hidden="true"><path fill="currentColor" d="M220-80q-24.75 0-42.37-17.63Q160-115.25 160-140v-434q0-24.75 17.63-42.38Q195.25-634 220-634h70v-96q0-78.85 55.61-134.42Q401.21-920 480.11-920q78.89 0 134.39 55.58Q670-808.85 670-730v96h70q24.75 0 42.38 17.62Q800-598.75 800-574v434q0 24.75-17.62 42.37Q764.75-80 740-80H220Zm0-60h520v-434H220v434Zm314.5-162.03Q557-324.06 557-355q0-30-22.67-54.5t-54.5-24.5q-31.83 0-54.33 24.5t-22.5 55q0 30.5 22.67 52.5t54.5 22q31.83 0 54.33-22.03ZM350-634h260v-96q0-54.17-37.88-92.08-37.88-37.92-92-37.92T388-822.08q-38 37.91-38 92.08v96ZM220-140v-434 434Z"/></svg>';
  var ARROW = '<svg viewBox="0 -960 960 960" aria-hidden="true"><path fill="currentColor" d="M662.82-440.39H185.48q-16.96 0-28.28-11.33-11.33-11.32-11.33-28.28t11.33-28.28q11.32-11.33 28.28-11.33h477.34l-210.6-210.61q-11.83-11.82-12.11-28.06-.28-16.24 11.54-28.63 11.83-11.83 28.35-11.55 16.52.29 28.35 12.11l278 278q6.13 6.13 9.26 13.39 3.13 7.26 3.13 14.96 0 7.7-3.13 14.96-3.13 7.26-9.26 13.39l-278.57 278q-12.39 12.39-28.35 12.39-15.95 0-27.78-12.39-11.82-11.83-11.82-27.78 0-15.96 11.82-27.79l211.17-211.17Z"/></svg>';

  function caseName() {
    var s = (location.pathname.match(/^\/work\/([^/?#]+)/) || [])[1];
    if (s && NAMES[s]) return NAMES[s];
    var t = (document.title || "").split(/\s+[•|·–-]\s+/)[0].trim();
    return t && !/albert garcia/i.test(t) ? t : "";
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  var P = "html.agpw-on .super-password-protection";
  var CSS =
    /* shared */
    "@keyframes agpwIn{from{opacity:0;filter:blur(4px);transform:translateY(12px)}to{opacity:1;filter:none;transform:none}}" +
    "html.agpw-on .super-password-protection__title{display:none!important}" +
    "html.agpw-on .super-password-protection .pw-links:not(.agpw-links){display:none!important}" +
    P + "{position:relative;isolation:isolate}" +
    P + " .super-password-protection__wrapper{max-width:none!important;width:min(700px,100%);margin:0 auto;padding-bottom:0!important;text-align:left}" +
    /* desktop: the column shrinks to the headline's longest line, so the whole block sits centred on the page */
    "@media (min-width:769px){" + P + " .super-password-protection__wrapper{box-sizing:content-box!important;width:min(var(--agpw-w,700px),700px)}}" +
    P + " .agpw-in{animation:agpwIn 400ms var(--ease-out,cubic-bezier(.22,1,.36,1)) both;animation-delay:var(--d,0ms)}" +
    "@media (prefers-reduced-motion:reduce){" + P + " .agpw-in{animation:none}}" +
    P + " .agpw-eye{display:flex;align-items:center;gap:8px;margin:0 0 20px;font-size:14px;line-height:20px;font-weight:450;color:var(--muted,#6b6b6b)}" +
    P + " .agpw-eye svg{width:16px;height:16px;flex:none}" +
    P + " .agpw-h .agpw-rest{display:block}" +
    P + " .agpw-h{margin:0!important;padding:0!important;font-size:44px!important;line-height:50px!important;letter-spacing:-.03em!important;font-weight:450!important;color:#111!important;text-wrap:balance}" +
    P + " .agpw-h .agpw-rest{color:var(--soft,#8c8c8c)!important}" +
    P + " .agpw-reset{border:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;margin:0!important;outline:0!important}" +
    P + " .agpw-field{display:flex!important;align-items:center;gap:12px;box-sizing:border-box;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;height:auto;padding:0!important}" + P + " .super-password-protection__input-lock{display:none!important}" + P + " .super-password-protection__error{position:static!important;inset:auto!important;transform:none!important;margin:10px 0 0!important;font-size:14px!important;line-height:20px!important;color:#d92d20!important;text-align:inherit!important}" +
    P + " .agpw-field>svg:not(.agpw-keep){display:none!important}" +
    P + " input.agpw-input{flex:1;min-width:0;border:0!important;background:transparent!important;box-shadow:none!important;outline:0!important;padding:0!important;margin:0!important;font:inherit!important;font-size:16px!important;line-height:24px!important;color:inherit!important;height:auto!important}" +
    P + " .agpw-field>*:not(input):not(.agpw-btn){display:none!important}" +
    P + " .agpw-btn{position:relative;flex:none;display:inline-flex!important;align-items:center;justify-content:center;width:44px!important;height:44px!important;padding:0!important;border:0!important;border-radius:999px!important;cursor:pointer;font:inherit;transition:background-color 150ms ease-out,scale 150ms ease-out}" +
    P + " .agpw-btn:active{scale:.96}" +
    P + " .agpw-btn:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}" +
    P + " .agpw-btn .agpw-arrow,.agpw-btn .agpw-spin{transition-property:opacity,scale,filter;transition-duration:300ms;transition-timing-function:var(--ease-out,cubic-bezier(.22,1,.36,1))}" +
    P + " .agpw-btn .agpw-arrow{width:20px;height:20px}" +
    P + " .agpw-btn .agpw-spin{position:absolute;inset:0;margin:auto;width:18px;height:18px;box-sizing:border-box;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;opacity:0;scale:.25;filter:blur(4px);animation:agpwSpin 700ms linear infinite}" +
    P + " .agpw-field.is-loading .agpw-arrow{opacity:0;scale:.25;filter:blur(4px)}" +
    P + " .agpw-field.is-loading .agpw-spin{opacity:1;scale:1;filter:none}" +
    P + " .agpw-field.is-loading .agpw-btn{cursor:default;pointer-events:none}" +
    "@keyframes agpwSpin{to{rotate:360deg}}" +
    "@keyframes agpwShake{0%,100%{translate:0}20%,60%{translate:-4px}40%,80%{translate:4px}}" +
    P + " .agpw-field.is-error{animation:agpwShake 300ms ease-out}" +
    "@media (prefers-reduced-motion:reduce){" + P + " .agpw-field.is-error{animation:none}}" +
    P + " .agpw-field:not(.is-error)~.super-password-protection__error,form:has(.agpw-field:not(.is-error)) .super-password-protection__error{display:none!important}" +
    P + " .agpw-links{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:24px}" +
    P + " .agpw-note{margin:0;font-size:14px;line-height:20px;color:var(--muted,#6b6b6b);text-wrap:pretty}" +
    /* links: the site's link line (1px, rgba .28 -> .6 on hover); touch area grows to 44px tall */
    P + " .agpw-note a{position:relative;color:#111!important;text-decoration:none!important;background-image:linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.28));background-size:100% 1px;background-position:left bottom;background-repeat:no-repeat;padding-bottom:.5px;transition-property:background-image;transition-duration:150ms;transition-timing-function:ease-out}" +
    P + " .agpw-note a::after{content:'';position:absolute;left:-4px;right:-4px;top:50%;height:44px;translate:0 -50%}" +
    "@media (hover:hover){" + P + " .agpw-note a:hover{background-image:linear-gradient(rgba(0,0,0,.6),rgba(0,0,0,.6))}}" +
    "@media (max-width:768px){" + P + " .agpw-h{font-size:32px!important;line-height:38px!important}}" +

    /* layout */
    "html.agpw-a .super-password-protection{min-height:calc(100svh - 160px);display:flex;align-items:center}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-field{margin-top:20px;width:var(--agpw-w,100%);max-width:100%;box-sizing:border-box;height:52px;padding:0 4px 0 16px!important;border-radius:var(--radius-card,12px)!important;background:#fff!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)!important;transition:box-shadow 150ms ease-out,background-color 150ms ease-out}" +
    "@media (max-width:768px){html.agpw-a.agpw-on .super-password-protection .agpw-field{width:100%}}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-field:focus-within{box-shadow:inset 0 0 0 1px rgba(0,0,0,.5)!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-field.is-error{background:#fff!important;box-shadow:inset 0 0 0 1px #d92d20!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-btn{border-radius:var(--radius-btn,8px)!important;background:transparent!important;color:#111!important}" +
    "@media (hover:hover){html.agpw-a.agpw-on .super-password-protection .agpw-btn:hover{background:#f2f2f2!important}}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-input{flex:1;min-width:0;height:100%;border:0!important;outline:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;font-size:16px!important;line-height:24px!important;letter-spacing:0!important;color:#111!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-input::placeholder{font-size:16px!important;color:var(--muted,#6b6b6b)!important;opacity:1}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-input[type=password]:not(:placeholder-shown){letter-spacing:.12em!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-links{margin-top:20px}";



  function hydrated(g) {
    return Object.keys(g).some(function (k) { return k.indexOf("__reactFiber") === 0; }) ||
      Object.keys(g.parentElement || {}).some(function (k) { return k.indexOf("__reactFiber") === 0; });
  }

  function errText(f) {
    var w = f.closest(".super-password-protection__wrapper"), e = w && w.querySelector(".super-password-protection__error");
    return e ? e.textContent.trim() : "";
  }
  /* One password for every case: Super remembers each page on its own, so once a case opens, the same password opens the others
     (the pages in NAMES). One after another, because Super rewrites its cookie on every answer. A page with another password stays locked */
  function openRest(password, path) {
    var pages = Object.keys(NAMES).map(function (s) { return "/work/" + s; }).filter(function (p) { return p !== path; });
    (function next() {
      var page = pages.shift();
      if (page) fetch("/api/password", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: password, page: page }) }).then(next, next);
    })();
  }

  function wire(field, input, mine) {
    var busy = 0, poll, tried, path;
    function finish() {
      clearInterval(poll); busy = 0;
      field.classList.remove("is-loading");
      field.setAttribute("aria-busy", "false");
      if (!document.contains(field)) {
        if (location.pathname === path && !document.querySelector(".super-password-protection")) openRest(tried, path);
        return;
      }
      if (errText(field)) { field.classList.remove("is-error"); void field.offsetWidth; field.classList.add("is-error"); input.focus(); }
    }
    function start(viaSuper) {
      if (busy) return;
      if (!input.value) { input.focus(); return; }
      busy = Date.now(); tried = input.value; path = location.pathname;
      field.classList.remove("is-error");
      field.classList.add("is-loading");
      field.setAttribute("aria-busy", "true");
      if (!viaSuper) { var a = field.querySelector(".super-password-protection__input-arrow"); a && a.click(); }
      var seen = false;
      poll = setInterval(function () {
        var t = Date.now() - busy, a = field.querySelector(".super-password-protection__input-arrow");
        if (!a) seen = true;
        if (!document.contains(field) || (seen && a && t > 400) || (!seen && t > 1500 && errText(field)) || t > 12000) finish();
      }, 80);
    }
    mine.addEventListener("click", function () { start(false); });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { if (!input.value) e.preventDefault(); start(true); } }, true);
    input.addEventListener("input", function () { field.classList.remove("is-error"); });
  }

  var t0 = Date.now();
  function build() {
    var g = document.querySelector(".super-password-protection");
    var w = g && g.querySelector(".super-password-protection__wrapper");
    var input = w && w.querySelector("input");
    var title = w && w.querySelector(".super-password-protection__title");
    if (!w || !input || !title) return false;
    if (!hydrated(g) && Date.now() - t0 < 3000) return false;
    if (w.dataset.agpw) return true;
    w.dataset.agpw = V;

    if (!document.getElementById("agpw-style")) {
      var st = el("style"); st.id = "agpw-style"; st.textContent = CSS; document.head.appendChild(st);
    }
    document.documentElement.classList.add("agpw-on", "agpw-" + V);

    var name = caseName(), d = 0;
    function fade(n) { n.classList.add("agpw-in"); n.style.setProperty("--d", d + "ms"); d += 100; return n; }

    var head = el("div", "agpw-head");
    var eye = el("p", "agpw-eye", LOCK + "<span>" + (name || "Private case study") + "</span>");
    head.appendChild(fade(eye));
    head.appendChild(fade(el("h1", "agpw-h", LEAD + " <span class=\"agpw-rest\">" + REST + "</span>")));
    title.parentNode.insertBefore(head, title);

    /* the field is as wide as the headline's longest line */
    var hh = head.querySelector(".agpw-h");
    var fit = function () {
      w.style.removeProperty("--agpw-w"); void w.offsetWidth;
      var hb = hh.getBoundingClientRect(), mx = 0, tw = document.createTreeWalker(hh, 4), t;
      while ((t = tw.nextNode())) { var r = document.createRange(); r.selectNodeContents(t); [].forEach.call(r.getClientRects(), function (c) { mx = Math.max(mx, c.right - hb.left); }); }
      if (mx) w.style.setProperty("--agpw-w", Math.ceil(mx) + "px");
    };
    fit(); addEventListener("resize", fit);
    document.fonts && document.fonts.ready.then(fit);
    setTimeout(fit, 500);

    /* the field: the box that holds the input and Super's arrow */
    var field = w.querySelector(".super-password-protection__input") || input.parentElement;
    field.classList.add("agpw-field");
    fade(field);
    input.classList.add("agpw-input");
    /* our own submit button: Super swaps its arrow div for a spinner and back on every try, so it is hidden and clicked for us */
    var mine = el("button", "agpw-btn", '<span class="agpw-arrow">' + ARROW + '</span><span class="agpw-spin"></span>');
    mine.type = "button"; mine.setAttribute("aria-label", "Unlock case study");
    mine.querySelector("svg").style.cssText = "width:20px;height:20px;display:block";
    field.appendChild(mine);
    wire(field, input, mine);

    var links = el("div", "agpw-links");
    links.appendChild(el("p", "agpw-note", "Don't have it? <a href=\"mailto:" + MAIL + "\">Email me</a> or write on <a href=\"" + LINKEDIN + "\" target=\"_blank\" rel=\"noopener\">LinkedIn</a>."));
    (field.closest("form") && w.contains(field.closest("form")) ? field.closest("form") : field).insertAdjacentElement("afterend", fade(links));
    return true;
  }

  var tries = 0;
  (function loop() {
    if (build()) return;
    if (++tries < 200) setTimeout(loop, 60);
  })();
  new MutationObserver(function () {
    var w = document.querySelector(".super-password-protection__wrapper");
    if (w && !w.dataset.agpw) build();
    var f = w && w.querySelector(".agpw-field");
    if (f && !f.querySelector(".agpw-btn")) { var b = w.querySelector("button.agpw-btn"); b && f.appendChild(b); }
    if (!document.querySelector(".super-password-protection")) document.documentElement.classList.remove("agpw-on", "agpw-a");
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
