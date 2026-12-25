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
  function watch() {
    new MutationObserver(buttons).observe(document.body, { childList: true, subtree: true });
    wide.addEventListener("change", buttons);
  }
  if (document.body) watch(); else document.addEventListener("DOMContentLoaded", watch);
})();
