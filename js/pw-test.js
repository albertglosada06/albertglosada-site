/* PASSWORD PAGE TEST (4 Dec 2026) · three editorial directions for the case password page, to compare before one ships.
   Inert unless the URL has ?pw=a, ?pw=b or ?pw=c (kept for the tab session, so the choice survives a wrong password).
   a · Editorial: left-aligned, eyebrow with the case name, two-tone headline like the home hero, underlined field.
   b · Cover: ivory band, the case name as the headline, Albert's line under it, pill field and the About buttons.
   c · Dark note: the dark closing band of the home, white lead and grey rest, dark field, white buttons.
   Loaded by its own <script src> in the Super site body; remove that tag when the test ends. */
(function () {
  var m = /[?&]pw=([abc0])\b/.exec(location.search), V = null;
  try {
    if (m) sessionStorage.setItem("agpw", m[1]);
    V = (m && m[1]) || sessionStorage.getItem("agpw");
  } catch (e) { V = m && m[1]; }
  if (/[?&]pwfill\b/.test(location.search)) {
    /* test hook: types a wrong password and submits it, so preview tools can capture the loading and error states */
    var fillT = setInterval(function () {
      var inp = document.querySelector(".super-password-protection__input input"), arr = document.querySelector(".super-password-protection__input-arrow");
      if (!inp || !arr || !Object.keys(inp).some(function (k) { return k.indexOf("__react") === 0; })) return;
      clearInterval(fillT);
      setTimeout(function () {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(inp, "not-the-password");
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        setTimeout(function () { (document.querySelector("button.agpw-btn") || arr).click(); }, 200);
      }, 600);
    }, 100);
  }
  if (!V || V === "0") return;

  var MAIL = ["albert.glosada", "gmail.com"].join(String.fromCharCode(64));
  var LINKEDIN = "https://www.linkedin.com/in/albertglosada";
  var LEAD = "Thanks for getting this far.";
  var REST = "This case is private. Ask me for the password and I'll send it right over.";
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
    P + " .agpw-in{animation:agpwIn 400ms cubic-bezier(.22,1,.36,1) both;animation-delay:var(--d,0ms)}" +
    "@media (prefers-reduced-motion:reduce){" + P + " .agpw-in{animation:none}}" +
    P + " .agpw-eye{display:flex;align-items:center;gap:8px;margin:0 0 20px;font-size:14px;line-height:20px;font-weight:450;color:#737373}" +
    P + " .agpw-eye svg{width:16px;height:16px;flex:none}" +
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
    P + " .agpw-note{margin:0;font-size:14px;line-height:20px;color:#737373}" +
    P + " .agpw-note a{color:#111!important;text-decoration:underline;text-decoration-color:rgba(0,0,0,.28);text-underline-offset:3px;transition:text-decoration-color 150ms ease-out}" +
    "@media (hover:hover){" + P + " .agpw-note a:hover{text-decoration-color:rgba(0,0,0,.6)}}" +
    P + " .agpw-b2{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 22px;border-radius:8px;font-size:16px;font-weight:500;line-height:1;text-decoration:none!important;transition:background-color 150ms ease-out,border-color 150ms ease-out,scale 150ms ease-out}" +
    P + " .agpw-b2:active{scale:.96}" +
    "@media (max-width:768px){" + P + " .agpw-h{font-size:32px!important;line-height:38px!important}}" +

    /* a · Editorial */
    "html.agpw-a .super-password-protection{min-height:calc(100svh - 160px);display:flex;align-items:center}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-field{margin-top:48px;width:var(--agpw-w,100%);max-width:100%;box-sizing:border-box;height:56px;padding:0 6px 0 20px!important;border-radius:12px!important;background:#f5f5f5!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)!important;transition:box-shadow 150ms ease-out,background-color 150ms ease-out}" +
    "@media (max-width:768px){html.agpw-a.agpw-on .super-password-protection .agpw-field{width:100%}}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-field:focus-within{background:#fff!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.4)!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-field.is-error{background:#fff!important;box-shadow:inset 0 0 0 1px #d92d20!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-btn{border-radius:8px!important;background:#111!important;color:#fff!important}" +
    "@media (hover:hover){html.agpw-a.agpw-on .super-password-protection .agpw-btn:hover{background:#2e2e2e!important}}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-input{flex:1;min-width:0;height:100%;border:0!important;outline:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;font-size:18px!important;line-height:24px!important;letter-spacing:0!important;color:#111!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-input::placeholder{font-size:18px!important;color:#8c8c8c!important;opacity:1}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-input[type=password]:not(:placeholder-shown){font-size:22px!important;letter-spacing:.08em!important}" +
    "html.agpw-a.agpw-on .super-password-protection .agpw-links{margin-top:20px}" +

    /* b · Cover */
    "html.agpw-b .super-password-protection{min-height:calc(100svh - 52px);display:flex;align-items:center;padding:64px 0}" +
    "html.agpw-b .super-password-protection::before{content:'';position:absolute;z-index:-1;top:0;bottom:0;left:50%;width:100vw;margin-left:-50vw;background:#f7f5ee}" +
    "html.agpw-b.agpw-on .super-password-protection .super-password-protection__wrapper{text-align:center;width:min(640px,100%)}" +
    "html.agpw-b.agpw-on .super-password-protection .agpw-eye{justify-content:center;margin:0 auto 24px;width:max-content;padding:6px 12px 6px 10px;border-radius:999px;background:#fff;color:#4f4d4d;box-shadow:0 0 0 1px rgba(0,0,0,.06)}" +
    "html.agpw-b.agpw-on .super-password-protection .agpw-h{font-size:64px!important;line-height:67px!important;letter-spacing:-.04em!important}" +
    "html.agpw-b.agpw-on .super-password-protection .agpw-sub{margin:20px auto 0;max-width:460px;font-size:18px;line-height:28px;color:#4f4d4d;text-wrap:balance}" +
    "html.agpw-b.agpw-on .super-password-protection .agpw-field{margin:40px auto 0;max-width:440px;height:56px;padding:0 6px 0 20px!important;border-radius:999px!important;background:#fff!important;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 1px 2px rgba(0,0,0,.04)!important;transition:box-shadow 150ms ease-out}" +
    "html.agpw-b.agpw-on .super-password-protection .agpw-field:focus-within{box-shadow:0 0 0 1px rgba(0,0,0,.4),0 1px 2px rgba(0,0,0,.04)!important}" +
    "html.agpw-b.agpw-on .super-password-protection input.agpw-input{font-size:16px!important}" +
    "html.agpw-b.agpw-on .super-password-protection .agpw-btn{background:#111!important;color:#fff!important}" +
    "@media (hover:hover){html.agpw-b.agpw-on .super-password-protection .agpw-btn:hover{background:#2e2e2e!important}}" +
    "html.agpw-b.agpw-on .super-password-protection .agpw-links{justify-content:center;margin-top:32px}" +
    "html.agpw-b.agpw-on .super-password-protection .agpw-links .agpw-note{width:100%;margin-bottom:4px}" +
    "html.agpw-b.agpw-on .super-password-protection .agpw-mail{background:#111;color:#fff!important}" +
    "html.agpw-b.agpw-on .super-password-protection .agpw-ghost{color:#111!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.16)}" +
    "@media (hover:hover){html.agpw-b.agpw-on .super-password-protection .agpw-mail:hover{background:#2e2e2e}html.agpw-b.agpw-on .super-password-protection .agpw-ghost:hover{box-shadow:inset 0 0 0 1px rgba(0,0,0,.4)}}" +
    "@media (max-width:768px){html.agpw-b.agpw-on .super-password-protection .agpw-h{font-size:44px!important;line-height:48px!important}}" +

    /* c · Dark note */
    "html.agpw-c .super-password-protection{min-height:calc(100svh - 52px);display:flex;align-items:center;padding:64px 0;color:#fff}" +
    "html.agpw-c .super-password-protection::before{content:'';position:absolute;z-index:-1;top:0;bottom:0;left:50%;width:100vw;margin-left:-50vw;background:#111}" +
    "html.agpw-c.agpw-on .super-password-protection .agpw-eye{color:#8c8c8c}" +
    "html.agpw-c.agpw-on .super-password-protection .agpw-h{color:#fff!important}" +
    "html.agpw-c.agpw-on .super-password-protection .agpw-h .agpw-rest{color:#737373!important}" +
    "html.agpw-c.agpw-on .super-password-protection .agpw-field{margin-top:48px;height:56px;padding:0 6px 0 20px!important;border-radius:12px!important;background:#1c1c1c!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)!important;transition:box-shadow 150ms ease-out}" +
    "html.agpw-c.agpw-on .super-password-protection .agpw-field:focus-within{box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)!important}" +
    "html.agpw-c.agpw-on .super-password-protection input.agpw-input{color:#fff!important;font-size:16px!important}" +
    "html.agpw-c.agpw-on .super-password-protection input.agpw-input::placeholder{color:#737373!important}" +
    "html.agpw-c.agpw-on .super-password-protection .agpw-btn{background:#fff!important;color:#111!important}" +
    "@media (hover:hover){html.agpw-c.agpw-on .super-password-protection .agpw-btn:hover{background:#ededed!important}}" +
    "html.agpw-c.agpw-on .super-password-protection .agpw-links .agpw-note{width:100%;color:#8c8c8c;margin-bottom:4px}" +
    "html.agpw-c.agpw-on .super-password-protection .agpw-mail{background:#fff;color:#111!important}" +
    "html.agpw-c.agpw-on .super-password-protection .agpw-ghost{color:#fff!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}" +
    "@media (hover:hover){html.agpw-c.agpw-on .super-password-protection .agpw-mail:hover{background:#ededed}html.agpw-c.agpw-on .super-password-protection .agpw-ghost:hover{box-shadow:inset 0 0 0 1px #fff}}";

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
    if (/[?&]pwdbg\b/.test(location.search)) {
      /* debug: the tab title carries the wrapper's tag tree and the input's computed box, read by preview tools */
      var desc = function (n, dpt) { if (n.nodeType !== 1 || dpt > 6) return ""; var s = n.tagName.toLowerCase() + (n.className && typeof n.className === "string" ? "." + n.className.trim().split(/\s+/).join(".") : "");
        var cs = getComputedStyle(n); if (/^(input|form|button|div|label)$/.test(n.tagName.toLowerCase())) s += "{" + cs.position + "," + cs.borderTopWidth + " " + cs.borderTopStyle + "," + cs.backgroundColor + "}";
        var kids = [].map.call(n.children, function (c) { return desc(c, dpt + 1); }).filter(Boolean); return s + (kids.length ? "[" + kids.join(" ") + "]" : ""); };
      setInterval(function () { var old = document.querySelector(".agpw-dbg"); old && old.remove(); var er = w.querySelector(".super-password-protection__error"); var pre = el("pre", "agpw-dbg"); pre.textContent = "ERR=" + (er ? JSON.stringify(er.textContent) + " " + getComputedStyle(er).display : "none") + " FIELD=" + (w.querySelector(".super-password-protection__input") || {}).className + " BORDER=" + getComputedStyle(w.querySelector(".super-password-protection__input")).borderTopColor + " ARROW=" + String((w.querySelector(".super-password-protection__input-arrow") || {}).innerHTML).slice(0, 300) + " STATE=" + (w.querySelector(".agpw-field") || {}).className + "\n" + desc(w, 0).replace(/ /g, "\n").slice(0, 3000); pre.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647;max-width:100vw;max-height:100vh;overflow:hidden;background:#ff0;color:#000;font:11px/14px monospace;white-space:pre-wrap;margin:0;padding:6px"; document.body.appendChild(pre); }, 400);
    }
    w.dataset.agpw = V;

    if (!document.getElementById("agpw-style")) {
      var st = el("style"); st.id = "agpw-style"; st.textContent = CSS; document.head.appendChild(st);
    }
    document.documentElement.classList.add("agpw-on", "agpw-" + V);

    var name = caseName(), d = 0;
    function fade(n) { n.classList.add("agpw-in"); n.style.setProperty("--d", d + "ms"); d += 100; return n; }

    var head = el("div", "agpw-head");
    var eye = el("p", "agpw-eye", LOCK + "<span>" + (V === "b" ? "Private case study" : name ? "Private case study · " + name : "Private case study") + "</span>");
    head.appendChild(fade(eye));
    if (V === "b") {
      head.appendChild(fade(el("h1", "agpw-h", name || "Selected work")));
      head.appendChild(fade(el("p", "agpw-sub", LEAD + " " + REST)));
    } else {
      head.appendChild(fade(el("h1", "agpw-h", LEAD + " <span class=\"agpw-rest\">" + REST + "</span>")));
    }
    title.parentNode.insertBefore(head, title);
    /* the field is as wide as the headline's longest line */
    var hh = head.querySelector(".agpw-h");
    var fit = function () {
      var hb = hh.getBoundingClientRect(), mx = 0, tw = document.createTreeWalker(hh, 4), t;
      while ((t = tw.nextNode())) { var r = document.createRange(); r.selectNodeContents(t); [].forEach.call(r.getClientRects(), function (c) { mx = Math.max(mx, c.right - hb.left); }); }
      if (mx) w.style.setProperty("--agpw-w", Math.ceil(mx) + "px");
    };
    fit(); addEventListener("resize", fit);
    document.fonts && document.fonts.ready.then(fit);
    setTimeout(fit, 500);

    /* the field: the closest box that holds the input and the submit button */
    var btn = w.querySelector(".super-password-protection__input-arrow") || w.querySelector("button");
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
    if (V === "a") {
      links.appendChild(el("p", "agpw-note", "Don't have it? <a href=\"mailto:" + MAIL + "\">Email me</a> or write on <a href=\"" + LINKEDIN + "\" target=\"_blank\" rel=\"noopener\">LinkedIn</a>."));
    } else {
      links.appendChild(el("p", "agpw-note", "Don't have it yet?"));
      links.appendChild(el("a", "agpw-b2 agpw-mail", "Email me")).href = "mailto:" + MAIL;
      var li = links.appendChild(el("a", "agpw-b2 agpw-ghost", "LinkedIn ↗"));
      li.href = LINKEDIN; li.target = "_blank"; li.rel = "noopener";
    }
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
    if (!document.querySelector(".super-password-protection")) document.documentElement.classList.remove("agpw-on", "agpw-a", "agpw-b", "agpw-c");
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
