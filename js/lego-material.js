/* Lego footer bricks with the dimensional-icons material · TEST (19 Dec 2026), About only.
   Inert unless the URL has ?legomat=1 (kept for the tab in sessionStorage agLegoMat; ?legomat=0 off).
   footer-lego.js paints each brick as a flat colour with CSS studs. Here every brick gets a pre-rendered
   picture of the same shape and colour instead: matte plastic with fine grain, light from the top left
   (as in the 3D icons), softly rounded edges and studs with a visible wall. Colours are the footer's own
   palette. Rendered at 2x (img/lego/<w>x<h>-<colour>.png, 24px per stud cell); footer-lego.js is untouched,
   so drag, stacking and shadows keep working. */

(() => {
  try {
    const q = new URLSearchParams(location.search).get("legomat");
    if (q === "0") sessionStorage.removeItem("agLegoMat");
    else if (q !== null) sessionStorage.setItem("agLegoMat", "1");
    if (!sessionStorage.getItem("agLegoMat")) return;
  } catch (e) {
    if (!/[?&]legomat=1/.test(location.search)) return;
  }

  const me = document.currentScript && document.currentScript.src;
  const base = me && /\/(dist|js)\/[^/]+$/.test(me)
    ? me.replace(/\/(dist|js)\/[^/]+$/, "/img/lego/")
    : "https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@main/img/lego/";

  // footer-lego.js palette (base colour) -> picture name
  const COL = { "255,212,59": "yellow", "240,71,60": "red", "59,130,240": "blue", "244,243,239": "white" };
  const U = 24;

  const css = document.createElement("style");
  css.textContent = ".ag-br.agm{background-size:100% 100%!important;background-repeat:no-repeat!important;box-shadow:none!important;border-radius:3.5px}.ag-br.agm i{display:none}";
  document.head.appendChild(css);

  function dress(el) {
    const m = (el.style.backgroundColor || "").match(/(\d+),\s*(\d+),\s*(\d+)/);
    const col = m && COL[m[1] + "," + m[2] + "," + m[3]];
    const w = Math.round(parseFloat(el.style.width) / U), h = Math.round(parseFloat(el.style.height) / U);
    if (!col || !w || !h) return;
    const url = `${base}${w}x${h}-${col}.png`;
    if (el.style.backgroundImage.indexOf(url) > -1) return;
    el.classList.add("agm");
    el.style.backgroundImage = `url("${url}")`;
  }

  function run() { document.querySelectorAll(".ag-board .ag-br").forEach(dress); }
  run();
  // bricks are built late (reveal) and repainted when they move: keep watching
  new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
})();
