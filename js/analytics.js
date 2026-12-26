/* Visits · albertglosada.com and its Lab subdomains (24 Dec 2026)
   One Umami website for every address, so a visit can be followed from a subdomain to the portfolio. No cookies for visitors.
   The same file lives in albertglosada-labs as shared/analytics.js: change both together.
   - Only runs on the public addresses (albertgl.com is the planned new domain), never on previews.
   - Every home is "/", so a subdomain reports as /lab/<name>, and its #views as /lab/<name>/<view>.
   - From the address only the utm_* labels are kept: test flags and click ids are dropped.
   - Every button, link and carousel is counted by name (see click). What people type is never sent.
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
      if (payload.name) url.hash = location.hash; // Umami does not notice a change of #view, so an action would keep the previous one
      var view = url.hash.slice(1).split("/"); // "#tenth/<drawing>/street": what a visitor draws is never sent
      path = "/lab/" + sub + (path === "/" ? "" : path.replace(/\/$/, ""));
      if (/^[a-z0-9-]{1,30}$/.test(view[0])) path += "/" + view[0] + (view.length > 1 && view[view.length - 1] === "street" ? "/street" : "");
    }
    url.searchParams.forEach(function (value, key) { if (/^utm_/.test(key)) labels.set(key, value); });
    if (!payload.name) { // a page view: the same page twice in a row is one
      if (path === last) return false;
      last = path;
      gate();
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

  // What people do on a page. The names show as they are in Umami, under Events; the detail says which one
  function track(name, detail) { if (window.umami) umami.track(name.slice(0, 50), detail); } // Umami cuts names at 50
  function text(el) { return el.textContent.replace(/\s+/g, " ").trim().slice(0, 60); }

  function indexText(link) { // the section's name without its number
    var name = link.cloneNode(true), number = name.querySelector(".n");
    if (number) number.remove();
    return text(name);
  }

  // The sections of a case, as its index names them. The two older cases have no index: their big headings
  function sections() {
    var links = document.querySelectorAll(".ag-toc-sheet a[href^='#']");
    if (!links.length) return [].map.call(document.querySelectorAll(".parent-page__work .notion-root > h1:not(.portfolio-dark-copy)"), function (h) { return { h: h, name: text(h) }; });
    return [].map.call(links, function (link) { return { h: document.getElementById(link.getAttribute("href").slice(1)), name: indexText(link) }; }).filter(function (s) { return s.h; });
  }
  // The section an element is in: it says which video or carousel of the page it is
  function section(el) {
    return sections().reduce(function (found, s) { return s.h.compareDocumentPosition(el) & 4 ? s.name : found; }, "");
  }
  function carousel(el) {
    if (el.closest(".cc")) return "Cabify projects";
    if (el.closest(".ht-snips")) return "Snippets";
    var box = el.closest(".notion-callout");
    if (el.closest(".ag-st") || (box && box.querySelector(".portfolio-carousel-btn"))) return section(el) || "Case images"; // .ag-st: its dots
  }

  // Playing with something counts once per page, not once per press
  var done = {};
  function once(name, detail) {
    var key = location.pathname + (sub ? location.hash : "") + name + JSON.stringify(detail || "");
    if (window.umami && !done[key]) { done[key] = true; track(name, detail); }
  }

  // Lab subdomains: "Bricks: Undo", "Panot: View on street". Buttons whose words change with the language, or with each piece, have a fixed name here
  var IDS = { lay: "View on street", back: "Back", backTo: "Back", fold: "Resize the tile", more: "About this project", more2: "About this project", prev: "Previous tile",
    next: "Next tile", rain: "Rain", reset: "Reset", shut: "Close", slidesShut: "Close", write: "Email", lamp: "Hour of the day", when: "Time of day" };
  var DATA = { open: "Open restaurant", place: "Open restaurant", pin: "Map pin", go: "Carousel dots", step: "Carousel arrows", view: "View", v: "View", mode: "See as", k: "Change colour" };
  function lab(what) { return sub.charAt(0).toUpperCase() + sub.slice(1) + ": " + what; }
  function labClick(el) {
    var href = el.getAttribute("href") || "", key, words;
    if (el.closest(".lang")) return [lab("Language"), { to: el.lang || text(el) }];
    if (/^(tel|mailto):/i.test(href)) return [lab(sub === "restaurants" ? "Contact restaurant" : "Email"), sub === "restaurants" ? { by: /^tel/i.test(href) ? "phone" : "email" } : undefined];
    if (href.charAt(0) === "#") return null; // a view of the page, counted as a visit to it
    if (href) {
      var to = new URL(href, location.href), other = /^(?:(\w+)\.)?albert(glosada|gl)\.com$/.exec(to.hostname);
      if (to.hostname === host) return null;
      if (other) return other[1] && other[1] !== "www" ? ["Open experiment", { name: other[1] }] : ["Go to the portfolio", { to: to.pathname }];
      return ["Open link", { to: to.hostname.replace(/^www\./, "") + to.pathname.replace(/\/$/, "") }];
    }
    if (sub === "panot" && el.closest("#look")) return [lab("View"), { to: el === el.parentNode.querySelector("button") ? "grid" : "timeline" }];
    if (sub === "panot" && el.closest("#caps")) return [lab("Open tile")];
    if (sub === "panot" && el.closest("#step")) return [lab("Photo arrows")];
    if (sub === "panot" && el.closest("figure")) return [lab("Open photo")];
    if (sub === "panot" && el.closest("#swatches")) return [lab("Change colour")];
    if (sub === "bricks" && el.matches(".pc")) return [lab("Add a brick")];
    if (sub === "bricks" && el.closest("#ideas")) return [lab("Open idea"), { idea: el.dataset.i || text(el) }];
    for (key in DATA) if (el.dataset[key]) return [lab(DATA[key]), { to: el.dataset[key] }];
    words = el.getAttribute("aria-label") || text(el);
    return [lab(sub === "panot" && IDS[el.id] || words || "Button")];
  }

  // The project cards of the home, with their place: "1 noa-evidence"
  var CARDS = ".notion-collection-card__anchor[href^='/work/']";
  function card(el) { return [].indexOf.call(document.querySelectorAll(CARDS), el) + 1 + " " + project(el.getAttribute("href")); }

  function click(el) {
    if (sub) return labClick(el);
    var href = el.getAttribute("href") || "", label = el.getAttribute("aria-label") || "", data = el.dataset, slides;
    var menu = el.closest(".super-navbar, .super-navigation-menu__items-wrapper, .ag-mc-box"), from = { from: menu ? "menu" : "page" };
    var contact = /^mailto:/i.test(href) ? "Email" : /^copy email/i.test(label) ? "Copy email" :
      /linkedin\.com\/in\/albertglosada/i.test(href) ? "LinkedIn" : ""; // not the people of a case's team
    // On a locked case, contacting Albert most likely means asking for its password
    if (contact) return locked() ? ["Contact from password page", { project: project(), by: contact }] : [contact, from];

    if (/resume[^/]*\.pdf(\?|$)/i.test(href)) return ["Download resume PDF"];
    if (/\/about\/resume\/?$/.test(href)) return ["Open resume", from];
    if (el.matches(".ag-rv-a[data-a='copy']")) return ["Copy resume .md"];
    if (el.matches(".ag-rv-a[data-a='down']")) return ["Download resume .md"];
    if (el.matches("[role='tab'][data-v]")) return el.getAttribute("aria-selected") === "true" ? null : [data.v === "ai" ? "Resume for agents" : "Resume for humans"];

    if (el.matches(".ag-toc-pill")) return el.getAttribute("aria-expanded") === "false" ? ["Open case index"] : null;
    if (el.matches(".ag-next, .ag-un")) return ["Next project", { from: el.matches(".ag-un") ? "index" : "card" }];
    if (el.matches(".ag-toc-sheet a")) return ["Case index section", { section: indexText(el) }];

    if (el.matches(".agpw-btn")) return null; // counted with its result, below
    if (el.matches(".super-navbar__menu-open")) return ["Open phone menu"];
    if (menu && href) return ["Menu", { to: el.matches(".super-navbar__logo") ? "Home" : text(el) }];
    if (el.matches(".ag-skytoggle")) return ["Sky switch", { to: el.matches(".is-day") ? "night" : "day" }];
    if (el.matches(".agl-word")) return ["LEGO word"];
    if (/^(play|pause|restart) video$/i.test(label)) return [label, { section: carousel(el) || section(el) }];
    if (el.matches("button") && !/autoplay/i.test(label) && (slides = carousel(el))) return void once("Use carousel", { carousel: slides });

    if (/^(blob|data|javascript):/.test(href)) return null;
    if (href) {
      var to = new URL(href, location.href), lab = /^(\w+)\.albert(glosada|gl)\.com$/.exec(to.hostname);
      if (lab && lab[1] !== "www") return ["Open experiment", { name: lab[1] }];
      if (to.hostname !== host) return ["Open link", { to: to.hostname.replace(/^www\./, "") + to.pathname.replace(/\/$/, "") }];
      if (/^\/work\/./.test(to.pathname)) return ["Open project", el.matches(CARDS) ? { project: project(to.pathname), card: card(el) } : { project: project(to.pathname) }];
      return ["Open page", { to: to.pathname + (to.pathname === location.pathname ? to.hash : "") }];
    }
    return ["Button", { button: label || text(el) }]; // any other button, new ones included
  }
  var hover;
  addEventListener("click", function (e) { // on window and capturing, so it runs before the page's own handlers
    var at = e.composedPath()[0], el = at.closest && at.closest("a[href], button, .super-navbar__menu-open"), what = el && click(el);
    // Clicks made by scripts don't count, except the picture of an experiment, which presses its button
    if (!what || (!e.isTrusted && what[0] !== "Open experiment")) return;
    if (what[0] === "Open case index") clearTimeout(hover); // not again as a hover
    track(what[0], what[1]);
  }, true);

  // With a mouse the case index and the word notes open on hover: count them once they have stayed open, not when the pointer just passes over
  addEventListener("pointerover", function (e) {
    var el = e.target.closest && e.target.closest(".ag-toc-pill[aria-expanded='false'], .ht-tw");
    if (!el || (e.pointerType === "touch" && !el.matches(".ht-tw"))) return;
    clearTimeout(hover);
    hover = setTimeout(function () {
      if (el.matches(".ht-tw")) { if (el.matches(":hover")) once("Word note", { word: text(el) }); }
      else if (el.getAttribute("aria-expanded") === "true") track("Open case index");
    }, 600);
  }, true);

  if (sub) addEventListener("change", function (e) { // the sliders: that they are used, not where they stop
    if (e.target.matches("input[type='range']")) once(lab(sub === "panot" && IDS[e.target.id] || e.target.getAttribute("aria-label") || "Slider"));
  }, true);

  // Swiping or dragging a carousel or the scene of an experiment, and picking up a LEGO brick
  var press;
  function start(e) {
    var at = e.touches ? e.touches[0] : e, slides = e.target.closest && (sub ? e.target.closest("canvas, #gap") && lab("Drag the scene") : carousel(e.target));
    press = slides && { x: at.clientX, y: at.clientY, slides: slides };
    if (e.target.closest && e.target.closest(".ag-bricks > *")) once("Play with bricks");
  }
  function move(e) {
    if (!press) return;
    var at = e.touches ? e.touches[0] : e, x = Math.abs(at.clientX - press.x);
    if (x > 30 && x > Math.abs(at.clientY - press.y)) { sub ? once(press.slides) : once("Use carousel", { carousel: press.slides }); press = null; }
  }
  var quiet = { capture: true, passive: true };
  ["touchstart", "pointerdown"].forEach(function (type) { addEventListener(type, start, quiet); });
  ["touchmove", "pointermove"].forEach(function (type) { addEventListener(type, move, quiet); });
  ["touchend", "pointerup"].forEach(function (type) { addEventListener(type, function () { press = null; }, quiet); });
  addEventListener("wheel", function (e) {
    var slides = !sub && Math.abs(e.deltaX) > 4 && Math.abs(e.deltaX) > Math.abs(e.deltaY) && e.target.closest && carousel(e.target);
    if (slides) once("Use carousel", { carousel: slides });
  }, quiet);

  // Locked cases: who reaches the password page, and whether they get in. What they type is never sent
  function locked() { return !!document.querySelector(".super-password-protection"); }
  function project(path) { return (path || location.pathname).split("/")[2]; }
  var arriving, waiting;
  function gate() { // on every page view. It has to stay for a second: with the password already given it can show for an instant
    var path = location.pathname, seen = 0, tries = 0;
    clearInterval(arriving);
    if (!/^\/work\/./.test(path)) return;
    arriving = setInterval(function () {
      seen = locked() ? seen + 1 : 0;
      if (seen > 3 && location.pathname === path) once("Password page", { project: project() });
      if (seen > 3 || ++tries > 40) clearInterval(arriving);
    }, 300);
  }
  function password(field) {
    var input = field && field.querySelector("input"), path = location.pathname, tries = 0;
    if (!input || !input.value || waiting) return;
    waiting = setInterval(function () {
      var here = location.pathname === path, result = here && (!locked() ? "Unlock case" : field.matches(".is-error") ? "Wrong password" : "");
      if (result) track(result, { project: project() });
      if (result || !here || ++tries > 48) waiting = clearInterval(waiting);
    }, 250);
  }
  addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".agpw-btn")) password(e.target.closest(".agpw-field"));
  }, true);
  addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.closest) password(e.target.closest(".agpw-field"));
  }, true);

  // How far people get. A section of a case counts after two seconds on screen, so the ones passed by on a fast scroll or a jump
  // from the index don't. The home, About and Lab count who reaches their closing, where the sky, the bricks and the pixels are
  var CLOSINGS = { "/": "Home", "/about": "About", "/lab": "Lab" }, place = "", since = 0;
  if (!sub) setInterval(function () {
    var path = location.pathname.replace(/(.)\/$/, "$1"), work = /^\/work\/./.test(path), left = document.documentElement.scrollHeight - scrollY - innerHeight, seen = [], now, dark;
    if (document.hidden || !(work || CLOSINGS[path]) || (work && locked())) return void (since = 0);
    if (work) {
      dark = document.querySelector(".portfolio-dark-lead-in"); // the dark closing; a case without it ends at the foot of the page
      if (scrollY > innerHeight && (dark ? dark.getBoundingClientRect().top < innerHeight * .8 : left < 100)) seen = ["end"];
      else sections().forEach(function (s, i) {
        var top = s.h.getBoundingClientRect().top, name = project() + " " + ("0" + (i + 1)).slice(-2) + " " + s.name; // with the case, because Umami lists the sections of every case together
        if (top < innerHeight * .66) seen = top > 0 ? seen.concat(name) : [name]; // the one being read, and any short one still on screen
      });
    } else if (scrollY > innerHeight / 2 && left < innerHeight * .3) seen = ["end"];
    now = seen.length ? path + seen[seen.length - 1] : "";
    since = now && now === place ? since + 1 : 0;
    place = now;
    if (since < 4) return;
    if (seen[0] !== "end") seen.forEach(function (name) { once("Read section", { section: name }); });
    else if (work) once("Finish case", { project: project() });
    else once("Reach the footer", { page: CLOSINGS[path] });
  }, 500);

  // Which project cards draw people in: seen (half of it on screen for a second), looked at (in the middle of the screen for three)
  // and opened (Open project). Comparing the three per place tells the pull of a project from the pull of being first
  var cards = {};
  if (!sub) setInterval(function () {
    if (document.hidden || location.pathname !== "/") return;
    [].forEach.call(document.querySelectorAll(CARDS), function (el) {
      var box = el.getBoundingClientRect(), name = card(el), ticks = cards[name] || (cards[name] = { seen: 0, looked: 0 });
      var wide = Math.min(box.right, innerWidth) - Math.max(box.left, 0), high = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
      ticks.seen = wide > 0 && high > 0 && wide * high > box.width * box.height / 2 ? ticks.seen + 1 : 0;
      ticks.looked = box.left < innerWidth / 2 && box.right > innerWidth / 2 && box.top < innerHeight / 2 && box.bottom > innerHeight / 2 ? ticks.looked + 1 : 0;
      if (ticks.seen > 2) once("See project card", { card: name });
      if (ticks.looked > 6) once("Look at project card", { card: name });
    });
  }, 500);

  // Time on each page, in steps, because Umami only knows how long a whole visit lasts. It stops while the tab is out of sight
  var STEPS = { 10: "10 s", 30: "30 s", 60: "1 min", 180: "3 min", 300: "5 min", 600: "10 min" }, spent = {};
  setInterval(function () {
    var page = sub ? "/lab/" + sub : last;
    if (!page || document.hidden || locked()) return;
    spent[page] = (spent[page] || 0) + 1;
    if (STEPS[spent[page]]) track("Time on page", { time: (page === "/" ? "Home" : page) + " " + STEPS[spent[page]] });
  }, 1000);

  // The pixels of Lab's closing light up under the pointer: they count once someone plays with them, not when they cross to a button
  var played = 0, before;
  function pixels(e) { return !sub && e.target.closest && e.target.closest(".notion-callout.bg-gray-light") && document.querySelector(".ag-labs-px") && !e.target.closest("a, button"); }
  addEventListener("pointermove", function (e) {
    if (!pixels(e)) return void (before = null);
    if (before) played += Math.hypot(e.clientX - before.x, e.clientY - before.y);
    before = { x: e.clientX, y: e.clientY };
    if (played > 1500) once("Play with the pixels");
  }, quiet);
  addEventListener("click", function (e) { if (e.isTrusted && pixels(e)) once("Play with the pixels"); }, true);

  var tag = document.createElement("script");
  tag.src = "https://cloud.umami.is/script.js";
  tag.defer = true;
  tag.setAttribute("data-website-id", "0980f03d-b3c5-4f69-8f32-51c3094fa988");
  tag.setAttribute("data-before-send", "agVisit");
  document.head.appendChild(tag);
})();
