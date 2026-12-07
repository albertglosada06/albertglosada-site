/* Site buttons · pointer light (7 Dec 2026). Same as YouTube's hover light: a 100px white radial circle under the pointer,
   blurred 32px, 20% on hover and 35% while pressed. Styles in css/site-buttons.css.
   Event delegation, so it also works on buttons the page scripts build later and on new ones with .ag-btn-dark / .ag-btn-tonal. */
(function () {
  var SEL = 'main a.at-peek, main .notion-text .highlighted-background.bg-gray a.notion-link:not(.portfolio-dark-copy *), .page__about-resume .notion-root > a.notion-file, main .at-btn.at-ghost, main .ht-btn.ht-ghost, .ag-btn-dark, .ag-btn-tonal';
  if (!window.matchMedia || !matchMedia('(hover:hover)').matches) return;
  function place(b, e) {
    var l = b.querySelector(':scope > .ag-lt');
    if (!l) {
      l = document.createElement('span'); l.className = 'ag-lt'; l.setAttribute('aria-hidden', 'true');
      l.appendChild(document.createElement('i')); b.appendChild(l); b.classList.add('ag-lt-on');
    }
    var r = b.getBoundingClientRect(), i = l.firstChild;
    i.style.left = (e.clientX - r.left) + 'px'; i.style.top = (e.clientY - r.top) + 'px';
  }
  function on(e) {
    var b = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (b) place(b, e);
  }
  document.addEventListener('pointerover', on, { passive: true });
  document.addEventListener('pointermove', on, { passive: true });
})();
