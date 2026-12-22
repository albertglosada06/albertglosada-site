/* Labs, "Résumé for agents" played with in its own card. NOT LIVE: prototype, 22 Dec 2026.
   One file (llms.txt, built every day from the résumé page) set twice with the same line breaks: as the sheet people
   read and as the Markdown agents read. Dragging the line between them turns one into the other, word by word.
   - drag anywhere in the card; arrow keys, Home and End on the grip; the two names go all the way to their side
   - the line bends a little behind the hand and settles; it is straight and instant with reduced motion
   window.__agLabsResume(host, text, ["For humans", "For agents"]). The look is css/labs-resume.css. */
(function () {
  "use strict";
  if (window.__agLabsResume) return;
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  /* The lines worth showing in a card: the name, the profile and the experience, with their real numbers. The rest is folded. */
  function pick(text) {
    var out = [], show = true, hidden = 0;
    text.replace(/\s+$/, "").split("\n").forEach(function (l, i) {
      if (/^## /.test(l)) show = /^## (Profile|Experience)$/.test(l);
      else if (i === 3) show = false; // after the name and the one-line summary
      if (!show) { hidden++; return; }
      if (hidden) { out.push({ fold: hidden }); hidden = 0; }
      out.push({ n: i + 1, raw: l });
    });
    return out.filter(function (l, i) { return !(l.raw === "" && out[i + 1] && out[i + 1].fold); });
  }

  /* One line of Markdown: its marker (hangs in the margin), its kind and its words. */
  function parse(raw) {
    var m = /^(#{1,3}|>|-) (.*)$/.exec(raw) || [0, "", raw], kind = m[1][0] === "#" ? "h" + m[1].length : "";
    return { mark: m[1], kind: kind, words: m[2] ? m[2].split(" ") : [] };
  }
  /* Words to HTML. `on` carries bold and italics from one row to the next. */
  function html(words, on, agent) {
    var out = "";
    words.join(" ").split(/(\*\*|\*)/).forEach(function (p) {
      if (p === "**" || p === "*") {
        var k = p === "*" ? "em" : "b";
        if (agent && !on[k]) out += "<s>" + p + "</s>";
        on[k] = !on[k];
        if (agent && !on[k]) out += "<s>" + p + "</s>";
      } else if (p) out += on.b ? "<b>" + esc(p) + "</b>" : on.em ? "<em>" + esc(p) + "</em>" : esc(p);
    });
    return out;
  }

  window.__agLabsResume = function (host, text, names) {
    var lines = pick(text), box = document.createElement("div"), pen = document.createElement("canvas").getContext("2d");
    var tabs = '<div class="ag-lr-tabs"><span>' + esc(names[0]) + "</span><span>" + esc(names[1]) + "</span></div>";
    box.className = "ag-lr";
    box.innerHTML =
      '<div class="ag-lr-side ag-lr-agent" aria-hidden="true"><div class="ag-lr-rows"></div>' + tabs + "</div>" +
      '<div class="ag-lr-side ag-lr-human" aria-hidden="true"><div class="ag-lr-rows"></div>' + tabs + "</div>" +
      '<button type="button">' + esc(names[0]) + "</button>" +
      '<div class="ag-lr-grip" role="slider" tabindex="0" aria-label="' + esc(names[0] + " / " + names[1]) + '" aria-valuemin="0" aria-valuemax="100">' +
      '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.3 5.2 2.9 9.5a.7.7 0 0 0 0 1l4.4 4.3a.8.8 0 0 0 1.3-.6V5.8a.8.8 0 0 0-1.3-.6Zm5.4 0 4.4 4.3c.3.3.3.7 0 1l-4.4 4.3a.8.8 0 0 1-1.3-.6V5.8c0-.7.8-1 1.3-.6Z"/></svg></div>' +
      '<button type="button">' + esc(names[1]) + "</button>";
    host.appendChild(box);
    var human = box.querySelector(".ag-lr-human"), agent = box.querySelector(".ag-lr-agent"), grip = box.querySelector(".ag-lr-grip");
    var W = 0, H = 0, to = .5, x = 0, end = 0, v = 0, raf = 0, prev = 0, visible = false, met = false, held = false, moved = false, from = null;

    function set() {
      var cs = getComputedStyle(box), num = function (k) { return parseFloat(cs.getPropertyValue(k)); };
      var room = W - num("--gut") - num("--pad"), rows = Math.ceil((H - num("--bar")) / num("--lh")), a = "", h = "", n = 0;
      var sans = "500 " + cs.getPropertyValue("--fs") + ' "Geist Sans",Geist,system-ui,sans-serif', mono = "400 " + cs.getPropertyValue("--fm") + ' "Geist Mono",ui-monospace,Menlo,monospace';
      function fits(words) {
        var t = words.join(" ");
        pen.font = mono; if (pen.measureText(t).width > room) return false;
        pen.font = sans; return pen.measureText(t.replace(/\*/g, "")).width <= room;
      }
      /* a hair of tracking keeps both lines close, so a word is cut in nearly the same place on both sides. No more than this, or it shows */
      function track(raw, plain) {
        if (raw.length < 24) return "";
        pen.font = mono; var w = pen.measureText(raw).width;
        pen.font = sans.replace("500", "400");
        return ' style="letter-spacing:' + Math.max(-.1, Math.min(.25, (w - pen.measureText(plain).width) / plain.length)).toFixed(3) + 'px"';
      }
      function row(ha, hh, cls, t) { a += '<div class="ag-lr-row ' + cls + '">' + ha + "</div>"; h += '<div class="ag-lr-row ' + cls + '"' + (t || "") + ">" + hh + "</div>"; n++; }
      for (var i = 0; i < lines.length && n < rows; i++) {
        var l = lines[i];
        if (l.fold) { row("\u22ef " + l.fold + " lines", "", "fold"); continue; }
        var p = parse(l.raw), left = p.words.slice(), first = true, oa = {}, oh = {};
        do {
          var take = [left.shift() || ""];
          while (left.length && fits(take.concat(left[0]))) take.push(left.shift());
          var words = p.mark === ">" ? take.join(" ").replace(/\.? ?Portfolio:.*| ?https?:\S+/, "").split(" ") : take; // the address is for agents
          row((first ? "<small>" + l.n + "</small>" + (p.mark ? "<u>" + esc(p.mark) + "</u>" : "") : "") + html(take, oa, true), html(words, oh, false), p.kind, words.length === take.length && !p.kind ? track(take.join(" "), take.join(" ").replace(/\*/g, "")) : "");
          first = false;
        } while (left.length);
      }
      agent.querySelector(".ag-lr-rows").innerHTML = a;
      human.querySelector(".ag-lr-rows").innerHTML = h;
    }

    /* x is the middle of the line, end is where its two ends are: they follow late, and the line bends between them */
    function draw() {
      var c = 2 * x - end, t = (grip.offsetTop + 22) / H, k = 2 * t * (1 - t), gx = end + k * (c - end); // the grip sits on the bend
      var edge = end.toFixed(1) + " 0Q" + c.toFixed(1) + " " + H / 2 + " " + end.toFixed(1) + " " + H;
      human.style.clipPath = 'path("M' + edge + 'H0V0Z")';
      agent.style.clipPath = 'path("M' + edge + "H" + W + 'V0Z")';
      grip.style.transform = "translateX(" + Math.max(30, Math.min(W - 30, gx)).toFixed(1) + "px)";
    }
    function frame(now) {
      var dt = Math.min(now - prev, 32) / 1000, goal = to * W;
      raf = 0; prev = now;
      x += (goal - x) * (1 - Math.exp(-dt * (held ? 38 : 9)));
      for (var i = 0; i < 4; i++) { v += ((x - end) * 420 - v * 26) * dt / 4; end += v * dt / 4; }
      if (Math.abs(goal - x) < .3 && Math.abs(x - end) < .3 && Math.abs(v) < 4) { x = end = goal; v = 0; draw(); return; }
      draw(); run();
    }
    function run() { if (!raf && visible) { raf = requestAnimationFrame(frame); } }
    function go(p) {
      to = Math.max(0, Math.min(1, p));
      grip.setAttribute("aria-valuenow", Math.round(to * 100));
      grip.setAttribute("aria-valuetext", names[0] + " " + Math.round(to * 100) + "%, " + names[1] + " " + Math.round(100 - to * 100) + "%");
      if (still.matches) { x = end = to * W; v = 0; draw(); return; }
      if (!raf) prev = performance.now();
      run();
    }
    function size() {
      var r = box.getBoundingClientRect();
      if (!r.width || (r.width === W && r.height === H)) return;
      x = W ? x * r.width / W : r.width * (still.matches ? .5 : .94); // it opens as a résumé, then the line comes in
      W = r.width; H = r.height; end = x; v = 0;
      set(); draw();
    }

    box.addEventListener("pointerdown", function (e) {
      if (e.button || e.target.closest("button")) return;
      met = held = true; box.classList.add("held"); box.setPointerCapture(e.pointerId);
      from = e.pointerType === "mouse" || e.target.closest(".ag-lr-grip") ? null : { x: e.clientX, y: e.clientY }; // a finger may only want to scroll the page
      if (!from && e.pointerType === "mouse") aim(e);
    });
    function aim(e) { var r = box.getBoundingClientRect(), p = (e.clientX - r.left) / r.width; go(p < .03 ? 0 : p > .97 ? 1 : p); }
    box.addEventListener("pointermove", function (e) { if (!held) return;
      if (!moved && from && (Math.abs(e.clientX - from.x) < 6 || Math.abs(e.clientX - from.x) < Math.abs(e.clientY - from.y))) return;
      moved = true; aim(e);
    });
    ["pointerup", "pointercancel"].forEach(function (n) {
      box.addEventListener(n, function (e) {
        if (held && !moved && n === "pointerup") aim(e);
        held = moved = false; box.classList.remove("held");
      });
    });
    [].forEach.call(box.querySelectorAll("button"), function (b, i) { b.addEventListener("click", function () { met = true; go(i ? 0 : 1); }); });
    grip.addEventListener("keydown", function (e) {
      var s = { ArrowLeft: to - .05, ArrowDown: to - .05, ArrowRight: to + .05, ArrowUp: to + .05, Home: 0, End: 1 }[e.key];
      if (s === undefined) return;
      e.preventDefault(); met = true; go(s);
    });
    new ResizeObserver(size).observe(box);
    new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting;
      if (visible && !met) { met = true; setTimeout(function () { if (!held) go(to); }, 500); } else if (visible) go(to);
    }, { threshold: .5 }).observe(box);
    size();
    if (document.fonts) Promise.all(['500 18px "Geist Sans"', '400 14px "Geist Mono"'].map(function (f) { return document.fonts.load(f); })).then(function () { if (W) set(); });
  };
})();
