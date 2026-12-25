/* Lab in black · TEST (25 Dec 2026). Only with ?dark=1, kept for the tab in sessionStorage agLabDark; ?dark=0 turns it off.
   Loaded from the site HEAD by a one-line check, so nobody else downloads it. The CSS (css/lab-dark.css) travels
   inside the built file, in place of __CSS__, so the page is never seen white first.
   When it goes live for everyone the CSS moves to css/labs.css without the flag. */
(function () {
  var q = new URLSearchParams(location.search).get("dark"), on = q === "1";
  try {
    if (q === "1") sessionStorage.setItem("agLabDark", "1");
    else if (q === "0") sessionStorage.removeItem("agLabDark");
    on = sessionStorage.getItem("agLabDark") === "1";
  } catch (e) {}
  if (!on) return;

  var de = document.documentElement;
  var st = document.createElement("style");
  st.id = "ag-lab-dark-css";
  st.textContent = "__CSS__";
  document.head.appendChild(st);
  de.classList.add("ag-lab-dark");
  /* only a change of page fades: the first paint is already dark */
  addEventListener("load", function () { setTimeout(function () { de.classList.add("ag-lab-fade"); }, 300); });

  /* over the dark veil the resume's dark download buttons become the site's light ones (phones keep them: white page) */
  var wide = matchMedia("(min-width:601px)");
  function buttons() {
    var light = wide.matches && !!document.querySelector("main.page__lab");
    [].forEach.call(document.querySelectorAll("dialog.agr .ag-rv-a.ag-btn-dark,dialog.agr .ag-rv-a.ag-btn-light"), function (a) {
      if (a.classList.contains("ag-btn-light") === light) return;
      a.classList.toggle("ag-btn-light", light);
      a.classList.toggle("ag-btn-dark", !light);
    });
  }

  /* Panot's picture draws itself, lines first and stone after, 8 s a turn, as in the Lab section of the home (js/home-lab.js):
     same lines (dist/home-lab-panot.json), one SVG over each picture. It sleeps off screen; with reduced motion, only the stone. */
  var SVG = "http://www.w3.org/2000/svg", TURN = 8000, still = matchMedia("(prefers-reduced-motion:reduce)"), drawings;
  var file = document.currentScript.src.replace(/lab-dark(\.min)?\.js.*$/, "home-lab-panot.json");
  function draw(box, d) {
    var svg = document.createElementNS(SVG, "svg"), seen = false, timer = 0;
    svg.setAttribute("class", "ag-labs-lines"); svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 " + d.size.join(" ")); svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    d.lines.forEach(function (l) {
      var p = document.createElementNS(SVG, "path");
      p.setAttribute("pathLength", 1); p.setAttribute("d", l[1]); p.style.animationDelay = l[0] * 1.6 + "ms"; svg.appendChild(p);
    });
    box.appendChild(svg);
    box.style.setProperty("background", d.ground, "important");
    new ResizeObserver(function () { // 1px at any size
      var b = box.getBoundingClientRect();
      if (b.width) svg.style.strokeWidth = 1 / Math.max(b.width / d.size[0], b.height / d.size[1]);
    }).observe(box);
    function turn() {
      clearTimeout(timer);
      box.classList.remove("is-drawing");
      if (!seen || still.matches || !box.isConnected) return;
      void box.offsetWidth;
      box.classList.add("is-drawing");
      timer = setTimeout(turn, TURN);
    }
    new IntersectionObserver(function (es) {
      var on = es[es.length - 1].isIntersecting;
      if (on !== seen) { seen = on; turn(); }
    }, { threshold: .4 }).observe(box);
    still.addEventListener("change", turn);
  }
  function draws() {
    var root = document.querySelector("main.page__lab article[data-ag-labs]"); // js/labs.js is done with it
    if (!root || root.hasAttribute("data-ag-drawn")) return;
    root.setAttribute("data-ag-drawn", "");
    drawings = drawings || fetch(file).then(function (r) { return r.json(); });
    drawings.then(function (all) {
      root.querySelectorAll(".notion-image").forEach(function (box) {
        var img = box.querySelector("img"), name = img && (/([^/]+)\.\w+(\?|$)/.exec(img.getAttribute("src") || "") || [])[1];
        if (all[name]) draw(box, all[name]);
      });
    }).catch(function () { drawings = null; }); // without the lines, the still picture
  }
  function watch() {
    new MutationObserver(function () { buttons(); draws(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-ag-labs"] });
    draws();
    wide.addEventListener("change", buttons);
  }
  if (document.body) watch(); else document.addEventListener("DOMContentLoaded", watch);
})();
