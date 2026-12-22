/* The relief of each tile, as a height map: 1 is the top of the tile, 0 the bottom of its relief.
   size = side of the square the map covers, in cm. depth = height of the relief, in cm. rim = width and drop of the bevel around it.
   Flower: measured on a photograph of new tiles taken square on (Escofet, R3 Panot). Four squares: from a photograph of the same paving.
   Gaudí: gaudi.png, baked from Escofet's plan by scripts/labs-panot/bake-gaudi.py.
   The drawings are exact to about a millimetre; the depths are read from the shadows in the photographs, so they are approximate. */
(function () {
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
  function picture(src) {
    return new Promise(function (ok, no) { var i = new Image(); i.onload = function () {
      var c = document.createElement("canvas"); c.width = c.height = N; var g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0, N, N);
      var d = g.getImageData(0, 0, N, N).data, h = new Float32Array(N * N); for (var k = 0; k < h.length; k++) h[k] = d[k * 4] / 255; ok(blur(h, 1));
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
  window.RELIEF = { N: N, pack: pack, square: [
    { name: "Flower", size: 20, depth: .5, rim: [.8, .42], height: function () { return grooves(20, .62, flower); } },
    { name: "Four squares", size: 20, depth: .42, rim: [.55, .42], height: function () { return grooves(20, .5, squares); } }
  ], hex: { name: "Gaudí", size: 28.868, depth: .24, rim: [.42, .35], height: function () { return picture(window.GAUDI || "gaudi.png"); } } };
})();
