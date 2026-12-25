/* Visits · albertglosada.com and its Lab subdomains (24 Dec 2026)
   One Umami website for every address, so a visit can be followed from a subdomain to the portfolio. No cookies for visitors.
   The same file lives in albertglosada-labs as shared/analytics.js. The click names below are for the
   portfolio, so that copy can go without them; change the rest in both together.
   - Only runs on the public addresses (albertgl.com is the planned new domain), never on previews.
   - Every home is "/", so a subdomain reports as /lab/<name>, and its #views as /lab/<name>/<view>.
   - From the address only the utm_* labels are kept: test flags and click ids are dropped.
   - Clicks that do not change the page are counted by name: resume, PDF, email, LinkedIn, case index, next project.
   - ?stats=off stops counting this browser on every address (Albert's own visits); ?stats=on counts it again. */
(function () {
  var host = location.hostname;
  if (!/(^|\.)albert(glosada|gl)\.com$/.test(host) || window.agVisit) return;

  // Albert's own browsers: one cookie for every address, set only by ?stats=off and renewed on each visit (Safari keeps it 7 days)
  var stats = (/[?&]stats=(on|off)\b/.exec(location.search) || [])[1], off = /(^|; )agStats=off\b/.test(document.cookie);
  try { // the first version kept it per address
    if (localStorage.getItem("umami.disabled")) { off = true; localStorage.removeItem("umami.disabled"); }
  } catch (e) {}
  if (stats) off = stats === "off";
  if (off || stats) document.cookie = "agStats=off; domain=." + host.split(".").slice(-2).join(".") + "; path=/; max-age=" + (off ? 34560000 : 0) + "; secure; samesite=lax";
  if (off) return;

  var parts = host.split("."), sub = parts.length > 2 && parts[0] !== "www" ? parts[0] : "", last;

  window.agVisit = function (type, payload) {
    if (!payload || !payload.url) return payload;
    var url = new URL(payload.url, location.href), path = url.pathname, labels = new URLSearchParams();
    if (sub) {
      var view = url.hash.slice(1).split("/"); // "#tenth/<drawing>/street": what a visitor draws is never sent
      path = "/lab/" + sub + (path === "/" ? "" : path.replace(/\/$/, ""));
      if (/^[a-z0-9-]{1,30}$/.test(view[0])) path += "/" + view[0] + (view.length > 1 && view[view.length - 1] === "street" ? "/street" : "");
    }
    url.searchParams.forEach(function (value, key) { if (/^utm_/.test(key)) labels.set(key, value); });
    if (!payload.name) { // a page view: the same page twice in a row is one
      if (path === last) return false;
      last = path;
    }
    if (payload.referrer) payload.referrer = payload.referrer.split("#")[0];
    var query = labels.toString();
    payload.url = path + (query ? "?" + query : "");
    return payload;
  };

  // Umami follows pushState on its own, but not a change of #view
  if (sub) addEventListener("hashchange", function () {
    if (window.umami) umami.track(function (visit) { visit.url = location.href; return visit; });
  });

  // The name of a click worth counting, and its detail. Names show as they are in Umami, under Events
  function click(el) {
    var href = el.getAttribute("href") || "", label = el.getAttribute("aria-label") || "";
    if (/^mailto:/i.test(href)) return ["Email"];
    if (/linkedin\.com\/in\/albertglosada/i.test(href)) return ["LinkedIn"]; // not the people of a case's team
    if (/resume[^/]*\.pdf(\?|$)/i.test(href)) return ["Download resume PDF"];
    if (/\/about\/resume\/?$/.test(href)) return ["Open resume"];
    if (/^copy email/i.test(label)) return ["Copy email"];
    if (el.matches('[role="tab"][data-v="ai"][aria-selected="false"]')) return ["Resume for agents"];
    if (el.matches(".ag-toc-pill[aria-expanded='false']")) return ["Open case index"];
    if (el.matches(".ag-next, .ag-un")) return ["Next project", { from: el.matches(".ag-un") ? "index" : "card" }];
    if (el.matches(".ag-toc-sheet a")) {
      var name = el.cloneNode(true), number = name.querySelector(".n");
      if (number) number.remove();
      return ["Case index section", { section: name.textContent.trim() }];
    }
  }
  addEventListener("click", function (e) { // on window and capturing, so it runs before the page's own handlers
    var el = e.isTrusted && e.target.closest && e.target.closest("a, button"), what = el && window.umami && click(el);
    if (what) umami.track(what[0], what[1]);
  }, true);
  // With a mouse the case index opens on hover, before any click: count it once it has stayed open, not when the pointer just passes over
  var hover;
  addEventListener("pointerover", function (e) {
    var pill = e.pointerType !== "touch" && e.target.closest && e.target.closest(".ag-toc-pill[aria-expanded='false']");
    if (!pill) return;
    clearTimeout(hover);
    hover = setTimeout(function () {
      if (window.umami && pill.getAttribute("aria-expanded") === "true") umami.track("Open case index");
    }, 600);
  }, true);

  var tag = document.createElement("script");
  tag.src = "https://cloud.umami.is/script.js";
  tag.defer = true;
  tag.setAttribute("data-website-id", "0980f03d-b3c5-4f69-8f32-51c3094fa988");
  tag.setAttribute("data-before-send", "agVisit");
  document.head.appendChild(tag);
})();
