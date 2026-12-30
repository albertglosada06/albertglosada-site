/*
 * WIDE LAYOUT (live for everyone, 17 Dec 2026; was the ?wide= test)
 * Albert picked level 2 with a 24px side margin. Defaults below; the test
 * flags still work for comparison: ?wide=0 off (this tab), ?wide=1/3, ?wg=N.
 * --- original notes ---
 * Uses more of the window width on desktop. Inert unless the URL carries ?wide=N
 * (kept for the tab in sessionStorage; ?wide=0 turns it off).
 *   ?wide=1  navbar (and the footer strip, which follows the navbar) span the window
 *            with 32px sides.
 *   ?wide=2  + home project cards, Cabify carousel and Snippets grow to 1440px max
 *            (text columns keep their reading width).
 *   ?wide=3  + those modules reach the same 32px sides as the navbar (no cap);
 *            project cards grow taller with their width.
 *   ?wg=N    side margin in px (default 32), measured to what you see: the logo mark on
 *            the left, the E-mail arrow on the right, the card edges in between.
 * Below 769px nothing changes (phones already use the full width).
 */
(function () {
  try {
    var KEY = "agWideL";
    var m = location.search.match(/[?&]wide=(\d)/);
    if (m) {
      sessionStorage.setItem(KEY, m[1]);
    }
    var saved = sessionStorage.getItem(KEY);
    var level = saved === null ? 2 : +saved;
    if (m && m[1] === "0") level = 0;
    // The navbar rule also lives in the Super site style (first paint, no flash);
    // ?wide=0 switches that one off through this class.
    if (!level) { document.documentElement.classList.add("ag-wide-off"); return; }
    if (level > 3) level = 3;

    var root = document.documentElement;
    root.classList.add("ag-wide", "ag-wide-" + level);

    function setScrollbar() {
      root.style.setProperty("--wt-sb", Math.max(0, innerWidth - root.clientWidth) + "px");
    }
    setScrollbar();

    var wg = location.search.match(/[?&]wg=(\d{1,3})/);
    if (wg) sessionStorage.setItem("agWideM", wg[1]);
    var G = (+(sessionStorage.getItem("agWideM") || 24)) + "px";
    var cap = level === 2 ? "1440px" : "100000px";
    var css =
      ":root{--wt-g:" + G + ";--wt-w:min(" + cap + ",calc(100vw - var(--wt-sb,0px) - 2 * var(--wt-g)))}" +
      // Navbar: content box spans the window. The logo mark sits 4px inside its box
      // and the E-mail arrow ends 14px inside its link (10px padding + the icon's own
      // whitespace), so both are taken off the margin to
      // put what you see exactly at --wt-g. The footer strip
      // (footer-lego.js) measures the navbar links, so it follows.
      "@media (min-width:769px){html body .super-navbar .super-navbar__content{max-width:none!important;width:100%!important;margin:0!important;padding-left:calc(var(--wt-g) - 4px)!important;padding-right:calc(var(--wt-g) - 14px)!important;box-sizing:border-box!important}" +
      // The E-mail arrow carries ~4px of its own whitespace, so its hover pill
      // looked wider on the right. 10px right padding balances it (14px visible
      // on both sides) and keeps the pill 10px from the window edge at 24px.
      "html body .super-navbar .super-navbar__item-list a.super-navbar__item[href^='mailto:']{padding-right:10px!important}}";

    if (level >= 2) {
      // Home modules: the project gallery sets the column (not the Cabify track,
      // which is also a Notion gallery and lays itself out); the Cabify carousel,
      // the company headers and the Snippets carousel measure it in JS.
      css +=
        "@media (min-width:1181px){main.page__index.page__index:not(#ag-w) .notion-collection-gallery:not(.notion-callout *):not(.cc-track){width:var(--wt-w)!important;max-width:none!important;margin-left:calc(50% - var(--wt-w) / 2)!important}}";
    }
    if (level === 3) {
      // Cards keep the 1200px proportions (about 2.67:1) as they grow, capped by
      // the window height so a whole card stays in view.
      css +=
        "@media (min-width:1181px){main.page__index.page__index.page__index:not(#ag-w) .notion-collection-gallery:not(.notion-callout *) > .notion-collection-card.notion-collection-card{height:clamp(460px,min(calc(var(--wt-w) / 2.67),calc((100vh - 64px) * .8)),100000px)!important}}";
    }

    var st = document.createElement("style");
    st.id = "ag-wide";
    st.textContent = css;
    (document.head || root).appendChild(st);

    // Scripts that measure the layout (footer strip, carousels) re-measure on resize.
    function nudge() {
      setScrollbar();
      try { dispatchEvent(new Event("resize")); } catch (e) {}
    }
    [300, 1000, 2500, 5000].forEach(function (t) { setTimeout(nudge, t); });
    addEventListener("resize", setScrollbar);
    // Client-side navigation between pages: measure again.
    var last = location.pathname;
    setInterval(function () {
      if (location.pathname !== last) {
        last = location.pathname;
        [300, 1200].forEach(function (t) { setTimeout(nudge, t); });
      }
    }, 500);
  } catch (e) {}
})();
