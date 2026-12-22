/* Resume "For humans / For AI" view (17 Dec 2026, default since 18 Dec; ?ai=0 off, sessionStorage agAiOff). Shared by the Resume page
   (js/resume-llms.js) and the resume modal (js/resume-modal.js), which load this file only when the test is on.

   One row on the sheet's margins: the toggle on the left, the actions of the current view on the right
   (For humans: Download PDF; For AI: Copy + Download). The row sticks to the top while the sheet scrolls under it.
   Phones (up to 600px): the toggle stays on top, the actions dock to the bottom edge.
   "For AI" swaps the sheet for the llms.txt (built daily from the Resume page by a GitHub Action) shown as a dark Markdown file.

   Every word comes from Notion: a PURPLE callout at the end of the Resume page (hidden on the site by the site style), one line each:
     "Toggle: For humans | For AI", "Intro: …", "File: albert-garcia.md", "PDF: Download PDF", "Copy: Copy | Copied", "Download: Download".

   window.AGResumeView.readConfig(container) -> config or null
   window.AGResumeView.mount({ root, sheet, cfg, src, pdf, scroller, top, xbtn, modal, remember }) -> { row, md, set, contains, layout } */
(function () {
  if (window.AGResumeView) return;

  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  function readConfig(c) {
    if (c && !c.classList.contains('bg-purple-light')) c = c.querySelector('.notion-callout.bg-purple-light');
    if (!c) return null;
    // the callout is display:none on the page, so read block by block (innerText has no line breaks without layout)
    var cfg = {};
    [].forEach.call(c.querySelectorAll('.notion-text'), function (b) {
      (b.textContent || '').split('\n').forEach(function (l) {
        var m = l.trim().match(/^(toggle|intro|file|pdf|copy|download):\s*(.+)$/i);
        if (m) cfg[m[1].toLowerCase()] = m[2].trim();
      });
    });
    return cfg.toggle ? cfg : null;
  }

  // light Markdown colouring, greys only (the site has no accent colour): markers dim, headings bright, link labels white + hairline underline, URLs dim
  var MK = function (t) { return '<span class="mk">' + t + '</span>'; };
  var inline = function (t) {
    return t
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, a, u) { return MK('[') + '<span class="lk">' + a + '</span>' + MK('](') + '<span class="u">' + u + '</span>' + MK(')'); })
      .replace(/\*\*([^*]+)\*\*/g, function (m, a) { return MK('**') + '<b>' + a + '</b>' + MK('**'); })
      .replace(/(^|[\s(])_([^_]+)_(?=[\s).,;:]|$)/g, function (m, p, a) { return p + MK('_') + '<i>' + a + '</i>' + MK('_'); });
  };
  var line = function (raw) {
    var t = esc(raw).replace(/&quot;/g, '"'), m;
    if ((m = t.match(/^(#{1,6})\s(.*)$/))) return '<span class="mk hm">' + m[1] + '</span> <span class="h">' + inline(m[2]) + '</span>';
    if ((m = t.match(/^&gt;\s?(.*)$/))) return MK('&gt;') + ' <span class="q">' + inline(m[1]) + '</span>';
    if ((m = t.match(/^(\s*)([-*]|\d+\.)\s(.*)$/))) return m[1] + MK(m[2]) + ' ' + inline(m[3]);
    return inline(t);
  };
  // while the file loads: the first rows of a Markdown file as soft bars (heading, quote, paragraph, list), so the window has its size from the start
  var SK = [14, 0, 62, 0, 96, 70, 0, 28, 0, 12, 0, 44, 58, 80, 40, 0, 10, 0, 96, 92, 60];
  var skel = function () {
    return SK.map(function (w, i) { return '<div class="ln sk"><span class="n" aria-hidden="true">' + (i + 1) + '</span><span class="t">' + (w ? '<i class="bar-sk" style="width:' + w + '%"></i>' : ' ') + '</span></div>'; }).join('');
  };
  var render = function (text) {
    var ls = text.replace(/\s+$/, '').split('\n'), h = '';
    ls.forEach(function (l, i) { h += '<div class="ln"><span class="n" aria-hidden="true">' + (i + 1) + '</span><span class="t">' + (l ? line(l) : ' ') + '</span></div>'; });
    return h;
  };

  // Material Symbols Rounded, weight 600 (vendor/material-symbols/0.49.0/rounded/600/)
  var ICON = {
    copy: 'M314.7-195.48q-32.51 0-55.87-23.35-23.35-23.36-23.35-55.87v-549.82q0-32.74 23.35-56.26 23.36-23.53 55.87-23.53h429.82q32.74 0 56.26 23.53 23.53 23.52 23.53 56.26v549.82q0 32.51-23.53 55.87-23.52 23.35-56.26 23.35H314.7Zm0-79.22h429.82v-549.82H314.7v549.82ZM175.48-55.69q-32.74 0-56.26-23.53-23.53-23.52-23.53-56.26v-589.43q0-16.71 11.51-28.16 11.5-11.45 28.56-11.45 17.07 0 28.39 11.45 11.33 11.45 11.33 28.16v589.43h469.43q16.71 0 28.16 11.5 11.45 11.51 11.45 28.57 0 17.06-11.45 28.39-11.45 11.33-28.16 11.33H175.48ZM314.7-274.7v-549.82 549.82Z',
    check: 'm378-346.7 355.65-355.08q11.83-11.83 28.57-11.83 16.74 0 28.56 11.83 11.83 11.82 11.83 28.56t-11.83 28.57L406.35-260.78q-11.83 11.82-28.35 11.82-16.52 0-28.35-11.82L168.78-441.65q-11.82-11.83-11.61-28.57.22-16.74 12.05-28.56 11.82-11.83 28.56-11.83t28.57 11.83L378-346.7Z',
    // the same Material "download" (rounded) the Download PDF button already uses (Resume page style)
    down: 'M11.625 15.5125C11.5083 15.4708 11.4 15.4 11.3 15.3L7.7 11.7C7.5 11.5 7.40417 11.2667 7.4125 11C7.42083 10.7333 7.51667 10.5 7.7 10.3C7.9 10.1 8.1375 9.99583 8.4125 9.9875C8.6875 9.97917 8.925 10.075 9.125 10.275L11 12.15V5C11 4.71667 11.0958 4.47917 11.2875 4.2875C11.4792 4.09583 11.7167 4 12 4C12.2833 4 12.5208 4.09583 12.7125 4.2875C12.9042 4.47917 13 4.71667 13 5V12.15L14.875 10.275C15.075 10.075 15.3125 9.97917 15.5875 9.9875C15.8625 9.99583 16.1 10.1 16.3 10.3C16.4833 10.5 16.5792 10.7333 16.5875 11C16.5958 11.2667 16.5 11.5 16.3 11.7L12.7 15.3C12.6 15.4 12.4917 15.4708 12.375 15.5125C12.2583 15.5542 12.1333 15.575 12 15.575C11.8667 15.575 11.7417 15.5542 11.625 15.5125ZM6 20C5.45 20 4.97917 19.8042 4.5875 19.4125C4.19583 19.0208 4 18.55 4 18V16C4 15.7167 4.09583 15.4792 4.2875 15.2875C4.47917 15.0958 4.71667 15 5 15C5.28333 15 5.52083 15.0958 5.7125 15.2875C5.90417 15.4792 6 15.7167 6 16V18H18V16C18 15.7167 18.0958 15.4792 18.2875 15.2875C18.4792 15.0958 18.7167 15 19 15C19.2833 15 19.5208 15.0958 19.7125 15.2875C19.9042 15.4792 20 15.7167 20 16V18C20 18.55 19.8042 19.0208 19.4125 19.4125C19.0208 19.8042 18.55 20 18 20H6Z'
  };
  var svg = function (d) { return '<svg viewBox="' + (d === ICON.down ? '0 0 24 24" class="dl' : '0 -960 960 960') + '" aria-hidden="true"><path d="' + d + '"/></svg>'; };

  var MONO = '"AG Geist Mono",ui-monospace,SFMono-Regular,Menlo,monospace';
  var W = ':not(#a):not(#b)'; // beats the page and modal rules on callouts and buttons
  var CSS = [
    "@font-face{font-family:'AG Geist Mono';src:url(https://cdn.jsdelivr.net/npm/geist@1.10.0/dist/fonts/geist-mono/GeistMono-Variable.woff2) format('woff2');font-weight:100 900;font-display:swap}",
    // the row: toggle left, actions right, on the sheet's margins; sticks to the top (top and padding come from the caller)
    '.ag-rv-row' + W + '{position:sticky;top:var(--ag-rv-top,0px);z-index:40;display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 var(--ag-rv-gap,16px);padding:var(--ag-rv-pad,12px) 0;box-sizing:border-box;text-align:left}',
    // once the sheet slides under it, a frosted band spans the whole width behind the row
    // (a spread shadow, not a 100vw box: shadows never add sideways scroll)
    '.ag-rv-row::before{content:"";position:absolute;z-index:-1;inset:0;background:rgba(255,255,255,.96);box-shadow:0 0 0 100vmax rgba(255,255,255,.96),0 1px 0 100vmax var(--line-soft,rgba(0,0,0,.06));clip-path:inset(0 -100vmax -1px);opacity:0;transition:opacity .2s ease-out;pointer-events:none}',
    '.ag-rv-row.ag-rv-stuck::before{opacity:1}',
    // toggle: a segmented control, outer corner = the 44px buttons beside it (8px), thumb concentric (8 - 4px inset = 4px)
    '.ag-rv-seg{position:relative;display:inline-flex;padding:4px;border-radius:var(--radius-btn,8px);background:rgba(0,0,0,.05);box-shadow:inset 0 0 0 1px rgba(0,0,0,.04)}',
    '.ag-rv-thumb{position:absolute;top:4px;bottom:4px;left:0;border-radius:var(--radius-sm,4px);background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.04);transition:transform .28s cubic-bezier(.2,0,0,1),width .28s cubic-bezier(.2,0,0,1)}',
    '.ag-rv-seg button' + W + '{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;height:36px;margin:0;padding:0 16px;border:0;border-radius:var(--radius-sm,4px);background:none;font:inherit;font-size:15px;line-height:20px;font-weight:500;letter-spacing:0;color:var(--muted,#6b6b6b);cursor:pointer;white-space:nowrap;transition:color .2s ease;-webkit-tap-highlight-color:transparent}',
    '.ag-rv-seg button[aria-selected="true"]' + W + '{color:var(--ink,#111)}',
    '@media (hover:hover){.ag-rv-seg button[aria-selected="false"]' + W + ':hover{color:var(--ink,#111)}}',
    '.ag-rv-seg button:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}',
    // actions: site buttons (.ag-btn-dark / .ag-btn-light give fill, light and relief)
    '.ag-rv-acts{display:flex;gap:8px}',
    '.ag-rv-a' + W + '{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:44px;margin:0;padding:0 18px;border:0;border-radius:8px;box-sizing:border-box;font:inherit;font-size:16px;line-height:20px;font-weight:500;letter-spacing:0;white-space:nowrap;cursor:pointer;text-decoration:none!important;-webkit-tap-highlight-color:transparent;transition:scale .15s var(--ease-out,ease-out)}',
    // Copy = the white control of the close button (white, 1px line, no shadow, hover surface-subtle)
    '.ag-rv-a.ag-rv-white' + W + '{background:#fff;color:var(--ink,#111);box-shadow:inset 0 0 0 1px var(--line-strong,rgba(0,0,0,.12));transition:background-color .15s ease-out,scale .15s ease-out}',
    '@media (hover:hover){.ag-rv-a.ag-rv-white' + W + ':hover{background:var(--surface-subtle,#f5f5f3)}}',
    '.ag-rv-a svg{position:relative;z-index:1;width:18px;height:18px;flex:0 0 18px;fill:currentColor}', // 18px like the site's other 44px buttons (Download PDF, copy email)
    '.ag-rv-a .lb{position:relative;z-index:1}',
    '.ag-rv-a:active{scale:.96}',
    '.ag-rv-a:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111)!important;outline-offset:var(--focus-offset,2px)}',
    '.ag-rv-host:not(.ag-rv-ai) .ag-rv-row [data-for="ai"],.ag-rv-host.ag-rv-ai .ag-rv-row [data-for="h"]{display:none!important}',
    // For AI: the sheet steps out, the dark file steps in
    '.ag-rv-host.ag-rv-ai>.ag-rv-sheet' + W + '{display:none!important}',
    '.ag-rv-md' + W + '{display:none;position:relative;margin:0;background:var(--ink,#111);border-radius:12px;color:#d6d6d6;text-align:left;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 2px 6px rgba(0,0,0,.08),0 24px 48px -20px rgba(0,0,0,.28);overflow:clip}',
    '.ag-rv-host.ag-rv-ai>.ag-rv-md' + W + '{display:block}',
    '.ag-rv-md .bar{position:sticky;top:var(--ag-rv-bt,0px);z-index:2;display:flex;align-items:center;gap:12px;height:56px;padding:0 24px;background:var(--ink,#111);border-bottom:1px solid rgba(255,255,255,.08)}',
    '.ag-rv-md .fn{flex:1;min-width:0;display:flex;align-items:center;gap:10px;font-family:' + MONO + ';font-size:14px;line-height:20px;color:#a3a3a3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ag-rv-md .fn::before{content:"";flex:0 0 8px;height:8px;border-radius:50%;background:#5c5c5c}',
    '.ag-rv-md .cnt{font-family:' + MONO + ';font-size:13px;line-height:20px;color:#6b6b6b;white-space:nowrap}',
    '.ag-rv-md .intro{margin:0;padding:24px 24px 4px;font-size:16px;line-height:24px;color:#a3a3a3;text-wrap:pretty}',
    '.ag-rv-md .code{padding:20px 24px 48px;font-family:' + MONO + ';font-size:16px;line-height:28px;font-variant-ligatures:none}',
    '.ag-rv-md .ln{display:grid;grid-template-columns:3ch minmax(0,1fr);column-gap:24px}',
    '.ag-rv-md .n{text-align:right;color:#4d4d4d;user-select:none;-webkit-user-select:none}',
    '.ag-rv-md .t{white-space:pre-wrap;overflow-wrap:anywhere}',
    '.ag-rv-md .mk{color:#5c5c5c}','.ag-rv-md .hm{color:#8a8a8a}',
    '.ag-rv-md .h,.ag-rv-md b{color:#fff;font-weight:600}',
    '.ag-rv-md .q{color:#a3a3a3;font-style:italic}',
    '.ag-rv-md i{font-style:italic;color:#bdbdbd}',
    '.ag-rv-md .lk{color:#fff;text-decoration:underline;text-decoration-color:rgba(255,255,255,.35);text-decoration-thickness:1px;text-underline-offset:4px}',
    '.ag-rv-md .u{color:#666}',
    '.ag-rv-md .msg{padding:24px 0;color:#a3a3a3}',
    '.ag-rv-md .bar-sk{display:inline-block;vertical-align:middle;max-width:100%;height:10px;border-radius:5px;background:rgba(255,255,255,.07);animation:ag-rv-pulse 1.4s ease-in-out infinite alternate}',
    '.ag-rv-md .sk .n{opacity:.6}',
    '@keyframes ag-rv-pulse{from{opacity:.55}to{opacity:1}}',
    '@media (prefers-reduced-motion:reduce){.ag-rv-md .bar-sk{animation:none}}',
    '.ag-rv-md .msg a{color:#fff}',
    '@media (prefers-reduced-motion:reduce){.ag-rv-thumb{transition:none}}',
    // phones: toggle full width on top, actions docked to the bottom edge
    '@media (max-width:600px){' +
      '.ag-rv-seg{display:flex;flex:1 1 auto}.ag-rv-seg button' + W + '{flex:1 1 0;padding:0 8px}' +
      '.ag-rv-acts{position:fixed;z-index:49;left:0;right:0;bottom:0;padding:8px 16px calc(8px + env(safe-area-inset-bottom));background:#fff;box-shadow:0 -1px 0 var(--line-soft,rgba(0,0,0,.06)),0 -8px 24px rgba(0,0,0,.06)}' +
      '.ag-rv-a' + W + '{flex:1 1 0;padding:0 12px}' +
      '.ag-rv-md' + W + '{border-radius:10px}.ag-rv-md .bar{height:52px;padding:0 16px}.ag-rv-md .fn{font-size:13px}' +
      '.ag-rv-md .intro{padding:20px 16px 0;font-size:15px;line-height:22px}' +
      '.ag-rv-md .code{padding:16px 16px calc(100px + env(safe-area-inset-bottom));font-size:14px;line-height:24px}.ag-rv-md .ln{column-gap:12px}' +
    '}',
    '@media print{.ag-rv-row,.ag-rv-md{display:none!important}}'
  ].join('\n');

  function mount(o) {
    if (!document.getElementById('ag-rv-css')) {
      var st = document.createElement('style');
      st.id = 'ag-rv-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var cfg = o.cfg, root = o.root, sheet = o.sheet, scroller = o.scroller || window;
    var names = (cfg.toggle || '').split('|').map(function (x) { return x.trim(); });
    var cp = (cfg.copy || 'Copy | Copied').split('|').map(function (x) { return x.trim(); });
    var file = cfg.file || 'llms.txt';
    var dl = cfg.download || 'Download';
    var uid = 'ag-rv-' + Math.random().toString(36).slice(2, 7);

    root.classList.add('ag-rv-host');
    sheet.classList.add('ag-rv-sheet');
    if (!sheet.id) sheet.id = uid + '-h';

    var row = document.createElement('div');
    row.className = 'ag-rv-row';
    row.innerHTML =
      '<div class="ag-rv-seg" role="tablist" aria-label="Resume view"><span class="ag-rv-thumb" aria-hidden="true"></span>' +
        '<button type="button" role="tab" id="' + uid + '-th" aria-controls="' + sheet.id + '" data-v="h">' + esc(names[0] || 'For humans') + '</button>' +
        '<button type="button" role="tab" id="' + uid + '-ta" aria-controls="' + uid + '-md" data-v="ai">' + esc(names[1] || 'For AI') + '</button></div>' +
      '<div class="ag-rv-acts" role="group" aria-label="Resume actions">' +
        (o.pdf ? '<a class="ag-rv-a ag-btn-dark" data-for="h" href="' + esc(o.pdf.href) + '" target="_blank" rel="noopener">' + svg(ICON.down) + '<span class="lb">' + esc(cfg.pdf || o.pdf.label || 'Download PDF') + '</span></a>' : '') +
        '<button type="button" class="ag-rv-a ag-rv-white" data-for="ai" data-a="copy">' + svg(ICON.copy) + '<span class="lb">' + esc(cp[0]) + '</span></button>' +
        '<button type="button" class="ag-rv-a ag-btn-dark" data-for="ai" data-a="down">' + svg(ICON.down) + '<span class="lb">' + esc(dl) + '</span></button>' +
      '</div>';
    sheet.parentNode.insertBefore(row, sheet);
    var tabs = [].slice.call(row.querySelectorAll('.ag-rv-seg button')), thumb = row.querySelector('.ag-rv-thumb');

    var md = document.createElement('section');
    md.className = 'ag-rv-md';
    md.id = uid + '-md';
    md.setAttribute('role', 'tabpanel');
    md.setAttribute('aria-labelledby', uid + '-ta');
    md.innerHTML = '<div class="bar"><span class="fn">' + esc(file) + '</span><span class="cnt"></span></div>' +
      (cfg.intro ? '<p class="intro">' + esc(cfg.intro) + '</p>' : '') +
      '<div class="code" aria-busy="true">' + skel() + '</div>';
    sheet.parentNode.insertBefore(md, sheet.nextSibling);
    sheet.setAttribute('role', 'tabpanel');
    sheet.setAttribute('aria-labelledby', uid + '-th');
    var code = md.querySelector('.code'), cnt = md.querySelector('.cnt');

    var text = null, loading = null;
    var load = function () {
      if (text != null) return Promise.resolve();
      if (loading) return loading;
      loading = fetch(o.src, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
        text = t;
        code.innerHTML = render(t);
        code.removeAttribute('aria-busy');
        if (code.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) code.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
        cnt.textContent = t.replace(/\s+$/, '').split('\n').length + ' lines';
      }).catch(function () {
        loading = null;
        code.removeAttribute('aria-busy');
        code.innerHTML = '<div class="msg"><a href="' + esc(o.src) + '" target="_blank" rel="noopener">' + esc(file) + ' ↗</a></div>';
      });
      return loading;
    };

    var moveThumb = function () {
      var on = tabs.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0];
      if (!on || !on.offsetWidth) return;
      thumb.style.width = on.offsetWidth + 'px';
      thumb.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    };
    var topPx = function () { return typeof o.top === 'function' ? o.top() : (o.top || 0); };
    // stuck: something scrolls under the row. Close button: the row makes room for it where they would meet
    var layout = function () {
      row.style.setProperty('--ag-rv-top', topPx() + 'px');
      md.style.setProperty('--ag-rv-bt', (topPx() + row.offsetHeight) + 'px'); // the file bar sticks right under the row
      if (o.xbtn) {
        row.style.paddingRight = '';
        var x = o.xbtn.getBoundingClientRect(), r = row.getBoundingClientRect();
        // its resting edge: the button scales in from .8, and measuring it halfway left the toggle 4px too wide until the next layout
        var xl = (x.left + x.right - o.xbtn.offsetWidth) / 2;
        if (x.width && r.right > xl - 12 && r.top < x.bottom + 40) row.style.paddingRight = Math.round(r.right - xl + 12) + 'px';
      }
      moveThumb();
      stuck();
    };
    var stuck = function () {
      var next = root.classList.contains('ag-rv-ai') ? md : sheet;
      row.classList.toggle('ag-rv-stuck', next.getBoundingClientRect().top < row.getBoundingClientRect().bottom - 1);
    };
    var set = function (v, animate) {
      var ai = v === 'ai';
      root.classList.toggle('ag-rv-ai', ai);
      tabs.forEach(function (b) {
        var sel = (b.getAttribute('data-v') === 'ai') === ai;
        b.setAttribute('aria-selected', sel ? 'true' : 'false');
        b.tabIndex = sel ? 0 : -1;
      });
      if (o.remember) try { sessionStorage.setItem('agAiView', ai ? 'ai' : 'h'); } catch (e) {}
      if (ai) load();
      var el = ai ? md : sheet;
      // on the sheet only its text fades in: an animation on the sheet itself makes it a stacking context, and the
      // paper pile drawn behind it (its ::before/::after at z-index -1/-2) would then paint in front of it
      var fx = ai ? md : (sheet.querySelector('.notion-callout__content') || sheet.firstElementChild);
      if (animate && fx && fx.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        fx.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,0,0,1)' });
      }
      // switching while scrolled down: bring the top of the new view up to the row
      var rr = row.getBoundingClientRect();
      if (animate && row.classList.contains('ag-rv-stuck')) {
        var dy = el.getBoundingClientRect().top - rr.bottom;
        if (scroller === window) scrollBy(0, dy); else scroller.scrollTop += dy;
      }
      moveThumb();
      stuck();
      if (o.onChange) o.onChange(ai);
    };
    tabs.forEach(function (b) {
      b.addEventListener('click', function () { if (b.getAttribute('aria-selected') !== 'true') set(b.getAttribute('data-v'), true); });
      b.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        var t = tabs[(tabs.indexOf(b) + 1) % 2];
        t.focus();
        set(t.getAttribute('data-v'), true);
      });
    });
    var start = 'h';
    if (o.remember) try { if (sessionStorage.getItem('agAiView') === 'ai') start = 'ai'; } catch (e) {}
    set(start, false);
    thumb.style.transition = 'none';
    requestAnimationFrame(function () { layout(); requestAnimationFrame(function () { thumb.style.transition = ''; }); });
    // fetch the file in the background soon after mounting, so "For agents" usually opens with it already there
    setTimeout(function () { (window.requestIdleCallback || function (f) { f(); })(function () { load(); }); }, 800);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    addEventListener('resize', layout);
    var tick = false;
    (scroller === window ? window : scroller).addEventListener('scroll', function () {
      if (tick) return;
      tick = true;
      requestAnimationFrame(function () { tick = false; stuck(); });
    }, { passive: true });

    var flash = function (btn, label, icon) {
      var lb = btn.querySelector('.lb'), old = btn._old || (btn._old = { t: lb.textContent, s: btn.querySelector('svg').outerHTML });
      lb.textContent = label;
      btn.querySelector('svg').outerHTML = svg(icon);
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { lb.textContent = old.t; btn.querySelector('svg').outerHTML = old.s; }, 1600);
    };
    row.addEventListener('click', function (e) {
      var b = e.target.closest('button.ag-rv-a');
      if (!b) return;
      load().then(function () {
        if (text == null) return;
        if (b.getAttribute('data-a') === 'copy') {
          var done = function () { flash(b, cp[1] || cp[0], ICON.check); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
          else {
            var ta = document.createElement('textarea');
            ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); done(); } catch (x) {}
            ta.remove();
          }
        } else {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
          a.download = file;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        }
      });
    });

    return {
      row: row, md: md, set: set, layout: layout,
      contains: function (el) { return row.contains(el) || md.contains(el); }
    };
  }

  window.AGResumeView = { readConfig: readConfig, mount: mount };
})();
