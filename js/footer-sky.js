/* Footer sky · albertglosada.com (live for everyone since 20 Dec 2026, Albert's pick B)
   The dark closing band (home and cases) becomes a quiet night sky: tiny fixed stars (a few twinkle slowly) and, now and
   then, a shooting star that crosses and leaves a soft fading trail. Shooting stars never cross the closing copy.
   Default "Noche" (b): the band fades gently from ink to a deep blue-violet towards the bottom. For comparison,
   kept for the tab in sessionStorage agSky: ?sky=a (or 1) "Tinta" = the site ink (#111) with stars only;
   ?sky=0 turns the sky off; ?sky=b back to the default.
   Home and every case with the dark closing. About keeps its Lego baseplate, no stars (Albert 20 Dec). Reduced motion = the same stars, still, no shooting stars. The canvas sleeps while the band is
   off screen or the tab is hidden, draws at 30 fps, and at the screen's own density (capped at 2x). */
(function () {
  "use strict";
  if (window.__agSky) return;
  var V;
  try {
    var m = location.search.match(/[?&]sky=([^&#]*)/);
    if (m) sessionStorage.setItem("agSky", m[1] === "1" ? "a" : m[1]);
    V = sessionStorage.getItem("agSky") || "b";
  } catch (e) { V = "b"; }
  if (!V || !/^[ab]$/.test(V)) return;
  window.__agSky = true;

  function isHome() { return (location.pathname.replace(/\/+$/, "") || "/") === "/"; }
  function isAbout() { return /^\/about(\/|$)/.test(location.pathname); }
  var root = document.documentElement;

  /* On the home the dark band is not the shared backdrop: the closing H1 paints it from its --ag-split line down
     (a gradient), the contact line below spreads it sideways with a box-shadow, and the footer strip draws its own
     #111. So the sky is one layer over all of them (screen blend: stars show on the ink, white text stays white),
     placed from the split line of the H1 to the bottom of the strip. */
  var css =
    "main.super-content>.ag-skyband{position:absolute;left:0;width:100%;z-index:6;pointer-events:none;mix-blend-mode:screen;overflow:hidden}" +
    "main.super-content>.ag-skyband>canvas{position:absolute;top:0;height:100%;display:block}" +
    /* Day: the greys made for the ink are too faint on teal (strip #8a8a8a was 2.5:1, subtitle .72 about 3:1). White .9
       gives >= 4.5:1 from the subtitle down. The tonal LinkedIn button drops its white wash (white over teal turned it
       grey, "apagado"): its own fill is a dark teal that, under the sky's screen, reads as a brighter teal of the same hue
       (label >= 4.5:1). In CSS, not on the canvas, so it fades in and moves with the button (Albert 22 Dec). */
    "html.ag-sky-day body p.portfolio-dark-copy,html.ag-sky-day body .portfolio-footer-text,html.ag-sky-day body .site-footer.ag-strip," +
    "html.ag-sky-day body .site-footer.ag-strip .site-footer__content,html.ag-sky-day body .site-footer.ag-strip .site-footer__content *," +
    "html.ag-sky-day body .site-footer.ag-strip button,html.ag-sky-day body .site-footer.ag-strip a{color:rgba(255,255,255,.9)!important}" +
    "html.ag-sky-day main.super-content{--on-dark-text:rgba(255,255,255,.9)}" +
    /* ...but the hearts keep their hover: big heart and the little ones turn brick red, day and night alike. */
    "html.ag-sky-day body .site-footer.ag-strip .site-footer__content .site-footer__heart:hover,html.ag-sky-day body .site-footer.ag-strip .site-footer__content .site-footer__heart:hover *{color:#F0473C!important}" +
    "main.super-content>.ag-skytoggle{position:absolute;z-index:7;display:block;box-sizing:border-box;width:60px;height:32px;min-width:0;min-height:0;padding:0;margin:0;border:0;font-size:0;line-height:0;border-radius:8px;" +
    "background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.16);color:rgba(255,255,255,.5);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .2s}" +
    "main.super-content>.ag-skytoggle::after{content:'';position:absolute;inset:-6px}" +
    "main.super-content>.ag-skytoggle:hover{background:rgba(255,255,255,.13)}" +
    "main.super-content>.ag-skytoggle:focus-visible{outline:2px solid rgba(255,255,255,.9);outline-offset:3px}" +
    ".ag-skytoggle__i{position:absolute;top:2px;z-index:1;display:flex;align-items:center;justify-content:center;width:28px;height:28px;margin:0;padding:0;line-height:0;transition:color .3s}" +
    ".ag-skytoggle__sun{left:2px}.ag-skytoggle__moon{left:30px}.ag-skytoggle svg{display:block;flex:none;width:14px;height:14px;margin:0}" +
    ".ag-skytoggle__knob{position:absolute;top:2px;left:2px;box-sizing:border-box;width:28px;height:28px;margin:0;padding:0;border-radius:6px;background:rgba(255,255,255,.18);box-shadow:inset 0 .5px 0 rgba(255,255,255,.3);transition:transform .45s cubic-bezier(.2,.8,.2,1)}" +
    ".ag-skytoggle:not(.is-day) .ag-skytoggle__knob{transform:translateX(28px)}" +
    ".ag-skytoggle.is-day .ag-skytoggle__sun,.ag-skytoggle:not(.is-day) .ag-skytoggle__moon{color:#fff}" +
    "main.super-content>.ag-skyclock{position:absolute;z-index:7;height:32px;display:flex;align-items:center;margin:0;font-family:\"Geist Mono\",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;line-height:16px;font-weight:400;letter-spacing:0;color:rgba(255,255,255,.62);font-variant-numeric:tabular-nums;white-space:pre;pointer-events:none}" +
    ".ag-skyclock b{position:relative;display:inline-block;width:1ch;height:16px;overflow:hidden;font-weight:inherit}.ag-skyclock b>span{position:absolute;inset:0}" +
    ".ag-skyclock i{font-style:normal;animation:ag-skyblink 1s linear infinite}@keyframes ag-skyblink{0%,45%{opacity:1}55%,90%{opacity:.25}100%{opacity:1}}" +
    "@media (prefers-reduced-motion:reduce){.ag-skyclock i{animation:none}}" +
    "@media (prefers-reduced-motion:reduce){.ag-skytoggle__knob,.ag-skytoggle__i{transition:none}}" +
    "html.ag-sky-day body :is(.portfolio-dark-copy,.ht-cta) :is(.at-ghost,.ht-ghost):not(#ag):not(#ag){background-color:rgb(17,45,59)!important}" +
    "html.ag-sky-day body :is(.portfolio-dark-copy,.ht-cta) :is(.at-ghost,.ht-ghost):not(#ag):not(#ag):hover{background-color:rgb(17,61,83)!important}" +
    "html.ag-sky-day body :is(.portfolio-dark-copy,.ht-cta) :is(.at-ghost,.ht-ghost):not(#ag):not(#ag)::after{opacity:0!important}" +
    /* While the switch crossfades the sky (900 ms, ease in-out), the button and the copy follow at the same pace. */
    "html.ag-sky-swap body :is(.portfolio-dark-copy,.ht-cta) :is(.at-ghost,.ht-ghost):not(#ag):not(#ag){transition:background-color .9s ease-in-out,color .9s ease-in-out!important}" +
    "html.ag-sky-swap body :is(.portfolio-dark-copy,.ht-cta) :is(.at-ghost,.ht-ghost):not(#ag):not(#ag)::after{transition:opacity .9s ease-in-out!important}" +
    "html.ag-sky-swap body :is(.portfolio-dark-copy,.portfolio-footer-text,.site-footer.ag-strip),html.ag-sky-swap body :is(.portfolio-dark-copy,.portfolio-footer-text,.site-footer.ag-strip) *:not(.at-ghost):not(.ht-ghost){transition:color .9s ease-in-out!important}";
  /* Variant b lifts the ink towards a deep blue-violet at the bottom. Under screen, ink #111 + lift L = target T,
     so L = 1 - (1 - T) / (1 - ink): target #1c1925 at the very bottom -> lift (12, 9, 21). */
  var LIFT = V === "b" ? [[0, "rgba(0,0,0,0)"], [0.4, "rgba(0,0,0,0)"], [0.75, "rgb(4,3,8)"], [1, "rgb(12,9,21)"]] : null;

  /* TEST (20 Dec 2026): the sky follows the visitor's own day. ?skyt=auto uses their clock and time zone (no location
     asked: the zone gives a rough place, the sun's times are computed for it); ?skyt=dia|atardecer|noche forces a phase;
     ?skyt=0 back to the live night sky. Kept for the tab in sessionStorage agSkyT.
       day   (dia):       ink towards a deep slate blue, stars at ~40%, shooting stars rarer.
       dusk  (atardecer): a faint rose-peach glow on the horizon (the bottom, by the footer strip), about an hour around
                          sunset and sunrise, mixed with whatever day/night share that moment has.
       night (noche):     the live sky.
     Phases blend: a visitor watching at sunset sees it change slowly (re-checked every minute). */
  /* Day (22 Dec, Albert's reference: a teal sky with mist and white specks, "da muy buen rollo"): the ink turns a clear
     teal, lighter and misty at the top, deeper at the bottom so white copy keeps its contrast (subtitle area >= 4.5:1).
     Targets #1f8aa2 (top: big headline, >= 3:1) -> #15798f -> #117189 -> #0e6a82 -> #0c6680 (strip: >= 5:1), written as
     screen lifts over the ink. Deepened 22 Dec after Albert's contrast check. */
  var DAY = [[0, "rgb(15,130,155)"], [0.35, "rgb(4,111,135)"], [0.6, "rgb(0,103,129)"], [0.8, "rgb(0,95,121)"], [1, "rgb(0,91,119)"]];
  var DUSK = [[0, "rgba(0,0,0,0)"], [0.45, "rgb(3,1,3)"], [0.8, "rgb(15,6,7)"], [1, "rgb(36,16,15)"]];     // -> #33201f, warm
  /* Night in the day/night test (Albert 22 Dec: the near-black made the stars feel harsh): a deep blue night, lighter
     at the top like the day, #1d2b45 -> #172339 -> #121c2f -> #0f1828, with the same mist, faint. */
  var NIGHT = [[0, "rgb(13,28,56)"], [0.35, "rgb(6,19,43)"], [0.7, "rgb(1,12,32)"], [1, "rgb(0,8,25)"]];
  var T;
  try {
    var mt = location.search.match(/[?&]skyt=([^&#]*)/);
    if (mt) { if (mt[1] === "0") sessionStorage.removeItem("agSkyT"); else sessionStorage.setItem("agSkyT", mt[1]); }
    T = sessionStorage.getItem("agSkyT");
  } catch (e) {}
  if (!/^(auto|dia|atardecer|noche|mix|bcn)$/.test(T || "")) T = null;
  /* TEST 22 Dec (Albert): ?skyt=mix = each page you open gets day or night at random; a quiet sun/moon switch at the
     band's top right swaps it with a soft crossfade. A click is kept for the rest of the visit (sessionStorage agSkyPick). */
  /* ?skyt=bcn (22 Dec, Albert's idea): same switch, but the sky starts as it is in Barcelona right now (sun computed
     for the city) and a small "Barcelona · 12:37" clock sits by the switch, in Barcelona's time. */
  var BCN = T === "bcn";
  var MIX = T === "mix" || BCN, mixT = 0, mixFrom = 0, mixTo = 0, mixAt = 0, mixPath = null;
  function pick() {
    var k; try { k = sessionStorage.getItem("agSkyPick"); } catch (e) {}
    return k === "dia" ? 1 : k === "noche" ? 0 : BCN ? bcnDay() : (Math.random() < 0.5 ? 1 : 0);
  }
  function bcnDay() {
    var d = new Date(), st = sunTimes(d, 41.39, 2.17);
    if (!st) return 1;
    var m = d.getUTCHours() * 60 + d.getUTCMinutes();
    var since = ((m - st[1]) % 1440 + 1440) % 1440, len = ((st[0] - st[1]) % 1440 + 1440) % 1440;
    return since < len ? 0 : 1;                                            // between sunset and sunrise = night
  }
  /* Rough [lat, lon] for common zones; others fall back to the UTC offset (15° a hour) at 40°N. */
  var ZONES = { "Europe/Madrid": [40.4, -3.7], "Atlantic/Canary": [28.1, -15.4], "Europe/Lisbon": [38.7, -9.1], "Europe/London": [51.5, -0.1],
    "Europe/Dublin": [53.3, -6.3], "Europe/Paris": [48.9, 2.4], "Europe/Brussels": [50.8, 4.4], "Europe/Amsterdam": [52.4, 4.9],
    "Europe/Berlin": [52.5, 13.4], "Europe/Zurich": [47.4, 8.5], "Europe/Rome": [41.9, 12.5], "Europe/Stockholm": [59.3, 18.1],
    "Europe/Copenhagen": [55.7, 12.6], "Europe/Oslo": [59.9, 10.8], "Europe/Helsinki": [60.2, 24.9], "Europe/Warsaw": [52.2, 21],
    "Europe/Athens": [38, 23.7], "Europe/Istanbul": [41, 29], "America/New_York": [40.7, -74], "America/Toronto": [43.7, -79.4],
    "America/Chicago": [41.9, -87.6], "America/Denver": [39.7, -105], "America/Los_Angeles": [34.1, -118.2], "America/Mexico_City": [19.4, -99.1],
    "America/Bogota": [4.7, -74.1], "America/Lima": [-12, -77], "America/Santiago": [-33.4, -70.7], "America/Sao_Paulo": [-23.5, -46.6],
    "America/Argentina/Buenos_Aires": [-34.6, -58.4], "Asia/Dubai": [25.2, 55.3], "Asia/Kolkata": [19.1, 72.9], "Asia/Singapore": [1.35, 103.8],
    "Asia/Tokyo": [35.7, 139.7], "Asia/Shanghai": [31.2, 121.5], "Australia/Sydney": [-33.9, 151.2] };
  function where() {
    var z; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    return ZONES[z] || [40, -new Date().getTimezoneOffset() / 4];
  }
  /* Sunrise and sunset in minutes after 00:00 UTC (NOAA's short formula, good to a few minutes). */
  function sunTimes(d, lat, lon) {
    var n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var de = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var la = lat * Math.PI / 180, c = Math.cos(90.833 * Math.PI / 180) / (Math.cos(la) * Math.cos(de)) - Math.tan(la) * Math.tan(de);
    if (c > 1) return null; if (c < -1) return null;                                     // polar night / day: no sunset that day
    var ha = Math.acos(c) * 180 / Math.PI;
    return [720 - 4 * (lon + ha) - eq, 720 - 4 * (lon - ha) - eq];
  }
  function ss(x, a, b) { var k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }
  function phase() {
    if (MIX) return { night: 1 - mixT, day: mixT, dusk: 0 };
    if (!T || T === "noche") return { night: 1, day: 0, dusk: 0 };
    if (T === "dia") return { night: 0, day: 1, dusk: 0 };
    if (T === "atardecer") return { night: 0.45, day: 0.55, dusk: 1 };
    var d = new Date(), p = where(), st = sunTimes(d, p[0], p[1]);
    if (!st) { var mo = d.getUTCMonth(), north = p[0] > 0, summer = (mo > 2 && mo < 9) === north; return { night: summer ? 0 : 1, day: summer ? 1 : 0, dusk: 0 }; }
    var m = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
    function rel(a) { return ((m - a) % 1440 + 2160) % 1440 - 720; }                     // signed minutes from a, -720..720
    var rr = rel(st[0]), rs = rel(st[1]);
    // u = minutes inside the night from its nearest edge (negative = inside the day)
    var since = ((m - st[1]) % 1440 + 1440) % 1440, len = ((st[0] - st[1]) % 1440 + 1440) % 1440;
    var u = since < len ? Math.min(since, len - since) : -Math.min(since - len, 1440 - since);
    var night = ss(u, -10, 60);
    var dusk = Math.min(1, Math.exp(-Math.pow(rs - 15, 2) / 2450) + Math.exp(-Math.pow(rr + 5, 2) / 2450));
    return { night: night, day: 1 - night, dusk: dusk };
  }
  function sb() { return MIX || T === "dia" ? PH.night : 0.4 + 0.6 * PH.night; }
  var PH = phase(), SB = sb();
  function isDay() { return PH.day > 0.5; }
  function hasDay() { return MIX || PH.day > 0.005; }

  /* Star colours: mostly warm white, a few blush, peach and cool ones, like a real sky seen through warm air. */
  var TINTS = [[255, 247, 236], [255, 247, 236], [255, 247, 236], [252, 200, 212], [252, 200, 212], [246, 208, 168], [214, 224, 255]];

  /* Seeded random, so a resize keeps the same sky instead of reshuffling it. */
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

  var io, ro, main, band, anchor, probe, foot, bd, cv, ctx, layer, lift, W = 0, H = 0, DPR = 1, btns = [], stars = [], twinkle = [], meteors = [], avoid = [];
  var tick = 0, running = false, visible = false, raf = 0, last = 0, nextMeteor = 0, t0 = performance.now();
  var still = matchMedia("(prefers-reduced-motion: reduce)");

  /* Stars that are born and fade away (a few at a time, 5-10 s each), and now and then a star that glints:
     brightens with a faint halo for ~1.5 s. Both keep the sky alive without anything ever popping (Albert 20 Dec). */
  var born = [], glints = [], nextGlint = 0, specks = [], mist;
  function newStar(now, spread) {
    var c = TINTS[Math.floor(Math.random() * TINTS.length)], y = Math.random() * H, life = 5000 + Math.random() * 5000;
    return { x: Math.random() * W, y: y, r: 0.35 + Math.random() * 0.35, a: (0.35 + Math.random() * 0.45) * topFade(y),
             c: "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")", t: now - (spread ? Math.random() * life : 0), life: life };
  }
  function topFade(y) { var k = Math.min(1, y / 160); return k * k * (3 - 2 * k); } // stars thin out near the band's top edge

  function build() {
    if (!place()) return false;
    var w = Math.round(document.documentElement.clientWidth), h = Math.round(parseFloat(band.style.height));
    if (w < 2 || h < 2) return false;
    if (w === W && h === H) return true;
    W = w; H = h; DPR = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    layer = layer || document.createElement("canvas");
    layer.width = cv.width; layer.height = cv.height;
    lift = lift || document.createElement("canvas");
    lift.width = cv.width; lift.height = cv.height;
    /* In the day/night test the stars share the day specks' look (Albert 22 Dec: the specks read clearer than the
       stars): same sizes (a few larger, soft ones), same brightness, a little fewer than before. */
    var SPK = MIX || T === "dia";
    var rand = rng(20261220), n = Math.round(W * H / (SPK ? (W < 700 ? 2100 : 2600) : (W < 700 ? 950 : 1150)));
    stars = []; twinkle = []; glints = [];
    born = []; var nb = Math.round(n * 0.05), nw = performance.now();
    for (var b = 0; b < nb; b++) born.push(newStar(nw, true));
    buildDay(rand);
    for (var i = 0; i < n; i++) {
      var x = rand() * W, y = rand() * H, s = rand(), c = TINTS[Math.floor(rand() * TINTS.length)];
      var st = {
        x: x, y: y,
        r: SPK ? (s < 0.75 ? 0.4 + rand() * 0.3 : s < 0.97 ? 0.7 + rand() * 0.4 : 1.2 + rand() * 0.6)
               : s < 0.72 ? 0.3 + rand() * 0.2 : s < 0.97 ? 0.5 + rand() * 0.25 : 0.8 + rand() * 0.2,
        soft: SPK && s >= 0.97,
        a: (SPK ? (0.22 + rand() * 0.38) * (0.35 + 0.65 * topFade(y)) : (0.28 + rand() * 0.5) * topFade(y)),
        c: "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")",
        sp: 0.35 + rand() * 0.9, ph: rand() * 6.283
      };
      if (st.a < 0.02) continue;
      (rand() < 0.22 ? twinkle : stars).push(st);
    }
    cv.style.width = W + "px"; cv.style.left = "calc(50% - " + W / 2 + "px)";
    var g = layer.getContext("2d");
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    paintLift();
    measureAvoid();
    /* Test look: stars hush near the copy so they never compete with reading (Albert 22 Dec, "molesta al leer"). */
    if (SPK) stars.concat(twinkle).forEach(function (st) {
      var d = 1e9;
      for (var i = 0; i < avoid.length; i++) {
        var b = avoid[i], dx = Math.max(b.l - st.x, 0, st.x - b.r), dy = Math.max(b.t - st.y, 0, st.y - b.b);
        d = Math.min(d, Math.sqrt(dx * dx + dy * dy));
      }
      st.a *= 0.3 + 0.7 * Math.min(1, d / 60);
    });
    stars.forEach(function (st) { dot(g, st, st.a); });
    return true;
  }
  /* Day: white specks floating in the air (some soft and larger, like the reference), drifting very slowly; and a
     soft mist along the top edge and the sides, never over the copy's middle. */
  function buildDay(rand) {
    specks = []; mist = null;
    if (!hasDay()) return;
    var n = Math.round(W * H / (W < 700 ? 1500 : 1900));
    for (var i = 0; i < n; i++) {
      var s = rand(), y = rand() * H;
      specks.push({ x: rand() * W, y: y, r: s < 0.7 ? 0.4 + rand() * 0.35 : s < 0.94 ? 0.75 + rand() * 0.5 : 1.3 + rand() * 0.9,
        a: (0.3 + rand() * 0.5) * (0.35 + 0.65 * topFade(y)), soft: s >= 0.94, c: "rgb(255,255,255)",
        vx: (rand() - 0.5) * 3, vy: -1 - rand() * 3.5, sp: 0.3 + rand() * 0.7, ph: rand() * 6.283 });
    }
    /* Full resolution (a quarter-size mist scaled up showed blocks, Albert 22 Dec), plus a faint random grain that
       breaks the 8-bit banding of such soft gradients. Drawn once per size. */
    mist = document.createElement("canvas"); mist.width = cv.width; mist.height = cv.height;
    var m = mist.getContext("2d"), mr = rng(1222), mw = W + 80, mh = H;
    m.setTransform(DPR, 0, 0, DPR, -40 * DPR, 0);
    for (var k = 0; k < 22; k++) {
      var side = mr(), cx = side < 0.6 ? mr() * mw : (side < 0.8 ? mr() * mw * 0.18 : mw * (0.82 + mr() * 0.18));
      var cy = side < 0.6 ? mr() * mh * 0.22 : mr() * mh * 0.7, rr = (120 + mr() * 280) * Math.min(1, W / 1200);
      var gg = m.createRadialGradient(cx, cy, 0, cx, cy, rr);
      gg.addColorStop(0, "rgba(225,246,246," + (0.12 + mr() * 0.12) + ")"); gg.addColorStop(0.5, "rgba(225,246,246," + (0.05 + mr() * 0.05) + ")"); gg.addColorStop(1, "rgba(225,246,246,0)");
      m.fillStyle = gg; m.beginPath(); m.arc(cx, cy, rr, 0, 6.283); m.fill();
    }
    try {
      var im = m.getImageData(0, 0, mist.width, mist.height), d = im.data;
      for (var q = 0; q < d.length; q += 4) {
        var n = Math.random() * 3.2;
        if (d[q + 3] === 0) { d[q] = 225; d[q + 1] = 246; d[q + 2] = 246; }
        d[q + 3] = Math.min(255, d[q + 3] + n);
      }
      m.putImageData(im, 0, 0);
    } catch (e) {}
  }
  function paintLift() {
    var lc = lift.getContext("2d");
    lc.setTransform(DPR, 0, 0, DPR, 0, 0); lc.globalCompositeOperation = "source-over"; lc.globalAlpha = 1; lc.clearRect(0, 0, W, H);
    if (!LIFT) return;
    lc.globalCompositeOperation = "lighter";                                               // the phases add up
    var k = 1 - 0.6 * PH.dusk;                                                             // the glow takes over the horizon
    [[MIX ? NIGHT : LIFT, PH.night * k], [DAY, PH.day * k], [DUSK, PH.dusk]].forEach(function (L) {
      if (L[1] < 0.005) return;
      var lg = lc.createLinearGradient(0, 0, 0, H);
      L[0].forEach(function (s) { lg.addColorStop(s[0], s[1]); });
      lc.globalAlpha = Math.min(1, L[1]); lc.fillStyle = lg; lc.fillRect(0, 0, W, H);
    });
    lc.globalCompositeOperation = "source-over"; lc.globalAlpha = 1;
    // the day mist lives in the lift, so a button's cleared box gets it back too (no darker box around buttons)
    var mk = PH.day + (MIX ? 0.3 * PH.night : 0);
    if (mist && mk > 0.005) { lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = mk; lc.drawImage(mist, 0, 0); lc.globalAlpha = 1; }
  }
  var lastPhase = 0;
  function rephase(now) {
    if (now - lastPhase < 60000) return; lastPhase = now;
    var p = phase();
    if (Math.abs(p.night - PH.night) + Math.abs(p.dusk - PH.dusk) < 0.01) return;
    PH = p; SB = sb(); root.classList.toggle("ag-sky-day", isDay()); if (W) { buildDay(rng(20261222)); paintLift(); }
  }
  window.__agSkyPhase = function () { return { t: T, night: +PH.night.toFixed(3), day: +PH.day.toFixed(3), dusk: +PH.dusk.toFixed(3) }; }; // review aid
  function dot(g, st, a) {
    if (st.soft) {
      var h = g.createRadialGradient(st.x, st.y, 0, st.x, st.y, st.r * 1.8);
      h.addColorStop(0, st.c); h.addColorStop(1, st.c.replace("rgb(", "rgba(").replace(")", ",0)"));
      g.globalAlpha = a; g.fillStyle = h; g.beginPath(); g.arc(st.x, st.y, st.r * 1.8, 0, 6.283); g.fill(); return;
    }
    g.globalAlpha = a; g.fillStyle = st.c;
    g.beginPath(); g.arc(st.x, st.y, st.r, 0, 6.283); g.fill();
  }

  /* Boxes the shooting stars keep out of: the closing copy (headline, line, buttons) and the strip's text. */
  function measureAvoid() {
    var o = cv.getBoundingClientRect(); avoid = [];
    // the lines of text themselves (an element's box can be much taller than its text)
    var mx = W < 700 ? 12 : 32, my = W < 700 ? 12 : 24, rg = document.createRange();
    document.querySelectorAll(".portfolio-footer-text, .portfolio-dark-copy:not(.portfolio-has-make-lines), .site-footer.ag-strip > *").forEach(function (el) {
      if (!(el.textContent || "").trim()) return;
      rg.selectNodeContents(el);
      var rs = rg.getClientRects();
      for (var i = 0; i < rs.length; i++) {
        var r = rs[i];
        if (r.width && r.height) avoid.push({ l: r.left - o.left - mx, t: r.top - o.top - my, r: r.right - o.left + mx, b: r.bottom - o.top + my });
      }
    });
    btns = [];
    document.querySelectorAll(".portfolio-dark-copy a, .portfolio-dark-copy button, .site-footer.ag-strip button, .site-footer.ag-strip a, .ag-skytoggle").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width && r.height) btns.push({ l: r.left - o.left - 3, t: r.top - o.top - 3, r: r.right - o.left + 3, b: r.bottom - o.top + 3,
        g: el.matches(".at-ghost, .ht-ghost") ? { l: r.left - o.left, t: r.top - o.top, r: r.right - o.left, b: r.bottom - o.top, el: el } : null });
    });
  }
  function crosses(x0, y0, x1, y1) {
    for (var i = 0; i < avoid.length; i++) {
      var b = avoid[i];
      for (var k = 0; k <= 24; k++) {
        var x = x0 + (x1 - x0) * k / 24, y = y0 + (y1 - y0) * k / 24;
        if (x > b.l && x < b.r && y > b.t && y < b.b) return true;
      }
    }
    return false;
  }

  function spawn(now) {
    measureAvoid();
    for (var tries = 0; tries < 60; tries++) {
      var dir = Math.random() < 0.5 ? -1 : 1;
      var ang = (14 + Math.random() * 20) * Math.PI / 180;      // 14-34° below the horizon
      var speed = (190 + Math.random() * 90) * Math.min(1, W / 900);  // px/s, shorter flights on narrow screens (slowed 20 Dec, Albert)
      var life = 1.2 + Math.random() * 0.6;                       // s
      var len = (120 + Math.random() * 100) * Math.min(1, W / 700); // trail, px
      var x0 = Math.random() * W, y0 = 16 + Math.random() * H * 0.8;
      var dx = Math.cos(ang) * dir, dy = Math.sin(ang), dist = speed * life;
      var x1 = x0 + dx * dist, y1 = y0 + dy * dist;
      if (x1 < 0 || x1 > W || y1 > H - 8) continue;
      if (crosses(x0 - dx * len, y0 - dy * len, x1, y1)) continue;
      meteors.push({ x: x0, y: y0, dx: dx, dy: dy, sp: speed, life: life, len: len, t: now, w: 0.8 + Math.random() * 0.3 });
      return;
    }
  }

  function draw(now) {
    var t = (now - t0) / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalAlpha = 1; ctx.drawImage(lift, 0, 0);
    if (PH.day > 0.995) { drawDay(t); clearButtons(); return redHearts(); }
    ctx.globalAlpha = SB; ctx.drawImage(layer, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    for (var i = 0; i < twinkle.length; i++) {
      var st = twinkle[i], k = still.matches ? 0.8 : 0.5 + 0.5 * Math.sin(t * st.sp + st.ph);
      dot(ctx, st, st.a * k * SB);
    }
    if (!still.matches) {
      for (var e = 0; e < born.length; e++) {
        var bs = born[e], u = (now - bs.t) / bs.life;
        if (u >= 1) { born[e] = newStar(now, false); continue; }
        if (u > 0) dot(ctx, bs, bs.a * Math.pow(Math.sin(Math.PI * u), 2) * SB);
      }
      for (var g = glints.length - 1; g >= 0; g--) {
        var gl = glints[g], v = (now - gl.t) / 1500;
        if (v >= 1) { glints.splice(g, 1); continue; }
        var env = Math.pow(Math.sin(Math.PI * v), 2), gs = gl.st;
        var halo = ctx.createRadialGradient(gs.x, gs.y, 0, gs.x, gs.y, 3.2);
        halo.addColorStop(0, "rgba(255,250,244," + (0.32 * env * SB) + ")"); halo.addColorStop(1, "rgba(255,250,244,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(gs.x, gs.y, 3.2, 0, 6.283); ctx.fill();
        dot(ctx, gs, Math.min(1, gs.a + 0.5 * env) * SB);
      }
    }
    ctx.lineCap = "round";
    for (var j = meteors.length - 1; j >= 0; j--) {
      var me = meteors[j], p = (now - me.t) / 1000 / me.life;
      if (p >= 1) { meteors.splice(j, 1); continue; }
      var e = 1 - Math.pow(1 - p, 2);                              // eases out: it slows a little as it burns
      var hx = me.x + me.dx * me.sp * me.life * e, hy = me.y + me.dy * me.sp * me.life * e;
      var a = Math.min(1, p / 0.15) * (p > 0.6 ? 1 - (p - 0.6) / 0.4 : 1) * (MIX ? PH.night : 0.6 + 0.4 * PH.night); // in fast, out slowly; softer by day
      var L = me.len * (0.4 + 0.6 * Math.min(1, p / 0.35));       // the trail grows, then fades with the head
      var tx = hx - me.dx * L, ty = hy - me.dy * L;
      // a hairline that tapers to nothing: a thin wedge from the head (width w) to a point at the tail
      var grad = ctx.createLinearGradient(hx, hy, tx, ty);
      grad.addColorStop(0, "rgba(255,250,246," + (0.85 * a) + ")");
      grad.addColorStop(0.3, "rgba(255,240,244," + (0.3 * a) + ")");
      grad.addColorStop(1, "rgba(255,240,244,0)");
      var nx = -me.dy * me.w / 2, ny = me.dx * me.w / 2;
      ctx.globalAlpha = 1; ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(hx + nx, hy + ny); ctx.lineTo(tx, ty); ctx.lineTo(hx - nx, hy - ny); ctx.closePath(); ctx.fill();
      // a pin-point head with the faintest halo
      var glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 2.2);
      glow.addColorStop(0, "rgba(255,252,248," + (0.9 * a) + ")"); glow.addColorStop(0.35, "rgba(255,252,248," + (0.35 * a) + ")"); glow.addColorStop(1, "rgba(255,252,248,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(hx, hy, 2.2, 0, 6.283); ctx.fill();
    }
    if (PH.day > 0.005) { drawDay(t); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    clearButtons(); redHearts();
  }
  /* The hearts' red on hover must be the same red day and night (Albert 22 Dec). The sky's screen blend would turn it
     coral on teal, so while they are red the canvas is cut out in their exact shape (the hole shows the red as is),
     scaled by each heart's own opacity so the floating ones fade cleanly. */
  var HEART = typeof Path2D === "function" ? new Path2D("M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z") : null;
  function redHearts() {
    if (!HEART || !MIX || !foot) return;
    var base = foot.querySelector(".site-footer__heart-base");
    if (!base || getComputedStyle(base).color !== "rgb(240, 71, 60)") return;
    var o = cv.getBoundingClientRect();
    ctx.save(); ctx.globalCompositeOperation = "destination-out";
    foot.querySelectorAll(".site-footer__heart-base svg, .site-footer__floating-heart svg").forEach(function (sv) {
      var r = sv.getBoundingClientRect(); if (!r.width) return;
      var op = 1, e = sv;
      while (e && e !== foot) { op *= +getComputedStyle(e).opacity; e = e.parentElement; }
      if (op < 0.01) return;
      ctx.setTransform(DPR * r.width / 24, 0, 0, DPR * r.height / 24, (r.left - o.left) * DPR, (r.top - o.top) * DPR);
      ctx.globalAlpha = Math.min(1, op); ctx.fill(HEART);
    });
    ctx.restore();
  }
  function drawDay(t) {
    var mv = still.matches ? 0 : 1;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    for (var i = 0; i < specks.length; i++) {
      var p = specks[i], x = ((p.x + p.vx * t * mv) % W + W) % W, y = ((p.y + p.vy * t * mv) % H + H) % H;
      var a = p.a * (0.75 + 0.25 * Math.sin(t * p.sp + p.ph)) * (0.35 + 0.65 * topFade(y)) * PH.day;
      if (p.soft) {
        var g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 1.8);
        g.addColorStop(0, "rgba(255,255,255," + a + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, p.r * 1.8, 0, 6.283); ctx.fill();
      } else dot(ctx, { x: x, y: y, r: p.r, c: p.c }, a);
    }
  }
  function clearButtons() {
    // nothing ever lands on a button: screen would print it there (Albert 20 Dec)
    // (cleared to the bare background colour, so the box itself never shows)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    for (var q = 0; q < btns.length; q++) {
      var bb = btns[q], x = Math.max(0, Math.floor(bb.l * DPR)), y = Math.max(0, Math.floor(bb.t * DPR)),
          w = Math.min(cv.width, Math.ceil(bb.r * DPR)) - x, h = Math.min(cv.height, Math.ceil(bb.b * DPR)) - y;
      if (w > 0 && h > 0) { ctx.clearRect(x, y, w, h); ctx.drawImage(lift, x, y, w, h, x, y, w, h); }
    }
  }

  /* Day tonal button: its own box gets the lift again at 18% (added), a brighter teal of the same hue, clipped to its radius. */
  function ghost(g, k) {
    var x = g.l * DPR, y = g.t * DPR, w = (g.r - g.l) * DPR, h = (g.b - g.t) * DPR, rr = 8 * DPR;
    ctx.save(); ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, rr); else ctx.rect(x, y, w, h);
    ctx.clip(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.min(1, 0.18 * k);
    ctx.drawImage(lift, x, y, w, h, x, y, w, h); ctx.restore();
  }
  function frame(now) {
    raf = 0;
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (now - last < 33) return;                                  // 30 fps is plenty for this
    last = now;
    if (++tick % 15 === 0) measureAvoid();
    if (now >= nextGlint && stars.length) { glints.push({ st: stars[Math.floor(Math.random() * stars.length)], t: now }); nextGlint = now + 1200 + Math.random() * 2000; }
    if (MIX) { stepMix(now); } else rephase(now);
    if (now >= nextMeteor && !isDay()) { spawn(now); nextMeteor = now + (4000 + Math.random() * 5000) * (1 + 1.5 * PH.day); }
    draw(now);
  }
  function setMix() {
    PH = phase(); SB = sb(); if (W) paintLift();
  }
  function stepMix(now) {
    if (mixT === mixTo) return;
    var k = Math.min(1, (now - mixAt) / 900); k = k * k * (3 - 2 * k);
    mixT = k >= 1 ? mixTo : mixFrom + (mixTo - mixFrom) * k; setMix();
  }
  function goMix(to, animate) {
    mixFrom = mixT; mixTo = to; mixAt = performance.now();
    if (!animate || still.matches || !running) { mixT = to; setMix(); }
    if (animate && !still.matches) {
      root.classList.add("ag-sky-swap"); clearTimeout(goMix.t);
      goMix.t = setTimeout(function () { root.classList.remove("ag-sky-swap"); }, 1000);
    }
    root.classList.toggle("ag-sky-day", to === 1);
    if (tg) { tg.setAttribute("aria-checked", to === 1 ? "true" : "false"); tg.classList.toggle("is-day", to === 1); }
    if (!running && W) draw(performance.now());
  }
  /* The switch: a small translucent pill, sun and moon, the lit one under a soft knob. Never blended, so it reads the
     same on both skies; 44px hit area. */
  var tg = null, clk = null, clkMin = -1;
  /* Barcelona time, hours and minutes (colons blink softly; ?clk=s adds seconds). Checked every
     second; when the visitor hasn't used the switch, the sky follows Barcelona's sunset and sunrise. */
  var SECS = false;                                                          // ?clk=s adds rolling seconds, ?clk=0 back (sessionStorage agClk)
  try {
    var mc = location.search.match(/[?&]clk=([^&#]*)/); if (mc) sessionStorage.setItem("agClk", mc[1]);
    SECS = sessionStorage.getItem("agClk") === "s";
  } catch (e) {}
  function digit(el, v) {                                                    // the old digit slides up, the new one rises from below
    if (el.v === v) return; var old = el.firstChild, first = el.v === undefined; el.v = v;
    var n = document.createElement("span"); n.textContent = v; el.appendChild(n);
    if (first || !old || still.matches || !n.animate || !visible) { if (old) el.removeChild(old); return; }
    var o = { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" };
    n.animate([{ transform: "translateY(100%)", opacity: 0 }, { transform: "none", opacity: 1 }], o);
    old.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(-100%)", opacity: 0 }], o).onfinish = function () { if (old.parentNode === el) el.removeChild(old); };
  }
  function tick2() {
    if (!clk) return;
    var d = new Date(), t; try { t = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(d); } catch (e) { return; }
    if (!clk.firstChild) {
      clk.setAttribute("role", "img");
      clk.innerHTML = '<span>Barcelona \u00b7 </span><b></b><b></b><i>:</i><b></b><b></b>' + (SECS ? "<i>:</i><b></b><b></b>" : "");
    }
    var ds = clk.getElementsByTagName("b"), n = t.replace(/\D/g, "");
    for (var i = 0; i < ds.length; i++) digit(ds[i], n.charAt(i));
    var mn = d.getUTCHours() * 60 + d.getUTCMinutes();
    if (mn === clkMin) return; clkMin = mn;
    clk.setAttribute("aria-label", "Barcelona, " + t.slice(0, 5));
    var k; try { k = sessionStorage.getItem("agSkyPick"); } catch (e) {}
    if (!k && W) { var v = bcnDay(); if (v !== mixTo) goMix(v, true); }
  }
  if (BCN) (function beat() {                                                // on the second, only while the band is on screen
    setTimeout(function () { if (visible && !document.hidden) tick2(); beat(); }, 1005 - Date.now() % 1000);
  })();
  var SUN = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="2.75" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  var MOON = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M13.2 9.6A5.4 5.4 0 0 1 6.4 2.8a5.4 5.4 0 1 0 6.8 6.8z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  function toggle() {
    if (!MIX) return;
    if (!tg) {
      tg = document.createElement("button"); tg.type = "button"; tg.className = "ag-skytoggle";
      tg.setAttribute("role", "switch"); tg.setAttribute("aria-label", "Daytime sky");
      tg.innerHTML = '<span class="ag-skytoggle__knob"></span><span class="ag-skytoggle__i ag-skytoggle__sun">' + SUN + '</span><span class="ag-skytoggle__i ag-skytoggle__moon">' + MOON + "</span>";
      tg.addEventListener("click", function () {
        var to = mixTo === 1 ? 0 : 1;
        try { sessionStorage.setItem("agSkyPick", to ? "dia" : "noche"); } catch (e) {}
        goMix(to, true);
      });
    }
    if (tg.parentNode !== main) main.appendChild(tg);
    if (BCN) {
      if (!clk) { clk = document.createElement("span"); clk.className = "ag-skyclock"; }
      if (clk.parentNode !== main) main.appendChild(clk);
      tick2();
    }
    tg.setAttribute("aria-checked", mixTo === 1 ? "true" : "false"); tg.classList.toggle("is-day", mixTo === 1);
    var m = document.documentElement.clientWidth < 700 ? 16 : 24;
    tg.style.top = (parseFloat(band.style.top) + m) + "px"; tg.style.right = m + "px";
    if (clk) { clk.style.top = tg.style.top; clk.style.right = (m + 60 + 12) + "px"; }
  }
  function update() {
    var go = visible && !document.hidden && !still.matches;
    if (go && !running) { running = true; last = 0; if (!nextMeteor) nextMeteor = performance.now() + 1200 + Math.random() * 1500; raf = requestAnimationFrame(frame); }
    if (!go && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    if (!running && W) draw(performance.now());                   // reduced motion / paused: one still frame
  }

  function place() {
    var mt = main.getBoundingClientRect(), hr = anchor.getBoundingClientRect(), fr = foot.getBoundingClientRect();
    // home: the H1's split line; elsewhere: the top of the shared dark backdrop
    var top = (probe ? hr.top + probe.getBoundingClientRect().height : hr.top) - mt.top, bottom = fr.bottom + 4 - mt.top;
    if (!(bottom - top > 40)) return false;
    band.style.top = Math.round(top) + "px"; band.style.height = Math.round(bottom - top) + "px";
    if (MIX) toggle();
    return true;
  }
  function refresh() { if (band && build()) { measureAvoid(); update(); } }

  function off() { root.classList.remove("ag-sky-on", "ag-sky-" + V, "ag-sky-day"); if (tg && tg.parentNode) tg.parentNode.removeChild(tg); if (clk && clk.parentNode) clk.parentNode.removeChild(clk); visible = false; update(); }
  function mount() {
    if (isAbout()) return off();
    var m = document.querySelector("main.super-content"), f = m && m.querySelector(".site-footer.ag-strip"), a = null, home = false;
    if (m && m.classList.contains("page__index")) { a = m.querySelector("h1.portfolio-has-make-lines"); home = true; }
    else if (m) { a = m.querySelector(".portfolio-dark-backdrop"); if (a && getComputedStyle(a).display === "none") a = null; }
    if (!a || !f) { if (!m || !m.querySelector(".ag-skyband")) off(); return; }
    if (band && band.parentNode === m && a === anchor) { refresh(); return; }
    if (band && band.parentNode) band.parentNode.removeChild(band);
    if (io) io.disconnect(); if (ro) ro.disconnect();
    main = m; anchor = a; foot = f; probe = null;
    if (home) {
      probe = document.createElement("i");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = "position:absolute;top:0;left:0;width:0;height:var(--ag-split);visibility:hidden;pointer-events:none";
      anchor.appendChild(probe);
    }
    band = document.createElement("div"); band.className = "ag-skyband"; band.setAttribute("aria-hidden", "true");
    cv = document.createElement("canvas"); band.appendChild(cv); main.appendChild(band);
    bd = band; ctx = cv.getContext("2d"); W = H = 0;
    if (MIX && mixPath !== location.pathname) { mixPath = location.pathname; var v0 = pick(); mixT = mixFrom = mixTo = v0; PH = phase(); SB = sb(); }
    root.classList.add("ag-sky-on", "ag-sky-" + V); root.classList.toggle("ag-sky-day", isDay());
    if (!build()) return;
    io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; update(); }); io.observe(band);
    if (window.ResizeObserver) { ro = new ResizeObserver(refresh); ro.observe(main); ro.observe(foot); }
    if (!window.__agSkyRs) { window.__agSkyRs = 1; addEventListener("resize", function () { refresh(); }); }
    [500, 1500, 3500].forEach(function (t) { setTimeout(refresh, t); });
    update();
  }

  window.__agSkyShoot = function () { if (W) { spawn(performance.now()); nextMeteor = performance.now() + 6000; } }; // review aid
  function start() {
    var s = document.createElement("style"); s.setAttribute("data-ag-sky", ""); s.textContent = css; document.head.appendChild(s);
    document.addEventListener("visibilitychange", update);
    if (still.addEventListener) still.addEventListener("change", update);
    var pend = false;
    new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; mount(); }); })
      .observe(document.body, { childList: true, subtree: true });
    mount();
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
