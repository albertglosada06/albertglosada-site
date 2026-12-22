/* Site buttons · pointer light (7 Dec 2026). Same as YouTube's hover light: a 100px white radial circle under the pointer,
   blurred 32px, 20% on hover and 35% while pressed. Styles in css/site-buttons.css.
   Event delegation, so it also works on buttons the page scripts build later and on new ones with .ag-btn-dark / .ag-btn-tonal. */
(function () {
  var SEL = 'main a.at-peek, main .notion-text .highlighted-background.bg-gray a.notion-link:not(.portfolio-dark-copy *), .page__about-resume .notion-root > a.notion-file, main .at-btn.at-ghost, main .ht-btn.ht-ghost, .ag-btn-dark, .ag-btn-tonal, .ag-next';
  if (!window.matchMedia || !matchMedia('(hover:hover)').matches) return;
  /* The light trails the pointer a little (14% of the gap per 60 Hz frame) and moves with translate, so it never costs layout.
     It starts right under the pointer when the pointer enters a button. */
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches, cur = null, x = 0, y = 0, tx = 0, ty = 0, raf = 0, last = 0;
  function layer(b) {
    if (b.classList.contains('ag-next')) return b.querySelector('.ag-lt');
    var l = b.querySelector(':scope > .ag-lt');
    if (!l) {
      l = document.createElement('span'); l.className = 'ag-lt'; l.setAttribute('aria-hidden', 'true');
      l.appendChild(document.createElement('i')); b.appendChild(l); b.classList.add('ag-lt-on');
    }
    return l;
  }
  function put() { if (cur) cur.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px'; }
  function step(t) {
    var k = 1 - Math.pow(.86, Math.min(50, t - (last || t - 16)) / 16.7); last = t;
    x += (tx - x) * k; y += (ty - y) * k; put();
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(step) : 0;
  }
  function on(e) {
    var b = e.pointerType !== 'touch' && e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (!b) { cur = null; return; }
    var l = layer(b), i = l && l.firstChild; if (!i) return;
    var r = b.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (cur !== i || still) { cur = i; x = tx; y = ty; put(); return; }
    if (!raf) { last = 0; raf = requestAnimationFrame(step); }
  }
  document.addEventListener('pointerover', on, { passive: true });
  document.addEventListener('pointermove', on, { passive: true });
})();
