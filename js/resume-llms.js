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

    // FOR HUMANS / FOR AI toggle test (see the block at the end): ?ai=1 on, ?ai=0 off, remembered per tab
    var aq = new URLSearchParams(location.search).get('ai');
    if (aq === '1') sessionStorage.setItem('agAi', '1');
    if (aq === '0') sessionStorage.removeItem('agAi');
    var AIV = sessionStorage.getItem('agAi') === '1';
    if (AIV) document.documentElement.classList.add('ag-aiv');
    // texts for the toggle view: a PURPLE callout on the Resume page in Notion (hidden on the site), one "Key: value" per line
    var readConfig = function () {
      var c = document.querySelector('.page__about-resume .notion-root>.notion-callout.bg-purple-light');
      if (!c) return null;
      // the callout is display:none, so read block by block (innerText has no line breaks without layout)
      var cfg = {};
      [].forEach.call(c.querySelectorAll('.notion-text'), function (b) {
        (b.textContent || '').split('\n').forEach(function (l) {
          var m = l.trim().match(/^(toggle|intro|file|copy|download):\s*(.+)$/i);
          if (m) cfg[m[1].toLowerCase()] = m[2];
        });
      });
      return cfg.toggle ? cfg : null;
    };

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
      TRAY + '{position:fixed;z-index:49;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);height:60px;border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.12);pointer-events:none}',
      BOX + '{display:block!important;position:fixed!important;z-index:50!important;left:calc(50% + 4px)!important;right:auto!important;bottom:' + B + '!important;transform:none!important;margin:0!important;padding:0!important;width:max-content!important;max-width:none!important;min-height:0!important;text-align:center!important}',
      BOX + ' .notion-text__content{display:block!important;padding:0!important;margin:0!important}',
      LINK + ',' + LINK + ' *{font-size:16px!important;line-height:20px!important;font-weight:500!important;letter-spacing:0!important;color:var(--ink,#111)!important;text-decoration:none!important;border:0!important}',
      LINK + '{display:inline-flex!important;align-items:center;justify-content:center;height:44px;padding:0 22px!important;border-radius:8px!important;background:#f1f1f1!important;white-space:nowrap;box-shadow:none!important;transition:background-color .15s ease}',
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
      ALONE + '{left:50%!important;right:auto!important;transform:translateX(-50%)!important}',
      '@media (max-width:600px){' + ALONE + '{left:16px!important;right:16px!important;transform:none!important}}',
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
      if (!pdf || (!ai && !solo)) { tray.style.display = 'none'; return; }
      tray.style.display = '';
      if (innerWidth <= 600) { tray.style.width = tray.style.left = tray.style.transform = ''; return; }
      var a = pdf.getBoundingClientRect(), b = solo ? a : ai.getBoundingClientRect();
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


    /* FOR HUMANS / FOR AI (17 Dec 2026, TEST behind ?ai=1, sessionStorage agAi; ?ai=0 off).
       A toggle above the sheet. "For humans" = the stacked sheets as always. "For AI" = the same résumé as llms.txt,
       shown as a dark Markdown file (line numbers, Geist Mono) with Copy and Download, so a recruiter can hand it to their own assistant.
       The file is the llms.txt the daily GitHub Action builds from this page (the Notion "For AI agents" link points to it).
       Every word lives in Notion, in a PURPLE callout at the end of the Resume page (hidden on the site by the site style):
         "Toggle: For humans | For AI", "Intro: …", "File: albert-garcia.md", "Copy: Copy | Copied", "Download: Download".
       With the toggle on, the "For AI agents" button leaves the action bar (the toggle does its job). */
    if (!AIV) return;

    var root = document.querySelector('.page__about-resume .notion-root');
    var sheet = root && root.querySelector(':scope>.notion-callout:not(.bg-blue-light):not(.bg-purple-light)');
    var cfg = readConfig();
    if (!root || !sheet || !cfg) { document.documentElement.classList.remove('ag-aiv'); fit(); return; }
    var src = (document.querySelector('.page__about-resume .notion-root>.notion-text a[href*="llms.txt"]') || {}).href ||
      'https://raw.githubusercontent.com/albertglosada06/albertglosada-site/main/llms.txt';

    var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var MK = function (t) { return '<span class="mk">' + t + '</span>'; };
    // light Markdown colouring: markers dim, headings bright, links show the label and dim the URL
    var inline = function (t) {
      return t
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, a, u) { return MK('[') + '<span class="lk">' + a + '</span>' + MK('](') + '<span class="u">' + u + '</span>' + MK(')'); })
        .replace(/\*\*([^*]+)\*\*/g, function (m, a) { return MK('**') + '<b>' + a + '</b>' + MK('**'); })
        .replace(/(^|[\s(])_([^_]+)_(?=[\s).,;:]|$)/g, function (m, p, a) { return p + MK('_') + '<i>' + a + '</i>' + MK('_'); });
    };
    var line = function (raw) {
      var t = esc(raw), m;
      if ((m = t.match(/^(#{1,6})\s(.*)$/))) return MK(m[1]) + ' <span class="h">' + inline(m[2]) + '</span>';
      if ((m = t.match(/^&gt;\s?(.*)$/))) return MK('&gt;') + ' <span class="q">' + inline(m[1]) + '</span>';
      if ((m = t.match(/^(\s*)([-*]|\d+\.)\s(.*)$/))) return m[1] + MK(m[2]) + ' ' + inline(m[3]);
      return inline(t);
    };
    var render = function (text) {
      var ls = text.replace(/\s+$/, '').split('\n'), h = '';
      ls.forEach(function (l, i) { h += '<div class="ln"><span class="n" aria-hidden="true">' + (i + 1) + '</span><span class="t">' + (l ? line(l) : ' ') + '</span></div>'; });
      return h;
    };

    var ICON = {
      copy: 'M314.7-195.48q-32.51 0-55.87-23.35-23.35-23.36-23.35-55.87v-549.82q0-32.74 23.35-56.26 23.36-23.53 55.87-23.53h429.82q32.74 0 56.26 23.53 23.53 23.52 23.53 56.26v549.82q0 32.51-23.53 55.87-23.52 23.35-56.26 23.35H314.7Zm0-79.22h429.82v-549.82H314.7v549.82ZM175.48-55.69q-32.74 0-56.26-23.53-23.53-23.52-23.53-56.26v-589.43q0-16.71 11.51-28.16 11.5-11.45 28.56-11.45 17.07 0 28.39 11.45 11.33 11.45 11.33 28.16v589.43h469.43q16.71 0 28.16 11.5 11.45 11.51 11.45 28.57 0 17.06-11.45 28.39-11.45 11.33-28.16 11.33H175.48ZM314.7-274.7v-549.82 549.82Z',
      check: 'm378-346.7 355.65-355.08q11.83-11.83 28.57-11.83 16.74 0 28.56 11.83 11.83 11.82 11.83 28.56t-11.83 28.57L406.35-260.78q-11.83 11.82-28.35 11.82-16.52 0-28.35-11.82L168.78-441.65q-11.82-11.83-11.61-28.57.22-16.74 12.05-28.56 11.82-11.83 28.56-11.83t28.57 11.83L378-346.7Z',
      down: 'M440.39-297.18v-477.34q0-16.89 11.33-28.53Q463.04-814.7 480-814.7t28.28 11.65q11.33 11.64 11.33 28.53v477.34l210.61-210.6q11.82-11.83 28.16-12.16 16.34-.32 28.31 11.55 12.05 11.87 11.77 28.29-.29 16.42-12.11 28.45l-278 278q-6.23 6.08-13.5 9.23-7.28 3.16-14.91 3.16-7.64 0-14.87-3.16-7.23-3.15-13.42-9.23l-278-278.57q-12.39-12.67-12.39-28.49 0-15.81 12.52-27.64 11.87-11.82 27.74-11.82t27.7 11.82l211.17 211.17Z'
    };
    var svg = function (d) { return '<svg viewBox="0 -960 960 960" aria-hidden="true"><path d="' + d + '"/></svg>'; };

    var R = 'html.ag-aiv body .page__about-resume .notion-root';
    var T = 'html.ag-aiv body .ag-mode.ag-mode';
    var D = 'html.ag-aiv body .ag-md.ag-md';
    var css3 = [
      "@font-face{font-family:'AG Geist Mono';src:url(https://cdn.jsdelivr.net/npm/geist@1.10.0/dist/fonts/geist-mono/GeistMono-Variable.woff2) format('woff2');font-weight:100 900;font-display:swap}",
      // toggle: a segmented control above the sheet, right-aligned (phones: full width, halves)
      T + '{display:flex;justify-content:flex-end;margin:0 0 24px}',
      T + ' .ag-seg{position:relative;display:inline-flex;padding:4px;border-radius:12px;background:rgba(0,0,0,.05);box-shadow:inset 0 0 0 1px rgba(0,0,0,.04)}',
      T + ' .ag-thumb{position:absolute;top:4px;bottom:4px;left:0;border-radius:8px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.04);transition:transform .28s cubic-bezier(.2,0,0,1),width .28s cubic-bezier(.2,0,0,1)}',
      T + ' button{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;text-align:center;height:36px;padding:0 16px;border:0;border-radius:8px;background:none;font:inherit;font-size:15px;line-height:20px;font-weight:500;letter-spacing:0;color:var(--muted,#6b6b6b);cursor:pointer;white-space:nowrap;transition:color .2s ease}',
      T + ' button[aria-selected="true"]{color:var(--ink,#111)}',
      '@media (hover:hover){' + T + ' button[aria-selected="false"]:hover{color:var(--ink,#111)}}',
      T + ' button:focus-visible{outline:2px solid #0f0f0f;outline-offset:2px}',
      // the Markdown file: a dark window the size of the sheet
      D + '{display:none;position:relative;background:#111;border-radius:12px;color:#d6d6d6;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 2px 6px rgba(0,0,0,.08),0 24px 48px -20px rgba(0,0,0,.28);overflow:hidden}',
      'html.ag-aiv.ag-view-ai body .ag-md.ag-md{display:block}',
      'html.ag-aiv.ag-view-ai body .page__about-resume .notion-root>.notion-callout:not(.bg-blue-light):not(.bg-purple-light){display:none!important}',
      D + ' .bar{display:flex;align-items:center;gap:12px;height:60px;padding:0 12px 0 24px;border-bottom:1px solid rgba(255,255,255,.08)}',
      D + ' .fn{flex:1;min-width:0;display:flex;align-items:center;gap:10px;font-family:"AG Geist Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px;line-height:20px;color:#a3a3a3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      D + ' .fn::before{content:"";flex:0 0 8px;height:8px;border-radius:50%;background:#5c5c5c}',
      D + ' .act{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px;border:0;border-radius:8px;background:rgba(255,255,255,.08);color:#f2f2f2;font:inherit;font-size:14px;line-height:20px;font-weight:500;letter-spacing:0;cursor:pointer;white-space:nowrap;transition:background-color .15s ease}',
      D + ' .act svg{width:18px;height:18px;fill:currentColor;flex:0 0 18px}',
      '@media (hover:hover){' + D + ' .act:hover{background:rgba(255,255,255,.14)}}',
      D + ' .act:active{transform:scale(.97)}',
      D + ' .act:focus-visible{outline:2px solid #fff;outline-offset:2px}',
      D + ' .intro{margin:0;padding:24px 24px 4px;font-size:16px;line-height:24px;color:#a3a3a3;max-width:640px}',
      D + ' .code{padding:20px 24px 48px;font-family:"AG Geist Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px;line-height:24px;font-variant-ligatures:none;tab-size:2}',
      D + ' .ln{display:grid;grid-template-columns:3ch minmax(0,1fr);column-gap:24px}',
      D + ' .n{text-align:right;color:#4d4d4d;user-select:none;-webkit-user-select:none}',
      D + ' .t{white-space:pre-wrap;overflow-wrap:anywhere}',
      D + ' .mk{color:#6b6b6b}',
      D + ' .h{color:#fff;font-weight:600}',
      D + ' .q{color:#a3a3a3}',
      D + ' b{color:#fff;font-weight:600}',
      D + ' i{font-style:italic;color:#bdbdbd}',
      D + ' .lk{color:#f2f2f2}',
      D + ' .u{color:#7a7a7a}',
      D + ' .msg{padding:24px;color:#a3a3a3}',
      D + ' .msg a{color:#fff}',
      // the view that comes in fades up a little
      '@keyframes ag-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
      'html.ag-aiv body .ag-enter{animation:ag-in .24s cubic-bezier(.2,0,0,1) both}',
      '@media (prefers-reduced-motion:reduce){html.ag-aiv body .ag-enter{animation:none}' + T + ' .ag-thumb{transition:none}}',
      '@media (max-width:600px){' +
        T + '{margin-bottom:16px}' + T + ' .ag-seg{display:flex;width:100%}' + T + ' button{flex:1 1 0;padding:0 8px}' +
        D + '{border-radius:10px}' + D + ' .bar{height:56px;padding:0 8px 0 16px;gap:8px}' + D + ' .fn{font-size:13px}' +
        D + ' .act{padding:0 10px}' + D + ' .act .lb{display:none}' + D + ' .act{width:40px;justify-content:center;padding:0}' +
        D + ' .intro{padding:20px 16px 0;font-size:15px;line-height:22px}' +
        D + ' .code{padding:16px 16px 40px;font-size:12.5px;line-height:21px}' + D + ' .ln{grid-template-columns:3ch minmax(0,1fr);column-gap:14px}' +
      '}',
      '@media print{' + T + ',' + D + '{display:none!important}}'
    ].join('\n');
    var s3 = document.createElement('style');
    s3.textContent = css3;
    document.head.appendChild(s3);

    // toggle
    var names = (cfg.toggle || '').split('|').map(function (x) { return x.trim(); });
    var row = document.createElement('div');
    row.className = 'ag-mode';
    row.innerHTML = '<div class="ag-seg" role="tablist" aria-label="Résumé view"><span class="ag-thumb" aria-hidden="true"></span>' +
      '<button type="button" role="tab" id="ag-tab-h" data-v="h">' + esc(names[0] || 'For humans') + '</button>' +
      '<button type="button" role="tab" id="ag-tab-ai" data-v="ai">' + esc(names[1] || 'For AI') + '</button></div>';
    root.insertBefore(row, sheet);
    var tabs = [].slice.call(row.querySelectorAll('button')), thumb = row.querySelector('.ag-thumb');

    // the Markdown window
    var file = cfg.file || 'llms.txt';
    var cp = (cfg.copy || 'Copy | Copied').split('|').map(function (x) { return x.trim(); });
    var md = document.createElement('section');
    md.className = 'ag-md';
    md.id = 'ag-md';
    md.setAttribute('role', 'tabpanel');
    md.setAttribute('aria-labelledby', 'ag-tab-ai');
    md.innerHTML = '<div class="bar"><span class="fn">' + esc(file) + '</span>' +
      '<button type="button" class="act" data-a="copy" aria-label="' + esc(cp[0]) + '">' + svg(ICON.copy) + '<span class="lb">' + esc(cp[0]) + '</span></button>' +
      '<button type="button" class="act" data-a="down" aria-label="' + esc(cfg.download || 'Download') + '">' + svg(ICON.down) + '<span class="lb">' + esc(cfg.download || 'Download') + '</span></button></div>' +
      (cfg.intro ? '<p class="intro">' + esc(cfg.intro) + '</p>' : '') +
      '<div class="code" aria-live="polite"><div class="msg">…</div></div>';
    sheet.parentNode.insertBefore(md, sheet.nextSibling);
    var code = md.querySelector('.code');

    var text = null, loading = null;
    var load = function () {
      if (text != null || loading) return loading;
      loading = fetch(src, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
        text = t;
        code.innerHTML = render(t);
      }).catch(function () {
        loading = null;
        code.innerHTML = '<div class="msg"><a href="' + esc(src) + '" target="_blank" rel="noopener">' + esc(file) + ' ↗</a></div>';
      });
      return loading;
    };

    var moveThumb = function () {
      var on = tabs.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0];
      if (!on) return;
      thumb.style.width = on.offsetWidth + 'px';
      thumb.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    };
    var set = function (v, animate) {
      var ai = v === 'ai';
      document.documentElement.classList.toggle('ag-view-ai', ai);
      tabs.forEach(function (b) {
        var sel = (b.getAttribute('data-v') === 'ai') === ai;
        b.setAttribute('aria-selected', sel ? 'true' : 'false');
        b.tabIndex = sel ? 0 : -1;
      });
      sessionStorage.setItem('agAiView', ai ? 'ai' : 'h');
      if (ai) load();
      var el = ai ? md : sheet;
      if (animate) { el.classList.remove('ag-enter'); void el.offsetWidth; el.classList.add('ag-enter'); }
      moveThumb();
      fit();
    };
    tabs.forEach(function (b) {
      b.addEventListener('click', function () { set(b.getAttribute('data-v'), true); });
      b.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        var o = tabs[(tabs.indexOf(b) + 1) % 2];
        o.focus();
        set(o.getAttribute('data-v'), true);
      });
    });
    set(sessionStorage.getItem('agAiView') === 'ai' ? 'ai' : 'h', false);
    // the thumb needs real widths (web fonts change them)
    thumb.style.transition = 'none';
    requestAnimationFrame(function () { moveThumb(); requestAnimationFrame(function () { thumb.style.transition = ''; }); });
    addEventListener('resize', moveThumb);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveThumb);

    var flash = function (btn, label, icon) {
      var lb = btn.querySelector('.lb'), old = lb.textContent, oldSvg = btn.querySelector('svg').outerHTML;
      lb.textContent = label;
      btn.querySelector('svg').outerHTML = svg(icon);
      btn.setAttribute('aria-label', label);
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { lb.textContent = old; btn.querySelector('svg').outerHTML = oldSvg; btn.setAttribute('aria-label', old); }, 1600);
    };
    md.addEventListener('click', function (e) {
      var b = e.target.closest('.act');
      if (!b) return;
      Promise.resolve(load()).then(function () {
        if (text == null) return;
        if (b.getAttribute('data-a') === 'copy') {
          var done = function () { flash(b, cp[1] || cp[0], ICON.check); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
          else { var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (x) {} ta.remove(); }
        } else {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
          a.download = file;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        }
      });
    });
  } catch (e) {}
})();
