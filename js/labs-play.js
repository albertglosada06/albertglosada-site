/* Labs, playable pieces · albertglosada.com/labs
   Two experiments can be used inside their own card: the Barcelona sky (day / night switch, specks that make way for
   the pointer, a shooting star on click at night) and the brick baseplate (press, drag, release).
   Smaller, self-contained versions of js/footer-sky.js and js/footer-lego.js, which are tied to the closing of their page.
   js/labs.js loads this file only on /labs and calls __agLabsPlay.sky(host) or .bricks(host), where host is an empty box
   of the card's size. Each returns nothing and stops by itself when its box leaves the page.
   Reduced motion: a still sky, instant switch, no snapping. Both sleep off screen. Styles in css/labs.css. */
(function () {
  "use strict";
  if (window.__agLabsPlay) return;
  var still = matchMedia("(prefers-reduced-motion:reduce)");
  function el(tag, cls, parent) { var e = document.createElement(tag); e.className = cls; if (parent) parent.appendChild(e); return e; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- Barcelona sky ---------- */
  var DAY = [[0, "#1f8aa2"], [.35, "#15798f"], [.6, "#117189"], [.8, "#0e6a82"], [1, "#0c6680"]];
  var NIGHT = [[0, "#1d2b45"], [.35, "#172339"], [.7, "#121c2f"], [1, "#0f1828"]];
  var TINTS = ["255,247,236", "255,247,236", "255,247,236", "252,200,212", "246,208,168", "214,224,255"];
  var SUN = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="2.75" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  var MOON = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M13.2 9.6A5.4 5.4 0 0 1 6.4 2.8a5.4 5.4 0 1 0 6.8 6.8z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  /* The city at the foot of the sky, seen from the sea. Hills: Montjuic with its castle, Tibidabo, the Collserola tower.
     City: the W hotel, Columbus, Sagrada Familia, Torre Glories, the twin towers of the port, the three chimneys of Sant Adria. Lights: windows, at night. */
  var CITY = '<svg class="ag-labs-city" viewBox="0 0 1088 200" aria-hidden="true">' +
    '<path class="hills" d="M0 200L0 154C40 142 70 138 96 138L96 132L116 132L116 126L121 126L121 132L134 132L134 139C176 144 206 164 262 160C300 156 316 134 352 128C420 116 490 142 560 130C640 116 700 140 770 144C860 150 940 164 1088 170L1088 200zM335 134L335 122L353 122L353 134zM339 124L339 116L349 116L349 124zM341.6 116L343 104L345 104L346.4 116zM343.6 105L343.6 100L344.4 100L344.4 105zM335 122L335 118L337 118L337 122zM351 122L351 118L353 118L353 122zM559.1 132L559.1 88L560.9 88L560.9 132zM556.4 112L556.4 103L563.6 103L563.6 112zM559.4 88L559.8 74L560.2 74L560.6 88z"/>' +
    '<path class="town" d="M236 200L236 174.5L241.6 174.5L241.6 171L246.6 171L246.6 174.5L262 174.5L262 177L276 177L276 171.9L286.8 171.9L286.8 168.4L291.8 168.4L291.8 171.9L302 171.9L302 173.4L316 173.4L316 173.7L323.4 173.7L323.4 170.2L328.4 170.2L328.4 173.7L334 173.7L334 178.5L337.8 178.5L337.8 175L342.8 175L342.8 178.5L352 178.5L352 173L366 173L366 172.9L392 172.9L392 178.2L402.9 178.2L402.9 174.7L407.9 174.7L407.9 178.2L414 178.2L414 173L428 173L428 176.4L431.3 176.4L431.3 172.9L436.3 172.9L436.3 176.4L446 176.4L446 172.1L460 172.1L460 171.9L474 171.9L474 178.7L487.3 178.7L487.3 175.2L492.3 175.2L492.3 178.7L500 178.7L500 171.3L514 171.3L514 178.9L528 178.9L528 171.9L531 171.9L531 168.4L536 168.4L536 171.9L546 171.9L546 178.8L560 178.8L560 175.5L574 175.5L574 175.2L578 175.2L578 171.7L583 171.7L583 175.2L600 175.2L600 174.3L606.5 174.3L606.5 170.8L611.5 170.8L611.5 174.3L618 174.3L618 171.5L636 171.5L636 179.5L650 179.5L650 173.3L668 173.3L668 178.9L682 178.9L682 171.4L693.6 171.4L693.6 167.9L698.6 167.9L698.6 171.4L708 171.4L708 173.4L722 173.4L722 172.2L736 172.2L736 172.2L750 172.2L750 175.9L762.9 175.9L762.9 172.4L767.9 172.4L767.9 175.9L772 175.9L772 176.6L786 176.6L786 180L791.2 180L791.2 176.5L796.2 176.5L796.2 180L808 180L808 177.1L817.3 177.1L817.3 173.6L822.3 173.6L822.3 177.1L830 177.1L830 175.3L844 175.3L844 179.8L858 179.8L858 175.5L884 175.5L884 174.9L890.9 174.9L890.9 171.4L895.9 171.4L895.9 174.9L902 174.9L902 171.3L916 171.3L916 175.4L942 175.4L942 178.7L951.9 178.7L951.9 175.2L956.9 175.2L956.9 178.7L960 178.7L960 200zM196 200L196 130C212 132 226 156 229 200zM0 200L0 192L250 192L250 200zM290 180L290 138L292.4 138L292.4 180zM288 140L288 137L294.4 137L294.4 140zM290 137L290.6 129L292.2 129L292.4 137zM376 200L376 160L388 154L402 142L442 142L456 154L468 160L468 200zM376.2 180C376.2 137.8 378.4 118.2 379.3 112L379.3 109L380.7 109L380.7 112C381.6 118.2 383.8 137.8 383.8 180zM383.7 180C383.7 131.6 385.9 108.9 386.8 102L386.8 99L388.2 99L388.2 102C389.1 108.9 391.3 131.6 391.3 180zM391.2 180C391.2 131.6 393.4 108.9 394.3 102L394.3 99L395.7 99L395.7 102C396.6 108.9 398.8 131.6 398.8 180zM398.7 180C398.7 137.8 400.9 118.2 401.8 112L401.8 109L403.2 109L403.2 112C404.1 118.2 406.3 137.8 406.3 180zM437.7 180C437.7 137.8 439.9 118.2 440.8 112L440.8 109L442.2 109L442.2 112C443.1 118.2 445.3 137.8 445.3 180zM445.2 180C445.2 131.6 447.4 108.9 448.3 102L448.3 99L449.7 99L449.7 102C450.6 108.9 452.8 131.6 452.8 180zM452.7 180C452.7 131.6 454.9 108.9 455.8 102L455.8 99L457.2 99L457.2 102C458.1 108.9 460.3 131.6 460.3 180zM460.2 180C460.2 137.8 462.4 118.2 463.3 112L463.3 109L464.7 109L464.7 112C465.6 118.2 467.8 137.8 467.8 180zM405.5 180C405.5 123 408.7 95.8 410.3 88L410.3 85L411.7 85L411.7 88C413.3 95.8 416.5 123 416.5 180zM427.5 180C427.5 123 430.7 95.8 432.3 88L432.3 85L433.7 85L433.7 88C435.3 95.8 438.5 123 438.5 180zM413.5 180C413.5 106.8 418.4 71.7 421.3 62L421.3 59L422.7 59L422.7 62C425.6 71.7 430.5 106.8 430.5 180zM421.3 62L421.3 51L422.7 51L422.7 62zM418.8 56.4L418.8 55L425.2 55L425.2 56.4zM627 200L627 128C627 102 634 88 640 88C646 88 653 102 653 128L653 200zM772 200L772 104L792 104L792 200zM800 200L800 106L820 106L820 200zM820 106L820 103L800 103L800 106zM802 106L802 97L803.2 97L803.2 106zM816.8 106L816.8 97L818 97L818 106zM980 200L980 174L1072 174L1072 200zM992 200L993.4 112L998.6 112L1000 200zM1022 200L1023.4 112L1028.6 112L1030 200zM1052 200L1053.4 112L1058.6 112L1060 200zM956 200L956 192L1088 192L1088 200z"/>' +
    '<path class="lights" d="M861.6 194.6h1.5v2h-1.5zM907 184.5h1.5v2h-1.5zM426.7 192.9h1.5v2h-1.5zM325.4 193.1h1.5v2h-1.5zM274.7 189.1h1.5v2h-1.5zM798.5 191.2h1.5v2h-1.5zM250.5 184.6h1.5v2h-1.5zM442.4 188.7h1.5v2h-1.5zM437.2 182.5h1.5v2h-1.5zM770.7 191.2h1.5v2h-1.5zM323.7 189.5h1.5v2h-1.5zM341.2 187.7h1.5v2h-1.5zM804.4 187.4h1.5v2h-1.5zM809.9 186.4h1.5v2h-1.5zM434.7 187.2h1.5v2h-1.5zM672 190.5h1.5v2h-1.5zM895.5 191.4h1.5v2h-1.5zM331.1 184.6h1.5v2h-1.5zM822.5 192.9h1.5v2h-1.5zM800.7 183.8h1.5v2h-1.5zM384.1 188.8h1.5v2h-1.5zM660 187.9h1.5v2h-1.5zM299.1 187.9h1.5v2h-1.5zM661 191.6h1.5v2h-1.5zM287.3 186.5h1.5v2h-1.5zM652.5 187.4h1.5v2h-1.5zM459.2 188.1h1.5v2h-1.5zM695.5 184.7h1.5v2h-1.5zM863 187.5h1.5v2h-1.5zM918.4 194.2h1.5v2h-1.5zM399.2 193.2h1.5v2h-1.5zM310.7 188.6h1.5v2h-1.5zM282.9 183.4h1.5v2h-1.5zM776 116h1.5v2h-1.5zM776 140h1.5v2h-1.5zM780 128h1.5v2h-1.5zM780 140h1.5v2h-1.5zM788 152h1.5v2h-1.5zM776 116h1.5v2h-1.5zM805 116h1.5v2h-1.5zM805 134h1.5v2h-1.5zM817 116h1.5v2h-1.5zM805 164h1.5v2h-1.5zM809 170h1.5v2h-1.5zM809 164h1.5v2h-1.5z"/></svg>';

  /* 1 between Barcelona's sunrise and sunset, else 0 (NOAA's short formula, good to a few minutes). */
  function isDayInBarcelona() {
    var d = new Date(), lat = 41.39 * Math.PI / 180, lon = 2.17;
    var n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1);
    var eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
    var de = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g);
    var ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(lat) * Math.cos(de)) - Math.tan(lat) * Math.tan(de)) * 180 / Math.PI;
    var m = d.getUTCHours() * 60 + d.getUTCMinutes(), noon = 720 - 4 * lon - eq;
    return Math.abs(m - noon) < 4 * ha ? 1 : 0;
  }
  function picked() {
    var k; try { k = sessionStorage.getItem("agSkyPick"); } catch (e) {} // shared with the closing of the home
    return k === "dia" ? 1 : k === "noche" ? 0 : null;
  }

  function sky(host) {
    var cv = el("canvas", "ag-labs-sky", host), ctx = cv.getContext("2d");
    host.insertAdjacentHTML("beforeend", CITY);
    var clock = el("span", "ag-labs-clock", host), sw = el("button", "ag-labs-switch", host);
    clock.setAttribute("role", "img"); clock.innerHTML = '<span class="ag-labs-place">Barcelona</span><span class="ag-labs-time"><span></span><i>:</i><span></span></span>';
    var time = clock.lastChild;
    sw.type = "button"; sw.setAttribute("role", "switch"); sw.setAttribute("aria-label", "Daytime sky");
    sw.innerHTML = "<b></b><span>" + SUN + "</span><span>" + MOON + "</span>";

    var W = 0, H = 0, D = 1, day = document.createElement("canvas"), night = document.createElement("canvas"), specks = [], stars = [];
    var p0 = picked(), mix = p0 === null ? isDayInBarcelona() : p0, from = mix, to = mix, at = 0;
    var mouse = null, trails = [], visible = false, raf = 0, last = 0, next = 0, minute = "";

    function gradient(c, stops) {
      c.width = cv.width; c.height = cv.height;
      var g = c.getContext("2d"), l = g.createLinearGradient(0, 0, 0, c.height);
      stops.forEach(function (s) { l.addColorStop(s[0], s[1]); });
      g.fillStyle = l; g.fillRect(0, 0, c.width, c.height);
      return g;
    }
    function mist(g, k, rgb) {
      var c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
      var m = c.getContext("2d"), o, x, y, r, a;
      m.setTransform(D, 0, 0, D, 0, 0);
      for (var i = 0; i < 18; i++) {
        x = Math.random() * W; y = Math.random() * H * (x < W * .3 ? .8 : .25); r = (.12 + Math.random() * .22) * W; a = .1 + Math.random() * .1;
        o = m.createRadialGradient(x, y, 0, x, y, r);
        o.addColorStop(0, "rgba(" + rgb + "," + a + ")"); o.addColorStop(.5, "rgba(" + rgb + "," + a * .42 + ")"); o.addColorStop(1, "rgba(" + rgb + ",0)");
        m.fillStyle = o; m.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      // almost none behind the small white "Barcelona", less behind the hour: white text needs the darker sky
      m.globalCompositeOperation = "destination-out";
      [[30, 250, 2.2, .95], [H / 2, H * .5, Math.min(2, W / H), .6]].forEach(function (s) { // y, radius, stretch, how much goes
        m.setTransform(D * s[2], 0, 0, D, W / 2 * D, s[0] * D);
        o = m.createRadialGradient(0, 0, 0, 0, 0, s[1]); [1, .88, .55, .2, 0].forEach(function (k, i) { o.addColorStop(i / 4, "rgba(0,0,0," + s[3] * k + ")"); }); // soft edge: no visible hole
        m.fillStyle = o; m.fillRect(-s[1], -s[1], 2 * s[1], 2 * s[1]);
      });
      g.globalAlpha = k; g.drawImage(c, 0, 0); g.globalAlpha = 1;
      if (k === 1) { // the day's top is its lightest blue: a soft darker patch keeps "Barcelona" readable (4.5:1)
        g.setTransform(D * 2.4, 0, 0, D, W / 2 * D, 0); o = g.createRadialGradient(0, 30, 0, 0, 30, 190);
        [.62, .5, .26, .08, 0].forEach(function (v, i) { o.addColorStop(i / 4, "rgba(12,102,128," + v + ")"); });
        g.fillStyle = o; g.fillRect(-200, 0, 400, 230); g.setTransform(1, 0, 0, 1, 0, 0);
      }
      // a faint grain breaks the banding of such soft gradients
      var im = g.getImageData(0, 0, cv.width, cv.height), d = im.data;
      for (var q = 0; q < d.length; q += 4) { var n = Math.random() * 3 - 1.5; d[q] += n; d[q + 1] += n; d[q + 2] += n; }
      g.putImageData(im, 0, 0);
    }
    function dots(n, dayTime) {
      var o = [];
      for (var i = 0; i < n; i++) {
        var s = Math.random(), big = s > .95;
        o.push({ x: Math.random() * W, y: Math.random() * H, dx: 0, dy: 0, soft: big, r: s < .72 ? .4 + Math.random() * .35 : big ? 1.3 + Math.random() * .8 : .75 + Math.random() * .45,
          a: dayTime ? .3 + Math.random() * .5 : .25 + Math.random() * .5, c: dayTime ? "255,255,255" : TINTS[Math.floor(Math.random() * TINTS.length)],
          vx: dayTime ? (Math.random() - .5) * 3 : 0, vy: dayTime ? -1 - Math.random() * 3.5 : 0, sp: .4 + Math.random() * .9, ph: Math.random() * 6.28 });
      }
      return o;
    }
    function size() {
      var w = host.clientWidth, h = host.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      W = w; H = h; D = Math.min(2, Math.max(1, devicePixelRatio || 1));
      cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      mist(gradient(day, DAY), 1, "225,246,246"); mist(gradient(night, NIGHT), .3, "120,155,215");
      specks = dots(Math.round(W * H / 1900), true); stars = dots(Math.round(W * H / 2300), false);
      draw(performance.now());
    }
    function paint(list, t, k) {
      if (k < .005) return;
      list.forEach(function (p) {
        var x = ((p.x + p.vx * t) % W + W) % W, y = ((p.y + p.vy * t) % H + H) % H, tx = 0, ty = 0;
        if (mouse) { // they make way for the pointer, and drift back
          var ex = x - mouse.x, ey = y - mouse.y, d = Math.sqrt(ex * ex + ey * ey) || 1;
          if (d < 110) { var f = Math.pow(1 - d / 110, 2) * 46; tx = ex / d * f; ty = ey / d * f; }
        }
        p.dx += (tx - p.dx) * .14; p.dy += (ty - p.dy) * .14; x += p.dx; y += p.dy;
        var a = Math.min(1, p.a * (.72 + .28 * Math.sin(t * p.sp + p.ph)) + Math.min(.3, Math.hypot(p.dx, p.dy) / 60)) * k;
        if (p.soft) {
          var g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 1.8);
          g.addColorStop(0, "rgba(" + p.c + "," + a + ")"); g.addColorStop(1, "rgba(" + p.c + ",0)"); ctx.fillStyle = g;
        } else ctx.fillStyle = "rgba(" + p.c + "," + a + ")";
        ctx.beginPath(); ctx.arc(x, y, p.r * (p.soft ? 1.8 : 1), 0, 6.283); ctx.fill();
      });
    }
    function star(x, y, now, out) {
      var dir = (x > W / 2) === !out ? -1 : 1, an = (16 + Math.random() * 18) * Math.PI / 180;
      trails.push({ x: x, y: y, dx: Math.cos(an) * dir, dy: Math.sin(an), sp: Math.min(260, W * .4), len: Math.min(190, W * .3), t: now, life: 1.3 });
    }
    function fall(now) { // on their own they keep off the hour: down the sides, or over it on narrow cards
      var r = Math.random(), wide = W > 600;
      if (wide) star(W * (Math.random() < .5 ? .1 + r * .15 : .9 - r * .15), Math.random() * H * .6, now, true);
      else star(r * W, Math.random() * H * .1, now);
    }
    function draw(now) {
      var t = still.matches ? 0 : now / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(night, 0, 0);
      if (mix > 0) { ctx.globalAlpha = mix; ctx.drawImage(day, 0, 0); ctx.globalAlpha = 1; }
      ctx.setTransform(D, 0, 0, D, 0, 0);
      paint(stars, t, 1 - mix); paint(specks, t, mix);
      trails = trails.filter(function (m) {
        var p = (now - m.t) / 1000 / m.life; if (p >= 1) return false;
        if (p < 0) return true;
        var e = (1 - Math.pow(1 - p, 2)) * m.sp * m.life, a = Math.min(1, p / .12) * (p > .55 ? 1 - (p - .55) / .45 : 1) * (1 - mix);
        var x = m.x + m.dx * e, y = m.y + m.dy * e, L = m.len * Math.min(1, .3 + p * 2), tx = x - m.dx * L, ty = y - m.dy * L;
        var g = ctx.createLinearGradient(x, y, tx, ty);
        g.addColorStop(0, "rgba(255,250,246," + .9 * a + ")"); g.addColorStop(.3, "rgba(255,240,244," + .32 * a + ")"); g.addColorStop(1, "rgba(255,240,244,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - m.dy * .6, y + m.dx * .6); ctx.lineTo(tx, ty); ctx.lineTo(x + m.dy * .6, y - m.dx * .6); ctx.fill();
        ctx.fillStyle = "rgba(255,252,248," + a + ")"; ctx.beginPath(); ctx.arc(x, y, .9, 0, 6.283); ctx.fill();
        return true;
      });
    }
    function frame(now) {
      raf = 0;
      if (!host.isConnected) return stop();
      if (!visible || still.matches) return;
      raf = requestAnimationFrame(frame);
      if (now - last < 30) return;
      last = now;
      if (mix !== to) { var k = Math.min(1, (now - at) / 900); mix = k === 1 ? to : from + (to - from) * k * k * (3 - 2 * k); }
      if (!to && now > next) { if (next) fall(now); next = now + 6000 + Math.random() * 6000; }
      draw(now);
    }
    function start() { if (!raf && visible && !still.matches) raf = requestAnimationFrame(frame); }
    function go(v) {
      from = mix; to = v; at = performance.now();
      if (still.matches || !visible) { mix = v; if (W) draw(at); }
      host.classList.toggle("is-day", !!v); sw.setAttribute("aria-checked", v ? "true" : "false"); start();
    }
    function tell() {
      if (!host.isConnected) return stop();
      var t = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
      if (t === minute) return;
      minute = t;
      time.firstChild.textContent = t.slice(0, 2); time.lastChild.textContent = t.slice(3, 5);
      clock.setAttribute("aria-label", "Barcelona, " + t);
      if (picked() === null) { var v = isDayInBarcelona(); if (v !== to) go(v); }
    }
    sw.addEventListener("click", function () {
      var v = to ? 0 : 1;
      try { sessionStorage.setItem("agSkyPick", v ? "dia" : "noche"); } catch (e) {}
      go(v);
    });
    function spot(e) { var r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    host.addEventListener("pointermove", function (e) { mouse = spot(e); });
    ["pointerleave", "pointercancel"].forEach(function (n) { host.addEventListener(n, function () { mouse = null; }); });
    host.addEventListener("click", function (e) {
      if (still.matches || to || sw.contains(e.target)) return;
      var p = spot(e); star(p.x, p.y, performance.now()); start();
    });
    var beat = setInterval(tell, 1000);
    var io = new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; start(); });
    var ro = new ResizeObserver(size);
    function stop() { clearInterval(beat); io.disconnect(); ro.disconnect(); }
    io.observe(host); ro.observe(host);
    go(mix); tell(); size();
  }

  /* ---------- bricks ---------- */
  var PAL = {
    yellow: ["#FFD43B", "#FFE066", "#D99A00"], red: ["#F0473C", "#FF6B60", "#B5221D"],
    blue: ["#3B82F0", "#5D9BFF", "#1A4FAE"], white: ["#F4F3EF", "#FFFFFF", "#C9C8C2"]
  };
  var SHAPES = [[4, 2], [2, 2], [2, 2], [4, 2], [2, 1], [1, 2], [2, 2], [1, 1], [2, 1], [1, 1]], TOP = 4;

  function bricks(host) {
    var plate = el("div", "ag-labs-plate", host), ghost = el("div", "ag-labs-ghost", host);
    var U = 0, cols = 0, rows = 0, ox = 0, oy = 0, list = [], held = null, hx = 0, hy = 0, id = null, key = "";

    // a brick covers columns c..c+w-1 and rows r..r+h-1, from the top left
    function hit(a, c, r, b) { return c < b.c + b.w && c + a.w > b.c && r < b.r + b.h && r + a.h > b.r; }
    function level(b, c, r) { return list.reduce(function (z, o) { return o !== b && hit(b, c, r, o) ? Math.max(z, o.z + 1) : z; }, 0); }
    function covered(b) { return list.some(function (o) { return o !== b && o.z > b.z && hit(b, b.c, b.r, o); }); }
    function spot(b, c, r) { return c >= 0 && r >= 0 && c + b.w <= cols && r + b.h <= rows && level(b, c, r) <= TOP ? { c: c, r: r } : null; }
    /* It lands where it is projected; if that spot is not allowed, on the nearest one that is. */
    function target(b, x, y) {
      var c0 = Math.round((x - ox) / U), r0 = Math.round((y - oy) / U), best = null, bd = 1e9;
      for (var c = 0; c < cols; c++) for (var r = 0; r < rows; r++) {
        var d = (c - c0) * (c - c0) + (r - r0) * (r - r0);
        if (d < bd && spot(b, c, r)) { best = { c: c, r: r }; bd = d; }
      }
      return best || { c: b.c, r: b.r };
    }
    function move(b, x, y, up) { b.el.style.transform = b.sh.style.transform = "translate(" + x + "px," + y + "px)" + (up ? " scale(1.06)" : ""); }
    function rest(b) {
      var z = b.z;
      b.el.style.zIndex = 11 + 2 * z; b.sh.style.zIndex = 10 + 2 * z;
      b.sh.style.boxShadow = z ? "0 1px 1.5px rgba(0,0,0,.55)," + (2 + 3 * z) + "px " + (5 + 6 * z) + "px " + (10 + 6 * z) + "px rgba(0,0,0,.38)" : "";
      move(b, ox + b.c * U, oy + b.r * U);
    }
    function make(d) {
      var p = PAL[d.col], s = "", k = U / 24;
      d.sh = el("div", "ag-labs-shade", host); d.el = el("div", "ag-labs-brick", host);
      [d.el, d.sh].forEach(function (e) { e.style.width = d.w * U + "px"; e.style.height = d.h * U + "px"; });
      d.el.style.background = p[0];
      d.el.style.boxShadow = "inset 0 -1.5px 0 " + p[2] + "66,inset 0 1px 0 rgba(255,255,255,.3),inset 0 0 0 .5px " + p[2] + "88";
      for (var i = 0; i < d.w; i++) for (var j = 0; j < d.h; j++)
        s += '<i style="left:' + (i * U + 5 * k) + "px;top:" + (j * U + 5 * k) + "px;width:" + 14 * k + "px;height:" + 14 * k + "px;background:radial-gradient(circle at 40% 35%," + p[1] + "," + p[0] + " 70%);box-shadow:1px 1.5px 1.5px " + p[2] + 'cc,inset 0 0 0 .5px rgba(255,255,255,.25)"></i>';
      d.el.innerHTML = s; d.z = 0; list.push(d); rest(d);
      d.el.addEventListener("pointerdown", function (e) {
        if (held || e.button > 0) return;
        e.preventDefault();
        if (covered(d)) { d.el.classList.remove("no"); void d.el.offsetWidth; d.el.classList.add("no"); return; } // one is on top of it
        var R = host.getBoundingClientRect();
        held = d; id = e.pointerId; hx = e.clientX - R.left - ox - d.c * U; hy = e.clientY - R.top - oy - d.r * U;
        try { d.el.setPointerCapture(id); } catch (err) {}
        [d.el, d.sh].forEach(function (n) { n.classList.remove("snap"); n.classList.add("up"); });
        host.classList.add("holding"); follow(e);
      });
      d.el.addEventListener("pointermove", function (e) { if (held === d && e.pointerId === id) follow(e); });
      d.el.addEventListener("pointerup", function (e) { if (held === d && e.pointerId === id) { follow(e); drop(true); } });
      d.el.addEventListener("pointercancel", function (e) { if (held === d && e.pointerId === id) drop(false); });
    }
    function follow(e) {
      var R = host.getBoundingClientRect(), x = e.clientX - R.left - hx, y = e.clientY - R.top - hy;
      move(held, x, y - 6, true);
      var t = held.t = target(held, x, y);
      ghost.style.cssText = "display:block;width:" + held.w * U + "px;height:" + held.h * U + "px;transform:translate(" + (ox + t.c * U) + "px," + (oy + t.r * U) + "px)";
    }
    function drop(keep) {
      var b = held; if (!b) return;
      held = null; id = null; ghost.style.display = "none"; host.classList.remove("holding");
      if (keep && b.t) { b.z = level(b, b.t.c, b.t.r); b.c = b.t.c; b.r = b.t.r; }
      [b.el, b.sh].forEach(function (n) { n.classList.remove("up"); n.classList.add("snap"); });
      rest(b);
    }
    /* Loose bricks in small groups, close but never touching; one colour never twice in a group. */
    function scatter() {
      var n = cols < 18 ? 6 : 10, groups = cols < 18 ? 2 : 3, cs = [], out = [];
      for (var g = 0; g < groups; g++) cs.push(shuffle(Object.keys(PAL)));
      SHAPES.slice(0, n).sort(function (a, b) { return b[0] * b[1] - a[0] * a[1]; }).forEach(function (s, i) {
        var turn = Math.random() < .3, d = { w: s[turn ? 1 : 0], h: s[turn ? 0 : 1], col: cs[i % groups][Math.floor(i / groups) % 4] }, best = null, bs = -1;
        var mx = cols * (i % groups + .5) / groups, my = rows * (i % groups % 2 ? .4 : .6);
        for (var k = 0; k < 300; k++) {
          var c = Math.round(mx + (Math.random() * 2 - 1) * cols / groups * .38 - d.w / 2), r = Math.round(my + (Math.random() * 2 - 1) * rows * .3 - d.h / 2), gap = 99;
          if (c < 1 || r < 1 || c + d.w > cols - 1 || r + d.h > rows - 1) continue;
          out.forEach(function (o) { gap = Math.min(gap, Math.max(o.c - c - d.w, c - o.c - o.w, o.r - r - d.h, r - o.r - o.h)); });
          if (gap < 1) continue;
          var sc = (gap <= 3 ? 1 : 0) + Math.random();
          if (sc > bs) { bs = sc; best = { c: c, r: r }; }
        }
        if (best) { d.c = best.c; d.r = best.r; out.push(d); }
      });
      return out;
    }
    function size() {
      var w = host.clientWidth, h = host.clientHeight, u = w < 600 ? 24 : 32;
      if (!w || !h || key === w + "x" + h) return;
      key = w + "x" + h;
      var nc = Math.floor(w / u), nr = Math.floor(h / u), same = list.length && u === U && nc === cols && nr === rows;
      drop(false); U = u; cols = nc; rows = nr; ox = Math.round((w - nc * u) / 2); oy = Math.round((h - nr * u) / 2);
      plate.style.setProperty("--u", u + "px"); plate.style.backgroundPosition = ox + "px " + oy + "px";
      if (same) return list.forEach(rest);
      list.forEach(function (b) { b.el.remove(); b.sh.remove(); }); list = [];
      scatter().forEach(make);
    }
    host.setAttribute("aria-hidden", "true"); // a toy for the pointer: the card's text says what it is
    host.addEventListener("dragstart", function (e) { e.preventDefault(); });
    var ro = new ResizeObserver(function () { host.isConnected ? size() : ro.disconnect(); });
    ro.observe(host); size();
  }

  window.__agLabsPlay = { sky: sky, bricks: bricks };
})();
