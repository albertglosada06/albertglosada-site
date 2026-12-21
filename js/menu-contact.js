/* MENU CONTACT (21 Dec 2026, Albert): the bottom of the phone/tablet menu lists the contact details written out,
   one row each, hairline between rows, grey label on the left and the value on the right:
     Email     albert.glosada@gmail.com   [copy]
     LinkedIn  in/albertglosada ↗
   The address and the LinkedIn URL come from Notion (Components > Case closings, the same "Buttons" links the
   dark closings use; cached by closings.js in localStorage agClosingSrc). Fallback for the email: the menu's own
   mailto link. With the rows in place, the "E-mail ↗" menu row is hidden (it stays in the DOM: site-head and
   site-menu use it to know the menu is open).
   TEST: only with ?menu=1 (kept for the tab in sessionStorage agMenu; ?menu=0 off). ?menu=2 keeps the E-mail row. */
try {
(function () {
  var KEY = "agMenu", q = new URLSearchParams(location.search).get("menu"), mode = null;
  try {
    if (q === "0") sessionStorage.removeItem(KEY);
    else if (q) sessionStorage.setItem(KEY, q);
    mode = sessionStorage.getItem(KEY);
  } catch (e) { mode = q && q !== "0" ? q : null; }
  if (!mode) return;

  var de = document.documentElement, phone = matchMedia("(max-width:768px)");
  de.classList.add("ag-mc");
  if (mode === "2") de.classList.add("ag-mc-keep");
  /* ?msz=1: section links also bigger, 28/36 like the reference (kept per tab; ?msz=0 off) */
  try {
    var sz = new URLSearchParams(location.search).get("msz");
    if (sz === "0") sessionStorage.removeItem("agMenuSz"); else if (sz) sessionStorage.setItem("agMenuSz", sz);
    if (sessionStorage.getItem("agMenuSz")) de.classList.add("ag-mc-big");
  } catch (e) {}

  var SRC = "/components/case-closings", CACHE = "agClosingSrc";
  /* icons: Material Symbols Rounded 600 (site set, dist/icons.min.css vars), 20px like the menu's close X and in its colour */
  var CHECK = '<i class="ag-mc-i" style="--ag-mc-i:var(--ag-i-check)" aria-hidden="true"></i>';
  var COPY = '<i class="ag-mc-i" style="--ag-mc-i:var(--ag-i-copy)" aria-hidden="true"></i>';

  var css =
    "@media (max-width:768px){" +
    /* section links (Projects, About, Resume) at 500 like the reference (Albert, 21 Dec) */
    "html.ag-mc body .super-navbar__menu .super-navigation-menu__item-title{font-weight:500!important}" +
    "html.ag-mc.ag-mc-big body .super-navbar__menu .super-navigation-menu__item-title{font-size:28px!important;line-height:36px!important;letter-spacing:-0.02em!important}" +
    "html.ag-mc:not(.ag-mc-keep) .super-navbar__menu a.super-navigation-menu__item[href^='mailto:']{display:none!important}" +
    ".ag-mc-box{position:fixed;left:16px;right:16px;bottom:calc(var(--space-5,24px) + env(safe-area-inset-bottom,0px));margin:0;padding:0;list-style:none;font-family:inherit;z-index:1;animation:ag-menu-item 320ms var(--ease-out,cubic-bezier(.22,1,.36,1)) 280ms both}" +
    ".ag-mc-row{display:grid;grid-template-columns:96px minmax(0,1fr) 44px;align-items:center;min-height:52px;border-top:1px solid var(--line,rgba(0,0,0,.1))}" +
    ".ag-mc-k{font-size:16px;line-height:24px;color:var(--muted,#6b6b6b)}" +
    ".ag-mc-v{font-size:16px;line-height:24px;color:rgb(55,53,47);text-decoration:none;min-height:44px;display:flex;align-items:center;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:4px;-webkit-tap-highlight-color:transparent}" +
    /* the old black "Email me" bar rules still style every mailto link in the menu: undo them on ours */
    "html body .super-navbar__menu a.ag-mc-v.ag-mc-mail[href]{position:static!important;inset:auto!important;top:auto!important;right:auto!important;bottom:auto!important;width:auto!important;height:auto!important;min-height:44px!important;display:flex!important;justify-content:flex-start!important;text-align:left!important;padding:0!important;border-radius:4px!important;background:none!important;color:rgb(55,53,47)!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}" +
    ".ag-mc-v>span{overflow:hidden;text-overflow:ellipsis}" +
    ".ag-mc-v .ag-mc-arrow{flex:none;width:16px;height:16px;margin-left:4px;background:currentColor;-webkit-mask:var(--ag-i-arrow-outward) center/contain no-repeat;mask:var(--ag-i-arrow-outward) center/contain no-repeat}" +
    ".ag-mc-i{display:block;width:20px;height:20px;background:currentColor;-webkit-mask:var(--ag-mc-i) center/contain no-repeat;mask:var(--ag-mc-i) center/contain no-repeat}" +
    ".ag-mc-copy{width:44px;height:44px;display:flex;align-items:center;justify-content:center;margin:0;padding:0;border:0;background:none;color:rgb(55,53,47);border-radius:8px;cursor:pointer;-webkit-tap-highlight-color:transparent;justify-self:end;margin-right:-5px}" +
    ".ag-mc-copy:active{background:var(--surface-sunken,#f0f0f0)}" +
    ".ag-mc :is(.ag-mc-v,.ag-mc-copy):focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}" +
    ".ag-mc-box .ag-mc-t{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}" +
    ".super-navbar__menu-wrapper:is(.exit,.exit-active) .ag-mc-box{animation:ag-menu-item-out 150ms var(--ease-in,cubic-bezier(.55,0,1,.45)) both}" +
    "html.agr-menuhide .ag-mc-box{opacity:0!important;animation:none!important}" +
    "}" +
    /* short screens (landscape phones): the rows follow the links instead of sitting on the bottom edge */
    "@media (max-width:768px) and (max-height:500px){.ag-mc-box{position:static;margin:var(--space-5,24px) 16px var(--space-5,24px)}}" +
    /* 320-359px: the full address still fits on one line */
    "@media (max-width:359px){.ag-mc-row{grid-template-columns:72px minmax(0,1fr) 36px}.ag-mc-k,.ag-mc-v,html body .super-navbar__menu a.ag-mc-v.ag-mc-mail[href]{font-size:14px!important}.ag-mc-copy{margin-right:-5px}}" +
    "@media (min-width:541px) and (max-width:768px){.ag-mc-box{left:20px;right:20px}}" +
    "@media (prefers-reduced-motion:reduce){.ag-mc-box{animation:none!important}}";
  var st = document.createElement("style");
  st.id = "ag-mc-css";
  st.textContent = css;
  (document.head || de).appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* contact details: Notion first (closings cache, else fetch the page once), menu mailto as the fallback */
  var data = { mail: "", li: "" };
  function fromCache() {
    try {
      var s = JSON.parse(localStorage.getItem(CACHE) || "null"), L = s && s.links;
      if (L && L.mail) data.mail = L.mail[1];
      if (L && L.li) data.li = L.li[1];
    } catch (e) {}
  }
  fromCache();
  if (!data.li || !data.mail) {
    fetch(SRC, { credentials: "same-origin" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (h) {
      if (!h) return;
      var doc = new DOMParser().parseFromString(h, "text/html");
      [].forEach.call(doc.querySelectorAll(".notion-root p.notion-text a[href], main p a[href]"), function (a) {
        var href = a.getAttribute("href") || "";
        if (/^mailto:/i.test(href)) data.mail = decodeURIComponent(href.slice(7).split("?")[0]);
        else if (/linkedin\.com/i.test(href)) data.li = href;
      });
      sched();
    }).catch(function () {});
  }
  function liLabel(u) {
    var m = /linkedin\.com\/(in\/[^\/?#]+)/i.exec(u);
    return m ? m[1] : "LinkedIn";
  }

  var box = null;
  function build(menu) {
    var own = menu.querySelector('a[href^="mailto:"]');
    var mail = data.mail || (own ? decodeURIComponent(own.getAttribute("href").slice(7).split("?")[0]) : "");
    if (!mail && !data.li) return null;
    var ul = document.createElement("ul");
    ul.className = "ag-mc-box";
    ul.setAttribute("aria-label", "Contact");
    var h = "";
    if (mail) h += '<li class="ag-mc-row"><span class="ag-mc-k">Email</span><a class="ag-mc-v ag-mc-mail" href="mailto:' + esc(mail) + '"><span>' + esc(mail) + '</span></a><button type="button" class="ag-mc-copy" aria-label="Copy email address">' + COPY + "</button></li>";
    if (data.li) h += '<li class="ag-mc-row"><span class="ag-mc-k">LinkedIn</span><a class="ag-mc-v" href="' + esc(data.li) + '" target="_blank" rel="noopener"><span>' + esc(liLabel(data.li)) + '</span><i class="ag-mc-arrow" aria-hidden="true"></i></a><span></span></li>';
    h += '<li class="ag-mc-t" role="status" aria-live="polite"></li>';
    ul.innerHTML = h;
    var btn = ul.querySelector(".ag-mc-copy"), toast = ul.querySelector(".ag-mc-t");
    if (btn) {
      var v = ul.querySelector(".ag-mc-mail > span"), timer;
      var done = function () {
        btn.innerHTML = CHECK; v.textContent = "Copied"; toast.textContent = "Email copied";
        clearTimeout(timer);
        timer = setTimeout(function () { btn.innerHTML = COPY; v.textContent = mail; toast.textContent = ""; }, 1600);
      };
      var fallback = function () {
        var x = document.createElement("textarea"); x.value = mail; x.style.position = "fixed"; x.style.opacity = "0";
        document.body.appendChild(x); x.select(); try { document.execCommand("copy"); } catch (e) {} x.remove(); done();
      };
      btn.addEventListener("click", function () {
        navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(mail).then(done, fallback) : fallback();
      });
    }
    return ul;
  }

  function sync() {
    var menu = phone.matches && document.querySelector(".super-navbar__menu");
    if (!menu) { if (box) { box.remove(); box = null; } return; }
    if (box && box.parentNode === menu) return;
    if (box) box.remove();
    box = build(menu);
    if (box) menu.appendChild(box);
  }
  var pending = 0;
  function sched() { if (!pending) { pending = 1; requestAnimationFrame(function () { pending = 0; sync(); }); } }
  function start() { sync(); new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); addEventListener("resize", sched); }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start, { once: true }) : start();
})();
} catch (e) { console.error("[menu-contact]", e); }
