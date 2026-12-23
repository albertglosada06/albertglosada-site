/* The relief of each tile, as a height map: 1 is the top of the tile, 0 the bottom of its relief.
   size = side of the square the map covers, in cm. depth = height of the relief, in cm. rim = width and drop of the bevel around it.
   Where each drawing comes from:
   - Flower: measured on a photograph of new tiles taken square on (Escofet, R3 Panot). It matches model 561 of the old catalogue.
   - Four circles, Skull, Rings, Four squares: models 562 to 565 of the old Escofet catalogue, measured on its printed drawings,
     averaging the repeated tiles of each one (40 px per cm). Exact to a millimetre or two.
   - Striped: no maker's sheet found. Four grooves, measured against the 20 cm tiles beside them in a photograph of Avinguda Diagonal.
   - Diagonal and Poblenou: vertices taken from Escofet's own plans (PANOT-DIAGONAL_2D.pdf, PANOT-POBLENOU_2D.pdf).
   - Gaudí: gaudi.png, baked from Escofet's plan (PANOT-GAUDI_2D.pdf) by scripts/labs-panot/bake-gaudi.py.
   Depths come from the sheets for Diagonal, Poblenou and Gaudí's rim. The rest are read from shadows, so they are approximate. */
// it runs twice: here, and in a worker that does the heavy sums (see maps() in panot.js), so it touches nothing of the page but picture()
window.CARVE = function (window) {
  "use strict";
  var N = 1024;
  // fills a map from "distance to the groove" in cm: inside it the section is a rounded channel
  function grooves(size, bank, dist) {
    var h = new Float32Array(N * N);
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var d = dist((x + .5) / N * size - size / 2, (y + .5) / N * size - size / 2), t = Math.min(1, Math.max(0, -d / bank)); // d < 0 inside
      h[y * N + x] = 1 - Math.sqrt(1 - (1 - t) * (1 - t)) * 1;
    }
    return blur(blur(h, 3), 3);
  }
  function flower(x, y) {
    var r = Math.hypot(x, y), d = Math.abs(r - 3.02) - .53; x = Math.abs(x); y = Math.abs(y);
    return Math.min(d, Math.max(Math.abs(Math.hypot(x - 3.29, y - 3.29) - 2.9) - .8, 2.55 - r));
  }
  function squares(x, y) { return Math.min(Math.abs(x), Math.abs(y)) - .5; }
  var abs = Math.abs, hyp = Math.hypot, min = Math.min, max = Math.max;
  function circles(x, y) { x = abs(x); y = abs(y); return min(min(x, y) - .5, abs(hyp(x - 5, y - 5) - 2.95) - .36); }
  function skull(x, y) { // four rings, and a sunk star with a raised disc in the middle
    x = abs(x); y = abs(y); var c = hyp(x - 4.25, y - 4.25);
    return min(abs(c - 2) - .33, max(3.65 - c, max(x, y) - 4.55, 1.86 - hyp(x, y)));
  }
  function rings(x, y) { var r = hyp(x, y); return min(abs(r - 6.3), abs(r - 4.2), abs(r - 2.25)) - .43; }
  function stripes(x) { return abs((abs(x) % 5) - 2.5) - 1.3; }
  // signed distance to a set of polygons, negative inside
  function polygons(list) {
    var e = []; list.forEach(function (p, k) { p.forEach(function (a, i) { var b = p[(i + 1) % p.length]; e.push([a[0], a[1], b[0] - a[0], b[1] - a[1], k]); }); });
    return function (x, y) {
      var d = 1e9, inside = false;
      for (var i = 0; i < e.length; i++) { var q = e[i], u = x - q[0], v = y - q[1], t = max(0, min(1, (u * q[2] + v * q[3]) / (q[2] * q[2] + q[3] * q[3]))), a = u - q[2] * t, b = v - q[3] * t; d = min(d, a * a + b * b);
        if ((q[1] > y) !== (q[1] + q[3] > y) && x < q[2] * (y - q[1]) / q[3] + q[0]) inside = !inside; }
      return (inside ? -1 : 1) * Math.sqrt(d);
    };
  }
  // flat top, flat bottom, straight wall "bank" cm wide. dist < 0 where the tile stands at its full height
  function steps(size, bank, dist) {
    var h = new Float32Array(N * N);
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { var d = dist((x + .5) / N * size - size / 2, (y + .5) / N * size - size / 2); h[y * N + x] = 1 - min(1, max(0, d / bank)); }
    return blur(h, 2);
  }
  // the leaf runs on into the next tile, so what touches the edge goes past it
  var leaf = [
    [[-2.31, 8.4], [-2.28, 8.61], [-1.45, 10.4], [2.9, 10.4], [2.88, 9.33], [1.54, 8.4]],
    [[-3.03, 2.7], [-5.82, 4.61], [-8.82, 8.18], [-9.4, 6.88], [-10.4, 6.88], [-10.4, 10.4], [-5.2, 10.4]],
    [[5.1, -.4], [4.36, 5.36], [5.35, 10.4], [10.4, 10.4], [10.4, 4.39], [9.49, 4.39], [8.97, 3.05]],
    [[-1.3, -10.4], [3.14, -5.39], [.67, -1.9], [6.5, -2.19], [8.12, -4.67], [10.4, -5.25], [10.4, -10.4], [5.3, -10.4], [5.47, -8.74], [3.1, -10.4]],
    [[-10.4, -10.4], [-10.4, -5.1], [-7.94, -5.71], [-6.8, -5.03], [-5.1, -5.65], [-1.8, -7.35], [-5.6, -8.65], [-5.1, -10.4]]], LEAF = polygons(leaf);
  // Poblenou's plan has its flat sides up and down: pixel vertices at 43.85 px per cm, turned 30 degrees to the pavement's
  var panels = [
    [[409, 84], [963, 84], [814, 383], [478, 314]], [[1011, 114], [1288, 591], [956, 669], [861, 416]], [[1277, 647], [1004, 1119], [889, 1018], [961, 722]],
    [[945, 1135], [413, 1135], [473, 1004], [848, 1051]], [[370, 1104], [101, 642], [271, 662], [430, 976]], [[96, 588], [366, 121], [430, 333], [273, 609]],
    [[471, 366], [813, 437], [912, 701], [840, 998], [475, 951], [316, 639]]
  ].map(function (p) { return p.map(function (v) { return [(v[0] - 691.5) / 43.85, (v[1] - 610) / 43.85]; }); }), PANELS = polygons(panels);
  function poblenou(x, y) { return PANELS(x * .8660254 - y * .5, x * .5 + y * .8660254); }
  function picture(src) {
    return new Promise(function (ok, no) { var i = new Image(); i.onload = function () {
      var c = document.createElement("canvas"); c.width = c.height = N; var g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0, N, N);
      var d = g.getImageData(0, 0, N, N).data, h = new Float32Array(N * N); for (var k = 0; k < h.length; k++) h[k] = d[k * 4] / 255; ok(h);
    }; i.onerror = no; i.src = src; });
  }
  function blur(a, r) {
    var b = new Float32Array(a.length), t = new Float32Array(a.length), w = 2 * r + 1;
    pass(a, t, 1, N, r, w); pass(t, b, N, 1, r, w); return b;
  }
  function pass(a, o, step, line, r, w) {
    for (var l = 0; l < N; l++) {
      var s = 0, k = l * line, i;
      for (i = -r; i <= r; i++) s += a[k + Math.max(0, Math.min(N - 1, i)) * step];
      for (i = 0; i < N; i++) { o[k + i * step] = s / w; s += a[k + Math.min(N - 1, i + r + 1) * step] - a[k + Math.max(0, i - r) * step]; }
    }
  }
  // height, slope and shade (how sunk a point is among its neighbours), ready for the graphics card
  function pack(h) {
    var wide = blur(blur(h, 14), 14), out = new Uint8Array(N * N * 4);
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var i = y * N + x, dx = h[y * N + Math.min(N - 1, x + 1)] - h[y * N + Math.max(0, x - 1)], dy = h[Math.min(N - 1, y + 1) * N + x] - h[Math.max(0, y - 1) * N + x];
      out[i * 4] = h[i] * 255; out[i * 4 + 1] = 127.5 + dx * 400; out[i * 4 + 2] = 127.5 - dy * 400;
      out[i * 4 + 3] = Math.max(0, Math.min(255, 127.5 + (h[i] - wide[i]) * 127));
    }
    return out;
  }
  var OLD = [.62, .42];
  window.RELIEF = { N: N, pack: pack, leaf: leaf, panels: panels, blur: blur, hexFrom: 7, tiles: [
    { size: 20, depth: .5, rim: [.8, .42], height: function () { return grooves(20, .62, flower); } },
    { size: 20, depth: .42, rim: OLD, height: function () { return grooves(20, .42, circles); } },
    { size: 20, depth: .42, rim: OLD, height: function () { return grooves(20, .42, skull); } },
    { size: 20, depth: .42, rim: OLD, height: function () { return grooves(20, .42, rings); } },
    { size: 20, depth: .42, rim: OLD, height: function () { return grooves(20, .5, squares); } },
    { size: 20, depth: .5, rim: [.3, .3], height: function () { return steps(20, .4, function (x) { return -stripes(x) - .4; }); } },
    { size: 20, depth: .22, rim: [.42, .2], height: function () { return steps(20, .2, function (x, y) { return .2 - Math.max(0, LEAF(x, y)); }); } },
    { size: 28.868, depth: .24, rim: [.42, .35], height: function (h) { return blur(h, 1); }, picture: function () { return picture(window.GAUDI || "gaudi.png"); } },
    { size: 28.868, depth: .3, rim: [.24, .1], height: function () { return steps(28.868, .22, poblenou); } }
  ] };
};
window.CARVE(window);
