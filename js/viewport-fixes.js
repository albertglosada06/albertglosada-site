/* VIEWPORT FIXES (9 Dec 2026, viewport audit report in the project files). TEST: nothing changes unless the URL has ?vp=1.
   1. Home Snippets controls, 731-768px: the row (prev, next, bar, Pause/Play) was 2px wider than the screen and the Pause button got clipped.
      Cause: js/home-head.js f() pins the row's left margin to the project list above (34px once that list stops at 700px), while the CSS
      kept the row (and the cards) at 100vw - 32px. Up to 768px the row and the cards now take the measured width (--ht-sw), so they line up
      with the list and stay inside the screen. Below ~732px nothing changes (the measured width is already 100vw - 32px).
   2. About story, 600-768px: one column of text ran to ~98 characters per line. Capped at 540px, ~75 characters (phones are already narrower).
   3. External links marked " ↗": the space before the arrow becomes a no-break space, so the arrow never starts a line on its own.
      Only the character changes; the text stays in Notion. */
(function(){
  if (!/[?&]vp=1/.test(location.search)) return;
  var css = "@media (max-width:768px){main.page__index .ht-snips .ht-ctl.ht-ctl{width:var(--ht-sw)!important}main.page__index .ht-snips .ht-sn.ht-sn{width:var(--ht-sw)!important}}" +
            "@media (max-width:768px){main.page__about .at-rb .at-t{max-width:540px!important}}";
  var s = document.createElement("style"); s.id = "ag-vp-fixes"; s.textContent = css; document.head.appendChild(s);
  document.documentElement.classList.add("ag-vp");

  var re = /[ \t\n]+↗/;
  function glue(){
    var root = document.querySelector(".notion-root"); if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (re.test(n.data)) n.data = n.data.replace(/[ \t\n]+\u2197/g, "\u00a0\u2197");
  }
  // Wait for React hydration (article.notion-root carries a __reactFiber key), or React #418 wipes the change. Give up after 4 s.
  var t0 = Date.now(), raf = 0;
  function hydrated(){
    var a = document.querySelector("article.notion-root");
    return a && Object.keys(a).some(function(k){ return k.indexOf("__reactFiber") === 0; });
  }
  function start(){
    if (!hydrated() && Date.now() - t0 < 4000) return setTimeout(start, 60);
    glue();
    new MutationObserver(function(){ if (!raf) raf = requestAnimationFrame(function(){ raf = 0; glue(); }); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  start();
})();
