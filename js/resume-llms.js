/* Resume (/about/resume) · "For AI agents" button next to "Download PDF" (14 Dec 2026, TEST behind ?llms=1).
   The button is a Notion text block on the Resume page whose link points to /llms.txt (the label lives in Notion).
   The site style hides that block until this script marks the page (html.ag-llms), so nothing shows while testing.
   Then both buttons sit side by side at the bottom, as a pair centred on the page: Download PDF (black) left, AI agents (white) right.
   ?llms=1 turns the test on for this tab (sessionStorage agLlms), ?llms=0 turns it off. */
(function () {
  try {
    var q = new URLSearchParams(location.search).get('llms');
    if (q === '1') sessionStorage.setItem('agLlms', '1');
    if (q === '0') sessionStorage.removeItem('agLlms');
    if (sessionStorage.getItem('agLlms') !== '1') return;
    document.documentElement.classList.add('ag-llms');
    if (document.getElementById('ag-llms-css')) return;

    var P = 'html.ag-llms body .page__about-resume.page__about-resume .notion-root';
    var BOX = P + '>.notion-text:has(a[href*="llms.txt"]):not(#x):not(#y):not(#z)';
    var LINK = BOX + ' a[href*="llms.txt"]';
    var PDF = P + '>a.notion-file.notion-file:not(#x):not(#y):not(#z)';
    var css = [
      // the white button: same size and type as Download PDF (44px, 16/20 500, 8px corners), white with the pill's floating shadow
      BOX + '{display:block!important;position:fixed!important;z-index:50!important;left:calc(50% + 4px)!important;right:auto!important;bottom:calc(24px + env(safe-area-inset-bottom))!important;transform:none!important;margin:0!important;padding:0!important;width:auto!important;min-height:0!important;text-align:center!important}',
      BOX + ' .notion-text__content{display:block!important;padding:0!important;margin:0!important}',
      LINK + ',' + LINK + ' *{font-size:16px!important;line-height:20px!important;font-weight:500!important;letter-spacing:0!important;color:#0f0f0f!important;text-decoration:none!important;border:0!important}',
      LINK + '{display:inline-flex!important;align-items:center;justify-content:center;height:44px;padding:0 22px!important;border-radius:8px!important;background:#fff!important;white-space:nowrap;box-shadow:0 0 0 .5px rgba(0,0,0,.08),0 6px 20px rgba(0,0,0,.12),0 1px 3px rgba(0,0,0,.08)!important;transition:background-color .15s ease}',
      '@media (hover:hover){' + LINK + ':hover{background:#f1f1f1!important}}',
      LINK + ':focus-visible{outline:2px solid #0f0f0f!important;outline-offset:2px}',
      // Download PDF moves left of the centre line
      PDF + '{left:auto!important;right:calc(50% + 4px)!important;transform:none!important}',
      // phones: the two share the full-width bar, half each
      '@media (max-width:768px){' +
        BOX + '{left:calc(50% + 4px)!important;right:16px!important;bottom:max(12px, env(safe-area-inset-bottom))!important}' +
        LINK + '{display:flex!important;width:100%;padding:0 12px!important}' +
        PDF + '{left:16px!important;right:calc(50% + 4px)!important;padding:0 12px!important}' +
      '}',
      '@media print{' + BOX + '{display:none!important}}'
    ].join('\n');
    var s = document.createElement('style');
    s.id = 'ag-llms-css';
    s.textContent = css;
    document.head.appendChild(s);
  } catch (e) {}
})();
