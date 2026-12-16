/* SNIPPETS TAGS FROM NOTION (16 Dec 2026)
   The home Snippets carousel labels used to be hardcoded in home-head.js (array K, matched by image
   filename, with an index fallback). Now each card's labels come from the Notion "Tags" multi-select
   of the Snippets database (the gallery view shows Tags; the card content stays hidden by home-head).
   Same markup and look as before (.ht-sn-tags > .ht-sn-tag). If a card has no Notion tags, whatever
   home-head drew is left alone. Tags sit above the video player of the video slide (z-index 4).
   ?snt=0 = off (home-head labels). */
(function () {
  try {
    if (/[?&]snt=0\b/.test(location.search)) return;
  } catch (e) {}

  var s = document.createElement("style");
  s.textContent =
    "main.page__index .ht-snips .ht-sn .ht-sn-tags{z-index:4}" +
    "main.page__index .ht-snips .ht-sn .notion-collection-card__content{display:none!important}";
  document.head.appendChild(s);

  function labels(card) {
    var out = [];
    var nodes = card.querySelectorAll(
      ".notion-collection-card__content .notion-property__multi_select .notion-pill," +
      ".notion-collection-card__content .notion-property__multi_select [class*='pill']," +
      ".notion-collection-card__content [class*='multi_select'] [class*='pill']," +
      ".notion-collection-card__content .notion-pill"
    );
    [].forEach.call(nodes, function (n) {
      var t = (n.textContent || "").replace(/\s+/g, " ").trim();
      if (t && out.indexOf(t) < 0) out.push(t);
    });
    return out;
  }

  function apply() {
    var cards = document.querySelectorAll("main.page__index .ht-snips .ht-sn");
    [].forEach.call(cards, function (card) {
      var l = labels(card);
      if (!l.length) return;
      var key = l.join("|");
      var g = card.querySelector(":scope > .ht-sn-tags");
      if (g && g.getAttribute("data-snt") === key) return;
      if (!g) {
        g = document.createElement("span");
        g.className = "ht-sn-tags";
        g.setAttribute("aria-hidden", "true");
        card.appendChild(g);
      }
      g.setAttribute("data-snt", key);
      g.textContent = "";
      l.forEach(function (t) {
        var p = document.createElement("span");
        p.className = "ht-sn-tag";
        p.textContent = t;
        g.appendChild(p);
      });
    });
    return cards.length;
  }

  /* home-head builds the cards and draws its own labels on a 400ms interval for ~16s;
     keep overwriting until then, then a slow check for client-side navigation. */
  var n = 0;
  var t = setInterval(function () {
    apply();
    if (++n > 50) {
      clearInterval(t);
      setInterval(apply, 1500);
    }
  }, 400);
})();
