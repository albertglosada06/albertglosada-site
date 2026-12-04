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
  var LOCK = '<svg viewBox="0 -960 960 960" aria-hidden="true"><path fill="currentColor" d="M225.09-67q-32.68 0-55.95-23.27-23.27-23.27-23.27-55.95v-423.82q0-32.91 23.27-56.35 23.27-23.44 55.95-23.44h58.69v-83.56q0-82.44 57.17-140.18 57.16-57.73 139.02-57.73 81.86 0 139.05 57.73 57.2 57.74 57.2 140.18v83.56h58.69q32.91 0 56.35 23.44 23.44 23.44 23.44 56.35v423.82q0 32.68-23.44 55.95Q767.82-67 734.91-67H225.09Zm0-79.22h509.82v-423.82H225.09v423.82ZM534.5-303.16q22.5-22.03 22.5-52.97 0-30-22.67-54.5t-54.5-24.5q-31.83 0-54.33 24.5t-22.5 55q0 30.5 22.67 52.5t54.5 22q31.83 0 54.33-22.03ZM363-649.83h234v-83.43q0-49.96-33.79-84.11-33.8-34.15-82.96-34.15t-83.21 34.15Q363-783.22 363-733.26v83.43ZM225.09-146.22v-423.82 423.82Z"/></svg>';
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
    P + " .agpw-in{animation:agpwIn 400ms cubic-bezier(.22,1,.36,1) both;animation-delay:var(--d,0ms)}" +
    "@media (prefers-reduced-motion:reduce){" + P + " .agpw-in{animation:none}}" +
    P + " .agpw-eye{display:flex;align-items:center;gap:8px;margin:0 0 20px;font-size:16px;line-height:26px;font-weight:450;color:#737373}" +
    P + " .agpw-eye svg{width:20px;height:20px;flex:none}" +
    P + " .agpw-h .agpw-rest{display:block}" +
    P + " .agpw-h{margin:0!important;padding:0!important;font-size:44px!important;line-height:50px!important;letter-spacing:-.03em!important;font-weight:450!important;color:#111!important;text-wrap:balance}" +
    P + " .agpw-h .agpw-rest{color:#8c8c8c!important}" +
    P + " .agpw-reset{border:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;margin:0!important;outline:0!important}" +
    P + " .agpw-field{display:flex!important;align-items:center;gap:12px;box-sizing:border-box;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;height:auto;padding:0!important}" + P + " .super-password-protection__input-lock{display:none!important}" + P + " .super-password-protection__error{position:static!important;inset:auto!important;transform:none!important;margin:10px 0 0!important;font-size:14px!important;line-height:20px!important;color:#d92d20!important;text-align:inherit!important}" +
    P + " .agpw-field>svg:not(.agpw-keep){display:none!important}" +
    P + " input.agpw-input{flex:1;min-width:0;border:0!important;background:transparent!important;box-shadow:none!important;outline:0!important;padding:0!important;margin:0!important;font:inherit!important;font-size:18px!important;line-height:28px!important;color:inherit!important;height:auto!important}" +
    P + " .agpw-field>*:not(input):not(.agpw-btn){display:none!important}" +
    P + " .agpw-btn{position:relative;flex:none;display:inline-flex!important;align-items:center;justify-content:center;width:44px!important;height:44px!important;padding:0!important;border:0!important;border-radius:999px!important;cursor:pointer;font:inherit;transition:background-color 150ms ease-out,scale 150ms ease-out}" +
    P + " .agpw-btn:active{scale:.96}" +
    P + " .agpw-btn:focus-visible{outline:2px solid #111;outline-offset:2px}" +
    P + " .agpw-btn .agpw-arrow,.agpw-btn .agpw-spin{transition:opacity 150ms ease-out,scale 150ms ease-out,filter 150ms ease-out}" +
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
    P + " .agpw-note{margin:0;font-size:16px;line-height:26px;color:#737373}" +
    /* small texts on the site prose scale: 16/26 desktop, 17/28 phones */
    "@media (max-width:768px){" + P + " .agpw-eye," + P + " .agpw-note{font-size:17px;line-height:28px}}" +
    P + " .agpw-note a{color:#111!important;text-decoration:underline;text-decoration-color:rgba(0,0,0,.28);text-underline-offset:3px;transition:text-decoration-color 150ms ease-out}" +
    "@media (hover:hover){" + P + " .agpw-note a:hover{text-decoration-color:rgba(0,0,0,.6)}}" +
    "@media (max-width:768px){" + P + " .agpw-h{font-size:32px!important;line-height:38px!important}}" +

    /* layout */
    "html.agpw-a .super-password-protection{min-height:calc(100svh - 160px);display:flex;align-items:center}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-field{margin-top:32px;width:var(--agpw-w,100%);max-width:100%;box-sizing:border-box;height:56px;padding:0 6px 0 20px!important;border-radius:12px!important;background:#f5f5f5!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)!important;transition:box-shadow 150ms ease-out,background-color 150ms ease-out}" +
    "@media (max-width:768px){html.agpw-a.agpw-on .super-password-protection .agpw-field{width:100%}}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-field:focus-within{background:#fff!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.4)!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-field.is-error{background:#fff!important;box-shadow:inset 0 0 0 1px #d92d20!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-btn{border-radius:8px!important;background:#111!important;color:#fff!important}" +
    "@media (hover:hover){html.agpw-a.agpw-on .super-password-protection .agpw-btn:hover{background:#2e2e2e!important}}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-input{flex:1;min-width:0;height:100%;border:0!important;outline:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;font-size:18px!important;line-height:24px!important;letter-spacing:0!important;color:#111!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-input::placeholder{font-size:18px!important;color:#8c8c8c!important;opacity:1}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-input[type=password]:not(:placeholder-shown){font-size:22px!important;letter-spacing:.08em!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-links{margin-top:20px}";



  function hydrated(g) {
    return Object.keys(g).some(function (k) { return k.indexOf("__reactFiber") === 0; }) ||
      Object.keys(g.parentElement || {}).some(function (k) { return k.indexOf("__reactFiber") === 0; });
  }

  function errText(f) {
    var w = f.closest(".super-password-protection__wrapper"), e = w && w.querySelector(".super-password-protection__error");
    return e ? e.textContent.trim() : "";
  }
  function wire(field, input, mine) {
    var busy = 0, poll;
    function finish() {
      clearInterval(poll); busy = 0;
      field.classList.remove("is-loading");
      field.setAttribute("aria-busy", "false");
      if (!document.contains(field)) return;
      if (errText(field)) { field.classList.remove("is-error"); void field.offsetWidth; field.classList.add("is-error"); input.focus(); }
    }
    function start(viaSuper) {
      if (busy) return;
      if (!input.value) { input.focus(); return; }
      busy = Date.now();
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
    var eye = el("p", "agpw-eye", LOCK + "<span>" + (name ? "Private case study · " + name : "Private case study") + "</span>");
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
