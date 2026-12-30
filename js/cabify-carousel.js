/* Cabify carousel on the home (2026-12-12; LIVE with variant e since 2026-12-15).
   The Cabify cards leave the page scroll and sit in one horizontal carousel, so the Noa work keeps the
   visual weight. Variants via ?cc=
     a  small vertical cards, ~2.5 visible, arrows
     b  same big card, one at a time, next one peeks, arrows + "1 of 3"
     c  b + autoplay (7 s, progress bar, Pause), like Snippets
   Without ?cc= the script does nothing. Arrows loop like the Snippets carousel.
   From 1181px (2026-12-26, Albert's go) the same track is shown as a row of three cards, photo on top: no scroll,
   dots or drag. Phones and tablets keep the carousel. ?ccrow=0 = carousel at every width. */
(function () {
  /* LIVE 2026-12-15 (Albert's pick): e is the default; ?cc=0 turns the carousel off, ?cc=a..d still compare. */
  var q = location.search, m = /[?&]cc=([abcde0])\b/.exec(q), V = m ? m[1] : "e";
  if (V === "0") return;
  var AUTO = V === "c", DUR = 7000;
  /* ?cw=NN card width as % of the column (b, c). c defaults to 80 so the next card shows more; b to 100 */
  /* Card width (b, c). Default "auto": as wide as the column (same as the Noa cards) whenever the margin beside
     the column leaves at least PEEK px of the next card in view; narrower only where it doesn't (phones).
     ?cw=NN forces NN% of the column instead. */
  var CWm = /[?&]cw=(\d{2,3})/.exec(q), CW = CWm ? +CWm[1] / 100 : 0;
  /* Row of three on desktop (variant e, the live one). Only the layout changes: colours, radius, hairline, text sizes,
     icon rows and hover are the ones of the big cards; the title goes 40/44 -> 28/32 to fit the column. The :not(#ids)
     beat the home card rules, which carry several classes and !important. */
  var ROW = matchMedia("(min-width:1181px)"), ROWON = V === "e" && !/[?&]ccrow=0\b/.test(q);
  function row() { return ROWON && ROW.matches; }
  var RP = "html body main.page__index:not(#cc-r1):not(#cc-r2):not(#cc-r3):not(#cc-r4):not(#cc-r5) .cc-row", RC = RP + " .cc-track > .notion-collection-card";
  var ROWCSS = "@media (min-width:1181px){" +
    RP + " .cc-track{gap:16px!important;overflow:visible!important;scroll-snap-type:none!important}" +
    RP + " .cc-ctl{display:none!important}" +
    RC + "{flex:1 1 0!important;width:auto!important;min-width:0!important;display:flex!important;flex-direction:column!important;height:auto!important;min-height:0!important}" +
    RC + " .notion-collection-card__cover{order:0!important;flex:none!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;aspect-ratio:4/3!important;border-radius:12px 12px 0 0!important}" +
    RC + " .notion-collection-card__content{order:1!important;flex:1 1 auto!important;width:100%!important;height:auto!important;padding:32px!important;border-radius:0 0 12px 12px!important}" +
    RC + " .notion-property__title," + RC + " .notion-property__title *{font-size:28px!important;line-height:32px!important;letter-spacing:-.05em!important}" +
    /* room between the subtitle and the icon rows in the card whose text fills it */
    RC + " .property-49655b40{margin-bottom:24px!important}}";
  var CSS =
    "main.page__index.page__index.page__index.page__index .cc{position:relative;--cc-l:calc(50vw - 600px);--cc-w:1200px}" +
    "main.page__index.page__index.page__index.page__index .cc-track{width:100%!important;max-width:none!important;box-sizing:border-box!important;display:flex!important;flex-direction:row!important;gap:24px!important;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 var(--cc-l);padding:2px var(--cc-l) 14px!important;margin:0!important;scrollbar-width:none;overscroll-behavior-x:contain;outline:0}" +
    "main.page__index.page__index.page__index.page__index .cc-track::-webkit-scrollbar{display:none}" +
    "main.page__index.page__index.page__index.page__index .cc-track{-webkit-user-select:none;user-select:none}main.page__index .cc-track.cc-dragging,main.page__index .cc-track.cc-dragging *{cursor:grabbing!important}" +
    "main.page__index.page__index.page__index.page__index .cc-track:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}" +
    "main.page__index.page__index.page__index.page__index .cc-track > .notion-collection-card{flex:0 0 auto!important;scroll-snap-align:none;margin:0!important}" +
    /* Snap points live on untransformed markers, not on the cards: the hover shrink (scale .98) changes a card's snap
       area, so the track re-snapped to its left edge and every card moved. */
    "main.page__index.page__index.page__index.page__index .cc-track{position:relative!important}" +
    "main.page__index.page__index.page__index.page__index .cc-track > .cc-snap{position:absolute;top:0;width:1px;height:1px;pointer-events:none;scroll-snap-align:start}" +
    /* b, c: the big card as it is today */
    "main.page__index.page__index.page__index.page__index .cc-b .cc-track > .notion-collection-card.notion-collection-card{width:var(--cc-card)!important}" +
    /* b, c: every card text left, image right (Super alternates them in the page) */
    "@media (min-width:769px){main.page__index.page__index.page__index.page__index .cc-b .cc-track > .notion-collection-card.notion-collection-card{direction:ltr!important;grid-template-columns:1fr 1fr!important;grid-template-areas:none!important}" +
    "main.page__index.page__index.page__index.page__index .cc-b .cc-track > .notion-collection-card.notion-collection-card .notion-collection-card__content{grid-column:1!important;grid-row:1!important;order:0!important}" +
    "main.page__index.page__index.page__index.page__index .cc-b .cc-track > .notion-collection-card.notion-collection-card img.notion-collection-card__cover{grid-column:2!important;grid-row:1!important;order:0!important}}" +
    /* b, c: controls as wide as the visible card, so Play/Pause ends at its right edge */
    "main.page__index.page__index.page__index.page__index .cc-b .cc-ctl.cc-ctl{width:var(--cc-card)!important;margin-left:var(--cc-l)!important;margin-right:0!important;box-sizing:border-box}" +
    /* a: small vertical cards */
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card.notion-collection-card{width:calc((var(--cc-w) - 48px) / 2.4)!important;height:auto!important;min-height:0!important;display:flex!important;flex-direction:column!important}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card.notion-collection-card img.notion-collection-card__cover.notion-collection-card__cover{width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;flex:none!important;aspect-ratio:800/612!important;object-fit:cover!important;order:-1}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card .notion-collection-card__content{width:100%!important;padding:24px 24px 28px!important;gap:0!important;flex:1 1 auto!important;justify-content:flex-start!important}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card .notion-property__title,main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card .notion-property__title *{font-size:20px!important;line-height:28px!important;letter-spacing:-.01em!important;width:auto!important;margin:0 0 12px!important}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card .notion-collection-card__property:not(.notion-property__title):not(.ht-scope){display:none!important}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card .notion-collection-card__property.ht-scope{display:flex!important;margin-top:auto!important}" +
    /* controls, same look as the Snippets ones */
    "main.page__index.page__index.page__index.page__index .cc-ctl{display:flex;align-items:center;gap:8px;width:var(--cc-w);margin:14px auto 0;padding:0}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl button{font:500 14px/1 inherit;font-family:inherit;height:36px;min-width:36px;padding:0 12px;border:0;background:#fff;color:#111;border-radius:8px;cursor:pointer;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 1px 2px -1px rgba(0,0,0,.06),0 2px 4px 0 rgba(0,0,0,.04)}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl :is(.cc-prev,.cc-next){width:36px;padding:0;display:inline-flex;align-items:center;justify-content:center;flex:none}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl{justify-content:center;gap:0}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl .cc-st{display:flex;align-items:center;gap:0}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl .cc-dot{height:44px;margin:-6px 0;padding:0 4px}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl .cc-dot span{position:relative;display:block;width:6px;height:6px;border-radius:3px;background:rgba(0,0,0,.16);overflow:hidden;transition:background-color .2s ease}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl .cc-dot span i{position:absolute;inset:0;background:#111;border-radius:3px;opacity:0}" +
    "@media (hover:hover){main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl .cc-dot:not([aria-current=true]):hover span{background:rgba(0,0,0,.32)}}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl :is(.cc-prev,.cc-next){--ag-i-chevron-left:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960'%3E%3Cpath d='m419.57-481 170.21 170.22q11.83 11.82 11.33 27.78t-12.33 27.78q-11.82 11.83-28.28 11.83t-28.28-11.83L334.78-452.65q-6.13-6.13-9.26-13.39-3.13-7.26-3.13-14.96 0-7.7 3.13-14.96 3.13-7.26 9.26-13.39l198.44-198.43q11.82-11.83 28.28-11.83t28.28 11.83q11.83 11.82 11.83 28.28t-11.83 28.28L419.57-481Z'/%3E%3C/svg%3E\");--ag-i-chevron-right:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960'%3E%3Cpath d='M516.43-481 346.22-651.22q-11.83-11.82-11.33-27.78t12.33-27.78q11.82-11.83 28.28-11.83t28.28 11.83l197.44 197.43q6.13 6.13 9.26 13.39 3.13 7.26 3.13 14.96 0 7.7-3.13 14.96-3.13 7.26-9.26 13.39L402.78-254.22q-11.82 11.83-27.78 11.33t-27.78-12.33q-11.83-11.82-11.83-28.28t11.83-28.28L516.43-481Z'/%3E%3C/svg%3E\");width:32px;height:32px;border-radius:999px;color:#111;transition:background-color .2s ease,opacity .2s ease}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl .cc-prev{margin-left:6px}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl :is(.cc-prev,.cc-next)::before{content:'';width:20px;height:20px;background:currentColor;-webkit-mask:var(--ag-i-chevron-left) center/contain no-repeat;mask:var(--ag-i-chevron-left) center/contain no-repeat}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl .cc-next::before{-webkit-mask-image:var(--ag-i-chevron-right);mask-image:var(--ag-i-chevron-right)}" +
    "@media (hover:hover){main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl :is(.cc-prev,.cc-next):not([disabled]):hover{background:rgba(0,0,0,.06)}}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl :is(.cc-prev,.cc-next)[disabled]{opacity:.3;cursor:default}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl button:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px);border-radius:999px}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl .cc-n{display:none}" +
    /* touch screens: no arrows, people swipe; the dots stay (Albert, 15 Dec 2026) */
    "@media (hover:none) and (pointer:coarse){main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl :is(.cc-prev,.cc-next){display:none}}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl.cc-ca-s .cc-prev{margin-left:0;margin-right:6px}" + "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl.cc-ca-s .cc-next{margin-left:6px}" +
    "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl.cc-ca-l{position:relative}" + "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl.cc-ca-l .cc-aw{position:absolute;left:-6px;top:50%;transform:translateY(-50%);display:flex;gap:2px}" + "main.page__index:not(#cc-x):not(#cc-y) .cc-e .cc-ctl.cc-ca-l .cc-prev{margin-left:0}" +
    "main.page__index.page__index.page__index.page__index .cc-d{position:relative}" +
    "main.page__index.page__index.page__index.page__index .cc-d .cc-ctl.cc-ctl{display:none!important}" +
    "main.page__index.page__index.page__index.page__index .cc-d > .cc-ov{--ag-i-chevron-left:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960'%3E%3Cpath d='m419.57-481 170.21 170.22q11.83 11.82 11.33 27.78t-12.33 27.78q-11.82 11.83-28.28 11.83t-28.28-11.83L334.78-452.65q-6.13-6.13-9.26-13.39-3.13-7.26-3.13-14.96 0-7.7 3.13-14.96 3.13-7.26 9.26-13.39l198.44-198.43q11.82-11.83 28.28-11.83t28.28 11.83q11.83 11.82 11.83 28.28t-11.83 28.28L419.57-481Z'/%3E%3C/svg%3E\");--ag-i-chevron-right:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960'%3E%3Cpath d='M516.43-481 346.22-651.22q-11.83-11.82-11.33-27.78t12.33-27.78q11.82-11.83 28.28-11.83t28.28 11.83l197.44 197.43q6.13 6.13 9.26 13.39 3.13 7.26 3.13 14.96 0 7.7-3.13 14.96-3.13 7.26-9.26 13.39L402.78-254.22q-11.82 11.83-27.78 11.33t-27.78-12.33q-11.83-11.82-11.83-28.28t11.83-28.28L516.43-481Z'/%3E%3C/svg%3E\");position:absolute;top:var(--cc-mid,50%);transform:translateY(-50%);z-index:3;width:44px;height:44px;min-width:0;padding:0;border:0;border-radius:999px;background:rgba(1,1,1,.4);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);color:#fff;box-shadow:none;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background-color 100ms ease,opacity .2s ease,transform 100ms ease}" +
    "main.page__index.page__index.page__index.page__index .cc-d > .cc-ov::before{content:'';width:20px;height:20px;background:currentColor;-webkit-mask:var(--ag-i-chevron-left) center/contain no-repeat;mask:var(--ag-i-chevron-left) center/contain no-repeat}" +
    "main.page__index.page__index.page__index.page__index .cc-d > .cc-ov.cc-next::before{-webkit-mask-image:var(--ag-i-chevron-right);mask-image:var(--ag-i-chevron-right)}" +
    "main.page__index.page__index.page__index.page__index .cc-d > .cc-prev{left:calc(var(--cc-l) + 12px)}" +
    "main.page__index.page__index.page__index.page__index .cc-d > .cc-next{left:calc(var(--cc-l) + var(--cc-card) - 56px)}" +
    "@media (hover:hover){main.page__index.page__index.page__index.page__index .cc-d > .cc-ov:hover{background:rgba(1,1,1,.55)}}" +
    "main.page__index.page__index.page__index.page__index .cc-d > .cc-ov:active{transform:translateY(-50%) scale(.96)}" +
    "main.page__index.page__index.page__index.page__index .cc-d > .cc-ov:focus-visible{outline:var(--focus-width,2px) solid var(--on-dark,#fff);outline-offset:var(--focus-offset,2px)}" +
    "main.page__index.page__index.page__index.page__index .cc-d > .cc-ov[disabled]{opacity:0;pointer-events:none}" +
    "@media (max-width:640px){main.page__index.page__index.page__index.page__index .cc-d > .cc-ov{display:none}}" +
    "main.page__index.page__index.page__index.page__index .cc-b .cc-track > .notion-collection-card.cc-peek.cc-peek:hover{transform:none!important}" +
      "@media (hover:hover){main.page__index.page__index.page__index.page__index .cc-ctl button:hover{background:var(--surface-subtle,#f5f5f3)}}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl button:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}" +
    "main.page__index.page__index.page__index.page__index .cc-n{margin-left:8px;font-size:14px;line-height:20px;color:#a3a3a3;font-variant-numeric:tabular-nums;white-space:nowrap}" +
    "main.page__index.page__index.page__index.page__index .cc-bar{flex:1;height:2px;background:rgba(0,0,0,.1);border-radius:2px;overflow:hidden;margin:0 8px}" +
    "main.page__index.page__index.page__index.page__index .cc-bar i{display:block;height:100%;width:0;background:#111}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl.is-stopped .cc-bar{opacity:0}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl .cc-pause{margin-left:auto;display:inline-flex!important;align-items:center;justify-content:center;text-align:center!important;min-width:72px!important;padding:0 14px!important;box-sizing:border-box}" +
    "@media (max-width:768px){main.page__index.page__index.page__index.page__index .cc{--cc-l:16px;--cc-w:calc(100vw - 32px)}" +
    "main.page__index.page__index.page__index.page__index .cc-track{gap:12px!important}" +
    "main.page__index.page__index.page__index.page__index .cc-a .cc-track > .notion-collection-card.notion-collection-card{width:calc(100vw - 72px)!important}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl button{height:44px;min-width:44px;font-size:16px;border-radius:10px}" +
    "main.page__index.page__index.page__index.page__index .cc-ctl :is(.cc-prev,.cc-next){width:44px}}";

  function go() {
    var main = document.querySelector("main.page__index.ht-ready") || (k > 60 && document.querySelector("main.page__index"));
    var gal = document.querySelector("main.page__index .notion-root .notion-collection-gallery:not(.notion-callout *)");
    if (!main || !gal || document.querySelector(".cc")) return !!document.querySelector(".cc");
    var hs = gal.querySelectorAll(":scope > .ht-rh"), h = null;
    [].forEach.call(hs, function (x) { if (/cabify/i.test(x.textContent)) h = x; });
    if (!h) return false;
    var cards = [], n = h.nextElementSibling;
    while (n && n.classList.contains("notion-collection-card")) { cards.push(n); n = n.nextElementSibling; }
    if (cards.length < 2) return false;
    var st = document.createElement("style"); st.textContent = CSS + (ROWON ? ROWCSS : ""); document.head.appendChild(st);
    var box = document.createElement("div");
    box.className = "cc " + (V === "a" ? "cc-a" : V === "d" ? "cc-b cc-d" : V === "e" ? "cc-b cc-e" + (ROWON ? " cc-row" : "") : "cc-b");
    var tr = document.createElement("div");
    tr.className = "notion-collection-gallery large cc-track";
    tr.setAttribute("role", "region"); tr.setAttribute("aria-label", "Cabify projects");
    /* a row does not scroll: not a carousel for screen readers, nor a stop for the Tab key */
    function kind() {
      if (row()) { tr.removeAttribute("tabindex"); tr.removeAttribute("aria-roledescription"); }
      else { tr.tabIndex = 0; tr.setAttribute("aria-roledescription", "carousel"); }
    }
    kind();
    h.parentNode.insertBefore(box, h.nextSibling);
    box.appendChild(tr);
    cards.forEach(function (c) { tr.appendChild(c); c.classList.remove("reveal-blur"); c.style.opacity = ""; c.style.filter = ""; c.style.transform = ""; });
    /* The site's reveal-on-scroll leaves an inline "transition: none" on cards it never revealed, which kills the
       smooth hover shrink the Noa cards have. Keep the stylesheet transition. */
    var unfreeze = function (c) { if (/none/.test(c.style.transition)) c.style.removeProperty("transition"); };
    cards.forEach(function (c) { unfreeze(c); new MutationObserver(function () { unfreeze(c); }).observe(c, { attributes: true, attributeFilter: ["style"] }); });
    var N = cards.length;
    var ctl = document.createElement("div");
    ctl.className = "cc-ctl";
    ctl.innerHTML = '<button type="button" class="cc-prev" aria-label="Previous project">←</button><button type="button" class="cc-next" aria-label="Next project">→</button><span class="cc-n" aria-live="polite"></span>' + (AUTO ? '<span class="cc-bar"><i></i></span><button type="button" class="cc-pause">Pause</button>' : "");
    box.appendChild(ctl);
    var cnt = ctl.querySelector(".cc-n");
    /* d: no control row. Round arrows over the visible card, same as the case carousels (site-components.css
       .portfolio-carousel-btn), hidden at the ends; no autoplay, no loop. */
    /* e: the Smart Personalization stepper (dots morph with the scroll), with icon-only prev/next after the last dot,
       like the Snippets Pause. No autoplay, no loop. */
    var eds = [];
    if (V === "e") {
      var st = document.createElement("div"); st.className = "cc-st"; st.setAttribute("role", "group"); st.setAttribute("aria-label", "Choose a project");
      eds = cards.map(function (c, i) { var b = document.createElement("button"); b.type = "button"; b.className = "cc-dot"; b.setAttribute("aria-label", "Project " + (i + 1) + " of " + N); b.innerHTML = "<span><i></i></span>"; b.onclick = function () { to(i); }; st.appendChild(b); return b; });
      ctl.insertBefore(st, ctl.firstChild);
      ["cc-prev", "cc-next"].forEach(function (k) { var b = ctl.querySelector("." + k); b.textContent = ""; ctl.appendChild(b); });
      ctl.appendChild(cnt);
      /* arrow placement to compare: ?ca=r after the dots (default), s = one each side of the dots, l = both at the card's left edge, dots centred */
      var CA = (/[?&]ca=([rsl])\b/.exec(q) || [0, "r"])[1];
      ctl.classList.add("cc-ca-" + CA);
      if (CA === "s") ctl.insertBefore(ctl.querySelector(".cc-prev"), st);
      if (CA === "l") { var aw = document.createElement("div"); aw.className = "cc-aw"; aw.appendChild(ctl.querySelector(".cc-prev")); aw.appendChild(ctl.querySelector(".cc-next")); ctl.appendChild(aw); }
    }
    if (V === "d") { ["cc-prev", "cc-next"].forEach(function (k) { var b = ctl.querySelector("." + k); b.textContent = ""; b.classList.add("cc-ov"); box.appendChild(b); }); }

    function lay() {
      var r = h.getBoundingClientRect();
      var w = Math.round(r.width), l = Math.round(r.left);
      var bl = box.parentElement.getBoundingClientRect().left, vw = document.documentElement.clientWidth;
      box.style.setProperty("margin-left", -Math.round(bl) + "px", "important");
      box.style.width = vw + "px";
      box.style.setProperty("--cc-l", l + "px"); box.style.setProperty("--cc-w", w + "px");
      var ph = innerWidth <= 768, PEEK = ph ? 40 : 48, gap = ph ? 12 : 24;
      var cw = CW ? Math.round(w * CW) : Math.min(w, vw - l - gap - PEEK);
      box.style.setProperty("--cc-card", cw + "px");
      if (V === "d") requestAnimationFrame(function () { box.style.setProperty("--cc-mid", Math.round(tr.offsetTop + 2 + cards[0].offsetHeight / 2) + "px"); });
      if (snaps) place();
    }
    /* Snap markers get their left before they join the track (21 Dec 2026). They used to be appended with no left and
       placed one frame later: for that frame all three sat on the same point, iOS Safari took the last one as the
       snapped target and, once they spread out, kept it, so the home opened on the 3rd Cabify card. */
    function place() { snaps.forEach(function (m, i) { m.style.left = cards[i].offsetLeft + "px"; }); }
    var snaps = null;
    lay();
    snaps = cards.map(function (c) { var m = document.createElement("span"); m.className = "cc-snap"; m.setAttribute("aria-hidden", "true"); m.style.left = c.offsetLeft + "px"; tr.appendChild(m); return m; });
    tr.scrollLeft = 0;
    addEventListener("resize", lay);
    if (window.ResizeObserver) new ResizeObserver(place).observe(tr);

    function step() { return cards[1].offsetLeft - cards[0].offsetLeft; }
    function maxS() { return tr.scrollWidth - tr.clientWidth; }
    /* positions the track can stop at: one per card for b/c; for a only as many as the track can scroll */
    function P() { return V === "a" ? Math.max(1, Math.ceil(maxS() / step() - .05) + 1) : N; }
    var eJ = null, ix = 0, busy = 0, rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    function from() { var i = Math.round(tr.scrollLeft / step()); if (tr.scrollLeft >= maxS() - 2) i = P() - 1; return Math.max(0, Math.min(P() - 1, i)); }
    function to(i) {
      var n = P(), was = ix; ix = V === "d" || V === "e" ? Math.max(0, Math.min(n - 1, i)) : (i + n) % n; upd();
      eJ = Math.abs(ix - was) > 1 ? { a: was, b: ix, f0: tr.scrollLeft / (step() || 1), t: Date.now() } : null; /* far jump: only 2 pills morph */
      busy = Date.now();
      tr.scrollTo({ left: Math.min(ix * step(), maxS()), behavior: rm ? "auto" : "smooth" });
    }
    function upd() {
      if (cnt) cnt.textContent = ix + 1 + " of " + N;
      if (V !== "a") cards.forEach(function (c, i) { c.classList.toggle("cc-peek", !row() && i !== ix); });
      if (V === "e") { eds.forEach(function (b, i) { b.setAttribute("aria-current", i === ix ? "true" : "false"); }); }
      if (V === "d" || V === "e") { box.querySelector(".cc-prev").disabled = ix === 0; box.querySelector(".cc-next").disabled = ix === N - 1; }
    }
    /* b/c: a card that only peeks is not a link. No hover shrink, no "View" pill; a click brings it into view. */
    if (V !== "a") {
      /* window capture: the site's NAVIGATION script listens on document in capture and ignores defaultPrevented */
      addEventListener("click", function (e) {
        var c = e.target && e.target.closest && e.target.closest(".cc-peek"), i = cards.indexOf(c);
        if (i < 0 || Date.now() - (tr._ccEat || 0) < 400 || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault(); e.stopImmediatePropagation(); stop(); to(i);
      }, true);
      addEventListener("mousemove", function (e) { /* runs after the home's pill listener, so it wins */
        var c = e.target && e.target.closest && e.target.closest(".cc-peek"), vp = c && document.querySelector(".ht-vp");
        if (vp) vp.classList.remove("is-on");
      }, { passive: true });
    }
    if (ROWON) ROW.addEventListener("change", function () { eJ = null; ix = 0; tr.scrollLeft = 0; kind(); upd(); });
    if (V === "a") { cnt.remove(); cnt = null; }
    upd();
    if (V === "e") { var g20 = function () { gap20(ctl, cards[ix] || cards[0], eds[0] && eds[0].firstChild); }; g20(); setTimeout(g20, 300); setTimeout(g20, 1500); /* first pass right away: the page is still behind the loader */ addEventListener("resize", function () { setTimeout(g20, 100); }); }
    if (V === "e") (function morph() { /* each pill's length (6 -> 28px) and fill follow how close its card is to the snap point */
      requestAnimationFrame(morph);
      var f = tr.scrollLeft / (step() || 1), J = eJ;
      if (J && (Math.abs(f - J.b) < .02 || Date.now() - J.t > 2500)) J = eJ = null;
      var jp = J ? Math.max(0, Math.min(1, (f - J.f0) / (J.b - J.f0))) : 0;
      eds.forEach(function (b, i) { var k = J ? (i === J.a ? 1 - jp : i === J.b ? jp : 0) : Math.max(0, 1 - Math.abs(f - i)); b.firstChild.style.width = (6 + 22 * k).toFixed(2) + "px"; b.firstChild.firstChild.style.opacity = k.toFixed(3); });
    })();
    /* A carousel the reader hasn't touched starts on its first card (21 Dec 2026, same guard as the case carousels in
       site-body, PR #48): any scroll of an untouched track is a browser re-snap after a layout change, so undo it. */
    var touched = false;
    ["pointerdown", "touchstart", "keydown", "wheel"].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        if (e.type === "wheel" && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        if (e.target && e.target.closest && box.contains(e.target)) touched = true;
      }, { passive: true, capture: true });
    });
    function home() { if (touched || tr.scrollLeft < 2) return; tr.scrollTo({ left: 0, behavior: "instant" }); ix = 0; upd(); }
    tr.addEventListener("scroll", home, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(home).observe(tr);
    var sT = 0;
    tr.addEventListener("scroll", function () {
      clearTimeout(sT);
      sT = setTimeout(function () { if (Date.now() - busy > 900) { ix = from(); upd(); } }, 120);
    }, { passive: true });
    box.querySelector(".cc-prev").onclick = function () { stop(); to(ix - 1); };
    box.querySelector(".cc-next").onclick = function () { stop(); to(ix + 1); };
    tr.addEventListener("keydown", function (e) {
      if (row()) return;
      if (e.key === "ArrowRight") { e.preventDefault(); stop(); to(ix + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); stop(); to(ix - 1); }
    });

    /* mouse drag, like the Snippets carousel (16 Dec 2026). Touch keeps native swipe. A press that moves
       more than 6px is a drag: on release the track settles on the nearest card (or the next one in the
       drag direction after 40px) and the click that follows is swallowed, so the card link does not open.
       A press that does not move is a normal click. ?ccdrag=0 = off. */
    if (!/[?&]ccdrag=0\b/.test(q)) (function () {
      var dg = null, eat = 0;
      tr.addEventListener("dragstart", function (e) { e.preventDefault(); });
      tr.addEventListener("pointerdown", function (e) {
        if (row() || e.pointerType !== "mouse" || e.button !== 0) return;
        dg = { x: e.clientX, l: tr.scrollLeft, m: false };
      });
      addEventListener("pointermove", function (e) {
        if (!dg) return;
        var dx = e.clientX - dg.x;
        if (!dg.m && Math.abs(dx) > 6) { dg.m = true; tr.style.scrollSnapType = "none"; tr.style.scrollBehavior = "auto"; tr.classList.add("cc-dragging"); stop(); }
        if (dg.m) { tr.scrollLeft = dg.l - dx; e.preventDefault(); }
      });
      addEventListener("pointerup", function (e) {
        if (!dg) return;
        var d = dg; dg = null;
        if (!d.m) return;
        eat = tr._ccEat = Date.now();
        tr.classList.remove("cc-dragging");
        var dx = e.clientX - d.x, f = tr.scrollLeft / (step() || 1), i = Math.round(f);
        if (Math.abs(dx) > 40) { if (dx < 0 && i <= f) i = Math.ceil(f); if (dx > 0 && i >= f) i = Math.floor(f); }
        tr.style.scrollBehavior = "";
        to(i);
        setTimeout(function () { tr.style.scrollSnapType = ""; }, 500);
      });
      /* window capture, before the site's navigation listener on document */
      addEventListener("click", function (e) {
        if (Date.now() - eat > 400 || !e.target || !e.target.closest || !tr.contains(e.target)) return;
        e.preventDefault(); e.stopImmediatePropagation(); eat = 0;
      }, true);
    })();

    /* autoplay (c only) */
    var bar = ctl.querySelector(".cc-bar i"), pb = ctl.querySelector(".cc-pause");
    var playing = AUTO && !matchMedia("(prefers-reduced-motion:reduce)").matches, hov = false, vis = false, t0 = 0, acc = 0, raf = 0;
    function stop() { if (!AUTO) return; playing = false; ctl.classList.add("is-stopped"); if (pb) pb.textContent = "Play"; }
    function tick(t) {
      raf = requestAnimationFrame(tick);
      if (!playing || hov || !vis || document.hidden) { t0 = 0; return; }
      if (t0) acc += t - t0; t0 = t;
      bar.style.width = Math.min(100, acc / DUR * 100) + "%";
      if (acc >= DUR) { acc = 0; bar.style.width = "0"; to(ix + 1); }
    }
    if (AUTO) {
      if (!playing) stop();
      pb.onclick = function () { if (playing) stop(); else { playing = true; acc = 0; ctl.classList.remove("is-stopped"); pb.textContent = "Pause"; } };
      box.addEventListener("mouseenter", function () { hov = true; });
      box.addEventListener("mouseleave", function () { hov = false; });
      tr.addEventListener("focusin", function () { hov = true; });
      tr.addEventListener("focusout", function () { hov = false; });
      tr.addEventListener("pointerdown", stop); tr.addEventListener("wheel", function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, { passive: true });
      new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: .5 }).observe(tr);
      raf = requestAnimationFrame(tick);
    }
    if (/ccdbg2/.test(q)) setTimeout(function () {
      var o = "";
      [box, tr, cards[0]].concat([].slice.call(cards[0].children)).concat([].slice.call(cards[0].querySelectorAll(".notion-collection-card__content > *"))).forEach(function (e) {
        var r = e.getBoundingClientRect(), s = getComputedStyle(e);
        o += e.tagName + "." + String(e.className).slice(0, 60) + " x" + Math.round(r.left) + " w" + Math.round(r.width) + " h" + Math.round(r.height) + " disp " + s.display + " pad " + s.padding + " mar " + s.margin + " ov " + s.overflow + " pos " + s.position + " gtc " + s.gridTemplateColumns + "\n";
      });
      var p = box.parentElement; while (p && p !== document.body) { var s2 = getComputedStyle(p); if (s2.overflow !== "visible" || s2.clipPath !== "none" || s2.contain !== "none") o += "CLIP " + p.tagName + "." + String(p.className).slice(0, 50) + " ov " + s2.overflow + " cp " + s2.clipPath + "\n"; p = p.parentElement; }
      var pre = document.createElement("pre"); pre.style.cssText = "position:fixed;inset:0;z-index:99999;background:#fff;color:#000;font:11px/1.4 monospace;padding:10px;white-space:pre-wrap"; pre.textContent = o; document.body.appendChild(pre);
    }, 3000);
    return true;
  }
  /* ?shot=cc|sn&off=N adds a 1px marker (#cc-shot) 320px + off below the Cabify or Snippets header; a capture tool that
     clicks it centres it, which puts that header just under the navbar (review captures only) */
  var sh = /[?&]shot=(cc|sn)/.exec(q), off = +((/[?&]off=(-?\d+)/.exec(q) || [])[1] || 0);
  if (sh) (function place(n) {
    var t = sh[1] === "sn" ? document.querySelector(".ht-rh-s") : document.querySelector(".cc") && document.querySelector(".cc").previousElementSibling;
    if (!t) { if (n < 100) setTimeout(function () { place(n + 1); }, 100); return; }
    setTimeout(function () {
      var d = document.getElementById("cc-shot") || document.createElement("div");
      d.id = "cc-shot"; d.style.cssText = "position:absolute;left:50%;width:1px;height:1px;z-index:1;top:" + Math.round(t.getBoundingClientRect().top + scrollY + 320 + off) + "px";
      document.body.appendChild(d);
    }, 600);
  })(0);
  var k = 0, iv = setInterval(function () { if (go() || ++k > 150) clearInterval(iv); }, 100);
  function flat(e) {
    /* where e sits in the layout, without the transforms of the scroll reveals (transform or translate, 6-8px) or the hover shrink:
       measuring mid-animation gave a gap a few px off and the page moved seconds later (22 Dec 2026) */
    var r = e.getBoundingClientRect(), h = r.height, y = (r.top + r.bottom) / 2, p = e, c, m;
    for (; p && p !== document.documentElement; p = p.parentElement) {
      c = getComputedStyle(p); m = c.transform; y -= parseFloat(c.translate.split(" ")[1]) || 0; /* the closing lines move with "translate" */
      if (m && m !== "none") { m = new DOMMatrixReadOnly(m); y -= m.m42; if (p === e && m.m22 !== 1) h = e.offsetHeight; }
    }
    return { top: y - h / 2, bottom: y + h / 2 };
  }
  function gap20(ctl, card, dot) { /* every carousel on the site: 20px from the image's bottom edge to the top of the dots */
    if (!card || !dot || !card.offsetHeight) return;
    var d = flat(dot).top - flat(card).bottom - 20;
    if (Math.abs(d) < .5) return;
    var mt = parseFloat(getComputedStyle(ctl).marginTop) || 0;
    ctl.style.setProperty("margin-top", (mt - d) + "px", "important");
  }
})();
