/* CLOSINGS · one dark closing everywhere (LIVE 20 Dec 2026, Albert)
   Every dark closing = headline + line under it + Email me (copy) · LinkedIn, same text styles, centred on desktop and left-aligned on phones.
   Home and About keep their own headline. Cases show one of the pairs from the Notion page
   /components/case-closings in turn: several cases in one visit show different phrases (shuffled, never the same twice in a row).
   Copy, labels and links live in that Notion page: nothing is typed here.
   /lab keeps its own closing and gets the same buttons.
   ?closing=0 shows the old closings in the tab, for comparison. */
(function () {
  "use strict";
  if (window.__agClosing) return;
  window.__agClosing = 1;
  /* LIVE for everyone since 20 Dec 2026 (Albert). ?closing=0 turns it off in the tab (sessionStorage agClosingOff), ?closing=1 back on. */
  var K = "agClosingOff";
  try {
    var q = /[?&]closing=([01])/.exec(location.search);
    if (q) q[1] === "0" ? sessionStorage.setItem(K, "1") : sessionStorage.removeItem(K);
    if (sessionStorage.getItem(K) === "1") return;
  } catch (e) {}

  var SRC = "/components/case-closings", CACHE = "agClosingSrc", LAST = "agClosingLast";
  var de = document.documentElement;
  de.classList.add("ag-cl");
  function onCase() { return /^\/work\//.test(location.pathname); }
  if (onCase()) de.classList.add("ag-cl-wait");

  /* ---------- styles ---------- */
  var W = "html.ag-cl", NOT = ":not(#ag-cl-a):not(#ag-cl-b):not(#ag-cl-c)";
  var HOME_H = "main.page__index" + NOT + " #block-3e80ae07b1dc8051a52ecdd235ab61a9 > strong.portfolio-footer-text";
  var HOME_P = "main.page__index" + NOT + " #block-2ef54b4fc1a74555b9e10a2a175461f3";
  var ABOUT_H = "main.page__about" + NOT + " .notion-root > h1.portfolio-dark-copy";
  var ABOUT_P = "main.page__about" + NOT + " #block-3e90ae07b1dc80a7914cd72daadf67d1";
  var CASE_H = "main.parent-page__work" + NOT + " .notion-root > h1.portfolio-dark-copy";
  var CASE_P = "main.parent-page__work" + NOT + " .notion-root > p.ag-cl-p";
  var C = "main .ag-cl-p";
  var css = [
    /* centred on desktop, left on phones, on every page (Albert, 20 Dec 2026) */
    "@media (min-width:769px){",
    W + " " + HOME_H + "{display:block!important;width:100%!important;max-width:none!important;margin-left:0!important;margin-right:0!important}",
    W + " :is(" + HOME_H + "," + HOME_P + "," + ABOUT_H + "," + ABOUT_P + "," + CASE_H + "," + CASE_P + "),",
    W + " :is(" + HOME_H + "," + HOME_P + "," + ABOUT_H + "," + ABOUT_P + "," + CASE_H + "," + CASE_P + ") *{text-align:center!important;text-wrap:balance}",
    W + " :is(" + HOME_P + "," + ABOUT_P + "," + CASE_P + "){margin-left:0!important;margin-right:0!important;width:100%!important;max-width:none!important}",
    W + " :is(" + HOME_P + "," + ABOUT_P + "," + CASE_P + ") :is(.ht-cta,.at-cta){justify-content:center!important}",
    "}",
    /* one colour for the line under the headline (home .72 white, About #bdbdbd) */
    W + " :is(" + HOME_P + "," + ABOUT_P + "," + CASE_P + "),",
    W + " :is(" + HOME_P + "," + ABOUT_P + "," + CASE_P + ") *:not(.ht-cta):not(.ht-cta *):not(.at-cta):not(.at-cta *){color:var(--on-dark-text,rgba(255,255,255,.72))!important;-webkit-text-fill-color:currentColor}",
    /* case line under the headline = About's (18/28, 32px optical gaps) */
    W + " " + CASE_P + "," + W + " " + CASE_P + " *:not(.at-cta):not(.at-cta *){font-size:var(--type-lead,18px)!important;line-height:var(--type-lead-lh,28px)!important;font-weight:400!important;letter-spacing:normal!important}",
    W + " " + CASE_P + "{margin-top:0!important;padding-top:0!important;padding-bottom:6px!important}",
    "@media (max-width:768px){" + W + " " + CASE_P + "{padding-top:5px!important}}",
    /* rhythm = home (Albert, 20 Dec 2026): 32px optical (--space-6) from the headline's last baseline to the line under it.
       The 64/68 headline box ends 19px under its baseline once the subtitle's cap offset is counted, so padding = 32 - 19. */
    W + " :is(" + ABOUT_H + "," + CASE_H + "){padding-bottom:calc(var(--space-6,32px) - 19px)!important}",
    /* Super's theme (matte.css) adds 10.4px under About's headline, so it was 42px (Albert, 27 Dec 2026) */
    W + " " + ABOUT_H + "{margin-bottom:0!important}",
    /* case module as tall as the home's: same air above the headline and under the buttons (home measured at 1440 and 390) */
    W + " " + CASE_H + "{padding-top:calc(var(--space-8,64px) + var(--space-4,16px))!important}",
    W + " " + CASE_P + "{padding-bottom:calc(var(--space-8,64px) + var(--space-7,48px))!important}",
    "@media (max-width:768px){" + W + " " + CASE_H + "{padding-top:calc(var(--space-8,64px) * 2 + var(--space-6,32px))!important}}",
    /* buttons: same markup as About (site-buttons.css gives them the light, relief and focus) */
    C + " .at-cta{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:24px}",
    C + " .at-split{display:inline-flex;border-radius:8px;overflow:hidden}",
    C + " .at-btn{display:inline-flex!important;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 22px;font-family:inherit!important;font-size:16px!important;font-weight:500!important;line-height:1!important;text-decoration:none!important;border:0;border-bottom:0!important;cursor:pointer;transition-property:background-color,border-color,scale;transition-duration:150ms;transition-timing-function:ease-out;box-sizing:border-box;-webkit-tap-highlight-color:transparent}",
    C + " .at-btn:active{scale:.96}",
    C + " .at-copy{padding:0 16px 0 14px;border-left:1px solid var(--line-strong,rgba(0,0,0,.12))!important}",
    /* 1px transparent border like About/home: site-buttons draws the tonal layers at inset -1px for it (border 0 showed a dark ring) */
    C + " .at-ghost{border:1px solid transparent!important;border-radius:8px!important}",
    C + " .at-toast{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    C + " .at-cta a::after," + C + " .at-cta a::before{content:none!important}",
    C + " .at-cta .at-btn," + C + " .at-cta .at-btn *{font-size:16px!important;line-height:1!important;font-weight:500!important}",
    "main" + NOT + " .ag-cl-p .at-cta a.at-mail,main" + NOT + " .ag-cl-p .at-cta a.at-mail *{color:var(--ink,#111)!important;-webkit-text-fill-color:var(--ink,#111)!important;opacity:1!important}",
    "main" + NOT + " .ag-cl-p .at-cta a.at-ghost{color:var(--on-dark,#fff)!important;-webkit-text-fill-color:var(--on-dark,#fff)!important}",
    C + " .at-split.is-copied .at-copy{display:none!important}",
    C + " .at-split.is-copied .at-mail{flex:1}",
    C + " .at-split .at-mail svg{flex:none}",
    /* the case headline waits for its phrase (never flashes the old one) */
    W + ".ag-cl-wait main.parent-page__work .notion-root > :is(h1,p).portfolio-dark-copy{visibility:hidden!important}"
  ].join("");
  var st = document.createElement("style");
  st.id = "ag-closings";
  st.textContent = css;
  (document.head || de).appendChild(st);

  /* ---------- source (Notion page, cached; refreshed once per tab) ---------- */
  var src = null, loading = null;
  try { src = JSON.parse(localStorage.getItem(CACHE) || "null"); } catch (e) {}
  function parse(html) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    var root = doc.querySelector(".notion-root");
    if (!root) return null;
    var pairs = [], links = {};
    [].forEach.call(root.children, function (el) {
      if (el.matches("h1.notion-heading")) {
        var t = el.textContent.replace(/\s+/g, " ").trim(), s = "";
        for (var n = el.nextElementSibling; n; n = n.nextElementSibling) {
          if (n.matches("h1,h2,h3,.notion-divider")) break;
          if (n.matches("p.notion-text") && n.textContent.trim() && !n.querySelector("a")) { s = n.textContent.replace(/\s+/g, " ").trim(); break; }
        }
        if (t) pairs.push([t, s]);
      }
    });
    [].forEach.call(root.querySelectorAll("p.notion-text a[href]"), function (a) {
      var h = a.getAttribute("href") || "";
      if (/^mailto:/i.test(h)) links.mail = [a.textContent.trim(), decodeURIComponent(h.slice(7).split("?")[0])];
      else if (/linkedin/i.test(h)) links.li = [a.textContent.trim(), h];
    });
    return pairs.length ? { pairs: pairs, links: links } : null;
  }
  function load() {
    if (loading) return loading;
    loading = fetch(SRC, { credentials: "same-origin" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (h) {
      var s = h && parse(h);
      if (s) { src = s; try { localStorage.setItem(CACHE, JSON.stringify(s)); } catch (e) {} }
      return src;
    }).catch(function () { return src; });
    return loading;
  }
  var fresh = false;
  try { fresh = sessionStorage.getItem(CACHE) === "1"; } catch (e) {}
  if (!fresh) load().then(function () { try { sessionStorage.setItem(CACHE, "1"); } catch (e) {} schedule(); });

  /* ---------- build the case closing ---------- */
  var CHECK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  var COPY = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  /* rotation (Albert, 20 Dec 2026): reading several cases in one visit shows the phrases one after another.
     A shuffled deck lives in sessionStorage; each case closing takes the next card; a new deck never
     starts with the phrase just shown. The last phrase is remembered across visits too. */
  function pick(n) {
    var D = "agClosingDeck", last = -1, deck = null;
    try { last = +localStorage.getItem(LAST); deck = JSON.parse(sessionStorage.getItem(D) || "null"); } catch (e) {}
    if (!deck || deck.n !== n || !deck.order.length) {
      var order = [];
      for (var k = 0; k < n; k++) order.push(k);
      for (k = n - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = order[k]; order[k] = order[j]; order[j] = t; }
      if (n > 1 && order[0] === last) order.push(order.shift());
      deck = { n: n, order: order };
    }
    var i = deck.order.shift();
    try { sessionStorage.setItem(D, JSON.stringify(deck)); localStorage.setItem(LAST, i); } catch (e) {}
    return i;
  }
  /* the closing's buttons: Email me + copy, and LinkedIn. One builder for the cases and /lab */
  function buttons(p, label, mail, li) {
    var u = document.createElement("span");
    u.className = "at-cta";
    u.innerHTML = '<span class="at-split"><a class="at-btn at-mail" href="mailto:' + esc(mail) + '">' + esc(label) + '</a><button type="button" class="at-btn at-copy" aria-label="Copy email address" title="Copy ' + esc(mail) + '">' + COPY + '</button></span><a class="at-btn at-ghost" href="' + esc(li[1]) + '" target="_blank" rel="noopener">' + esc(li[0]) + '</a><span class="at-toast" role="status" aria-live="polite"></span>';
    p.appendChild(u);
    var b = u.querySelector(".at-copy"), t = u.querySelector(".at-toast"), sp = u.querySelector(".at-split"), m = u.querySelector(".at-mail");
    function done() {
      if (!sp.classList.contains("is-copied")) {
        sp.style.width = sp.offsetWidth + "px";
        sp.classList.add("is-copied");
        m.innerHTML = CHECK + "<span>Copied</span>";
        t.textContent = "Email copied";
      }
      clearTimeout(b._t);
      b._t = setTimeout(function () { sp.classList.remove("is-copied"); m.textContent = label; sp.style.width = ""; t.textContent = ""; }, 2000);
    }
    function fallback() {
      var a = document.createElement("textarea");
      a.value = mail; a.style.position = "fixed"; a.style.opacity = "0";
      document.body.appendChild(a); a.select();
      try { document.execCommand("copy"); } catch (e) {}
      a.remove(); done();
    }
    b.onclick = function () { navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(mail).then(done, fallback) : fallback(); };
  }
  /* /lab (once /labs) has its own closing (pixels, js/labs.js): only its two links become the shared buttons. Labels and links are the page's own */
  function labs() {
    var a = document.querySelector('main:is(.page__lab,.page__labs) .bg-gray-light p.notion-text a[href^="mailto:"]'), p = a && a.closest("p");
    var l = p && p.querySelector('a[href*="linkedin"]');
    if (!l || p.classList.contains("ag-cl-p")) return;
    var text = function (e) { return e.textContent.replace(/\s+/g, " ").trim(); };
    var label = text(a), mail = decodeURIComponent(a.getAttribute("href").slice(7).split("?")[0]), li = [text(l), l.getAttribute("href")];
    p.classList.add("ag-cl-p");
    p.innerHTML = "";
    buttons(p, label, mail, li);
    nudge();
  }
  function reveal() { de.classList.remove("ag-cl-wait"); }
  function build() {
    /* hydration can rewrite <html> and <head>: put the class and the styles back */
    de.classList.add("ag-cl");
    if (!st.isConnected) (document.head || de).appendChild(st);
    if (!onCase()) { reveal(); labs(); return; }
    var h = document.querySelector("main.parent-page__work .notion-root > h1.portfolio-dark-copy");
    if (!h || h.dataset.agCl) return;
    var p = h.nextElementSibling;
    while (p && !(p.matches("p.notion-text") && p.querySelector("a"))) {
      if (p.matches("h1,h2,h3,.notion-divider") || p.textContent.trim()) { p = null; break; }
      p = p.nextElementSibling;
    }
    if (!src) { if (!loading) load().then(schedule); return; }
    var L = src.links || {}, own = p && p.querySelector('a[href^="mailto:"]');
    var mail = L.mail ? L.mail[1] : own ? decodeURIComponent(own.getAttribute("href").slice(7).split("?")[0]) : "";
    if (!p || !mail || !L.li) { h.dataset.agCl = "skip"; reveal(); return; }
    h.dataset.agCl = 1;
    var pair = src.pairs[pick(src.pairs.length)];
    /* site-body finds the case closing by its original Notion text ("Let's create something meaningful…") every time it
       re-measures the dark backdrop: keep that text in the heading, hidden (no box, not read out), or the backdrop stops short */
    var orig = h.textContent;
    h.textContent = pair[0];
    var keep = document.createElement("span");
    keep.hidden = true;
    keep.className = "ag-cl-orig";
    keep.textContent = orig;
    h.appendChild(keep);
    p.classList.add("ag-cl-p");
    p.innerHTML = "";
    if (pair[1]) p.appendChild(document.createTextNode(pair[1]));
    buttons(p, L.mail ? L.mail[0] : "Email me", mail, L.li);
    reveal();
    nudge();
    /* the dark backdrop, the Lego strip and the starry sky measure the closing on resize: tell them whenever it changes size */
    if (window.ResizeObserver) { var ro = new ResizeObserver(nudge); ro.observe(h); ro.observe(p); }
    /* the scroll reveal moves the closing with transforms while it plays, and site-body measures the backdrop with
       getBoundingClientRect: measure again once the reveal has settled (else the backdrop stops short of the strip) */
    settle();
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) settle(); });
      io.observe(p);
    }
    p.addEventListener("transitionend", nudge, true);
    p.parentElement && p.parentElement.addEventListener("transitionend", nudge);
  }
  function settle() { [150, 500, 1000, 1800, 3000].forEach(function (t) { setTimeout(nudge, t); }); }
  var nt = 0;
  function nudge() { clearTimeout(nt); nt = setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 60); }
  /* hydration or another script can rewrite the <html> class list: keep ours on (it holds the closing's spacing) */
  new MutationObserver(function () { if (!de.classList.contains("ag-cl")) { de.classList.add("ag-cl"); nudge(); } }).observe(de, { attributes: true, attributeFilter: ["class"] });
  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; try { build(); } catch (e) { reveal(); console.error("[closings]", e); } });
  }
  function start() {
    if (onCase() && !document.querySelector("main.parent-page__work h1[data-ag-cl]")) de.classList.add("ag-cl-wait");
    schedule();
    setTimeout(reveal, 6000);
  }
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("routeChangeComplete", start);
  addEventListener("popstate", start);
})();
