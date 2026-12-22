/* RESUME MODAL (13 Dec 2026, live for everyone 15 Dec 2026). ?resume=0 turns it off in this tab (links go to the page again).
   Any link to /about/resume (navbar, phone menu, the About "View resume" button) opens the resume as a sheet in a modal
   over a blurred page, instead of navigating. The content and the page style are read from /about/resume itself
   (Notion + that page's style slot), so nothing is copied here: the style is re-scoped from .page__about-resume to .agr-page.
   From the About button, the small skeleton sheet grows into the real sheet; from anywhere else the sheet rises from below.
   Close: X (top right), Esc, or a click on the blurred background. The "Download PDF" pill stays where the page has it. */
(function () {
  var ME = document.currentScript && document.currentScript.src;
  try {
    var q = location.search, K = "agResume";
    var m0 = /[?&]resume=([01])\b/.exec(q);
    if (m0) sessionStorage.setItem(K, m0[1]);
    if (sessionStorage.getItem(K) === "0") return;
  } catch (e) {}

  var PATH = "/about/resume";
  /* opening style: "card" (default: the small sheet grows) or "fold" (?ranim=fold: the sheet arrives folded in half and unfolds downwards) */
  var ANIM = "card";
  try {
    var am = /[?&]ranim=(card|fold)\b/.exec(location.search);
    if (am) sessionStorage.setItem("agrAnim", am[1]);
    ANIM = sessionStorage.getItem("agrAnim") || "card";
  } catch (e) {}
  /* ?rhead=1: a bar (name + "Resume" + close) slides in once the sheet's own header has scrolled away (?rhead=0 off) */
  var HEAD = false;
  try {
    var hm = /[?&]rhead=([01])\b/.exec(location.search);
    if (hm) sessionStorage.setItem("agrHead", hm[1]);
    HEAD = sessionStorage.getItem("agrHead") === "1";
  } catch (e) {}
  /* Download PDF and "For AI agents" grouped in one floating action bar: on by default (?rbar=0 = the old lone pill) */
  var BAR = true;
  try {
    var bq = /[?&]rbar=([01])\b/.exec(location.search);
    if (bq) sessionStorage.setItem("agrBar", bq[1]);
    BAR = sessionStorage.getItem("agrBar") !== "0";
  } catch (e) {}
  /* phones (<=600px): the sheet fills the screen, edge to edge, instead of floating as a card (?rfull=0 = the card) */
  var FULL = true;
  try {
    var fq = /[?&]rfull=([01])\b/.exec(location.search);
    if (fq) sessionStorage.setItem("agrFull", fq[1]);
    FULL = sessionStorage.getItem("agrFull") !== "0";
  } catch (e) {}
  /* "For humans / For agents" toggle row (17 Dec 2026, default since 18 Dec; ?ai=0 = old floating bar, same flag as the Resume page) on the sheet's margins,
     actions on its right (Download PDF, or Copy + Download for the AI view); no floating bar. The view lives in js/resume-view.js. */
  var AIV = false;
  try {
    var aq = /[?&]ai=([01])\b/.exec(location.search);
    if (aq) { if (aq[1] === "0") sessionStorage.setItem("agAiOff", "1"); else sessionStorage.removeItem("agAiOff"); }
    AIV = sessionStorage.getItem("agAiOff") !== "1" && !!ME;
  } catch (e) {}
  /* ?rthumb=1 test (20 Dec 2026, sessionStorage agrThumb, ?rthumb=0 off): the About "View resume" thumbnail is a real miniature
     of the resume (the same page, laid out at the window width and scaled down), and it shows the view the resume was last
     closed on: the white sheet ("For humans") or the dark file ("For agents"), kept in localStorage (agResumeLast).
     The open and close from the thumbnail carry that same miniature, so the page grows out of it and shrinks back into it. */
  /* ?rthumb=2: the same idea with the drawn skeletons: a white one, or a dark file skeleton after closing on "For agents" */
  /* ?rthumb=3 (21 Dec, ref papero.dev): the skeletons with a light relief, and two blank sheets fanned out behind the thumbnail;
     the top sheet leaves the pile when the resume opens and lands back on it when it closes */
  var THUMB = false, REAL = false, SKEL = false, PILE = false;
  try {
    var tq = /[?&]rthumb=([0123])\b/.exec(location.search);
    if (tq) sessionStorage.setItem("agrThumb", tq[1]);
    /* live for everyone since 22 Dec 2026: the relief skeletons (3) are the default; ?rthumb=0 = the old thumbnail for the tab */
    var tv = sessionStorage.getItem("agrThumb") || "3";
    REAL = tv === "1"; SKEL = tv === "2" || tv === "3"; PILE = tv === "3"; THUMB = REAL || SKEL;
  } catch (e) {}
  var LASTK = "agResumeLast";
  function lastView() { try { return localStorage.getItem(LASTK) === "ai" ? "ai" : "h"; } catch (e) { return "h"; } }
  function saveView(v) { try { localStorage.setItem(LASTK, v); } catch (e) {} }
  var rv = null;
  var viewScript = function () {
    if (window.AGResumeView) return Promise.resolve();
    return new Promise(function (ok) {
      var sc = document.createElement("script");
      sc.src = ME.replace(/resume-modal(\.min)?\.js(\?.*)?$/, "resume-view$1.js");
      sc.onload = sc.onerror = function () { ok(); };
      document.head.appendChild(sc);
    });
  };
  var EASE = "cubic-bezier(.22,1,.36,1)";
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)");
  var data = null, loading = null;
  var bar = null;
  var pageEl = null;
  var dlg, scroller, root, sheet, skel, pill, xbtn, bg, mini = null, origin = null, open = false, busy = false, lastFocus = null;
  /* closing while it is still opening: "rise" is the opening that can be played backwards, "back" says it is going backwards,
     "later" keeps a close asked for in the last moment (the text fading in) */
  var rise = null, back = false, later = false, closing = false;

  var ICON = function (d, vb) {
    return "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (vb || "0 0 24 24") + '"><path d="' + d + '"/></svg>') + "\")";
  };
  /* Material Symbols Rounded "close", weight 600 like every outline icon on the site (vendor/material-symbols/0.49.0/rounded/600/close.svg) */
  var OUTWARD = "M648.35-634.26 274.3-259.65q-12.39 11.82-28.06 11.82-15.67 0-27.5-12.39-12.39-12.39-12.39-28.06 0-15.68 12.39-28.07l374.04-374.04H268.52q-17.27 0-28.72-11.5t-11.45-28.29q0-16.78 11.45-28.1 11.45-11.33 28.72-11.33h420q16.71 0 28.16 11.45T728.13-730v420q0 16.71-11.5 28.16t-28.57 11.45q-17.06 0-28.39-11.45-11.32-11.45-11.32-28.16v-324.26Z"; /* vendor/material-symbols/0.49.0/rounded/600/arrow_outward.svg */
  var CLOSE = "M480-424.43 276.78-221.22q-11.82 11.83-27.78 11.83t-27.78-11.83q-11.83-11.82-11.83-27.78t11.83-27.78L424.43-480 221.22-683.22q-11.83-11.82-11.83-27.78t11.83-27.78q11.82-11.83 27.78-11.83t27.78 11.83L480-535.57l203.22-203.21q11.82-11.83 27.78-11.83t27.78 11.83q11.83 11.82 11.83 27.78t-11.83 27.78L535.57-480l203.21 203.22q11.83 11.82 11.83 27.78t-11.83 27.78q-11.82 11.83-27.78 11.83t-27.78-11.83L480-424.43Z";
  var CHECK = "M9.55 15.15l8.475-8.475q.3-.3.7-.3t.7.3q.3.3.3.713t-.3.712l-9.175 9.2q-.3.3-.7.3t-.7-.3L4.55 13q-.3-.3-.287-.712t.312-.713q.3-.3.713-.3t.712.3l3.55 3.575z";

  var CSS = [
    /* the page behind is NOT locked with overflow:hidden: that adds or removes scrollbar room and the page shifts sideways.
       The dialog's own full-screen scroller takes every wheel and touch and keeps it (overscroll-behavior:contain). */
    "dialog.agr{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden;color:inherit;outline:none}",
    "dialog.agr::backdrop{background:transparent}",
    /* the phone menu closes underneath the sheet without its own animation showing */
    "html.agr-menuhide .super-navbar__menu,html.agr-menuhide .pf-mcta{opacity:0!important;transition:none!important;animation:none!important}",
    /* phones, full mode: one white page from edge to edge, no card, no pile behind; the name sits level with the close button */
    "@media (max-width:600px){.agr-full .agr-page.agr-page:not(#x){padding:0!important;margin:0!important}" +
      ".agr-full .agr-page.agr-page .notion-root.agr-root:not(#x):not(#y){padding:0!important;margin:0!important;max-width:none!important;width:100%!important}" +
      ".agr-full .agr-page.agr-page .agr-root>.agr-sheet.agr-sheet:not(#x):not(#y){margin:0!important;width:100%!important;max-width:none!important;min-height:100dvh!important;box-sizing:border-box!important;border-radius:0!important;box-shadow:none!important;border:0!important;outline:0!important;padding-top:24px!important;padding-bottom:calc(112px + env(safe-area-inset-bottom))!important}" +
      ".agr-full .agr-page .agr-sheet::before,.agr-full .agr-page .agr-sheet::after{display:none!important}}",
    /* lighter veil so more of the page shows through, plus a soft vignette at the edges (?rbg=old = the earlier .72 veil) */
    ".agr-bg{position:fixed;inset:0;background:rgba(245,245,243,.45);box-shadow:inset 0 0 40px 28px rgba(245,245,243,.95);-webkit-backdrop-filter:blur(18px) saturate(1.2);backdrop-filter:blur(18px) saturate(1.2)}",
    ".agr-bgold .agr-bg{background:rgba(245,245,243,.72);box-shadow:none;-webkit-backdrop-filter:blur(18px) saturate(1.05);backdrop-filter:blur(18px) saturate(1.05)}",
    ".agr-scroll{position:absolute;inset:0;overflow-y:scroll;scrollbar-width:none;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}",
    /* room above the sheet for the close button */
    ".agr-page.agr-page .notion-root.agr-root:not(#x):not(#y){padding-top:24px!important;background:transparent!important}",
    "@media (max-width:720px){.agr-page.agr-page .notion-root.agr-root:not(#x):not(#y){padding-top:32px!important;padding-bottom:96px!important}}",
    /* the site gives grey callouts an ivory fill and a centred content column: the sheet is white and the content fills it */
    ".agr-page.agr-page .agr-root>.agr-sheet.agr-sheet:not(#x):not(#y){background:#fff!important;background-color:#fff!important}",
    ".agr-page.agr-page .agr-root>.agr-sheet>.notion-callout__content:not(#x):not(#y){max-width:none!important;width:100%!important;padding:0!important;margin:0!important}",
    /* the paper pile behind the sheet only shows once the sheet has landed */
    ".agr-page .agr-sheet::before,.agr-page .agr-sheet::after{transition:opacity .3s ease-out}",
    /* the stacked sheets behind: hidden and tucked exactly under the sheet while it arrives, then they fade in and fan out to their place */
    ".agr-page .agr-sheet::before,.agr-page .agr-sheet::after{transition:opacity .32s ease-out,transform .6s cubic-bezier(.22,1,.36,1)}",
    ".agr-page .agr-sheet:not(.agr-landed)::before,.agr-page .agr-sheet:not(.agr-landed)::after{opacity:0!important;transform:none!important;transition:opacity .12s ease-in,transform .2s ease-in}",
    "@media (prefers-reduced-motion:reduce){.agr-page .agr-sheet::before,.agr-page .agr-sheet::after{transition:opacity .2s}}",
    ".agr-fold{position:absolute;z-index:4;pointer-events:none}",
    ".agr-flap{position:absolute;left:0;right:0;transform-origin:50% 0;transform-style:preserve-3d;pointer-events:none}",
    ".agr-flap-front,.agr-flap-back{position:absolute;inset:0;overflow:hidden;-webkit-backface-visibility:hidden;backface-visibility:hidden}",
    ".agr-flap-back{transform:rotateX(180deg);background:linear-gradient(#f4f4f2,#fbfbfa);box-shadow:0 0 0 1px var(--line-soft,rgba(0,0,0,.06)),0 18px 40px -16px rgba(0,0,0,.25)}",
    ".agr-flap-shade{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.08))}",
    ".agr-flap-front .agr-sheet::before,.agr-flap-front .agr-sheet::after{display:none!important}",
    ".agr-crease{position:absolute;left:0;right:0;top:0;pointer-events:none;background:linear-gradient(to top,rgba(0,0,0,.14),rgba(0,0,0,0) 45%)}",
    ".agr-ghost{position:fixed;z-index:40;background:#fff;border-radius:2px;overflow:hidden;pointer-events:none;box-shadow:inset 0 0 0 1px var(--line-soft,rgba(0,0,0,.06)),0 2px 6px rgba(0,0,0,.07),0 24px 48px -20px rgba(0,0,0,.14);transform-origin:50% 100%;will-change:left,top,width,height,transform}",
    ".agr-ghost-lines{position:absolute;inset:0}.agr-ghost-lines svg{display:block;width:100%;height:100%}",
    ".agr-x:focus:not(:focus-visible){outline:none}",
    ".agr-skel{position:absolute;left:0;top:0;z-index:5;background:#fff;pointer-events:none;border-radius:2px;overflow:hidden}",
    ".agr-skel svg{display:block;width:100%;height:100%}",
    /* ?ai=1 toggle row: its middle level with the close button (row 20 + 44 + 20 from the top), sheet below it */
    ".agr-page.agr-page .notion-root.agr-root.agr-rv:not(#x):not(#y){padding-top:0!important}",
    ".agr-rv>.ag-rv-row{--ag-rv-pad:20px}",
    "@media (max-width:720px){.agr-rv>.ag-rv-row{--ag-rv-pad:16px}}",
    "@media (max-width:600px){.agr-full .agr-rv>.ag-rv-row:not(#a):not(#b){margin:0!important;padding-left:16px;padding-right:16px;background:#fff}.agr-full .agr-rv>.ag-rv-md:not(#a):not(#b){border-radius:0;box-shadow:none;min-height:100dvh}}",
    "@media (min-width:721px){.agr-rv>.ag-rv-row{--ag-rv-pad:20px}}",
    /* close button */
    /* same family as the site's white controls (home Snippets buttons): white, 1px #e0e0e0 border, no shadow, 8px radius like the 44px site buttons, hover #f5f5f5 */
    ".agr-x{position:fixed;top:16px;right:16px;z-index:60;width:44px;height:44px;padding:0;border:1px solid var(--line-strong,rgba(0,0,0,.12));border-radius:8px;background:#fff;color:#111;cursor:pointer;box-shadow:none;box-sizing:border-box;transition:background-color .15s ease-out,scale .15s ease-out;-webkit-tap-highlight-color:transparent}",
    ".agr-x::before{content:'';position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px 0 0 -10px;background:currentColor;-webkit-mask:" + ICON(CLOSE, "0 -960 960 960") + " center/contain no-repeat;mask:" + ICON(CLOSE, "0 -960 960 960") + " center/contain no-repeat}",
    "@media (hover:hover){.agr-x:hover{background:var(--surface-subtle,#f5f5f3)}}",
    /* action bar (?rbar=1): a white tray holding both buttons; it carries notion-root so the page's Download PDF rules still reach the button */
    ".agr-page .agr-bar.agr-bar:not(#a):not(#b):not(#c):not(#d){position:fixed!important;z-index:50!important;left:50%!important;bottom:calc(24px + env(safe-area-inset-bottom))!important;transform:translateX(-50%)!important;display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;gap:8px!important;grid-template-columns:none!important;width:auto!important;max-width:none!important;margin:0!important;padding:8px!important;border-radius:16px!important;background:#fff!important;box-shadow:var(--shadow-sheet,0 0 0 1px rgba(0,0,0,.05),0 1px 2px rgba(0,0,0,.04),0 4px 8px -2px rgba(0,0,0,.05),0 12px 24px -6px rgba(0,0,0,.08),0 32px 64px -16px rgba(0,0,0,.16))!important;box-sizing:border-box!important;height:auto!important;min-height:0!important;top:auto!important;right:auto!important}",
    ".agr-page .agr-bar.agr-bar > a.notion-file:not(#a):not(#b):not(#c):not(#d){position:relative!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;transform:none!important;margin:0!important;box-shadow:none!important;flex:none;width:auto!important;max-width:none!important;z-index:0!important;isolation:isolate!important}",
    ".agr-page .agr-bar .agr-ai:not(#a):not(#b){position:relative;margin:0;width:auto;flex:none;display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 22px;border-radius:8px;background:var(--surface-sunken,#f0f0f0);color:var(--ink,#111);font-family:inherit;font-size:16px;line-height:20px;font-weight:500;gap:4px;letter-spacing:0;text-decoration:none;white-space:nowrap;border:0;box-sizing:border-box;transition:background-color .15s ease}",
    "@media (hover:hover){.agr-page .agr-bar .agr-ai:not(#a):not(#b):hover{background:#e5e5e5}}",
    /* the Notion label's text arrow sits high: swap it for the site's outward arrow icon (Material Symbols Rounded 600), centred on the x-height */
    ".agr-ai-ic{flex:0 0 16px;width:16px;height:16px;background:currentColor;transform:translateY(1px);-webkit-mask:" + ICON(OUTWARD, "0 -960 960 960") + " center/contain no-repeat;mask:" + ICON(OUTWARD, "0 -960 960 960") + " center/contain no-repeat}",
    ".agr-page .agr-bar .agr-ai:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}",
    "@media (max-width:600px){.agr-page .agr-bar.agr-bar:not(#a):not(#b):not(#c):not(#d){left:0!important;right:0!important;bottom:0!important;transform:none!important;border-radius:0!important;padding:8px 16px calc(8px + env(safe-area-inset-bottom))!important;box-shadow:0 -1px 0 rgba(0,0,0,.06),0 -8px 24px rgba(0,0,0,.06)!important}.agr-page .agr-bar.agr-bar > *:not(#a):not(#b):not(#c):not(#d){flex:1 1 0!important;min-width:0!important;padding-left:12px!important;padding-right:12px!important;justify-content:center!important}}",
    /* scroll header (?rhead=1) */
    ".agr-head{position:fixed;left:0;right:0;top:0;z-index:55;height:64px;display:flex;align-items:center;box-sizing:border-box;background:rgba(255,255,255,.82);-webkit-backdrop-filter:blur(20px) saturate(1.2);backdrop-filter:blur(20px) saturate(1.2);box-shadow:0 1px 0 rgba(0,0,0,.08);opacity:0;transform:translateY(-100%);transition:opacity .2s ease-out,transform .26s cubic-bezier(.22,1,.36,1);pointer-events:none}",
    ".agr.agr-headon .agr-head{opacity:1;transform:none;pointer-events:auto}",
    ".agr-head button{all:unset;cursor:pointer;display:flex;align-items:baseline;gap:8px;font:500 16px/24px inherit;font-family:inherit;color:var(--ink,#111);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:calc(100% - 88px)}",
    ".agr-head button span{font-weight:400;color:var(--muted,#6b6b6b)}",
    ".agr-head button:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px);border-radius:4px}",
    ".agr-x{transition:background-color .15s ease-out,scale .15s ease-out,top .26s cubic-bezier(.22,1,.36,1)}",
    ".agr.agr-headon .agr-x:not(#ag){top:10px}",
    "@media (max-width:720px){.agr-head{height:60px}.agr.agr-headon .agr-x:not(#ag){top:8px}}",
    "@media (prefers-reduced-motion:reduce){.agr-head{transform:none!important;transition:opacity .15s}.agr-x{transition:none}}",
    ".agr-x:active{scale:.96}",
    ".agr-x:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}",
    "@media (min-width:721px){.agr-x{top:20px;right:20px}}",
    /* download pill: the page's own button; on click the arrow drops into the tray, then a check and \"Downloaded\" for a moment */
    ".agr-page.agr-page .notion-root>a.notion-file.agr-go:not(#x)::before{animation:agr-drop .2s cubic-bezier(.55,0,1,.45) forwards}",
    ".agr-page.agr-page .notion-root>a.notion-file.agr-done:not(#x)::before{-webkit-mask-image:" + ICON(CHECK) + ";mask-image:" + ICON(CHECK) + ";animation:agr-pop .32s " + EASE + "}",
    ".agr-page.agr-page .notion-root>a.notion-file.agr-done:not(#x)::after{content:'Downloaded'}",
    "@keyframes agr-drop{to{transform:translateY(7px);opacity:0}}",
    "@keyframes agr-pop{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}",
    "@media (prefers-reduced-motion:reduce){.agr-page.agr-page .notion-root>a.notion-file:not(#x)::before{animation:none!important}}"
  ].join("\n");

  function isResume(a) {
    if (!a || !a.getAttribute || !a.getAttribute("href")) return false;
    try { var u = new URL(a.href, location.href); } catch (e) { return false; }
    return u.origin === location.origin && u.pathname.replace(/\/+$/, "") === PATH;
  }

  function load() {
    if (data) return Promise.resolve(data);
    if (loading) return loading;
    loading = fetch(PATH, { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) throw new Error("resume " + r.status);
      return r.text();
    }).then(function (html) {
      var d = new DOMParser().parseFromString(html, "text/html");
      var art = d.querySelector(".page__about-resume .notion-root") || d.querySelector("article.notion-root");
      var call = art && art.querySelector(".notion-callout");
      if (!call) throw new Error("resume: no sheet");
      var file = art.querySelector("a.notion-file");
      var css = "";
      [].forEach.call(d.querySelectorAll("style"), function (s) {
        var t = s.textContent || "";
        if (t.indexOf("page__about-resume") > -1) css += t + "\n";
      });
      css = css.replace(/\.super-root:has\(\.page__about-resume\)/g, ".agr-nomatch").replace(/\.page__about-resume/g, ".agr-page");
      /* the bar's words come from the Resume page's own title ("Resume • Albert Garcia"), so they stay in Notion */
      var tp = (d.title || "").split(/\s+[•|·–-]\s+/);
      /* "For AI agents": a Notion text block on the Resume page linking to /llms.txt (label in Notion) */
      var ai = art.querySelector('.notion-text a[href*="llms.txt"]');
      data = { purple: art.querySelector(".notion-callout.bg-purple-light"), ai: ai ? { href: ai.getAttribute("href"), text: ai.textContent.trim() } : null, call: call, file: file, css: css, label: tp.length > 1 ? tp[0] : "Resume", name: tp.length > 1 ? tp[tp.length - 1] : "" };
      /* the Download PDF look (YouTube-style dark button, 44px) lives in the site buttons stylesheet, scoped to the Resume page:
         take those rules from the same file the site loads and re-scope them to the modal */
      if (AIV) { var dv = data; return viewScript().then(function () { return dv; }); }
      var link = document.querySelector('link[rel="stylesheet"][href*="site-buttons"]');
      if (!link || !window.CSSStyleSheet || !CSSStyleSheet.prototype.replaceSync) return data;
      return fetch(link.href).then(function (r) { return r.ok ? r.text() : ""; }).then(function (txt) {
        var sh = new CSSStyleSheet(), out = "";
        try { sh.replaceSync(txt); } catch (e) { return data; }
        [].forEach.call(sh.cssRules, function (r) {
          if (r.cssText.indexOf("page__about-resume") < 0) return;
          if (r.cssRules && r.media) {
            var inner = [].filter.call(r.cssRules, function (x) { return x.cssText.indexOf("page__about-resume") > -1; }).map(function (x) { return x.cssText; }).join("");
            out += "@media " + r.media.mediaText + "{" + inner + "}";
          } else out += r.cssText;
        });
        data.css += "\n" + out.replace(/\.page__about-resume/g, ".agr-page");
        return data;
      }, function () { return data; });
    });
    loading.catch(function () { loading = null; });
    return loading;
  }

  function build() {
    if (dlg) return;
    var st = document.createElement("style");
    st.id = "agr-style";
    st.textContent = data.css + "\n" + CSS;
    document.head.appendChild(st);

    dlg = document.createElement("dialog");
    dlg.className = FULL ? "agr agr-full" : "agr";
    try {
      var bm = /[?&]rbg=(old|new)\b/.exec(location.search);
      if (bm) sessionStorage.setItem("agrBg", bm[1]);
      if (sessionStorage.getItem("agrBg") === "old") dlg.classList.add("agr-bgold");
    } catch (e) {}
    dlg.tabIndex = -1;
    dlg.setAttribute("aria-label", "Resume");
    bg = document.createElement("div");
    bg.className = "agr-bg";
    scroller = document.createElement("div");
    scroller.className = "agr-scroll";
    var page = document.createElement("div");
    page.className = "super-content agr-page parent-page__about";
    pageEl = page;
    root = document.createElement("div");
    root.className = "notion-root agr-root";
    var rcfg = AIV && window.AGResumeView && AGResumeView.readConfig(data.purple);
    if (data.file && !rcfg) {
      pill = document.importNode(data.file, true);
      pill.removeAttribute("id");
      pill.setAttribute("aria-label", "Download PDF");
      if (BAR) {
        bar = document.createElement("div");
        bar.className = "notion-root agr-bar";
        bar.setAttribute("role", "group");
        bar.setAttribute("aria-label", "Resume actions");
        bar.appendChild(pill);
        var aiD = data.ai;
        var ai = aiD && document.createElement("a");
        if (ai) {
        ai.className = "agr-ai ag-btn-light";
        ai.href = aiD.href;
        ai.target = "_blank";
        ai.rel = "noopener";
        var lbl = aiD.text.replace(/\s*[\u2197\u2192\u279A\u2934]\s*$/, "");
        ai.textContent = lbl;
        if (lbl !== aiD.text) { var ic = document.createElement("span"); ic.className = "agr-ai-ic"; ic.setAttribute("aria-hidden", "true"); ai.appendChild(ic); }
        bar.appendChild(ai);
        }
        page.appendChild(bar);
      } else root.appendChild(pill);
    }
    sheet = document.importNode(data.call, true);
    sheet.classList.add("agr-sheet");
    root.appendChild(sheet);
    page.appendChild(root);
    scroller.appendChild(page);
    xbtn = document.createElement("button");
    xbtn.type = "button";
    xbtn.className = "agr-x";
    xbtn.setAttribute("aria-label", "Close resume");
    dlg.appendChild(bg);
    dlg.appendChild(scroller);
    dlg.appendChild(xbtn);
    if (HEAD) buildHead();
    document.body.appendChild(dlg);
    if (rcfg) {
      root.classList.add("agr-rv");
      rv = AGResumeView.mount({
        root: root, sheet: sheet, cfg: rcfg, scroller: scroller, top: 0, xbtn: xbtn,
        src: data.ai ? new URL(data.ai.href, location.href).href : "https://raw.githubusercontent.com/albertglosada06/albertglosada-site/main/llms.txt",
        pdf: data.file ? { href: new URL(data.file.getAttribute("href"), location.href).href } : null
      });
      bar = rv.row; /* fades in and out with the rest of the chrome */
    }

    xbtn.addEventListener("click", close);
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    scroller.addEventListener("click", function (e) {
      if (!sheet.contains(e.target) && !(pill && pill.contains(e.target)) && !(bar && bar.contains(e.target)) && !(rv && rv.contains(e.target))) close();
    });
    if (pill && window.matchMedia && matchMedia("(hover:hover)").matches) {
      /* pointer light, as js/site-buttons.js does for the page's own button */
      var lt = function (e) {
        var l = pill.querySelector(":scope > .ag-lt");
        if (!l) { l = document.createElement("span"); l.className = "ag-lt"; l.setAttribute("aria-hidden", "true"); l.appendChild(document.createElement("i")); pill.appendChild(l); pill.classList.add("ag-lt-on"); }
        var r = pill.getBoundingClientRect();
        l.firstChild.style.translate = (e.clientX - r.left) + "px " + (e.clientY - r.top) + "px";
      };
      pill.addEventListener("pointerover", lt, { passive: true });
      pill.addEventListener("pointermove", lt, { passive: true });
    }
    if (pill) pill.addEventListener("click", function () {
      if (pill.classList.contains("agr-go") || pill.classList.contains("agr-done")) return;
      var rm = RM.matches;
      pill.classList.add("agr-go");
      setTimeout(function () {
        pill.classList.remove("agr-go");
        pill.classList.add("agr-done");
        setTimeout(function () { pill.classList.remove("agr-done"); }, 1600);
      }, rm ? 0 : 200);
    });
  }

  var head = null, headRow = null;
  function buildHead() {
    head = document.createElement("div");
    head.className = "agr-head";
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Back to the top of the resume");
    b.textContent = data.name || "";
    var sp = document.createElement("span");
    sp.textContent = data.label;
    b.appendChild(sp);
    head.appendChild(b);
    dlg.insertBefore(head, xbtn);
    b.addEventListener("click", function () { scroller.scrollTo({ top: 0, behavior: RM.matches ? "auto" : "smooth" }); });
    /* the bar shows once the sheet's first row (name, title, contact) has gone under it */
    headRow = sheet.querySelector(".notion-callout__content > *") || sheet;
    var tick = false;
    var check = function () {
      tick = false;
      var h = head.offsetHeight || 64, on = headRow.getBoundingClientRect().bottom < h;
      dlg.classList.toggle("agr-headon", on);
      head.setAttribute("aria-hidden", on ? "false" : "true");
      b.tabIndex = on ? 0 : -1;
      /* title lines up with the sheet's text column */
      var c = sheet.querySelector(".notion-callout__content") || sheet, cl = c.getBoundingClientRect().left + parseFloat(getComputedStyle(c).paddingLeft || 0);
      head.style.paddingLeft = Math.max(16, Math.round(cl)) + "px";
    };
    scroller.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(check); } }, { passive: true });
    window.addEventListener("resize", function () { if (open) check(); });
    head._check = check;
    check();
  }

  function fade(el, from, to, ms, delay) {
    return el.animate([from, to], { duration: ms, delay: delay || 0, easing: EASE, fill: "backwards" });
  }

  function showChrome(rm, pillDelay, bgLate) {
    /* from the navbar the page stays sharp while the small sheet leaves the word; the blur comes in as it grows (the close, played backwards) */
    fade(bg, { opacity: 0 }, { opacity: 1 }, rm ? 150 : bgLate ? 460 : 320, rm ? 0 : bgLate ? 200 : 0);
    fade(xbtn, { opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }, rm ? 150 : 260, rm ? 0 : 220);
    if (bar || pill) fade(bar || pill, { opacity: 0 }, { opacity: 1 }, rm ? 150 : 240, rm ? 0 : (pillDelay || 300));
  }

  /* where the sheet is on screen, cut to what is visible (the card only needs to cover that) */
  function sheetBox() {
    /* ?ai=1 test: on the agents view the dark file stands where the sheet was, so the move starts from it */
    var S = (rv && root.classList.contains("ag-rv-ai") ? rv.md : sheet).getBoundingClientRect();
    var h = Math.min(S.height, Math.max(120, window.innerHeight - S.top));
    /* ?ai=1 test: scrolled down, the card starts from the part of the sheet on screen (it used to fall back to a fade) */
    if (AIV && S.top < 0) { var t = 0; return { l: S.left, t: t, w: S.width, h: Math.max(120, Math.min(S.bottom, window.innerHeight) - t) }; }
    return { l: S.left, t: S.top, w: S.width, h: h };
  }
  /* the small sheet in the button, unrotated size around its centre */
  /* About thumbnail <-> sheet: open and close are the same move played both ways: same 600ms, an ease-in-out that is
     symmetric (so backwards it looks the same), the lines leave in the first 140ms / come back in the last 140ms,
     the text fades out in 200ms before the close / in 200ms after the open */
  var MINI_EASE = "cubic-bezier(.65,0,.35,1)", SK_MS = 140, TXT_MS = 200;
  var SH_BIG = "inset 0 0 0 1px rgba(0,0,0,.05),0 2px 6px rgba(0,0,0,.07),0 24px 48px -20px rgba(0,0,0,.14)";
  /* the About thumbnail's own shadow, layer for layer (the ring is INSET, as on the thumbnail: an outside ring made the card land 1px bigger all round) */
  var SH_MINI = "inset 0 0 0 1px rgba(48,44,32,.12),0 1px 2px rgba(0,0,0,.10),0 6px 14px rgba(0,0,0,.12)";
  /* ?rthumb=1, agents view: the dark thumbnail's edge, same layers so the card can blend into it */
  /* how the dark thumbnail stands apart from the black button (Albert, 21 Dec): ?rdk=a graphite (lighter card), b white paper edge,
     c (default) a 2px cut-out ring in the band colour; sessionStorage agrDk */
  var DK = "c";
  try { var dq = /[?&]rdk=([abc])\b/.exec(location.search); if (dq) sessionStorage.setItem("agrDk", dq[1]); DK = sessionStorage.getItem("agrDk") || "c"; } catch (e) {}
  var DKBG = PILE ? "#3a3a3a" : DK === "a" ? "#2e2e2e" : "#1c1c1c";
  var DKRING = DK === "a" ? ".3" : DK === "b" ? "0" : ".2";
  var DKOUT = DK === "b" ? "0 0 0 1.5px #fff," : DK === "c" ? "0 0 0 2px #f5f5f3," : "";
  /* ?rthumb=3 relief like papero.dev back sheets: the paper is a touch grey and its edge is lighter (a 1px bevel inside, kept subtle: Albert wanted it more elegant and the grey hid the skeleton),
     with one fine line outside and the usual soft drop; same on the dark sheet */
  var SH_PILE = "inset 0 0 0 1px rgba(255,255,255,.9),0 0 0 .5px rgba(48,44,32,.18),0 1px 2px rgba(0,0,0,.08),0 6px 14px rgba(0,0,0,.10)";
  var SH_PILE_AI = "0 1px 2px rgba(0,0,0,.18),0 6px 14px rgba(0,0,0,.22)";
  var SH_MINI_AI = DKOUT + "inset 0 0 0 1px rgba(255,255,255," + (DK === "b" ? "0" : ".22") + "),0 1px 2px rgba(0,0,0,.18),0 6px 14px rgba(0,0,0,.22)";
  /* the card that lands in the thumbnail ends with the thumbnail's own edge */
  if (PILE) { SH_MINI = SH_PILE; SH_MINI_AI = SH_PILE_AI; }
  function miniBox(m) {
    /* the thumbnail's own layout box (before its rotation): its parent's box + its offsets. Taking the centre of the rotated
       box was ~3px off, because the thumbnail turns around its bottom centre */
    var p = m.offsetParent, w = m.offsetWidth, h = m.offsetHeight;
    if (!p) { var r = m.getBoundingClientRect(); return { l: r.left + r.width / 2 - w / 2, t: r.top + r.height / 2 - h / 2, w: w, h: h }; }
    var pr = p.getBoundingClientRect();
    return { l: pr.left + p.clientLeft + m.offsetLeft, t: pr.top + p.clientTop + m.offsetTop, w: w, h: h };
  }
  function ghost(m, withLines) {
    var g = document.createElement("div");
    g.className = "agr-ghost";
    var svg = withLines !== false && (m.classList && m.classList.contains("agr-mt-ai") && m.querySelector("svg.agr-sk-ai") || m.querySelector("svg"));
    if (svg) {
      var c = svg.cloneNode(true); c.removeAttribute("width"); c.removeAttribute("height");
      var w = document.createElement("div"); w.className = "agr-ghost-lines"; w.appendChild(c); g.appendChild(w);
      /* the thumbnail's drawing does not fill it (it sits inset, ~40x60 in 44x62): place the lines in the same spot, as a share of the card,
         so when the card lands the lines are exactly where the thumbnail's are */
      try {
        var mw = m.offsetWidth, mh = m.offsetHeight, scs = getComputedStyle(svg), sw = parseFloat(scs.width), sh = parseFloat(scs.height);
        if (mw && mh && sw && sh) {
          var mt = getComputedStyle(m).transform, ang = 0;
          if (mt && mt !== "none") { var mv = mt.match(/-?[\d.e]+/g).map(Number); ang = Math.atan2(mv[1], mv[0]); }
          var R1 = svg.getBoundingClientRect(), R2 = m.getBoundingClientRect();
          var ddx = (R1.left + R1.width / 2) - (R2.left + R2.width / 2), ddy = (R1.top + R1.height / 2) - (R2.top + R2.height / 2);
          var ux = ddx * Math.cos(ang) + ddy * Math.sin(ang), uy = -ddx * Math.sin(ang) + ddy * Math.cos(ang);
          w.style.cssText = "inset:auto;left:" + ((mw / 2 + ux - sw / 2) / mw * 100) + "%;top:" + ((mh / 2 + uy - sh / 2) / mh * 100) + "%;width:" + (sw / mw * 100) + "%;height:" + (sh / mh * 100) + "%";
        }
      } catch (e) {}
    }
    dlg.appendChild(g);
    return g;
  }

  /* FOLD: the top half of the sheet is shown as is; the bottom half is a copy on a flap hinged at the middle,
     folded up over the top half (we see its blank back), and it swings down into place */
  function unfold() {
    var R = sheetBox(), half = Math.round(R.h / 2), W = R.w;
    var top = sheet.offsetTop, left = sheet.offsetLeft;
    var cut = "inset(0 0 " + (sheet.offsetHeight - half) + "px 0)";
    sheet.style.clipPath = cut;
    var wrap = document.createElement("div");
    wrap.className = "agr-fold";
    wrap.style.cssText = "left:" + left + "px;top:" + top + "px;width:" + W + "px;height:" + R.h + "px";
    var crease = document.createElement("div");
    crease.className = "agr-crease";
    crease.style.height = half + "px";
    var flap = document.createElement("div");
    flap.className = "agr-flap";
    flap.style.cssText = "top:" + half + "px;height:" + (R.h - half) + "px";
    var front = document.createElement("div");
    front.className = "agr-flap-front";
    var copy = sheet.cloneNode(true);
    copy.classList.remove("agr-landed");
    copy.setAttribute("aria-hidden", "true");
    copy.style.cssText = "position:absolute;left:0;top:" + (-half) + "px;width:" + W + "px;clip-path:none;opacity:1;margin:0";
    front.appendChild(copy);
    var shade = document.createElement("div");
    shade.className = "agr-flap-shade";
    front.appendChild(shade);
    var back = document.createElement("div");
    back.className = "agr-flap-back";
    flap.appendChild(front);
    flap.appendChild(back);
    wrap.appendChild(crease);
    wrap.appendChild(flap);
    root.appendChild(wrap);
    /* 1. the folded sheet rises in  2. the bottom half swings down from the middle crease */
    var rise = [{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "none" }];
    /* the top half stays hidden under the folded flap while it rises (otherwise its text shows through the fading paper) */
    sheet.animate([{ opacity: 0, transform: "translateY(40px)" }, { opacity: 0, offset: .99 }, { opacity: 1, transform: "none" }], { duration: 340, easing: EASE });
    /* opacity on the wrapper would flatten the 3D flap (both faces show), so the wrapper only moves; its faces fade on their own */
    wrap.animate([{ transform: "translateY(40px)" }, { transform: "none" }], { duration: 340, easing: EASE });
    [back, crease].forEach(function (el) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 340, easing: EASE }); });
    var ease = "cubic-bezier(.5,0,.15,1)", ms = 760, d = 240;
    var fold = "perspective(" + Math.round(W * 2.2) + "px) rotateX(";
    flap.style.transform = fold + "180deg)";
    shade.style.opacity = ".45";
    var a = flap.animate([{ transform: fold + "180deg)" }, { transform: fold + "0deg)" }], { duration: ms, delay: d, easing: ease, fill: "backwards" });
    shade.animate([{ opacity: .45 }, { opacity: 0 }], { duration: ms, delay: d, easing: ease, fill: "backwards" });
    crease.animate([{ opacity: .6 }, { opacity: 1, offset: .45 }, { opacity: 0 }], { duration: ms, delay: d, easing: ease, fill: "both" });
    a.finished.then(function () { flap.style.transform = ""; shade.style.opacity = "0"; }, function () {});
    var end = function () { sheet.style.clipPath = ""; wrap.remove(); };
    return a.finished.then(end, end);
  }

  /* phone menu: the modal opens straight from the link inside the open menu; once the sheet covers the screen, the menu is closed
     underneath without being seen (its scroll lock froze the modal on iPhone). The close then shrinks the sheet into the menu icon. */
  var fromMenu = false;
  function menuToggle() { return document.querySelector(".super-navbar__menu-close") || document.querySelector(".super-navbar__menu-open") || document.querySelector(".super-navbar__button"); }
  function hideMenu() {
    if (!document.querySelector(".super-navbar__menu")) return;
    var de = document.documentElement, b = menuToggle(), t0 = Date.now();
    de.classList.add("agr-menuhide");
    if (b) b.click();
    (function wait() {
      if (document.querySelector(".super-navbar__menu") && Date.now() - t0 < 1500) return setTimeout(wait, 50);
      setTimeout(function () { de.classList.remove("agr-menuhide"); }, 100);
    })();
  }

  /* ---- ?rthumb=1: real miniature of the resume ---- */
  var THUMB_CSS =
    /* the drawn skeleton steps aside once the miniature is there; on the agents view the thumbnail is the dark file */
    ".at-peek .at-mini.agr-mt svg{opacity:0}" +
    /* dark on a black button: a light hairline and a lifted grey keep the file apart from the button (Albert: it blended in) */
    ".at-peek .at-mini.agr-mt-ai{background:" + DKBG + ";box-shadow:" + SH_MINI_AI + "}" +
    /* the copy covers the inset ring, so the hairline is drawn again on top (thumbnail and the card that lands in it) */
    ".at-peek .at-mini.agr-mt-ai::after,.agr-ghost.agr-ghost-ai::after{content:'';position:absolute;inset:0;z-index:1;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255," + DKRING + ");pointer-events:none}" +
    ".at-peek .at-mini.agr-mt-ai:not(.agr-sk) svg{opacity:0}" +
    ".at-peek .at-mini.agr-sk svg.agr-sk-ai{position:absolute;inset:0;display:none}.at-peek .at-mini.agr-sk.agr-mt-ai svg{display:none}.at-peek .at-mini.agr-sk.agr-mt-ai svg.agr-sk-ai{display:block}" +
    /* ?rthumb=3 (Albert, 21 Dec, ref papero.dev back sheets): one sheet as today, with relief: a soft gradient, an inner light stroke
       and an outer stroke, so it lifts off the band and the black button (white sheet and dark Markdown sheet alike) */
    ".at-peek .at-mini.agr-pile:not(.agr-mt-ai){background:linear-gradient(#fcfcfb,#f6f6f4);box-shadow:" + SH_PILE + "}" +
    ".at-peek .at-mini.agr-pile.agr-mt-ai{background:linear-gradient(rgba(255,255,255,.145),rgba(255,255,255,.133) 18%,rgba(255,255,255,.106) 36%,rgba(255,255,255,.063) 55%,rgba(255,255,255,.024) 73%,rgba(255,255,255,0) 100%),#333;box-shadow:" + SH_PILE_AI + "}" +
    /* the dark sheet wears the black button's own relief (site-buttons.css: sheen + 0.5px rim light) on a grey base, so it reads as the same family but stands off the button */
    ".at-peek .at-mini.agr-pile.agr-mt-ai::after{display:block;content:'';position:absolute;inset:0;z-index:1;border-radius:inherit;border:.5px solid transparent;box-sizing:border-box;padding:0;box-shadow:none;pointer-events:none;background:linear-gradient(rgba(255,255,255,.14),transparent 35%,transparent 80%,rgba(0,0,0,.5)) border-box;-webkit-mask:linear-gradient(#fff 0 0) padding-box,linear-gradient(#fff 0 0) border-box;-webkit-mask-composite:xor;mask:linear-gradient(#fff 0 0) padding-box exclude,linear-gradient(#fff 0 0) border-box}" +
    /* the skeleton multiplies on the paper, so its pills keep their contrast down to the slightly darker foot of the sheet (Albert) */
    ".at-peek .at-mini.agr-pile:not(.agr-mt-ai) svg{mix-blend-mode:multiply}.agr-ghost .agr-ghost-lines svg{mix-blend-mode:multiply}" +
    ".agr-snap{position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;text-align:left}" +
    ".agr-snap .ag-rv-row,.agr-snap .agr-bar,.agr-snap a.notion-file,.agr-snap .agr-head{display:none!important}" +
    ".agr-snap .agr-sheet::before,.agr-snap .agr-sheet::after{display:none!important}" +
    ".agr-snap .ag-rv-md,.agr-snap .ag-rv-md .bar{position:relative!important;top:auto!important}" +
    ".agr-snap .agr-page.agr-page .notion-root.agr-root:not(#x):not(#y){padding-top:0!important}" +
    ".agr-ghost.agr-ghost-ai{background:#111}" +
    ".at-mini .agr-snap{opacity:1;transition:opacity .24s ease-out}.at-mini .agr-snap.agr-in{opacity:0}" +
    "@media (prefers-reduced-motion:reduce){.at-mini .agr-snap{transition:none}}";
  function thumbStyle() {
    if (document.getElementById("agr-thumb-style")) return;
    var st = document.createElement("style");
    st.id = "agr-thumb-style";
    st.textContent = THUMB_CSS;
    document.head.appendChild(st);
  }
  /* offset of el inside anc, from layout (no rotation, no scale: the thumbnail is turned -6deg) */
  function offIn(el, anc) {
    var x = 0, y = 0;
    while (el && el !== anc) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    return { x: x, y: y };
  }
  /* a copy of the modal's page showing one view, laid out at the window width like the modal (sticky and fixed chrome left out).
     host = where it goes; returns { el, face, ox, oy, w, r (face radius), dark } once it is laid out inside host */
  function snap(view, host) {
    var out = document.createElement("div");
    out.className = "agr-snap " + (dlg ? dlg.className.replace(/\bagr-headon\b/, "") : "agr");
    out.setAttribute("aria-hidden", "true");
    out.inert = true;
    out.style.width = (scroller && scroller.clientWidth || window.innerWidth) + "px";
    var p = pageEl.cloneNode(true);
    [].forEach.call(p.querySelectorAll("[id]"), function (n) { n.removeAttribute("id"); });
    [].forEach.call(p.querySelectorAll("[aria-labelledby],[tabindex]"), function (n) { n.removeAttribute("aria-labelledby"); n.removeAttribute("tabindex"); });
    var r = p.querySelector(".agr-root");
    if (r) r.classList.toggle("ag-rv-ai", view === "ai");
    [].forEach.call(p.querySelectorAll("[style]"), function (n) { n.style.opacity = ""; n.style.visibility = ""; });
    out.appendChild(p);
    host.appendChild(out);
    /* outside the modal the copy sits in the About page, whose rules reach it (its highlighted contact links turn into dark buttons there):
       wherever the copy's look differs from the modal's own page, give it the modal's values */
    if (!dlg.contains(host)) syncLook(pageEl, p);
    var face = view === "ai" && p.querySelector(".ag-rv-md") || p.querySelector(".agr-sheet");
    var o = offIn(face, out);
    return { el: out, face: face, ox: o.x, oy: o.y, w: face.offsetWidth || 1, r: getComputedStyle(face).borderTopLeftRadius, dark: view === "ai" && face.classList.contains("ag-rv-md") };
  }
  var LOOK = ["background-color", "background-image", "color", "box-shadow", "border-top-width", "border-bottom-width", "border-left-width", "border-right-width", "border-radius",
    "padding-top", "padding-right", "padding-bottom", "padding-left", "margin-top", "margin-bottom", "font-size", "font-weight", "line-height", "letter-spacing", "text-decoration-line"];
  function syncLook(a, b) {
    if (!a || !b || a.nodeType !== 1) return;
    var ca = getComputedStyle(a), cb = getComputedStyle(b);
    for (var i = 0; i < LOOK.length; i++) {
      var v = ca.getPropertyValue(LOOK[i]);
      if (v !== cb.getPropertyValue(LOOK[i])) b.style.setProperty(LOOK[i], v, "important");
    }
    var x = a.children, y = b.children;
    for (var j = 0; j < x.length && j < y.length; j++) syncLook(x[j], y[j]);
  }
  function place(sn, box, d) {
    var k = box / sn.w;
    return "scale(" + k + ") translate(" + (-sn.ox) + "px," + (-sn.oy + (d || 0) / k) + "px)";
  }
  /* the About thumbnail shows the view last closed on */
  /* ?rthumb=2: the agents file drawn as a skeleton (file bar, line numbers, mono lines), same 88x124 box as the sheet skeleton */
  var SK_AI = '<svg aria-hidden="true" focusable="false" class="agr-sk-ai" viewBox="0 0 88 124" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="12" r="2.5" fill="#737373"/><rect x="18" y="10" width="26" height="4" rx="2" fill="#b8b8b8"/><rect x="9" y="30" width="4" height="4" rx="2" fill="#5e5e5e"/><rect x="18" y="30" width="22" height="4" rx="2" fill="#b8b8b8"/><rect x="9" y="38" width="4" height="4" rx="2" fill="#5e5e5e"/><rect x="18" y="38" width="58" height="4" rx="2" fill="#787878"/><rect x="9" y="46" width="4" height="4" rx="2" fill="#5e5e5e"/><rect x="18" y="46" width="46" height="4" rx="2" fill="#787878"/><rect x="9" y="58" width="4" height="4" rx="2" fill="#5e5e5e"/><rect x="18" y="58" width="16" height="4" rx="2" fill="#b8b8b8"/><rect x="9" y="66" width="4" height="4" rx="2" fill="#5e5e5e"/><rect x="18" y="66" width="54" height="4" rx="2" fill="#787878"/><rect x="9" y="74" width="4" height="4" rx="2" fill="#5e5e5e"/><rect x="18" y="74" width="60" height="4" rx="2" fill="#787878"/><rect x="9" y="82" width="4" height="4" rx="2" fill="#5e5e5e"/><rect x="18" y="82" width="30" height="4" rx="2" fill="#787878"/><rect x="9" y="94" width="4" height="4" rx="2" fill="#5e5e5e"/><rect x="18" y="94" width="20" height="4" rx="2" fill="#b8b8b8"/><rect x="9" y="102" width="4" height="4" rx="2" fill="#5e5e5e"/><rect x="18" y="102" width="52" height="4" rx="2" fill="#787878"/><rect x="9" y="110" width="4" height="4" rx="2" fill="#5e5e5e"/><rect x="18" y="110" width="40" height="4" rx="2" fill="#787878"/></svg>';
  function skelThumb(m) {
    var ai = lastView() === "ai";
    if (ai && !m.querySelector(".agr-sk-ai")) m.insertAdjacentHTML("beforeend", SK_AI);
    m.classList.toggle("agr-mt-ai", ai);
    m.classList.add("agr-sk");
    if (PILE) m.classList.add("agr-pile");
  }
  var thumbTries = 0;
  function paintThumb() {
    var m = document.querySelector(".at-peek .at-mini");
    if (m && SKEL) return skelThumb(m);
    if (!m || !data || !dlg || !pageEl) return;
    var v = rv ? lastView() : "h";
    m.classList.toggle("agr-mt-ai", v === "ai");
    /* the agents file is read when first shown: make sure it is there before copying it */
    if (v === "ai" && rv && rv.md.querySelector(".code .msg") && thumbTries++ < 20) {
      if (thumbTries === 1) { var was = root.classList.contains("ag-rv-ai") ? "ai" : "h"; rv.set("ai", false); if (was === "h") rv.set("h", false); }
      setTimeout(paintThumb, 250);
      return;
    }
    var old = m.querySelector(".agr-snap"), first = !old && !m.classList.contains("agr-mt");
    var sn = snap(v, m);
    sn.el.style.transform = place(sn, m.offsetWidth || 44);
    if (old) old.remove();
    m.classList.add("agr-mt");
    if (first && !RM.matches) { sn.el.classList.add("agr-in"); void sn.el.offsetWidth; sn.el.classList.remove("agr-in"); }
  }
  /* the ghost card carrying a live copy of the view: same box, timing and ease as the skeleton one */
  function ghostSnap(view) {
    var g = document.createElement("div");
    g.className = "agr-ghost";
    dlg.appendChild(g);
    var sn = snap(view, g);
    if (sn.dark) g.classList.add("agr-ghost-ai");
    g._sn = sn;
    return g;
  }
  function grow(R, m, done) {
    var view = rv && root.classList.contains("ag-rv-ai") ? "ai" : "h";
    var face = view === "ai" ? rv.md : sheet;
    var g = ghostSnap(view), sn = g._sn, from = miniBox(m);
    var d = face.getBoundingClientRect().top - R.t;
    face.style.opacity = "0";
    m.style.visibility = "hidden";
    var ga = g.animate([
      { left: from.l + "px", top: from.t + "px", width: from.w + "px", height: from.h + "px", transform: "rotate(-6deg)", borderRadius: "5px", boxShadow: sn.dark ? SH_MINI_AI : SH_MINI, backgroundColor: sn.dark ? DKBG : "#fff" },
      { left: R.l + "px", top: R.t + "px", width: R.w + "px", height: R.h + "px", transform: "none", borderRadius: sn.r, boxShadow: SH_BIG, backgroundColor: sn.dark ? "#111" : "#fff" }
    ], { duration: 600, easing: MINI_EASE, fill: "forwards" });
    sn.el.animate([{ transform: place(sn, from.w) }, { transform: place(sn, R.w, d) }], { duration: 600, easing: MINI_EASE, fill: "forwards" });
    rise = ga;
    var end = function () {
      rise = null;
      if (back) { g.remove(); face.style.opacity = ""; shut(); return; }
      face.style.opacity = "";
      sheet.classList.add("agr-landed");
      /* the copy and the page are the same picture: the card just goes */
      g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" }).finished.then(function () { g.remove(); done(); }, function () { g.remove(); done(); });
    };
    ga.finished.then(end, function () { g.remove(); face.style.opacity = ""; done(); });
  }
  function shrink(face, m) {
    var view = face === sheet ? "h" : "ai";
    var R = sheetBox(), to = miniBox(m);
    var g = ghostSnap(view), sn = g._sn;
    var d = face.getBoundingClientRect().top - R.t;
    g.style.left = R.l + "px"; g.style.top = R.t + "px"; g.style.width = R.w + "px"; g.style.height = R.h + "px";
    face.style.opacity = "0";
    sn.el.animate([{ transform: place(sn, R.w, d) }, { transform: place(sn, to.w) }], { duration: 600, easing: MINI_EASE, fill: "forwards" });
    var a = g.animate([
      { left: R.l + "px", top: R.t + "px", width: R.w + "px", height: R.h + "px", transform: "none", borderRadius: sn.r, boxShadow: SH_BIG, backgroundColor: sn.dark ? "#111" : "#fff" },
      { left: to.l + "px", top: to.t + "px", width: to.w + "px", height: to.h + "px", transform: "rotate(-6deg)", borderRadius: "5px", boxShadow: sn.dark ? SH_MINI_AI : SH_MINI, backgroundColor: sn.dark ? DKBG : "#fff" }
    ], { duration: 600, easing: MINI_EASE, fill: "forwards" });
    a._g = g;
    a.finished.then(function () { face.style.opacity = ""; }, function () { face.style.opacity = ""; });
    return a;
  }
  if (THUMB) {
    thumbStyle();
    var tStart = function () {
      if (!document.querySelector(".at-peek .at-mini")) return;
      load().then(function () { build(); paintThumb(); }).catch(function () {});
    };
    var tWait = 0;
    (function waitMini() {
      if (document.querySelector(".at-peek .at-mini")) {
        /* dark from the first frame when the agents view was the last one (no white flash) */
        if (SKEL) return skelThumb(document.querySelector(".at-peek .at-mini"));
        if (lastView() === "ai") document.querySelector(".at-peek .at-mini").classList.add("agr-mt-ai");
        return tStart();
      }
      if (tWait++ < 60) setTimeout(waitMini, 250);
    })();
    var rz = 0;
    window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { if (!open) paintThumb(); }, 250); });
  }

  function openModal(fromMini, fromRect, viaMenu) {
    if (open || busy) return;
    load().then(function () {
      build();
      open = busy = true;
      lastFocus = document.activeElement;
      sheet.classList.remove("agr-landed");
      var de = document.documentElement;
      de.classList.add("agr-lock");
      dlg.showModal();
      scroller.scrollTop = 0;
      if (rv) {
        /* ?rthumb=1: from the About thumbnail, open on the view the thumbnail shows */
        rv.set(THUMB && fromMini ? lastView() : "h", false);
        /* the toggle row's middle level with the close button (the page wrapper adds its own top space) */
        rv.row.style.marginTop = "";
        var rr = rv.row.getBoundingClientRect(), xr = xbtn.getBoundingClientRect();
        var dy = (rr.top + rr.bottom) / 2 - (xr.top + xr.bottom) / 2;
        if (Math.abs(dy) > .5) rv.row.style.marginTop = (parseFloat(getComputedStyle(rv.row).marginTop) || 0) - dy + "px";
        rv.layout();
      }
      if (head) { dlg.classList.remove("agr-headon"); head._check(); }
      try { dlg.focus({ preventScroll: true }); } catch (e) { dlg.focus(); }
      var rm = RM.matches;
      /* the growing card is drawn above the page layer the Download pill lives in, so the pill waits until the card has landed */
      mini = fromMini && fromMini.getBoundingClientRect().width ? fromMini : null;
      /* from the navbar (or phone menu) the small sheet starts just under the link that was pressed */
      origin = !mini && fromRect && ANIM === "card" && fromRect.width ? { l: fromRect.left + fromRect.width / 2 - 12, t: fromRect.top + fromRect.height / 2 - 17, w: 24, h: 34 } : null;
      showChrome(rm, ANIM === "card" ? (mini ? 600 : origin ? 640 : 300) : 300, !!origin);
      fromMenu = !!viaMenu;
      var done = function () { rise = null; if (back) { shut(); return; } busy = false; sheet.classList.add("agr-landed"); if (fromMenu) hideMenu(); if (later) { later = false; close(); } };

      if (rm) { fade(sheet, { opacity: 0 }, { opacity: 1 }, 200).finished.then(done, done); return; }

      if (ANIM === "fold") {
        /* the folded sheet (half height) rises in, then opens */
        unfold().then(done, done);
        return;
      }

      if (!mini && !origin) {
        rise = fade(sheet, { opacity: 0, transform: "translateY(56px)" }, { opacity: 1, transform: "none" }, 460);
        rise.finished.then(done, done);
        return;
      }

      /* grow: a plain paper card (no transform scaling, so corners and shadow stay true) lifts out of the button,
         straightens and grows to where the sheet sits; the skeleton lines fade out as it starts; once it lands,
         the real text fades in on the sheet underneath and the card goes away */
      var R = sheetBox();
      if (REAL && mini) return grow(R, mini, done);
      var g = ghost(mini || document.createElement("i"), !!mini);
      /* ?rthumb=2 on the agents view: a dark card from the dark skeleton to the dark file */
      var dk = SKEL && mini && rv && root.classList.contains("ag-rv-ai"), face0 = dk ? rv.md : sheet;
      if (dk) g.classList.add("agr-ghost-ai");
      face0.style.opacity = "0";
      if (mini) mini.style.visibility = "hidden";
      var from = mini ? miniBox(mini) : origin, rot = mini ? "rotate(-6deg)" : "none";
      var ga = g.animate([
        { left: from.l + "px", top: from.t + "px", width: from.w + "px", height: from.h + "px", transform: rot, borderRadius: mini ? "5px" : "3px", boxShadow: dk ? SH_MINI_AI : mini ? SH_MINI : SH_BIG, backgroundColor: dk ? DKBG : "#fff" },
        { left: R.l + "px", top: R.t + "px", width: R.w + "px", height: R.h + "px", transform: "none", borderRadius: dk ? getComputedStyle(face0).borderTopLeftRadius : "2px", boxShadow: SH_BIG, backgroundColor: dk ? "#111" : "#fff" }
      ], { duration: 600, easing: mini ? MINI_EASE : "cubic-bezier(.7,0,.3,1)", fill: "forwards" });
            /* from the navbar the small sheet must be seen leaving the word: fully visible almost at once, and the growth starts slowly (ease-in-out) so it reads small first */
      if (!mini) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90, easing: "ease-out" });
      var sk = g.firstChild;
      /* the lines leave right away, before the card has grown (the close brings them back only in its last moment) */
      if (sk) sk.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SK_MS, easing: "ease-out", fill: "forwards" });
      rise = ga;
      ga.finished.then(function () {
        rise = null;
        if (back) { g.remove(); face0.style.opacity = ""; shut(); return; }
        face0.style.opacity = "";
        sheet.classList.add("agr-landed");
        /* only the text fades in: the white sheet itself is opaque from the first frame, so the stacked sheets behind never show through it */
        var txt = dk ? (rv.md.querySelector(".code") || rv.md) : sheet.querySelector(".notion-callout__content") || sheet;
        var t = txt.animate([{ opacity: 0 }, { opacity: 1 }], { duration: TXT_MS, easing: "ease-out" });
        g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: TXT_MS, fill: "forwards" }).finished.then(function () { g.remove(); });
        t.finished.then(done, done);
      }, function () { g.remove(); face0.style.opacity = ""; done(); });
    }).catch(function () {
      location.href = PATH; /* could not read the resume: just go to the page */
    });
  }

  /* the end of a close that played the opening backwards */
  function shut() {
    back = later = false;
    dlg.close();
    document.documentElement.classList.remove("agr-lock");
    sheet.classList.remove("agr-landed");
    if (mini) mini.style.visibility = "";
    open = busy = false;
    dlg.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  function close() {
    if (open && busy && !back && dlg.open && !closing) {
      if (!rise) { later = true; return; }
      back = true;
      dlg.getAnimations({ subtree: true }).forEach(function (x) {
        if (window.CSSTransition && x instanceof CSSTransition || window.CSSAnimation && x instanceof CSSAnimation) return;
        if (x.playState === "finished" && x !== rise && !x.effect.getComputedTiming().fill.match(/forwards|both/)) return;
        x.reverse();
      });
      return;
    }
    if (!open || busy) return;
    closing = true;
    busy = true;
    var rm = RM.matches, ms = rm ? 150 : 280;
    var finish = function () {
      dlg.close();
      document.documentElement.classList.remove("agr-lock");
      sheet.style.transformOrigin = "";
      if (mini) mini.style.visibility = "";
      open = busy = closing = false;
      if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    };
    sheet.classList.remove("agr-landed");
    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: rm ? ms + 60 : 460, easing: "ease-out", fill: "forwards" });
    xbtn.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" });
    if (head) head.animate([{ opacity: getComputedStyle(head).opacity }, { opacity: 0 }], { duration: 150, fill: "forwards" });
    if (bar || pill) (bar || pill).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" });
    var a;
    if (fromMenu && origin) {
      /* the link it came from is gone with the menu: go back into the menu icon instead */
      var mb = menuToggle(), mr = mb && mb.getBoundingClientRect();
      if (mr && mr.width) origin = { l: mr.left + mr.width / 2 - 12, t: mr.top + mr.height / 2 - 17, w: 24, h: 34 };
    }
    /* ?ai=1 test: on the agents view the same close plays from the dark file (the paper card fades in over it, then folds back) */
    var face = rv && root.classList.contains("ag-rv-ai") ? rv.md : sheet;
    var miniOk = !rm && (AIV || scroller.scrollTop < 400) && ((mini && mini.getBoundingClientRect().width) || origin);
    var shownView = rv && root.classList.contains("ag-rv-ai") ? "ai" : "h";
    if (THUMB) {
      /* the thumbnail takes the view the resume is closed on, before it shows again */
      saveView(shownView);
      var fin0 = finish;
      finish = function () { paintThumb(); fin0(); };
    }
    if (miniOk && REAL && mini) {
      a = shrink(face, mini);
      skel = a._g;
    } else if (miniOk) {
      /* the text fades, the blank card shrinks back into the button (lines come back as it lands) or towards the navbar link (fading out) */
      var R = sheetBox(), to = mini ? miniBox(mini) : origin;
      var g = ghost(mini || document.createElement("i"), !!mini);
      /* ?rthumb=2: closing on the agents view lands in a dark skeleton (the thumbnail turns dark before it shows again) */
      var dk = SKEL && mini && face !== sheet;
      if (SKEL && mini && !dk && mini.classList.contains("agr-mt-ai")) { mini.classList.remove("agr-mt-ai"); g.remove(); g = ghost(mini, true); }
      if (dk) { if (!mini.querySelector(".agr-sk-ai")) mini.insertAdjacentHTML("beforeend", SK_AI); g.remove(); mini.classList.add("agr-mt-ai"); g = ghost(mini, true); g.classList.add("agr-ghost-ai"); }
      var sk = g.firstChild;
      if (sk) sk.style.opacity = "0";
      g.style.left = R.l + "px"; g.style.top = R.t + "px"; g.style.width = R.w + "px"; g.style.height = R.h + "px";
      var lead = mini ? TXT_MS : 120;
      g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: lead, easing: "ease-in" });
      face.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: lead, fill: "forwards" });
      a = g.animate([
        { left: R.l + "px", top: R.t + "px", width: R.w + "px", height: R.h + "px", transform: "none", borderRadius: dk ? getComputedStyle(face).borderTopLeftRadius : "2px", boxShadow: SH_BIG, backgroundColor: dk ? "#111" : "#fff" },
        { left: to.l + "px", top: to.t + "px", width: to.w + "px", height: to.h + "px", transform: mini ? "rotate(-6deg)" : "none", borderRadius: mini ? "5px" : "3px", boxShadow: dk ? SH_MINI_AI : mini ? SH_MINI : SH_BIG, backgroundColor: dk ? DKBG : "#fff" }
      ], { duration: mini ? 600 : 560, delay: lead, easing: mini ? MINI_EASE : "cubic-bezier(.25,.8,.25,1)", fill: "forwards" });
      if (!mini) g.animate([{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: 560, delay: 120, fill: "forwards" });
      if (sk) sk.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SK_MS, delay: lead + 600 - SK_MS, easing: "ease-in", fill: "forwards" });
      skel = g;
    } else {
      a = face.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: rm ? "none" : "translateY(32px)" }], { duration: ms, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
    }
    a.finished.then(function () {
      finish();
      if (skel) { skel.remove(); skel = null; }
      sheet.getAnimations().forEach(function (x) { x.cancel(); });
      [bg, xbtn, pill, head, bar, rv && rv.md].forEach(function (el) { if (el) el.getAnimations().forEach(function (x) { x.cancel(); }); });
    }, finish);
  }

  /* intercept every link to the resume, before the site router sees it */
  /* the site navigates some links before the click (on press): swallow the press on resume links, the click opens the modal */
  ["pointerdown", "mousedown", "touchstart", "pointerup", "mouseup", "touchend"].forEach(function (type) {
    window.addEventListener(type, function (e) {
      var a = e.target && e.target.closest && e.target.closest("a[href]");
      if (!isResume(a) || (dlg && dlg.contains(a))) return;
      e.stopPropagation();
      e.stopImmediatePropagation();
    }, { capture: true, passive: true });
  });
  window.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!isResume(a) || (dlg && dlg.contains(a))) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    var fromMini = a.querySelector(".at-mini") || (a.closest(".at-peek") && a.closest(".at-peek").querySelector(".at-mini"));
    var inMenu = a.closest(".super-navbar__menu");
    var rect = a.getBoundingClientRect();
    if (inMenu) {
      openModal(null, rect, true);
      return;
    }
    openModal(fromMini, fromMini ? null : rect);
  }, true);

  /* the site's phone-menu script blocks touchmove/wheel on the whole document (capture) while the menu's links are in the page,
     which froze the modal on iPhone: inside the open modal, stop those events before they reach document (window capture runs first) */
  ["touchmove", "wheel"].forEach(function (type) {
    window.addEventListener(type, function (e) {
      if (open && dlg && dlg.contains(e.target)) e.stopImmediatePropagation();
    }, { capture: true, passive: true });
  });

  /* read the resume early so the first open is instant */
  var warm = function () { load().catch(function () {}); };
  if ("requestIdleCallback" in window) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1500);
})();
