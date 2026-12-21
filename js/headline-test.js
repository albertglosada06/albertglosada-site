/* TEST 21 Dec 2026 · home headline with a business beat.
   Only with ?hl=2 (kept for the tab in sessionStorage agHl; ?hl=0 turns it off). Inert without it.
   Swaps the grey line of the hero H2 (Notion text stays as it is):
   "…products that feel simple and earn trust at scale."
   -> "…products that feel simple, earn trust at scale and grow the business."
   "earn trust" is joined with a no-break space so it never splits across lines. */
(function () {
  var q = new URLSearchParams(location.search).get('hl');
  try {
    if (q === '0') sessionStorage.removeItem('agHl');
    else if (q) sessionStorage.setItem('agHl', q);
    q = sessionStorage.getItem('agHl');
  } catch (e) {}
  if (q !== '2') return;

  var FROM = 'feel simple and earn trust at scale.';
  var TO = 'feel simple, earn\u00a0trust at scale and grow the business.';

  function swap() {
    if (location.pathname !== '/') return;
    var h = document.querySelectorAll('main.page__index h2.notion-heading');
    for (var i = 0; i < h.length; i++) {
      var w = document.createTreeWalker(h[i], NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (n.nodeValue.indexOf(FROM) > -1) {
          n.nodeValue = n.nodeValue.replace(FROM, TO);
          window.dispatchEvent(new Event('resize')); // let the hero optical centring re-measure
        }
      }
    }
  }
  // hydration and in-site navigation can put the Notion text back: keep checking
  swap();
  setInterval(swap, 300);
})();
