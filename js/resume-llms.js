/* Resume (/about/resume) · "For AI agents" button next to "Download PDF" (LIVE 15 Dec 2026).
   The button is a Notion text block on the Resume page whose link points to /llms.txt (the label lives in Notion).
   The site style hides that block until this script marks the page (html.ag-llms), so it never flashes in the wrong place.
   Then both buttons sit in one floating action bar (white tray, same as the resume modal's): Download PDF (dark) left, AI agents (light) right.
   Phones (up to 600px): the bar is docked to the bottom edge, full width. */
(function () {
  try {
    // ?llms=0 leaves the page as it was (for comparing)
    if (new URLSearchParams(location.search).get('llms') === '0') return;
    document.documentElement.classList.add('ag-llms');
    if (document.getElementById('ag-llms-css')) return;

    var P = 'html.ag-llms body .page__about-resume.page__about-resume .notion-root';
    var BOX = P + '>.notion-text:has(a[href*="llms.txt"]):not(#x):not(#y):not(#z)';
    var LINK = BOX + ' a[href*="llms.txt"]';
    var PDF = P + '>a.notion-file.notion-file:not(#x):not(#y):not(#z)';
    var TRAY = 'html.ag-llms body .ag-llms-tray.ag-llms-tray';
    // Same action bar as the resume modal: a white tray (8px padding, 16px corners) holding Download PDF (dark) and For AI agents (light).
    var B = 'calc(32px + env(safe-area-inset-bottom))';            // buttons sit 8px above the tray's bottom edge (tray at 24px)
    var BP = 'calc(8px + env(safe-area-inset-bottom))';               // phones: docked bar, buttons 8px above the bottom edge (plus the safe area)
    var css = [
      TRAY + '{position:fixed;z-index:49;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);height:60px;border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.12);pointer-events:none}',
      BOX + '{display:block!important;position:fixed!important;z-index:50!important;left:calc(50% + 4px)!important;right:auto!important;bottom:' + B + '!important;transform:none!important;margin:0!important;padding:0!important;width:max-content!important;max-width:none!important;min-height:0!important;text-align:center!important}',
      BOX + ' .notion-text__content{display:block!important;padding:0!important;margin:0!important}',
      LINK + ',' + LINK + ' *{font-size:16px!important;line-height:20px!important;font-weight:500!important;letter-spacing:0!important;color:#0f0f0f!important;text-decoration:none!important;border:0!important}',
      LINK + '{display:inline-flex!important;align-items:center;justify-content:center;height:44px;padding:0 22px!important;border-radius:8px!important;background:#f1f1f1!important;white-space:nowrap;box-shadow:none!important;transition:background-color .15s ease}',
      '@media (hover:hover){' + LINK + ':hover{background:#e5e5e5!important}}',
      LINK + ':focus-visible{outline:2px solid #0f0f0f!important;outline-offset:2px}',
      PDF + '{left:auto!important;right:calc(50% + 4px)!important;bottom:' + B + '!important;transform:none!important;box-shadow:none!important}',
      // phones (up to 600px): no floating card, a bar docked to the bottom edge, full width, a hairline on top; buttons half each.
      // Tablets and up keep the floating tray (Albert, 15 Dec 2026).
      '@media (max-width:600px){' +
        TRAY + '{left:0;right:0;bottom:0;transform:none;width:auto!important;height:calc(60px + env(safe-area-inset-bottom));border-radius:0;box-shadow:0 -1px 0 rgba(0,0,0,.06),0 -8px 24px rgba(0,0,0,.06)}' +
        BOX + '{left:calc(50% + 4px)!important;right:16px!important;width:auto!important;bottom:' + BP + '!important}' +
        LINK + '{display:flex!important;width:100%;padding:0 12px!important}' +
        PDF + '{left:16px!important;right:calc(50% + 4px)!important;bottom:' + BP + '!important;padding:0 12px!important}' +
      '}',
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
      if (!pdf || !ai) { tray.style.display = 'none'; return; }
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

    /* FEED TO AI (15 Dec 2026, TEST behind ?feed=1, sessionStorage agFeed; ?feed=0 off).
       "For AI agents" opens a small menu: ask ChatGPT, Claude or Perplexity about the résumé, or open llms.txt.
       Everything it says lives in Notion, in a PURPLE callout on the Resume page (hidden on the site by the site style):
         line 1: title (not shown); "Prompt: …" with {llms} where the llms.txt link goes;
         one line per assistant: "Name | https://…{prompt}…"; optional "Open llms.txt" label line: "Link: <label>". */
    var fq = new URLSearchParams(location.search).get('feed');
    if (fq === '1') sessionStorage.setItem('agFeed', '1');
    if (fq === '0') sessionStorage.removeItem('agFeed');
    if (sessionStorage.getItem('agFeed') !== '1') return;

    var readConfig = function () {
      var c = document.querySelector('.page__about-resume .notion-root>.notion-callout.bg-purple-light');
      if (!c) return null;
      // the callout is display:none, so read block by block (innerText has no line breaks without layout)
      var lines = [];
      [].forEach.call(c.querySelectorAll('.notion-text'), function (b) { lines = lines.concat((b.textContent || '').split('\n')); });
      lines = lines.map(function (l) { return l.trim(); }).filter(Boolean);
      var cfg = { prompt: '', items: [], link: '' };
      lines.slice(1).forEach(function (l) {
        var m;
        if ((m = l.match(/^prompt:\s*(.+)$/i))) cfg.prompt = m[1];
        else if ((m = l.match(/^link:\s*(.+)$/i))) cfg.link = m[1];
        else if ((m = l.match(/^(.+?)\s*\|\s*(https:\/\/\S+)$/))) cfg.items.push({ name: m[1], url: m[2] });
      });
      return cfg.prompt && cfg.items.length ? cfg : null;
    };

    var M = 'html.ag-llms body .ag-feed.ag-feed';
    var css2 = [
      M + '{position:fixed;z-index:60;min-width:232px;padding:6px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.14);opacity:0;transform:translateY(6px) scale(.98);transform-origin:bottom right;pointer-events:none;transition:opacity .16s ease,transform .16s cubic-bezier(.2,0,0,1)}',
      M + '.ag-open{opacity:1;transform:none;pointer-events:auto}',
      M + ' a{display:flex;align-items:center;justify-content:space-between;gap:16px;height:44px;padding:0 12px;border-radius:8px;font-size:16px;line-height:20px;font-weight:500;color:#0f0f0f;text-decoration:none;white-space:nowrap}',
      M + ' a span{color:#8a8a8a;font-weight:400}',
      '@media (hover:hover){' + M + ' a:hover{background:#f1f1f1}}',
      M + ' a:focus-visible{outline:2px solid #0f0f0f;outline-offset:-2px}',
      M + ' hr{border:0;height:1px;background:rgba(0,0,0,.08);margin:6px 4px}',
      '@media (prefers-reduced-motion:reduce){' + M + '{transition:opacity .12s ease;transform:none}}'
    ].join('\n');
    var s2 = document.createElement('style');
    s2.textContent = css2;
    document.head.appendChild(s2);

    var menu = null, open = false;
    var place = function () {
      var ai = document.querySelector('.page__about-resume .notion-root>.notion-text a[href*="llms.txt"]');
      if (!menu || !ai) return;
      var r = ai.getBoundingClientRect(), t = tray.getBoundingClientRect();
      menu.style.bottom = (innerHeight - Math.min(r.top, t.top) + 8) + 'px';
      menu.style.right = Math.max(8, innerWidth - (innerWidth <= 600 ? r.right : t.right)) + 'px';
      menu.style.left = 'auto';
    };
    var close = function (focusBack) {
      if (!menu || !open) return;
      open = false;
      menu.classList.remove('ag-open');
      var ai = document.querySelector('.page__about-resume .notion-root>.notion-text a[href*="llms.txt"]');
      if (ai) { ai.setAttribute('aria-expanded', 'false'); if (focusBack) ai.focus(); }
    };
    var build = function (ai, cfg) {
      menu = document.createElement('div');
      menu.className = 'ag-feed';
      menu.id = 'ag-feed';
      menu.setAttribute('role', 'menu');
      var llms = ai.href;
      var prompt = cfg.prompt.replace(/\{llms\}/g, llms);
      var html = '';
      cfg.items.forEach(function (it) {
        var url = it.url.replace(/\{prompt\}/g, encodeURIComponent(prompt));
        html += '<a role="menuitem" target="_blank" rel="noopener" href="' + url.replace(/"/g, '&quot;') + '">' + it.name.replace(/</g, '&lt;') + '<span aria-hidden="true">↗</span></a>';
      });
      html += '<hr role="separator"><a role="menuitem" target="_blank" rel="noopener" href="' + llms + '">' + (cfg.link || 'Open llms.txt').replace(/</g, '&lt;') + '<span aria-hidden="true">↗</span></a>';
      menu.innerHTML = html;
      (document.querySelector('.page__about-resume .notion-root') || document.body).appendChild(menu);
      menu.addEventListener('click', function (e) { if (e.target.closest('a')) setTimeout(function () { close(false); }, 0); });
      menu.addEventListener('keydown', function (e) {
        var items = [].slice.call(menu.querySelectorAll('a')), i = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      });
    };
    // capture phase on window: the site navigates on press, before click (see resume modal notes)
    var isAi = function (e) { return e.target.closest && e.target.closest('.page__about-resume .notion-root>.notion-text a[href*="llms.txt"]'); };
    ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend'].forEach(function (ev) {
      addEventListener(ev, function (e) { if (isAi(e) && readConfig()) e.stopPropagation(); }, true);
    });
    addEventListener('click', function (e) {
      var ai = isAi(e);
      if (!ai) { if (open && !(menu && menu.contains(e.target))) close(false); return; }
      var cfg = readConfig();
      if (!cfg) return; // no Notion config: the button just opens llms.txt
      e.preventDefault(); e.stopPropagation();
      if (!menu) build(ai, cfg);
      ai.setAttribute('aria-haspopup', 'menu');
      ai.setAttribute('aria-controls', 'ag-feed');
      if (open) { close(false); return; }
      place();
      open = true;
      ai.setAttribute('aria-expanded', 'true');
      menu.classList.add('ag-open');
      if (e.detail === 0) { var f = menu.querySelector('a'); if (f) f.focus(); } // opened with the keyboard
    }, true);
    addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
    addEventListener('resize', function () { if (open) place(); });
    addEventListener('scroll', function () { if (open) place(); }, { passive: true });
  } catch (e) {}
})();
