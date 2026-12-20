/*
 * PARAGRAPH RAG (20 Dec 2026) · LIVE for everyone at level 1 (Albert's OK at 21:38 after testing the fixed build).
 * ?rag=0 turns it off for the tab (sessionStorage agRag), ?rag=2 article variant. First live build 20:00-20:06 blanked
 * About (see below).
 * Follows the Good Rag rules (goodrag.design) for a fluid column: the words never change, only some ordinary
 * spaces become non-breaking spaces (U+00A0), so certain words stay on the same line. Nothing else is touched:
 * no sizes, weights, letter or word spacing, no <br>, no hyphens.
 *
 * Fixed glue (any width):
 *   - the space before an arrow (↗ →) keeps the arrow with its word;
 *   - a number and the word it counts ("3 years", "8 months"), a month and its year ("Sep. 2021");
 *   - an en or em dash surrounded by spaces never starts a line ("2021 – Aug." keeps "–" on the line before);
 *   - a lone "I" never ends a line.
 * Measured glue (per paragraph, at the current width, redone when the width changes):
 *   - widow (one word on the last line) or stub (last line under a quarter of the column): the last two words
 *     are joined, then the last three if needed. Never more than three words, and never a run wider than
 *     45% of the column, so nothing can overflow on a phone. Skipped when the line above would end under 80%
 *     of the column (that would trade a widow for a dent).
 * Chrome and Edge also get text-wrap:pretty on the same running text (it re-sets the last lines together, as the
 * rules ask). Safari does not: its pretty re-breaks the whole paragraph and Albert found the rag worse (2 Dec 2026).
 * ?rag=2 adds: "a", "an" and "the" stay with the next word. Measured on home, About, Resume and the SP case at
 *   375/768/1440: a third fewer lines ending on a weak word, but the edge gets about 1.5 points less even, which
 *   the rules rank as the bigger problem, so ?rag=1 is the recommended level.
 * Scope: running text (p, li, figcaption, blockquote) in main and in the resume modal (dialog.agr).
 * Runs only after the page has loaded plus 1.2s (and 1.2s after later changes), so the other site scripts that find
 * blocks by their text ("View resume", "What I bring"...) have already run: on 20 Dec 2026 the first live version
 * turned "View resume →" into non-breaking spaces before about-body.js looked for it, and About went blank.
 * Text inside links and buttons is never touched.
 * Left alone: headings, buttons, navbar, footer, centred or justified text, the home intro.
 */
