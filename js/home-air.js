/* HOME OPENING AIR (27 Dec 2026): the space over the avatar and the one under the headline grow and shrink with the height of the window,
   so that "Case studies" always peeks in by the same amount: the edge of the window cuts its title in half. That says there is more
   below, and the title does not compete with the headline (Albert, 27 Dec).
   Before, both were fixed (72 and 155px on desktop), so the taller the window, the more of the section showed.

   - What is left of the window after the navbar, the opening itself (--hero-h) and the peek (--hero-peek) is shared between the two
     spaces. Each gets the same extra over its old size, so the one below stays the larger one.
   - Short windows: the spaces stop at 48 and 96px (64 on phones). Very tall ones: at 384px over the avatar (a full-height window on a 27" monitor still gets the cut), so no hole opens up.
   - 100svh is the window with the phone's browser bars showing: it does not change while they hide, so nothing moves on scroll.
   - --hero-h is the only measured value (the headline takes 3 to 6 lines, and its text comes from Notion). The observer runs before
     the browser paints, and the page is still hidden the first time (html.ht-in), so there is no jump.
   - The empty Notion lines around the opening are not shown: these two spaces replace them.

   Loaded from the HOME head slot, before js/home-head.js: its rules must be there before that file shows the page.
   ?air=0 turns it off for the tab. */
(function () {
  try {
    var q = new URLSearchParams(location.search).get("air");
    if (q !== null) sessionStorage.setItem("agAir", q);
    if (sessionStorage.getItem("agAir") === "0") return;
  } catch (e) {}

  var AVATAR = "block-078d72efc8224635bce3a9cdd47ac18a", HEADLINE = "block-3be53098a03d47b7bfe495605a39dfd5", CASES = "block-18b4d7c81f4947f89b58ae2380662954";
  var root = "main.page__index:not(#ag-a):not(#ag-b):not(#ag-c) .notion-root", line = " > .notion-text:empty";
  var style = document.createElement("style");
  style.id = "ag-home-air";
  style.textContent =
    // --hero-peek: the air over the title of the section, and half its line. --air-0 and --air-1: the old spaces. --hero-under: the part of the lower one that other rules draw (gallery margin and grey band).
    root + "{--hero-nav:52px;--hero-h:378px;--air-0:72px;--air-1:155px;--air-1-min:calc(var(--space-7,48px)*2);--hero-under:121px;" +
      "--hero-peek:calc(80px + var(--type-title-2-lh,50px)/2);" +
      "--air-x:calc((100vh - var(--hero-nav) - var(--hero-h) - var(--hero-peek) - var(--air-0) - var(--air-1))/2);" +
      "--air-top:clamp(var(--space-7,48px),calc(var(--air-0) + var(--air-x)),calc(var(--space-8,64px)*6));" +
      "--air-bottom:clamp(var(--air-1-min),calc(var(--air-1) + var(--air-x)),calc(var(--space-8,64px)*6 + var(--air-1) - var(--air-0)))}" +
    "@supports (height:100svh){" + root + "{--air-x:calc((100svh - var(--hero-nav) - var(--hero-h) - var(--hero-peek) - var(--air-0) - var(--air-1))/2)}}" +
    "@media (max-width:768px){" + root + "{--hero-nav:48px;--air-1:107px;--air-1-min:var(--space-8,64px);--hero-under:73px;" +
      "--hero-peek:calc(48px + 38px/2)}}" +
    root + line + ":has(~ #" + AVATAR + ")," + root + " > #" + HEADLINE + " ~ .notion-text:empty:has(~ #" + CASES + "){display:none!important}" +
    root + " > #" + AVATAR + "{margin-top:var(--air-top)!important}" +
    root + " > #" + HEADLINE + "{margin-bottom:calc(var(--air-bottom) - var(--hero-under))!important}";
  document.head.appendChild(style);

  var seen = null;
  function watch() {
    var a = document.getElementById(AVATAR), h = document.getElementById(HEADLINE);
    if (!a || !h || h === seen || !a.closest("main.page__index")) return;
    seen = h;
    // offset*: the reveals move these blocks with transforms, which would spoil a getBoundingClientRect
    var opening = h.parentNode, last = 0;
    var size = new ResizeObserver(function () {
      if (!h.offsetHeight) return;
      var tall = Math.round(h.offsetTop + h.offsetHeight - (parseFloat(getComputedStyle(h).paddingBottom) || 0) - a.offsetTop);
      // offset* are whole numbers: one pixel is rounding, and following it would move the spaces back and forth
      if (Math.abs(tall - last) > 1) opening.style.setProperty("--hero-h", (last = tall) + "px");
    });
    // The article too: the portrait and the margins between them can settle after the headline has its final size.
    [a, h, opening].forEach(function (e) { size.observe(e); });
  }
  watch();
  new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true }); // also after coming back from another page
})();
