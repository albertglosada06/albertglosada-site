/* Barcelona sky, full screen: a whole real day, seen from the sea looking north.
   Everything in the sky is computed for Barcelona and the moment on the clock: the stars turn around Polaris, they come out
   from brightest to faintest as the sun sinks, and the sun and the moon cross the view only when they really do.
   The skyline is the measured one of the Labs card. Its empty stretches are shortened, so a star over a given building is approximate.
   The control is the height of the sun today, from midnight to midnight: the hump over the horizon line is the daylight.
   Drag = grab the sky and turn it around Polaris (15 degrees an hour). Click at night = a shooting star. */
(function () {
  "use strict";
  var DATA = window.SKY_DATA, R = Math.PI / 180, MIN = 6e4, DAY = 864e5;
  var LAT = 41.37 * R, LON = 2.19, LOOK = -19 * R; // where the picture is centred: the skyline spans bearings -62 to 24
  var still = matchMedia("(prefers-reduced-motion:reduce)");
  var $ = function (id) { return document.getElementById(id); };
  var cv = $("sky"), ctx = cv.getContext("2d"), city = $("city"), when = $("when"), sw = $("switch"), label = $("name"), body = document.body;
  var digits = $("time").querySelectorAll("span");
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ramp = function (v, a, b) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

  /* ---------- time ---------- */
  var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  function local(ms) { return fmt.format(ms); }
  function minutes(ms) { var t = local(ms); return +t.slice(0, 2) * 60 + +t.slice(3); }
  function midnight(ms) { ms = Math.floor(ms / MIN) * MIN; return ms - minutes(ms) * MIN; }

  /* ---------- astronomy (low precision: well under half a degree) ---------- */
  function sidereal(ms) { return (280.46062 + 360.98564737 * (ms / DAY - 10957.5) + LON) * R; }
  function equatorial(lon, lat) {
    var e = 23.436 * R, y = Math.sin(lon) * Math.cos(e) - Math.tan(lat) * Math.sin(e);
    return vec(Math.atan2(y, Math.cos(lon)), Math.asin(Math.sin(lat) * Math.cos(e) + Math.cos(lat) * Math.sin(e) * Math.sin(lon)));
  }
  function vec(ra, dec) { return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)]; }
  function sunLon(d) { var g = (357.529 + .98560028 * d) * R; return (280.459 + .98564736 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R; }
  function sun(ms) { return equatorial(sunLon(ms / DAY - 10957.5), 0); }
  function moon(ms) {
    var d = ms / DAY - 10957.5, L = 218.316 + 13.176396 * d, M = (134.963 + 13.064993 * d) * R, F = (93.272 + 13.22935 * d) * R;
    var D = (297.85 + 12.190749 * d) * R, S = (357.529 + .98560028 * d) * R, s = Math.sin;
    var lon = L + 6.289 * s(M) - 1.274 * s(M - 2 * D) + .658 * s(2 * D) + .214 * s(2 * M) - .186 * s(S) - .114 * s(2 * F);
    var lat = 5.128 * s(F) + .281 * s(M + F) + .278 * s(M - F) + .173 * s(2 * D - F);
    return equatorial(lon * R, lat * R);
  }
  // equatorial vector -> [east, north, up] for a sidereal angle
  function turn(v, c, s) {
    var x = v[0] * c + v[1] * s, y = v[1] * c - v[0] * s;
    return [y, v[2] * Math.cos(LAT) - x * Math.sin(LAT), v[2] * Math.sin(LAT) + x * Math.cos(LAT)];
  }
  function altitude(v, ms) { var a = sidereal(ms); return Math.asin(turn(v, Math.cos(a), Math.sin(a))[2]) / R; }
  function sunAlt(ms) { return altitude(sun(ms), ms); }
  function crossing(a, b) { // the sunrise or sunset between two moments
    var up = sunAlt(a) > -.833;
    for (var i = 0; i < 24; i++) { var m = (a + b) / 2; if ((sunAlt(m) > -.833) === up) a = m; else b = m; }
    return a;
  }

  /* ---------- picture ---------- */
  var W, H, D, sea, base, k, cityW, pole;
  // stereographic, centred on the horizon: the horizon stays straight and every star draws a true circle
  function project(h) {
    var f = h[1] * Math.cos(LOOK) + h[0] * Math.sin(LOOK), r = h[0] * Math.cos(LOOK) - h[1] * Math.sin(LOOK);
    var q = 2 * k / (1 + f); return f > -.6 ? [W / 2 + r * q, base - h[2] * q] : null;
  }
  function size() {
    W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1); if (!W || !H) return;
    cv.width = W * D; cv.height = H * D;
    sea = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sea")); base = H - sea;
    cityW = Math.max(W, 760); city.style.width = cityW + "px";
    k = Math.min(cityW / (4 * Math.tan(21.5 * R)), (base - 72) / (2 * Math.tan(LAT / 2))); // Polaris always in the picture
    pole = project([0, Math.cos(LAT), Math.sin(LAT)]);
    glints = []; for (var i = 0; i < W / 14; i++) glints.push([Math.random() * W, Math.pow(Math.random(), 1.6), 6 + Math.random() * 26, Math.random() * 6.28, .4 + Math.random()]);
    draw(performance.now());
  }
  // sun altitude -> sky, top to horizon, and the colour of the city. First and last are the approved day and night of the site
  var SKIES = [
    [-15, "1d2b45", "172339", "121c2f", "0f1828", "060b16"],
    [-9, "1a2f55", "213a62", "31486f", "4a5678", "0a1222"],
    [-5, "1d4066", "345779", "6a6f8c", "b0837f", "10192c"],
    [-1, "24607f", "44778f", "8d8f98", "d9a183", "14283c"],
    [4, "1f7d98", "2c7d93", "548d97", "b39f8a", "0b3345"],
    [12, "1f8aa2", "15798f", "0f6d85", "0c6680", "063a4b"]
  ].map(function (s) { return [s[0]].concat(s.slice(1).map(function (h) { return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); })); });
  function tones(alt) {
    var i = 0; while (i < SKIES.length - 2 && alt > SKIES[i + 1][0]) i++;
    var a = SKIES[i], b = SKIES[i + 1], t = clamp((alt - a[0]) / (b[0] - a[0]), 0, 1);
    return a.slice(1).map(function (c, n) { return c.map(function (v, j) { return Math.round(v + (b[n + 1][j] - v) * t); }); });
  }
  var rgb = function (c, a) { return "rgba(" + c.join() + "," + (a === undefined ? 1 : a) + ")"; };
  function tint(bv) { return bv < .1 ? "214,224,255" : bv < .6 ? "250,248,255" : bv < 1.1 ? "255,244,226" : "255,222,190"; }
  var stars = DATA.stars.map(function (s) {
    return { v: vec(s[0] * R, s[1] * R), m: s[2], c: tint(s[3]), r: clamp(2.05 - s[2] * .3, .65, 2.4), p: Math.random() * 6.28, w: .4 + Math.random() * .9 };
  });
  var figures = DATA.figures.map(function (f) { return { name: f[0], on: 0, lines: f[1].map(function (l) { return l.map(function (q) { return vec(q[0] * R, q[1] * R); }); }) }; });
  var glints = [], grain = document.createElement("canvas"), fallen = [];
  grain.width = grain.height = 256;
  (function () { // breaks the banding of such soft gradients
    var g = grain.getContext("2d"), im = g.createImageData(256, 256);
    for (var i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.random() < .5 ? 0 : 255; im.data[i + 3] = Math.random() * 3.5; }
    g.putImageData(im, 0, 0);
  })();
  function hush(x, y) { // the stars step back behind the hour and the name of the city
    var a = (x - W / 2) / Math.min(W * .5, 420), b = (y - base / 2) / 150, c = (x - W / 2) / 90, d = (y - 40) / 34;
    return Math.min(.22 + .78 * ramp(a * a + b * b, .45, 1.3), .15 + .85 * ramp(c * c + d * d, .5, 1.4));
  }

  // windows: each has its own bedtime, and some wake before the sun
  var c = DATA.city, windows = [];
  city.innerHTML = '<path class="hills" d="' + c.hills + '"/><path class="town" d="' + c.town + '"/><g class="lights">' +
    c.lights.split("M").slice(1).map(function (d) { return '<path d="M' + d + '"/>'; }).join("") + "</g>";
  var ground = city.querySelectorAll(".hills,.town");
  city.querySelectorAll(".lights path").forEach(function (e, i) {
    var a = (i * .618034) % 1, b = (i * .754878) % 1;
    windows.push({ e: e, dusk: 1 - a * 8, bed: b < .14 ? 9999 : 640 + b * 330, up: a < .4 ? 1080 + a * 220 : 9999, on: null });
  });

  /* ---------- state: T is the moment shown, goal where it is going ---------- */
  var start = midnight(Date.now()), live = true, goal = Date.now(), T = goal, lag = T, trip = null, mouse = null, shown = "", lastPaint = 0, nextFall = 0;
  var RAIL = 44, PAD = 6, railW = 0; // the curve keeps half a disc of air around it
  function heightAt(ms) { return RAIL - PAD - (Math.sin(sunAlt(ms) * R) + 1) / 1.45 * (RAIL - 2 * PAD); } // one fixed scale: in June the hump is taller and wider
  function xAt(ms) { return PAD + (ms - start) / DAY * (railW - 2 * PAD); }
  function marks() {
    railW = $("rail").clientWidth;
    var rise = crossing(start + 2 * 36e5, start + 12 * 36e5), set = crossing(start + 13 * 36e5, start + 23 * 36e5), y = heightAt(rise), d = [];
    for (var m = 0; m <= 1440; m += 10) d.push(xAt(start + m * MIN).toFixed(1) + " " + heightAt(start + m * MIN).toFixed(1));
    $("path").setAttribute("d", "M" + d.join("L"));
    [["x1", 0], ["x2", railW], ["y1", y], ["y2", y]].forEach(function (q) { $("level").setAttribute(q[0], q[1]); });
    var stops = document.querySelectorAll("#ink stop"); stops[1].setAttribute("offset", y / RAIL); stops[2].setAttribute("offset", y / RAIL);
    $("rise").textContent = local(rise); $("set").textContent = local(set);
    $("rise").style.transform = "translate(calc(" + (xAt(rise) - 10) + "px - 100%)," + (y - 22) + "px)";
    $("set").style.transform = "translate(" + (xAt(set) + 10) + "px," + (y - 22) + "px)";
  }
  function travel(ms) { // a trip with a soft start and end; the longer, the slower
    if (still.matches) { T = lag = goal = ms; trip = null; return; }
    trip = { a: T, b: ms, t: performance.now(), d: 1200 + Math.abs(ms - T) / 36e5 * 170 }; goal = ms;
  }
  function away() { live = false; body.classList.remove("live"); body.classList.add("used"); }

  function draw(now) {
    if (!W) return;
    var a = sidereal(T), cs = Math.cos(a), sn = Math.sin(a), sv = turn(sun(T), cs, sn), alt = Math.asin(sv[2]) / R, col = tones(alt), t = still.matches ? 0 : now / 1000;
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.globalAlpha = 1;
    var g = ctx.createLinearGradient(0, 0, 0, base);
    g.addColorStop(0, rgb(col[0])); g.addColorStop(.4, rgb(col[1])); g.addColorStop(.75, rgb(col[2])); g.addColorStop(1, rgb(col[3]));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, base + 1);

    // the glow keeps to the side where the sun is, inside the picture or beyond its edge
    var glow = ramp(alt, -13, -2) * (1 - ramp(alt, 1, 11)), side = Math.atan2(sv[0], sv[1]) - LOOK;
    side = Math.atan2(Math.sin(side), Math.cos(side));
    if (glow > .01) {
      var gx = W / 2 + clamp(2 * k * Math.tan(clamp(side, -2, 2) / 2), -W * .62, W * .62), gr = Math.max(W * .75, 520);
      ctx.save(); ctx.translate(gx, base); ctx.scale(1, .5);
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, gr);
      [.62, .36, .15, .04, 0].forEach(function (v, i) { g.addColorStop(i / 4, "rgba(255,178,120," + v * glow + ")"); });
      ctx.fillStyle = g; ctx.fillRect(-gr, -gr, 2 * gr, gr); ctx.restore();
    }

    // stars: the faintest one you can see depends on how deep the sun is
    var limit = alt > -3 ? -9 : -1.6 + 6.6 * ramp(alt, -3, -16) , sweep = clamp((T - lag) / MIN, -100, 100), n = Math.abs(sweep) > 1.5 ? Math.min(12, 3 + Math.ceil(Math.abs(sweep) / 9)) : 0, steps = [];
    for (var j = 1; j <= n; j++) { var b = sidereal(T - sweep * MIN * j / n); steps.push([Math.cos(b), Math.sin(b)]); }
    if (limit > -9) stars.forEach(function (s) {
      var see = clamp((limit - s.m) / .9, 0, 1); if (!see) return;
      var h = turn(s.v, cs, sn); if (h[2] < .01) return;
      var p = project(h); if (!p || p[0] < -80 || p[0] > W + 80 || p[1] < -80) return;
      var o = see * clamp(1.12 - s.m * .13, .55, 1) * ramp(h[2], 0, .22) * hush(p[0], p[1]) * (.84 + .16 * Math.sin(t * s.w + s.p));
      if (n) {
        ctx.beginPath(); ctx.moveTo(p[0], p[1]);
        steps.forEach(function (q) { var z = turn(s.v, q[0], q[1]); z = z[2] > 0 && project(z); if (z) ctx.lineTo(z[0], z[1]); });
        ctx.strokeStyle = "rgba(" + s.c + "," + o * .5 + ")"; ctx.lineWidth = s.r * .9; ctx.stroke();
      }
      ctx.fillStyle = "rgba(" + s.c + "," + o + ")"; ctx.beginPath(); ctx.arc(p[0], p[1], s.r, 0, 6.283); ctx.fill();
    });

    // the constellation under the pointer
    var near = null, best = 46;
    figures.forEach(function (f) {
      f.pts = null; if (limit < 2.5 || (!mouse && !f.on)) { f.on = 0; return; }
      f.pts = f.lines.map(function (l) { return l.map(function (v) { var h = turn(v, cs, sn); return h[2] > .02 ? project(h) : null; }); });
      if (mouse && !held) f.pts.forEach(function (l) { l.forEach(function (p) { if (p) { var q = Math.hypot(p[0] - mouse.x, p[1] - mouse.y); if (q < best) { best = q; near = f; } } }); });
    });
    figures.forEach(function (f) {
      if (!f.pts) return;
      f.on += ((f === near ? 1 : 0) - f.on) * (still.matches ? 1 : .12); if (f.on < .01) { f.on = 0; return; }
      ctx.lineWidth = 1;
      f.pts.forEach(function (l) { for (var i = 1; i < l.length; i++) if (l[i] && l[i - 1]) stroke(l[i - 1], l[i], .36 * f.on); });
    });
    if (near) {
      if (label.textContent !== near.name) label.textContent = near.name;
      label.style.transform = "translate(" + clamp(mouse.x + 16, 8, W - label.offsetWidth - 8) + "px," + Math.max(8, mouse.y - 32) + "px)";
    }
    label.style.opacity = near ? 1 : 0;

    // sun and moon, only when they are really on this side of the sky
    var sp = sv[2] > -.03 && project(sv);
    if (sp) { halo(sp, 90, "255,214,160", .5); disc(sp, 13, "rgba(255,236,206,.96)"); }
    var mv = turn(moon(T), cs, sn), mz = Math.asin(mv[2]) - .0165 * Math.cos(Math.asin(mv[2])), f = Math.cos(mz) / Math.cos(Math.asin(mv[2]));
    var m = [mv[0] * f, mv[1] * f, Math.sin(mz)], mp = m[2] > -.03 && project(m);
    if (mp) {
      var lit = (1 - (sv[0] * mv[0] + sv[1] * mv[1] + sv[2] * mv[2])) / 2, dim = .5 + .5 * (1 - ramp(alt, -8, 4));
      var toSun = project([m[0] + (sv[0] - m[0]) * .02, m[1] + (sv[1] - m[1]) * .02, m[2] + (sv[2] - m[2]) * .02]) || mp;
      halo(mp, 70, "226,232,255", .3 * lit * dim);
      ctx.save(); ctx.translate(mp[0], mp[1]); ctx.rotate(Math.atan2(toSun[1] - mp[1], toSun[0] - mp[0]));
      ctx.beginPath(); ctx.arc(0, 0, 11, -Math.PI / 2, Math.PI / 2); ctx.ellipse(0, 0, 11 * Math.abs(1 - 2 * lit), 11, 0, Math.PI / 2, Math.PI * 1.5, lit < .5);
      ctx.fillStyle = "rgba(246,243,234," + dim + ")"; ctx.fill(); ctx.restore();
    }

    fallen = fallen.filter(function (s) {
      var p = (now - s.t) / 1500; if (p >= 1) return false;
      var e = (1 - Math.pow(1 - p, 2)) * 330, o = Math.min(1, p / .12) * (p > .55 ? 1 - (p - .55) / .45 : 1), L = 170 * Math.min(1, .3 + p * 2);
      var x = s.x + s.dx * e, y = s.y + s.dy * e, x2 = x - s.dx * L, y2 = y - s.dy * L, l = ctx.createLinearGradient(x, y, x2, y2);
      l.addColorStop(0, "rgba(255,250,246," + .85 * o + ")"); l.addColorStop(.3, "rgba(255,240,244," + .3 * o + ")"); l.addColorStop(1, "rgba(255,240,244,0)");
      ctx.strokeStyle = l; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); return true;
    });

    // the sea gives back the colour of the horizon, darker
    var hz = col[3].map(function (v, i) { return v * .42 + col[4][i] * .5; }), deep = col[4].map(function (v, i) { return v * .8 + col[0][i] * .12; });
    g = ctx.createLinearGradient(0, base, 0, H); g.addColorStop(0, rgb(hz.map(Math.round))); g.addColorStop(.55, rgb(deep.map(Math.round))); g.addColorStop(1, rgb(deep.map(Math.round)));
    ctx.fillStyle = g; ctx.fillRect(0, base, W, sea);
    glints.forEach(function (q) {
      var y = base + 3 + q[1] * sea * .5; ctx.fillStyle = "rgba(255,255,255," + (.1 * (1 - q[1]) * (.55 + .45 * Math.sin(t * q[4] + q[3]))) + ")"; ctx.fillRect(q[0], y, q[2] * (.5 + q[1]), 1);
    });
    ctx.fillStyle = ctx.createPattern(grain, "repeat"); ctx.fillRect(0, 0, W, H);

    // city and controls
    // two flat, solid silhouettes: the hills take the air of the horizon, the town is nearer and darker. Nothing shows through
    var mix = function (k) { return rgb(col[3].map(function (v, i) { return Math.round(v + (col[4][i] - v) * k); })); };
    ground[0].style.fill = mix(.36); ground[1].style.fill = mix(.86);
    if (T < start || T >= start + DAY) { start = midnight(T); marks(); } // turned past midnight: the control moves on to that day
    var since = (T - start) / MIN, night = (since + 720) % 1440; // night: minutes since noon
    windows.forEach(function (w) {
      var on = alt < w.dusk && (night < w.bed || night > w.up); if (on !== w.on) { w.on = on; w.e.style.opacity = on ? .3 + .45 * ((w.dusk + 7) / 8) : 0; }
    });
    var clock = local(T), up = alt > -.833;
    if (clock !== shown) { shown = clock; digits[0].textContent = clock.slice(0, 2); digits[1].textContent = clock.slice(3); when.setAttribute("aria-valuetext", clock); }
    if (document.activeElement !== when || trip || live || held || sliding) when.value = Math.round(since);
    $("orb").style.transform = "translate(" + xAt(T) + "px," + heightAt(T) + "px)"; body.classList.toggle("up", up);
    if (sw.getAttribute("aria-checked") !== String(up)) sw.setAttribute("aria-checked", up);
  }
  function stroke(a, b, o) { // in short pieces, so that a line also steps back behind the hour
    var n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14), x = a[0], y = a[1];
    for (var i = 1; i <= n; i++) {
      var x2 = a[0] + (b[0] - a[0]) * i / n, y2 = a[1] + (b[1] - a[1]) * i / n, h = hush(x2, y2);
      ctx.strokeStyle = "rgba(255,255,255," + o * h * h + ")"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); x = x2; y = y2;
    }
  }
  function halo(p, r, c, a) {
    var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); [1, .45, .16, .04, 0].forEach(function (v, i) { g.addColorStop(i / 4, "rgba(" + c + "," + a * v + ")"); });
    ctx.fillStyle = g; ctx.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r);
  }
  function disc(p, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 6.283); ctx.fill(); }
  function shoot(x, y) {
    var dir = x > W / 2 ? -1 : 1, an = (16 + Math.random() * 18) * R; fallen.push({ x: x, y: y, dx: Math.cos(an) * dir, dy: Math.sin(an), t: performance.now() });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var busy = trip || held || Math.abs(goal - T) > 2e4 || Math.abs(T - lag) > 6e4;
    if (now - lastPaint < (busy ? 12 : still.matches ? 900 : 32)) return;
    var dt = Math.min(60, now - lastPaint) / 16.7; lastPaint = now;
    if (live && !trip) {
      goal = Date.now();
    }
    if (trip) {
      var p = clamp((now - trip.t) / trip.d, 0, 1); T = trip.a + (trip.b - trip.a) * p * p * p * (p * (6 * p - 15) + 10); if (p === 1) trip = null;
    } else T = still.matches || Math.abs(goal - T) < 2000 ? goal : T + (goal - T) * (1 - Math.pow(.84, dt));
    lag = still.matches ? T : lag + (T - lag) * (1 - Math.pow(.93, dt));
    if (!still.matches && sunAlt(T) < -9) {
      if (nextFall && now > nextFall) shoot(W * (Math.random() < .5 ? .06 + Math.random() * .12 : .94 - Math.random() * .12), base * (.08 + Math.random() * .3));
      if (!nextFall || now > nextFall) nextFall = now + 9000 + Math.random() * 9000;
    }
    draw(now);
  }

  /* ---------- hands ---------- */
  var held = null, tapped = 0;
  function angle(e) { return Math.atan2(e.clientY - pole[1], e.clientX - pole[0]); }
  cv.addEventListener("pointerdown", function (e) {
    if (e.button) return;
    held = { a: angle(e), x: e.clientX, y: e.clientY, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  });
  cv.addEventListener("pointermove", function (e) {
    if (e.pointerType === "mouse") mouse = { x: e.clientX, y: e.clientY };
    if (!held) return;
    if (!held.moved) { if (Math.hypot(e.clientX - held.x, e.clientY - held.y) < 5) return; held.moved = true; held.a = angle(e); trip = null; goal = T; away(); cv.classList.add("held"); }
    var a = angle(e), d = held.a - a; d = Math.atan2(Math.sin(d), Math.cos(d)); held.a = a;
    // the sky turns anticlockwise. Close to Polaris a small move would be hours, so it counts less there
    goal += d / R * 4 * MIN * Math.min(1, Math.hypot(e.clientX - pole[0], e.clientY - pole[1]) / 90);
  });
  function drop(e) {
    if (held && !held.moved && e.type === "pointerup") {
      if (sunAlt(T) < -6 && !still.matches) shoot(e.clientX, e.clientY);
      if (e.pointerType !== "mouse") { mouse = { x: e.clientX, y: e.clientY }; clearTimeout(tapped); tapped = setTimeout(function () { mouse = null; }, 3000); }
    }
    held = null; cv.classList.remove("held");
  }
  cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop);
  cv.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") mouse = null; });
  // the native slider serves the keyboard and screen readers. Fingers and mouse take the sun from any point of the curve (iOS only lets you drag the thumb)
  var sliding = false, rest = 0;
  function using(on) { clearTimeout(rest); if (on) body.classList.add("using"); else rest = setTimeout(function () { if (!sliding) body.classList.remove("using"); }, 1200); }
  when.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") using(true); });
  when.addEventListener("pointerleave", function () { using(false); });
  function follow(e) {
    var r = when.getBoundingClientRect(); trip = null; away();
    goal = start + clamp(Math.round((e.clientX - r.left - PAD) / (r.width - 2 * PAD) * 1440), 0, 1439) * MIN;
  }
  when.addEventListener("pointerdown", function (e) { if (e.button) return; sliding = true; using(true); try { when.setPointerCapture(e.pointerId); } catch (x) {} follow(e); });
  when.addEventListener("pointermove", function (e) { if (sliding) follow(e); });
  ["pointerup", "pointercancel"].forEach(function (n) { when.addEventListener(n, function () { sliding = false; using(false); }); });
  when.addEventListener("input", function () { if (sliding) return; away(); trip = null; goal = start + when.value * MIN; });
  sw.addEventListener("click", function () { var up = sunAlt(goal) > -.833; away(); travel(start + (up ? 23 : 13) * 36e5); });
  $("now").addEventListener("click", function () { travel(Date.now()); live = true; body.classList.add("live"); });

  addEventListener("resize", function () { marks(); size(); }); marks(); size(); requestAnimationFrame(frame);
  window.__sky = { // for captures and checks
    at: function (min) { away(); trip = null; T = lag = goal = start + min * MIN; draw(performance.now()); }, sunAlt: sunAlt, moon: function (ms) { var a = sidereal(ms), h = turn(moon(ms), Math.cos(a), Math.sin(a)); return [Math.atan2(h[0], h[1]) / R, Math.asin(h[2]) / R]; }, sun: function (ms) { var a = sidereal(ms), h = turn(sun(ms), Math.cos(a), Math.sin(a)); return [Math.atan2(h[0], h[1]) / R, Math.asin(h[2]) / R]; }, start: start };
})();
