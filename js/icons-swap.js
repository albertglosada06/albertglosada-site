/* ICONS · replaces the old inline SVGs (Lucide and hand-drawn) with Material Symbols Rounded.
   Needs dist/icons.js (window.agIcons). Each icon is recognised by the start of its path, so it also
   works on buttons that other scripts create (carousel, copy email, video, case index). */
(function(){
  if (window.__agIconSwap) return; window.__agIconSwap = 1;
  var P = window.agIcons; if (!P) return;
  // [start of the old path, new icon, size in px or null to keep the SVG's own]
  var MAP = [
    ["m15 18-6-6 6-6", "chevron-left", null],          // carousels (Lucide)
    ["m9 18 6-6-6-6", "chevron-right", null],
    ["M5 1 1 5l4 4M11 1l4 4-4 4", "compare", 22],       // Before / After handle
    ["M3 7.5 6 4.5l3 3", "expand-less", 18],          // case index pill
    ["M20 6 9 17l-5-5", "check", null],                  // email copied
    ["M5 15H4a2 2 0 0 1-2-2V4", "copy", null],           // copy email (Lucide)
    ["M12 21.35 10.55 20.03", "favorite", null],         // footer heart
    ["M12 20C14.2333 20", "replay", null]                // restart video
  ];
  function swap(svg){
    if (svg.__agi) return;
    var paths = svg.querySelectorAll("path"), hit = null;
    for (var i = 0; i < paths.length && !hit; i++){
      var d = paths[i].getAttribute("d") || "";
      for (var j = 0; j < MAP.length; j++) if (d.indexOf(MAP[j][0]) === 0) { hit = MAP[j]; break; }
    }
    if (!hit) return;
    svg.__agi = 1;
    svg.setAttribute("viewBox", "0 -960 960 960");
    svg.setAttribute("fill", "currentColor");
    ["stroke","stroke-width","stroke-linecap","stroke-linejoin"].forEach(function(a){ svg.removeAttribute(a); });
    if (hit[2]) { svg.setAttribute("width", hit[2]); svg.setAttribute("height", hit[2]); svg.style.width = hit[2] + "px"; svg.style.height = hit[2] + "px"; }
    svg.classList.add("ag-svg", "ag-svg--" + hit[1]);
    svg.innerHTML = '<path d="' + P[hit[1]] + '"/>';
  }
  function svgHtml(n, z, cls){
    return '<svg class="ag-svg ag-svg--' + n + (cls ? " " + cls : "") + '" width="' + z + '" height="' + z + '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="' + P[n] + '"/></svg>';
  }
  // Home snippet buttons: the text characters ← → become arrow icons
  function arrowBtn(b, n){
    if (b.__agi || !/^[\u2190\u2192]$/.test(b.textContent.trim())) return;
    b.__agi = 1; b.innerHTML = svgHtml(n, 20);
  }
  // Home and About LinkedIn buttons: the trailing text arrow becomes an icon, centred with the label
  function ghost(a){
    if (a.__agi || !/\u2197\s*$/.test(a.textContent)) return;
    a.__agi = 1; a.textContent = a.textContent.replace(/\s*\u2197\s*$/, "");
    a.insertAdjacentHTML("beforeend", svgHtml("arrow-outward", 16, "ag-out"));
  }
  // About, links in the text ("View resume →"): the arrow typed in Notion becomes the rounded icon (.ag-i, css/icons.css)
  function link(a){
    var n = a.lastChild, m, i;
    while (n && !(n.nodeType === 3 && n.data.trim())) n = n.nodeType === 1 && n.classList.contains("ag-i") ? null : n.previousSibling;
    if (!n || !(m = /^([^]*?)\s*([\u2192\u2197])\s*$/.exec(n.data))) return;
    n.data = m[1] + "\u00a0"; // only the text changes: React keeps its node
    i = document.createElement("span"); i.setAttribute("aria-hidden", "true");
    i.className = "ag-i ag-i--arrow-" + (m[2] === "\u2192" ? "forward" : "outward");
    i.style.margin = m[2] === "\u2192" ? "0 -2px 0 1px" : "0 -3px 0 0"; // 7-8px drawn from the text, as in the LinkedIn button; on the right the air of the drawing goes, so that the line ends with the arrow
    a.insertBefore(i, n.nextSibling);
  }
  var raf = 0;
  function scan(){
    raf = 0;
    document.querySelectorAll("svg:not(.ag-svg)").forEach(swap);
    document.querySelectorAll(".ht-prev").forEach(function(b){ arrowBtn(b, "arrow-back"); });
    document.querySelectorAll(".ht-next").forEach(function(b){ arrowBtn(b, "arrow-forward"); });
    document.querySelectorAll("main.page__index .ht-ghost, .at-ghost").forEach(ghost);
    document.querySelectorAll("main.page__about .notion-text a.notion-link").forEach(link);
  }
  function req(){ if (!raf) raf = requestAnimationFrame(scan); }
  // Wait until React has hydrated the page (article.notion-root carries a __reactFiber key):
  // touching the DOM earlier triggers React error #418 and the changes get wiped. Give up waiting after 4 s.
  var t0 = Date.now();
  function hydrated(){
    var a = document.querySelector("article.notion-root");
    return a && Object.keys(a).some(function(k){ return k.indexOf("__reactFiber") === 0; });
  }
  function start(){
    if (!hydrated() && Date.now() - t0 < 4000) return setTimeout(start, 60);
    scan();
    new MutationObserver(req).observe(document.documentElement, { childList: true, subtree: true });
  }
  start();
})();