(function () {
  try {
    var KEY = "agRag";
    var m = location.search.match(/[?&]rag=(\d)/);
    if (m) sessionStorage.setItem(KEY, m[1]);
    var saved = sessionStorage.getItem(KEY);
    var level = saved === null ? 1 : +saved;
    if (!level) return;
    var root = document.documentElement;
    root.classList.add("ag-rag");
    var ua = navigator.userAgent, webkit = /AppleWebKit/.test(ua) && !/Chrome\/|Chromium|Edg\//.test(ua);
    if (!webkit && window.CSS && CSS.supports("text-wrap", "pretty")) {
      root.classList.add("ag-rag-pretty");
      var st = document.createElement("style");
      st.textContent = "html.ag-rag-pretty main :is(p,li,figcaption,blockquote),html.ag-rag-pretty dialog.agr :is(p,li){text-wrap:pretty}";
      document.head.appendChild(st);
    }

    var NB = "\u00a0";
    var SEL = "main p, main li, main figcaption, main blockquote, dialog.agr p, dialog.agr li";
    var SKIP = "h1,h2,h3,h4,h5,h6,button,nav,.super-navbar,.site-footer,.ag-btn-light,.ag-btn-dark,.ag-intro,[contenteditable],code,pre,table";
    var done = new WeakSet();
    var items = []; // { el, dyn: [ [textNode, index], ... ] }

    // Text inside links and buttons is never touched: other site scripts find them by their text ("View resume", ...)
    function inLink(n) { return !!(n.parentElement && n.parentElement.closest("a,button,[role=button]")); }
    function textNodes(el) {
      var out = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = tw.nextNode())) out.push(n);
      return out;
    }

    /* Fixed glue, inside each text node */
    var MON = "(?:January|February|March|April|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\\.?";
    var RULES = [
      [/ (?=[\u2197\u2192])/g, NB],                                   // before ↗ →
      [/(^|[\s\u00a0(])(\d+(?:[.,]\d+)*\+?) (?=[A-Za-z])/g, "$1$2" + NB],       // number + what it counts
      [new RegExp("\\b(" + MON + ") (?=\\d)", "g"), "$1" + NB],        // month + year
      [/ (?=[\u2013\u2014] )/g, NB],                                    // dash never starts a line
      [/(^|[\s\u00a0(])I (?=\S)/g, "$1I" + NB]                         // a lone "I" never ends a line
    ];
    // ?rag=2 also keeps "a", "an", "the" and "I" with the next word (fewer split phrases, slightly more uneven edge)
    if (level > 1) RULES.push([/(^|[\s\u00a0(])(a|an|the|A|An|The) (?=\S)/g, "$1$2" + NB]);
    function fixedGlue(el) {
      textNodes(el).forEach(function (n) {
        if (inLink(n)) return;
        var v = n.nodeValue, o = v;
        for (var i = 0; i < RULES.length; i++) v = v.replace(RULES[i][0], RULES[i][1]);
        if (v !== o) n.nodeValue = v;
      });
    }

    /* Ordinary spaces of the paragraph, in reading order: [node, index] */
    function spaces(el) {
      var out = [];
      textNodes(el).forEach(function (n) {
        var v = n.nodeValue;
        for (var i = 0; i < v.length; i++) if (v.charCodeAt(i) === 32) out.push([n, i]);
      });
      return out;
    }
    function setChar(n, i, c) { n.nodeValue = n.nodeValue.slice(0, i) + c + n.nodeValue.slice(i + 1); }

    function colWidth(el) {
      var cs = getComputedStyle(el);
      return el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }
    function rangeRects(n1, i1, n2, i2) {
      var r = document.createRange();
      r.setStart(n1, i1); r.setEnd(n2, i2);
      return r.getClientRects();
    }
    function endOf(el) {
      var ns = textNodes(el);
      for (var k = ns.length - 1; k >= 0; k--) {
        var v = ns[k].nodeValue.replace(/\s+$/, "");
        if (v.length) return [ns[k], v.length];
      }
      return null;
    }
    /* Last line of the paragraph: words after the last space that starts a new line */
    function lastLine(el, sp, end) {
      var endR = rangeRects(end[0], end[1] - 1, end[0], end[1]);
      if (!endR.length) return null;
      var top = endR[endR.length - 1].top, words = 0, from = null;
      for (var k = sp.length - 1; k >= 0; k--) {
        var r = rangeRects(sp[k][0], sp[k][1] + 1, sp[k][0], Math.min(sp[k][1] + 2, sp[k][0].nodeValue.length));
        if (!r.length) continue;
        if (Math.abs(r[0].top - top) > 4) break;
        words++; from = k;
      }
      return { words: words, from: from, top: top };
    }

    function dynamicGlue(it) {
      var el = it.el;
      if (!el.isConnected || !el.offsetWidth) return;
      var W = colWidth(el);
      var end = endOf(el);
      if (!end || W < 120) return;
      for (var step = 0; step < 2; step++) {
        var sp = spaces(el);
        if (sp.length < 6) return;
        var ll = lastLine(el, sp, end);
        if (!ll) return;
        var startR = rangeRects(el.firstChild ? textNodes(el)[0] : end[0], 0, end[0], end[1]);
        var lineCount = 0, prevTop = null;
        for (var q = 0; q < startR.length; q++) if (prevTop === null || Math.abs(startR[q].top - prevTop) > 4) { lineCount++; prevTop = startR[q].top; }
        if (lineCount < 2) return;
        var endR = rangeRects(end[0], end[1] - 1, end[0], end[1]);
        var left = el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft);
        var lastW = endR[endR.length - 1].right - left;
        var widow = ll.words === 1, stub = lastW < W * 0.25;
        if (!widow && !stub) return;
        // join the last space before the last line, if the joined run stays narrow
        var gap = sp[sp.length - 1 - (ll.words - 1)];
        if (!gap || ll.words >= 3 || inLink(gap[0])) return;
        var runStart = sp[sp.length - 1 - ll.words];
        var rs = runStart ? rangeRects(runStart[0], runStart[1] + 1, end[0], end[1]) : null;
        var runW = 0;
        if (rs) for (var z = 0; z < rs.length; z++) runW += rs[z].width;
        if (!rs || runW > W * 0.45) return;
        // the line above loses its last word: skip if that would leave a dent (line ending under 80% of the column)
        var before = runStart ? rangeRects(runStart[0], Math.max(0, runStart[1] - 1), runStart[0], runStart[1]) : null;
        if (!before || !before.length || (before[before.length - 1].right - left) < W * 0.8) return;
        setChar(gap[0], gap[1], NB);
        it.dyn.push(gap);
      }
    }
    function undoDynamic(it) {
      it.dyn.forEach(function (g) { if (g[0].nodeValue.charAt(g[1]) === NB) setChar(g[0], g[1], " "); });
      it.dyn = [];
    }

    function eligible(el) {
      if (done.has(el) || el.closest(SKIP)) return false;
      if (el.parentElement && el.parentElement.closest("p,li,figcaption,blockquote") && el.tagName !== "LI") return false;
      var cs = getComputedStyle(el);
      if (cs.textAlign === "center" || cs.textAlign === "justify" || !el.getClientRects().length) return false;
      return /\S/.test(el.textContent);
    }
    function scan() {
      [].forEach.call(document.querySelectorAll(SEL), function (el) {
        if (!eligible(el)) return;
        done.add(el);
        fixedGlue(el);
        var it = { el: el, dyn: [] };
        if (el.textContent.trim().split(/[\s\u00a0]+/).length >= 8) { items.push(it); dynamicGlue(it); }
      });
    }

    var lastW = innerWidth, t1 = 0, t2 = 0;
    function relayout() {
      items = items.filter(function (it) { return it.el.isConnected; });
      items.forEach(undoDynamic);
      items.forEach(dynamicGlue);
    }
    addEventListener("resize", function () {
      if (innerWidth === lastW) return;
      lastW = innerWidth;
      clearTimeout(t1); t1 = setTimeout(relayout, 150);
    });

    function start() {
      var a = document.querySelector("article.notion-root");
      if (a && !Object.keys(a).some(function (k) { return k.indexOf("__reactFiber") === 0; }) && performance.now() < 6000) return setTimeout(start, 80);
      if (document.readyState !== "complete") return addEventListener("load", function () { setTimeout(start, 1200); }, { once: true });
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
        scan();
        // content built later (home/About blocks, case CSS, resume modal) and late layout changes
        new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(scan, 1200); })
          .observe(document.body, { childList: true, subtree: true });
        [1500, 3500].forEach(function (ms) { setTimeout(relayout, ms); });
      });
    }
    start();
  } catch (e) {}
})();
