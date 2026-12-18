/* Resume (/about/resume) · "For AI agents" button next to "Download PDF" (LIVE 15 Dec 2026).
   The button is a Notion text block on the Resume page whose link points to /llms.txt (the label lives in Notion).
   The site style hides that block until this script marks the page (html.ag-llms), so it never flashes in the wrong place.
   Then both buttons sit in one floating action bar (white tray, same as the resume modal's): Download PDF (dark) left, AI agents (light) right.
   Phones (up to 600px): the bar is docked to the bottom edge, full width. */
(function () {
  var ME = document.currentScript && document.currentScript.src;
  try {
    // ?llms=0 leaves the page as it was (for comparing)
    if (new URLSearchParams(location.search).get('llms') === '0') return;
    document.documentElement.classList.add('ag-llms');
    if (document.getElementById('ag-llms-css')) return;

    // FOR HUMANS / FOR AGENTS toggle (see the block at the end): on by default since 18 Dec 2026; ?ai=0 = the old floating bar, remembered per tab (?ai=1 back)
    var aq = new URLSearchParams(location.search).get('ai');
    if (aq === '0') sessionStorage.setItem('agAiOff', '1');
    if (aq === '1') sessionStorage.removeItem('agAiOff');
    var AIV = sessionStorage.getItem('agAiOff') !== '1';
    if (AIV) document.documentElement.classList.add('ag-aiv');

    var P = 'html.ag-llms body .page__about-resume.page__about-resume .notion-root';
    var BOX = P + '>.notion-text:has(a[href*="llms.txt"]):not(#x):not(#y):not(#z)';
    var ALONE = 'html.ag-llms.ag-aiv body .page__about-resume.page__about-resume .notion-root>a.notion-file.notion-file:not(#x):not(#y):not(#z):not(#w)';
    var LINK = BOX + ' a[href*="llms.txt"]';
    var PDF = P + '>a.notion-file.notion-file:not(#x):not(#y):not(#z)';
    var TRAY = 'html.ag-llms body .ag-llms-tray.ag-llms-tray';
    // Same action bar as the resume modal: a white tray (8px padding, 16px corners) holding Download PDF (dark) and For AI agents (light).
    var B = 'calc(32px + env(safe-area-inset-bottom))';            // buttons sit 8px above the tray's bottom edge (tray at 24px)
    var BP = 'calc(8px + env(safe-area-inset-bottom))';               // phones: docked bar, buttons 8px above the bottom edge (plus the safe area)
    var css = [
      TRAY + '{position:fixed;z-index:49;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);height:60px;border-radius:16px;background:#fff;box-shadow:var(--shadow-sheet,0 0 0 1px rgba(0,0,0,.05),0 1px 2px rgba(0,0,0,.04),0 4px 8px -2px rgba(0,0,0,.05),0 12px 24px -6px rgba(0,0,0,.08),0 32px 64px -16px rgba(0,0,0,.16));pointer-events:none}',
      BOX + '{display:block!important;position:fixed!important;z-index:50!important;left:calc(50% + 4px)!important;right:auto!important;bottom:' + B + '!important;transform:none!important;margin:0!important;padding:0!important;width:max-content!important;max-width:none!important;min-height:0!important;text-align:center!important}',
      BOX + ' .notion-text__content{display:block!important;padding:0!important;margin:0!important}',
      LINK + ',' + LINK + ' *{font-size:16px!important;line-height:20px!important;font-weight:500!important;letter-spacing:0!important;color:var(--ink,#111)!important;text-decoration:none!important;border:0!important}',
      LINK + '{display:inline-flex!important;align-items:center;justify-content:center;height:44px;padding:0 22px!important;border-radius:8px!important;background:var(--surface-sunken,#f0f0f0)!important;white-space:nowrap;box-shadow:none!important;transition:background-color .15s ease}',
      '@media (hover:hover){' + LINK + ':hover{background:#e5e5e5!important}}',
      LINK + ':focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111)!important;outline-offset:var(--focus-offset,2px)}',
      PDF + '{left:auto!important;right:calc(50% + 4px)!important;bottom:' + B + '!important;transform:none!important;box-shadow:none!important}',
      // phones (up to 600px): no floating card, a bar docked to the bottom edge, full width, a hairline on top; buttons half each.
      // Tablets and up keep the floating tray (Albert, 15 Dec 2026).
      '@media (max-width:600px){' +
        TRAY + '{left:0;right:0;bottom:0;transform:none;width:auto!important;height:calc(60px + env(safe-area-inset-bottom));border-radius:0;box-shadow:0 -1px 0 rgba(0,0,0,.06),0 -8px 24px rgba(0,0,0,.06)}' +
        BOX + '{left:calc(50% + 4px)!important;right:16px!important;width:auto!important;bottom:' + BP + '!important}' +
        LINK + '{display:flex!important;width:100%;padding:0 12px!important}' +
        PDF + '{left:16px!important;right:calc(50% + 4px)!important;bottom:' + BP + '!important;padding:0 12px!important}' +
      '}',
      'html.ag-llms.ag-aiv ' + BOX.slice(13) + '{display:none!important}',
      ALONE + '{display:none!important}',
      '@media print{' + BOX + ',' + TRAY + '{display:none!important}}'
    ].join('\n');
    var s = document.createElement('style');
    s.id = 'ag-llms-css';
    s.textContent = css;
    document.head.appendChild(s);

    // The tray is drawn behind the two buttons; on wide screens its width follows theirs (labels come from Notion, so widths vary).
    var tray = document.createElement('div');
    tray.className = 'ag-llms-tray';
    tray.setAttribute('aria-hidden', 'true');
    (document.querySelector('.page__about-resume .notion-root') || document.body).appendChild(tray);
    var fit = function () {
      var pdf = document.querySelector('.page__about-resume .notion-root>a.notion-file');
      var ai = document.querySelector('.page__about-resume .notion-root>.notion-text a[href*="llms.txt"]');
      // the grey button joins the site's light button family (css/site-buttons.css .ag-btn-light: wash + rim light, relief shared with the other light buttons)
      if (ai && !ai.classList.contains('ag-btn-light')) ai.classList.add('ag-btn-light');
      var solo = document.documentElement.classList.contains('ag-aiv');
      if (solo || !pdf || !ai) { tray.style.display = 'none'; return; }
      tray.style.display = '';
      if (innerWidth <= 600) { tray.style.width = tray.style.left = tray.style.transform = ''; return; }
      var a = pdf.getBoundingClientRect(), b = ai.getBoundingClientRect();
      var l = Math.min(a.left, b.left);
      // the pair is not symmetric around the centre (labels differ), so the tray hugs the buttons, 8px each side
      tray.style.left = (l - 8) + 'px';
      tray.style.transform = 'none';
      tray.style.width = (Math.max(a.right, b.right) - l + 16) + 'px';
    };
    fit();
    addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    setTimeout(fit, 800);


    /* FOR HUMANS / FOR AGENTS (17 Dec 2026, default since 18 Dec; ?ai=0 off, sessionStorage agAiOff).
       The toggle, the actions and the dark llms.txt view live in js/resume-view.js (shared with the resume modal),
       loaded from the same commit as this file only when the test is on. Texts: purple callout on the Resume page in Notion.
       In this mode the floating action bar is not used: Download PDF sits on the right of the toggle row. */
    if (!AIV) return;
    var root = document.querySelector('.page__about-resume .notion-root');
    var sheet = root && root.querySelector(':scope>.notion-callout:not(.bg-blue-light):not(.bg-purple-light)');
    var off = function () { document.documentElement.classList.remove('ag-aiv'); fit(); };
    var go = function () {
      var cfg = window.AGResumeView && AGResumeView.readConfig(root);
      if (!cfg) return off();
      var pdf = root.querySelector(':scope>a.notion-file');
      var ai = root.querySelector(':scope>.notion-text a[href*="llms.txt"]');
      var nav = document.querySelector('.super-navbar');
      AGResumeView.mount({
        root: root, sheet: sheet, cfg: cfg, remember: true,
        src: ai ? ai.href : 'https://raw.githubusercontent.com/albertglosada06/albertglosada-site/main/llms.txt',
        pdf: pdf ? { href: pdf.href } : null,
        // the row sticks under the navbar when the navbar stays on screen
        top: function () { var p = nav && getComputedStyle(nav).position; return p === 'fixed' || p === 'sticky' ? Math.round(nav.getBoundingClientRect().bottom) : 0; }
      });
    };
    if (!root || !sheet) return off();
    if (window.AGResumeView) return go();
    if (!ME) return off();
    var sc = document.createElement('script');
    sc.src = ME.replace(/resume-llms(\.min)?\.js(\?.*)?$/, 'resume-view$1.js');
    sc.onload = go;
    sc.onerror = off;
    document.head.appendChild(sc);
  } catch (e) {}
})();
