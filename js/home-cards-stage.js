/* Home case cards with more presence (TEST, 2026-12-20).
 * Exploration after brenofrias.com/cases: taller cards on one surface tinted from the case,
 * bigger titles, media 7/12 inset, and an optional big result number.
 * Inert without a flag. Flags are kept for the tab in sessionStorage:
 *   ?hcs=a  dark stage on every card (the Cabify carousel stays)
 *   ?hcs=c  dark stage for Docplanner, Cabify as a row of three (needs the carousel off,
 *           so the page reloads once with &cc=0)
 *   ?hcs=l  layout of c on white cards (today's colours)
 *   ?hcs=i  today's home, photo inset 6px in the card (card 12, photo 6)
 *   ?hcs=j  same with card 16, inset 8, photo 8
 *   ?hcs=k  today's cards untouched, only Cabify as a row of three from 1181px (photo on top,
 *           full-bleed); narrower screens keep today's carousel
 *   ?hcs=0  off
 *   ?hts=40 card titles and big numbers at today's title size (40), default 44
 *   ?hm=1   big result number (works with or without ?hcs), ?hm=0 off
 * Card tones are hardcoded for the test only. If a direction is picked they become a
 * Notion property per case (site content lives in Notion). */
(function () {
  try {
    if (!/^\/?$/.test(location.pathname)) return;
    var q = location.search, ss = window.sessionStorage;
    function flag(name, key, re) {
      var m = new RegExp("[?&]" + name + "=(" + re + ")\\b").exec(q);
      if (m) { if (m[1] === "0") ss.removeItem(key); else ss.setItem(key, m[1]); }
      return ss.getItem(key);
    }
    var V = flag("hcs", "agHcs", "[acijkl0]"), HM = flag("hm", "agHm", "[01]");
    // ?hts=40 = today's card title size (40/44), default 44/50 = hero H1 and "Selected work".
    var T40 = flag("hts", "agHts", "40|44|0") === "40";
    var TFS = T40 ? 40 : 44, TLH = T40 ? 44 : 50, TLS = T40 ? "-.05em" : "-.03em";
    if (!V && !HM) return;
    if ((V === "c" || V === "l") && !/[?&]cc=0\b/.test(q)) {
      location.replace(location.pathname + (q ? q + "&" : "?") + "cc=0" + location.hash);
      return;
    }
    // k never needs cc=0 (the row is made out of the carousel itself): drop it from old links.
    if (V === "k" && /[?&]cc=0\b/.test(q)) {
      location.replace(location.pathname + (q.replace(/([?&])cc=0(&|$)/, function (m, a, b) { return b ? a : ""; })) + location.hash);
      return;
    }
    var html = document.documentElement;
    if (V) html.classList.add("hcs-" + V);
    if (HM) html.classList.add("hcs-hm");

    var P = "html body main.page__index" + ":not(#hcs1):not(#hcs2):not(#hcs3):not(#hcs4):not(#hcs5):not(#hcs6):not(#hcs7):not(#hcs8)";
    var G = P + " .notion-collection-gallery.large";
    var C = G + " > .notion-collection-card:not(.ht-sn)";
    var CAB = C + "[id^=block-work-cabify]";
    var TONES = {
      "noa-evidence": "#133a3e",
      "noa-notes": "#17324a",
      "cabify-super-app": "#2c2862",
      "cabify-hubs": "#24213f",
      "cabify-offer": "#0f3a31"
    };
    // ?hcs=l = layout of c on today's white cards (ink text, today's shadow and hairline).
    var S = V === "a" || V === "c" || V === "l", INS = V === "i" || V === "j";
    var DARK = V === "a" || V === "c", TRIO = V === "c" || V === "l";
    var on = DARK ? "rgba(255,255,255,.78)" : "var(--muted,#6b6b6b)";
    var tx = DARK ? "#fff" : "#252525", sub = DARK ? "rgba(255,255,255,.7)" : "var(--text,#4a4a4a)";
    var css = "";

    if (S) {
      css +=
        C + "{display:grid!important;grid-template-columns:5fr 7fr!important;height:clamp(460px,calc((100vh - 64px) * .66),540px)!important;min-height:0!important;border-radius:16px!important;overflow:hidden!important;" + (DARK ? "box-shadow:none!important" : "background:var(--surface,#fff)!important") + "}" +
        (DARK ? C + " > .ht-cardborder{display:none!important}" : C + " > .ht-cardborder{border-radius:16px!important}") +
        C + " > span:first-of-type{grid-column:2!important;grid-row:1!important;position:relative!important;display:block!important;overflow:hidden!important;margin:8px 8px 8px 0!important;border-radius:8px!important;min-height:0!important;height:auto!important;width:auto!important}" +
        C + " :is(.notion-collection-card__cover,video.ht-cv){position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;margin:0!important;border-radius:0!important}" +
        C + " .notion-collection-card__content{grid-column:1!important;grid-row:1!important;display:flex!important;flex-direction:column!important;padding:56px 56px 56px!important;background:transparent!important;width:auto!important;height:auto!important;border:0!important}" +
        C + " .notion-property__title,"+ C + " .notion-property__title *{font-size:" + TFS + "px!important;line-height:" + TLH + "px!important;letter-spacing:" + TLS + "!important;font-weight:450!important;color:" + tx + "!important}" +
        C + " .notion-property__title{margin:0!important;max-width:none!important}" +
        C + " .property-49655b40{margin-top:20px!important;max-width:420px!important}" +
        C + " .property-49655b40," + C + " .property-49655b40 *{color:" + sub + "!important;font-size:16px!important;line-height:26px!important}" +
        C + " :is(.ht-scope,.property-3d6c4355)," + C + " :is(.ht-scope,.property-3d6c4355) *{color:" + on + "!important;opacity:1!important}" +
        C + " :is(.ht-scope,.property-3d6c4355)::before{background-color:" + on + "!important}";
      if (DARK) Object.keys(TONES).forEach(function (k) {
        css += C + "#block-work-" + k + "{background:" + TONES[k] + "!important}";
      });
      // Every second big card flips (photo left, text right), like today's home.
      css += "@media (min-width:769px){" +
        C + ".hcs-flip{grid-template-columns:7fr 5fr!important}" +
        C + ".hcs-flip > span:first-of-type{grid-column:1!important;margin:8px 0 8px 8px!important}" +
        C + ".hcs-flip .notion-collection-card__content{grid-column:2!important}}";
      css += "@media (max-width:768px){" +
        C + "{grid-template-columns:1fr!important;grid-template-rows:auto auto!important;height:auto!important;min-height:0!important}" +
        C + " > span:first-of-type{grid-column:1!important;grid-row:1!important;margin:6px 6px 0!important;aspect-ratio:4/3;border-radius:10px!important}" +
        C + " .notion-collection-card__content{grid-column:1!important;grid-row:2!important;padding:24px 20px!important}" +
        C + " .notion-property__title," + C + " .notion-property__title *{font-size:32px!important;line-height:36px!important;letter-spacing:-.03em!important}" +
        C + " .property-49655b40{margin:12px 0 28px!important}" +
        C + " .property-49655b40," + C + " .property-49655b40 *{font-size:15px!important;line-height:22px!important}}";
    }

    // ?hcs=i / ?hcs=j: today's home exactly (sizes, 50/50, alternating, carousel), only the photo
    // sits inside the card with a concentric radius. i = card 12, inset 6, photo 6 (site radius);
    // j = card 16, inset 8, photo 8 (like the stage tests); phones j = 16 / 6 / 10.
    if (INS) {
      // Today the photo/video is absolutely placed over its half of the card (the span is
      // display:contents). Inset it with padding (object-fit works inside the content box)
      // and clip the padding away with a rounded inset, so sizes and positions stay as today.
      var CR = V === "i" ? 12 : 16;
      css += C + "," + C + " > .ht-cardborder{border-radius:" + CR + "px!important}" +
        C + " :is(.notion-collection-card__cover,video.ht-cv){box-sizing:border-box!important;background:transparent!important}";
    }

    // ?hcs=k: only the layout of the Cabify cards changes. Colours, radius, hairline, text sizes,
    // icon rows and hover stay as today; the title scales 40/44 -> 28/32 to fit the column.
    // The carousel stays in the page at every width; from 1181px its track is shown as a row, so
    // phones and tablets always keep today's carousel, also after a resize.
    if (V === "k") {
      var TR = P + " .cc-track", K = TR + " > .notion-collection-card[id^=block-work-cabify]";
      css +=
        "@media (min-width:1181px){" +
        TR + "{gap:16px!important;overflow:visible!important;scroll-snap-type:none!important;cursor:auto!important}" +
        P + " .cc .cc-ctl{display:none!important}" +
        K + "{flex:1 1 0!important;width:auto!important;min-width:0!important;display:flex!important;flex-direction:column!important;height:auto!important;min-height:0!important}" +
        K + " .notion-collection-card__cover{order:0!important;flex:none!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;aspect-ratio:4/3!important;border-radius:12px 12px 0 0!important}" +
        K + " .notion-collection-card__content{order:1!important;flex:1 1 auto!important;width:100%!important;height:auto!important;padding:32px!important;border-radius:0 0 12px 12px!important}" +
        K + " .notion-property__title," + K + " .notion-property__title *{font-size:28px!important;line-height:32px!important;letter-spacing:-.05em!important}" +
        // Room between the subtitle and the icon rows when the text fills the card.
        K + " .property-49655b40{margin-bottom:24px!important}}";
    }

    if (TRIO) {
      css +=
        "@media (min-width:769px){" +
        G + "{flex-direction:row!important;flex-wrap:wrap!important;column-gap:16px!important}" +
        G + " > :not([id^=block-work-cabify]){flex:0 0 100%!important;width:100%!important}" +
        CAB + "{flex:1 1 0!important;width:auto!important;min-width:0!important;display:flex!important;flex-direction:column!important;height:auto!important;min-height:0!important}" +
        CAB + " > span:first-of-type{order:0;flex:none!important;aspect-ratio:4/3;margin:8px 8px 0!important}" +
        CAB + " .notion-collection-card__content{order:1;flex:1 1 auto!important;padding:32px 32px 32px!important}" +
        CAB + " .notion-property__title," + CAB + " .notion-property__title *{font-size:28px!important;line-height:32px!important;letter-spacing:-.03em!important}" +
        CAB + " .property-49655b40," + CAB + " .property-49655b40 *{font-size:15px!important;line-height:22px!important}}" +
        "@media (min-width:769px) and (max-width:1180px){" + CAB + "{flex:0 0 100%!important}}";
    }

    if (HM) {
      var ink = tx, lab = DARK ? on : "var(--muted,#6b6b6b)";
      css +=
        C + " .property-3d6c4355.hcs-m{order:3!important;margin-top:auto!important;display:block!important}" +
        C + " .property-3d6c4355.hcs-m::before{display:none!important}" +
        C + " .ht-scope{order:4!important;margin-top:24px!important}" +
        C + " .property-49655b40{order:2!important}" +
        C + " .notion-property__title{order:1!important}" +
        C + " .hcs-num{display:block!important;font-size:48px!important;line-height:48px!important;letter-spacing:-.04em!important;font-weight:450!important;color:" + ink + "!important;font-variant-numeric:lining-nums!important;margin-bottom:8px!important}" +
        C + " .hcs-lab{display:block!important;color:" + lab + "!important;font-size:16px!important;line-height:24px!important}" +
        CAB + " .hcs-num{font-size:" + (TRIO ? "32px" : "48px") + "!important;line-height:" + (TRIO ? "32px" : "48px") + "!important}" +
        "@media (max-width:768px){" + C + " .hcs-num{font-size:40px!important;line-height:40px!important}}";
      if (!S) css += C + " .notion-collection-card__content{display:flex!important;flex-direction:column!important}";
    }

    var st = document.createElement("style");
    st.id = "hcs-style";
    st.textContent = css;

    // "2,900 weekly active doctors" -> big "2,900" + label. Text stays the Notion text.
    var RE = /^\s*(Over\s+)?([+~\u2212-]?\d[\d.,]*\s?(?:k|K|M|%)?\+?)\s+(.+)$/;
    function split(p) {
      if (p.classList.contains("hcs-m")) return;
      var t = (p.textContent || "").replace(/\s+/g, " ").trim(), m = RE.exec(t);
      if (!m) return;
      var num = m[2].replace(/\s/g, "") + (m[1] && !/\+$/.test(m[2]) ? "+" : "");
      var host = p.querySelector("span") || p;
      host.textContent = "";
      var a = document.createElement("span"), b = document.createElement("span");
      a.className = "hcs-num"; a.textContent = num;
      b.className = "hcs-lab"; b.textContent = m[3];
      host.appendChild(a); host.appendChild(b);
      p.classList.add("hcs-m");
      p.setAttribute("aria-label", t);
    }

    function force(el, props) {
      Object.keys(props).forEach(function (k) {
        if (el.style.getPropertyValue(k) !== props[k] || el.style.getPropertyPriority(k) !== "important")
          el.style.setProperty(k, props[k], "important");
      });
    }
    var phone = window.matchMedia("(max-width:768px)");
    // Spacing is optical: title, subtitle and number are trimmed to cap height and baseline
    // (text-box), so each gap below is measured letter to letter.
    var TRIM = "trim-both cap alphabetic";
    function fixMetric(c) {
      var cab = /^block-work-cabify/.test(c.id), trio = TRIO && cab && !phone.matches;
      var big = phone.matches ? 32 : (trio ? 32 : TFS);   // 44 = hero H1 and "Selected work"
      var gapTS = phone.matches ? "20px" : (trio ? "20px" : "24px");   // title -> subtitle
      var gapSM = trio ? "32px" : "40px";                               // subtitle -> number (minimum)
      var ink = tx, lab = DARK ? on : "var(--muted,#6b6b6b)";
      var t = c.querySelector(".notion-property__title");
      // text-box only trims block containers: also trim the title's inner wrappers (Notion nests divs).
      function trim(el) {
        if (!el) return;
        force(el, { "text-box": TRIM });
        [].forEach.call(el.querySelectorAll("div,p"), function (d) { force(d, { "text-box": TRIM }); });
      }
      if (t && S) { trim(t); force(t, { display: "block" }); }
      var box = c.querySelector(".notion-collection-card__content");
      if (box && S) force(box, { gap: "0px", "row-gap": "0px" });
      if (S) [].forEach.call(c.querySelectorAll(".notion-collection-card__content > .notion-property__file"), function (f) { force(f, { display: "none" }); });
      [].forEach.call(c.querySelectorAll(".notion-collection-card__content > .notion-property__text"), function (e) {
        if (e.classList.contains("hcs-m")) force(e, { order: "3", "margin-top": "auto", "padding-top": gapSM, display: "block" });
        else if (e.classList.contains("property-49655b40")) {
          if (S) { force(e, { "margin-top": gapTS, "padding-top": "0px" }); trim(e); }
        } else force(e, { display: "none" });   // scope line hidden while the number is big
      });
      [].forEach.call(c.querySelectorAll(".hcs-num"), function (e) {
        force(e, { display: "block", "font-size": big + "px", "line-height": big + "px", "letter-spacing": "-0.03em",
          "font-weight": "450", color: ink, "font-variant-numeric": "lining-nums", "margin-bottom": "12px", "text-box": TRIM });
      });
      [].forEach.call(c.querySelectorAll(".hcs-lab"), function (e) {
        force(e, { display: "block", "font-size": "16px", "line-height": "24px", color: lab, "text-box": TRIM });
      });
    }

    // ?hcs=k from 1181px: every Cabify card is a normal link. The carousel marks the cards that only
    // peek (.cc-peek: no hover, first click just scrolls) and lets the mouse drag the track.
    function rowOfThree() {
      var box = document.querySelector("main.page__index .cc"), wide = window.matchMedia("(min-width:1181px)");
      if (!box || box._hcsRow) return;
      box._hcsRow = true;
      var cards = [].slice.call(box.querySelectorAll(".cc-track > .notion-collection-card"));
      function clean() {
        if (wide.matches) cards.forEach(function (c) { if (c.classList.contains("cc-peek")) c.classList.remove("cc-peek"); });
      }
      cards.forEach(function (c) { new MutationObserver(clean).observe(c, { attributes: true, attributeFilter: ["class"] }); });
      box.addEventListener("pointerdown", function (e) { if (wide.matches && e.pointerType === "mouse") e.stopPropagation(); }, true);
      wide.addEventListener("change", function () {
        if (wide.matches) return clean();
        cards.forEach(function (c, i) { c.classList.toggle("cc-peek", i > 0); });
        box.querySelector(".cc-track").scrollLeft = 0;
      });
      clean();
    }

    function apply() {
      if (V === "k") rowOfThree();
      if (!document.getElementById("hcs-style")) document.head.appendChild(st);
      var cards = document.querySelectorAll("main.page__index .notion-collection-gallery.large > .notion-collection-card:not(.ht-sn)");
      var big = 0;
      [].forEach.call(cards, function (c) {
        var isTrio = TRIO && /^block-work-cabify/.test(c.id);
        c.classList.toggle("hcs-flip", S && !isTrio && (big++ % 2 === 1));
      });
      [].forEach.call(cards, function (c) {
        // Safari doesn't clip a playing <video> with the parent's radius: give the media its own
        // concentric clip (card 16 - inset 8 = 8; phones 16 - 6 = 10).
        var r = phone.matches ? "10px" : "8px";
        if (S) [].forEach.call(c.querySelectorAll(".notion-collection-card__cover, video.ht-cv"), function (m) {
          force(m, { "border-radius": r, "clip-path": "inset(0 round " + r + ")" });
        });
        if (INS) {
          var gi = V === "i" || phone.matches ? 6 : 8, mr = V === "i" ? 6 : (phone.matches ? 10 : 8);
          [].forEach.call(c.querySelectorAll(".notion-collection-card__cover, video.ht-cv"), function (m) {
            var want = { padding: gi + "px", "border-radius": "0px", "clip-path": "inset(" + gi + "px round " + mr + "px)" };
            force(m, want);
            // home-head re-places the loop video on every resize and rewrites its clip-path
            // (12px on the card corners only), so keep ours on top.
            if (!m._hcsIns) {
              m._hcsIns = new MutationObserver(function () { force(m, want); });
              m._hcsIns.observe(m, { attributes: true, attributeFilter: ["style"] });
            }
          });
        }
        if (DARK) [].forEach.call(c.querySelectorAll(".ht-scope"), function (s) {
          s.style.setProperty("color", on, "important");
        });
        if (HM) {
          [].forEach.call(c.querySelectorAll(".property-3d6c4355"), split);
          fixMetric(c);
          if (!c.__hcsObs && window.MutationObserver) {
            // home-head writes inline font sizes on card text; put ours back after it.
            var busy = false;
            c.__hcsObs = new MutationObserver(function () {
              if (busy) return;
              busy = true;
              requestAnimationFrame(function () { fixMetric(c); busy = false; });
            });
            c.__hcsObs.observe(c, { subtree: true, attributes: true, attributeFilter: ["style"] });
          }
        }
      });
      window.dispatchEvent(new Event("resize"));
      // home-head copies the card subtitle colour onto the section header greys: keep them muted.
      if (DARK) setTimeout(function () {
        [].forEach.call(document.querySelectorAll("main.page__index .ht-rh-b"), function (e) {
          force(e, { color: "var(--muted,#6b6b6b)" });
        });
      }, 300);
    }

    var tries = 0;
    (function wait() {
      var ready = document.querySelector("main.page__index.ht-ready") || html.classList.contains("ht-in");
      if (ready || tries > 60) {
        apply();
        setTimeout(apply, 800);
        setTimeout(apply, 2500);
        return;
      }
      tries++;
      setTimeout(wait, 100);
    })();
  } catch (e) {}
})();
