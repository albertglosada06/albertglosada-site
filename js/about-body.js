/* About page body scripts · albertglosada.com (/about only).
   Moved out of the Super ABOUT page body slot on 4 Dec 2026. Loaded by one <script src> in that slot.
   Each script is wrapped in try/catch so one failure does not stop the others.
   The NEW ABOUT script was already minified when it moved here; this file is the terser-beautified version. */

try {
  (() => {
    const id = "block-6c6edf0c336b428f92932121984f4aa4";
    let dismissOnScroll;
    function init() {
      const h = document.getElementById(id);
      if (!h || h.querySelector(".agl-word")) return;
      const caption = [ ...document.querySelectorAll(".notion-caption,figcaption") ].find(e => e.textContent.trim() === "lego-stack-asset");
      if (!caption) return;
      let source = caption.parentElement;
      while (source && !source.querySelector("img")) {
        if (source.matches("main,article,.notion-column,.notion-column-list")) return;
        source = source.parentElement;
      }
      const image = source?.querySelector("img");
      if (!image) return;
      const url = source.querySelector("[data-full-size]")?.getAttribute("data-full-size") || image.currentSrc || image.src;
      if (!url || url.startsWith("data:")) return;
      source.classList.add("agl-source");
      const old = h.querySelector(".ag-lego,.aglego-word");
      if (old) old.replaceWith(document.createTextNode("Lego"));
      const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      let n;
      while (n = walk.nextNode()) {
        if (n.parentElement.closest("a,button,script,style")) continue;
        const m = /\bLego\b/i.exec(n.textContent);
        if (!m) continue;
        const word = n.splitText(m.index);
        word.splitText(m[0].length);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "agl-word";
        b.textContent = m[0];
        const scene = document.createElement("span");
        scene.className = "agl-scene";
        scene.setAttribute("aria-hidden", "true");
        scene.style.setProperty("--sheet", "url(" + JSON.stringify(url) + ")");
        [ [ 0, 12, 12, 0 ], [ 1, 7, -42, 280 ], [ 2, 2, -47, 600 ], [ 3, -3, -52, 920 ] ].forEach(([i, y, from, delay]) => {
          const p = document.createElement("span");
          p.className = "agl-piece" + (i === 0 ? " agl-white" : "");
          p.style.cssText = `--frame:${i * 100 / 3}%;--y:${y}px;--from:${from}px;--delay:${delay}ms;--z:${i + 1}`;
          scene.append(p);
        });
        b.append(scene);
        const nx = word.nextSibling, pm = nx && nx.nodeType === 3 && /^[.,;:!?)]+/.exec(nx.textContent);
        if (pm) {
          const w = document.createElement("span");
          w.className = "agl-nowrap";
          w.style.whiteSpace = "nowrap";
          nx.textContent = nx.textContent.slice(pm[0].length);
          word.replaceWith(w);
          w.append(b, pm[0]);
        } else word.replaceWith(b);
        let ready = false, wanted = false, hover = false, focus = false, pinned = false, timer, pointer = "";
        function show() {
          wanted = true;
          clearTimeout(timer);
          if (!ready || b.classList.contains("agl-on")) return;
          scene.style.setProperty("--scale", .85 * Math.max(.95, Math.min(1.35, b.getBoundingClientRect().width / 66)));
          b.classList.remove("agl-run");
          void scene.offsetWidth;
          b.classList.add("agl-on", "agl-run");
        }
        function hide() {
          wanted = false;
          b.classList.remove("agl-on");
          clearTimeout(timer);
          timer = setTimeout(() => b.classList.remove("agl-run"), 150);
        }
        function sync() {
          hover || focus || pinned ? show() : hide();
        }
        dismissOnScroll = () => {
          if (!b.isConnected || !(wanted || b.classList.contains("agl-on"))) return;
          if (pointer === "touch" || matchMedia("(hover:none)").matches) {
            hover = focus = pinned = false;
            hide();
          }
        };
        const preload = new Image;
        preload.onload = () => {
          ready = true;
          if (wanted) show();
        };
        preload.src = url;
        if (preload.complete && preload.naturalWidth) {
          ready = true;
          if (wanted) show();
        }
        b.onpointerenter = e => {
          if (e.pointerType !== "touch") {
            hover = true;
            sync();
          }
        };
        b.onpointerleave = e => {
          if (e.pointerType !== "touch") {
            hover = false;
            sync();
          }
        };
        b.onfocus = () => {
          focus = b.matches(":focus-visible");
          sync();
        };
        b.onblur = () => {
          focus = pinned = false;
          sync();
        };
        b.onpointerdown = e => pointer = e.pointerType;
        b.onclick = e => {
          if (e.detail === 0) {
            focus = true;
            show();
          } else if (pointer === "touch" || matchMedia("(hover:none)").matches) {
            pinned = !pinned;
            sync();
          }
        };
        b.onkeydown = e => {
          if (e.key === "Escape") {
            hover = focus = pinned = false;
            hide();
          }
        };
        break;
      }
    }
    function start() {
      window.__agLegoObserver?.disconnect();
      window.__agLegoAssemblyObserver?.disconnect();
      window.__aglSmall?.disconnect();
      window.__aglScrollCleanup?.();
      const onScroll = () => dismissOnScroll?.();
      window.addEventListener("scroll", onScroll, {
        passive: true,
        capture: true
      });
      window.__aglScrollCleanup = () => window.removeEventListener("scroll", onScroll, true);
      init();
      let queued = false;
      const observer = new MutationObserver(() => {
        if (queued) return;
        queued = true;
        queueMicrotask(() => {
          queued = false;
          init();
        });
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
      window.__aglSmall = observer;
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start, {
      once: true
    }) : start();
  })();
} catch (e) {}

/* NEW ABOUT (shipped 2 Dec 2026 from /about-test): hero, story + Experience grid, resume button, footer CTA, block reveal. Runs after hydration. */
try {
  !function() {
    var t = document.querySelector("main.super-content");
    function e(a) {
      var n = document.querySelector("article.notion-root");
      n && Object.keys(n).some(function(t) {
        return 0 === t.indexOf("__reactFiber");
      }) || a > 80 ? setTimeout(function() {
        t.classList.add("at-on", "at-ready");
        try {
          !function() {
            var t = "";
            function e(e) {
              return new RegExp("[?&]" + e + "(&|$)").test(t);
            }
            function a() {
              var t = document.querySelector("main.at-ready");
              if (t && !t.dataset.atChanges) {
                t.dataset.atChanges = 1;
                var a = "main.super-content.page__about.at-on .notion-root", n = "#block-6c6edf0c336b428f92932121984f4aa4", o = "";
                e("bg=green") || (o += a + " .notion-callout.bg-blue-light," + a + " > .notion-callout.bg-blue-light{background:#f7f5ee!important}"), 
                e("w=550") || (o += a + " " + n + "," + a + " " + n + " .notion-semantic-string," + a + " > h1.notion-heading," + a + " > h1.notion-heading *{font-weight:450!important}"), 
                e("wrap=0") || (o += a + " :is(h1,h2,h3)," + a + " :is(h1,h2,h3) *{text-wrap:balance}" + a + " .notion-text," + a + " .notion-text *{text-wrap:pretty}"), 
                e("f5=0") || (o += "main.super-content.page__about .notion-image:is(#block-3e90ae07b1dc80f39bece44e6a51677f,#block-3e90ae07b1dc80439596d56de91d4617)::after{border-color:rgba(0,0,0,.1)!important}"), 
                o += ".at-peek{position:relative!important;padding-left:72px!important;overflow:visible!important}.at-peek .at-mini{position:absolute;left:14px;bottom:9px;width:44px;height:62px;border-radius:3px;overflow:hidden;background:#fff;transform:rotate(-6deg);transform-origin:50% 100%;box-shadow:0 2px 4px rgba(0,0,0,.18),0 6px 14px rgba(0,0,0,.16);pointer-events:none}.at-peek .at-mini img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}@media (hover:hover) and (prefers-reduced-motion:no-preference){.at-peek .at-mini{transition:transform .35s cubic-bezier(.22,1,.36,1)}.at-peek:hover .at-mini{transform:rotate(0) translateY(-6px)}}.at-peek:focus-visible .at-mini{transform:rotate(0) translateY(-6px)}";
                var i = document.createElement("style");
                if (i.id = "at-changes", i.textContent = o, document.head.appendChild(i), !e("intro=old")) for (var r, p = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); r = p.nextNode(); ) if (/the clinical AI 17k\+ doctors across 13 countries use\./.test(r.nodeValue)) {
                  r.nodeValue = r.nodeValue.replace(/the clinical AI 17k\+ doctors across 13 countries use\./, "clinical AI for doctors.");
                  break;
                }
                if (!e("hs=old")) {
                  var l = a + " " + n, c = ":not(.agl-scene):not(.agl-scene *)", d = document.createElement("style");
                  d.textContent = l + "," + l + " *" + c + "{font-size:44px!important;line-height:50px!important;letter-spacing:-.03em!important;color:" + (e("hg=8c") ? "#8c8c8c" : "#858585") + "!important}" + (e("hw=old") ? "" : "@media (min-width:1100px){" + a + " #block-3c0e7892a9bc40119494c246666083ef.notion-column-list{width:1100px!important;flex-wrap:nowrap!important}" + a + " #block-3c0e7892a9bc40119494c246666083ef > .notion-column:not(#block-cbe4d56a896d450589d26dcb0cdafd32){flex:1 1 0!important;min-width:0!important;width:auto!important}" + a + " #block-cbe4d56a896d450589d26dcb0cdafd32.notion-column{flex:0 0 580px!important;width:580px!important;max-width:none!important}" + l + "{max-width:none!important;width:auto!important}}") + l + " .agl-word{color:inherit!important}" + l + " .at-lead" + c + "," + l + " .at-lead *" + c + "{color:#111!important}@media (max-width:768px){" + l + "," + l + " *" + c + "{font-size:32px!important;line-height:38px!important}}", 
                  document.head.appendChild(d);
                  var s = document.getElementById(n.slice(1));
                  if (s) {
                    for (var m, u = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), f = null; m = u.nextNode(); ) {
                      var h = /I['\u2019]m Albert\./.exec(m.nodeValue);
                      if (h) {
                        m.splitText(h.index + h[0].length), f = m;
                        break;
                      }
                    }
                    if (f) {
                      var x = f.parentElement.closest(".notion-semantic-string") || f.parentElement, g = document.createRange();
                      g.setStart(x, 0), g.setEndAfter(f);
                      var b = document.createElement("span");
                      if (b.className = "at-lead", b.appendChild(g.extractContents()), x.insertBefore(b, x.firstChild), 
                      !e("hl1=old")) {
                        for (var y, v = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); y = v.nextNode(); ) y.nodeValue = y.nodeValue.replace(/\s*\n\s*/g, " ");
                        var A = document.createElement("br");
                        b.parentNode.insertBefore(A, b.nextSibling);
                        var w = A.nextSibling;
                        w && 3 === w.nodeType && (w.nodeValue = w.nodeValue.replace(/^\s+/, "")), s.querySelector("br:not(.at-x)"), 
                        [].forEach.call(b.querySelectorAll("br"), function(t) {
                          t.replaceWith(document.createTextNode(" "));
                        });
                      }
                    }
                  }
                }
                if (!e("desc=1")) {
                  for (var E, k, C = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); E = C.nextNode(); ) if (/Staff Product Designer at Docplanner/.test(E.nodeValue)) {
                    k = E.parentElement;
                    break;
                  }
                  var B = [];
                  if (k) {
                    for (;k.parentElement && !/View resume/.test(k.parentElement.textContent); ) k = k.parentElement;
                    /View resume/.test(k.textContent) ? [].slice.call(k.childNodes).forEach(function(t) {
                      if (!/View resume/.test(t.textContent)) {
                        if (3 === t.nodeType) {
                          if (!t.nodeValue.trim()) return;
                          var e = document.createElement("span");
                          t.parentNode.insertBefore(e, t), e.appendChild(t), t = e;
                        }
                        1 === t.nodeType && B.push(t);
                      }
                    }) : B.push(k);
                  }
                  B.forEach(function(t) {
                    t.setAttribute("aria-hidden", "true"), /^block-/.test(t.id || "") ? [ [ "height", "0" ], [ "min-height", "0" ], [ "margin", "0" ], [ "padding", "0" ], [ "overflow", "hidden" ], [ "visibility", "hidden" ] ].forEach(function(e) {
                      t.style.setProperty(e[0], e[1], "important");
                    }) : t.style.setProperty("display", "none", "important");
                  });
                }
                if (!e("btn=old")) {
                  var I = [].slice.call(t.querySelectorAll("a,button,a *")).filter(function(t) {
                    return /View resume/.test(t.textContent) && "rgba(0, 0, 0, 0)" !== getComputedStyle(t).backgroundColor;
                  })[0];
                  if (I) {
                    I.classList.add("at-peek");
                    var R = parseFloat(getComputedStyle(I).paddingLeft) || 16;
                    I.style.setProperty("padding-left", R + 56 + "px", "important"), I.style.setProperty("width", "auto", "important"), 
                    I.style.setProperty("max-width", "none", "important"), I.style.setProperty("position", "relative", "important"), 
                    I.style.setProperty("overflow", "visible", "important");
                    var T = document.createElement("span");
                    T.className = "at-mini", T.setAttribute("aria-hidden", "true");
                    var S = document.createElement("img");
                    S.src = "data:image/jpeg;base64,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", 
                    S.alt = "", T.appendChild(S), I.insertBefore(T, I.firstChild);
                    var L = I.closest('[id^="block-"]');
                    L && L.style.setProperty("padding-top", "20px", "important");
                    for (var q = I.parentElement; q && !q.classList.contains("notion-callout"); q = q.parentElement) q.style.setProperty("overflow", "visible", "important");
                  }
                }
              }
            }
            e("v0=1") || (document.addEventListener("at-ready", a), a());
          }(), function() {
            function t(t, e) {
              for (var a in e) t.style.setProperty(a, e[a], "important");
            }
            function e() {
              var e = document.querySelector("main.at-ready"), a = e && e.querySelector(".notion-root");
              if (a && !e.dataset.atReveal) {
                e.dataset.atReveal = 1;
                var n = [].slice.call(a.children).filter(function(t) {
                  return "none" !== getComputedStyle(t).display && !t.classList.contains("agl-source") && !t.classList.contains("portfolio-dark-lead-in") && !/notion-callout/.test(t.className);
                });
                n = [].concat.apply([], n.map(function(t) {
                  return t.classList.contains("at-rb") ? [].slice.call(t.children) : [ t ];
                }));
                var o = a.querySelector(".notion-callout");
                o && [].slice.call(o.querySelectorAll(".notion-column")).forEach(function(t) {
                  n.unshift(t);
                });
                var i = [], r = 0, p = new IntersectionObserver(function(e) {
                  e.forEach(function(e) {
                    var a;
                    e.isIntersecting && (p.unobserve(e.target), a = e.target, i.push(a), clearTimeout(r), 
                    r = setTimeout(function() {
                      i.sort(function(t, e) {
                        var a = t.getBoundingClientRect(), n = e.getBoundingClientRect();
                        return a.top - n.top || a.left - n.left;
                      });
                      var e = performance.now(), a = Math.min(100, Math.max(0, (window.__atLast || 0) + 100 - e));
                      i.forEach(function(n, o) {
                        var i = Math.round(Math.min(a + 100 * o, 300));
                        window.__atLast = e + i, t(n, {
                          transition: "opacity 300ms ease-out " + i + "ms,filter 300ms ease-out " + i + "ms,transform 300ms ease-out " + i + "ms"
                        }), requestAnimationFrame(function() {
                          requestAnimationFrame(function() {
                            t(n, {
                              opacity: "1",
                              filter: "blur(0)",
                              transform: "translateY(0)"
                            });
                          });
                        }), setTimeout(function() {
                          [ "opacity", "filter", "transform", "transition" ].forEach(function(t) {
                            n.style.removeProperty(t);
                          });
                        }, 400 + i);
                      }), i = [];
                    }, 40));
                  });
                }, {
                  rootMargin: "0px 0px -8% 0px"
                });
                n.forEach(function(e) {
                  t(e, {
                    opacity: "0",
                    filter: "blur(4px)",
                    transform: e.getBoundingClientRect().top < innerHeight ? "none" : "translateY(12px)",
                    transition: "none"
                  }), p.observe(e);
                });
              }
            }
            matchMedia("(prefers-reduced-motion:reduce)").matches || (document.addEventListener("at-ready", function() {
              setTimeout(e, 50);
            }), document.querySelector("main.at-ready") && setTimeout(e, 50));
          }(), function() {
            var t = document.createElement("style"), e = "main.super-content.page__about.at-on .notion-root";
            function a(t, e, a) {
              var n = document.createElement(t);
              return e && (n.className = e), null != a && (n.textContent = a), n;
            }
            function n() {
              var t = document.querySelector("main.at-ready"), n = t && t.querySelector(".notion-root");
              if (n && !t.dataset.atLay) {
                t.dataset.atLay = 1;
                var o = [].slice.call(n.children), i = o.filter(function(t) {
                  return /^H1$/.test(t.tagName) && /^\s*Experience\s*$/.test(t.textContent);
                })[0], r = a("div", "at-rb at-story"), p = null, l = null;
                if (o.forEach(function(t) {
                  if (!i || !(t === i || t.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_PRECEDING)) {
                    if ("H2" === t.tagName && t.classList.contains("notion-heading")) {
                      var e = t.textContent.trim();
                      return e = e.charAt(0).toUpperCase() + e.slice(1).toLowerCase(), r.appendChild(a("p", "at-n", e)), 
                      l = a("div", "at-t"), r.appendChild(l), p || (p = t), void t.style.setProperty("display", "none", "important");
                    }
                    if (l && t.classList.contains("notion-text") && t.textContent.trim()) {
                      var n = a("p");
                      return n.innerHTML = (t.querySelector(".notion-text__content") || t).innerHTML, 
                      l.appendChild(n), void t.style.setProperty("display", "none", "important");
                    }
                    l && t.classList.contains("notion-text") && t.style.setProperty("display", "none", "important");
                  }
                }), p && n.insertBefore(r, p), i) {
                  var c = a("h2", "at-h", i.textContent.trim());
                  n.insertBefore(c, i), i.style.setProperty("display", "none", "important");
                  for (var d = a("div", "at-rb at-exp"), s = i.nextElementSibling, m = null; s && (!/^H[12]$/.test(s.tagName) || !s.classList.contains("notion-heading")); ) {
                    var u = s.nextElementSibling, f = [].slice.call(s.querySelectorAll("h3"));
                    if (f.length) {
                      var h = "", x = a("div", "at-t");
                      if (f.forEach(function(t) {
                        for (var e = t.nextElementSibling; e && !e.textContent.trim(); ) e = e.nextElementSibling;
                        var n = e ? e.textContent.trim() : "", o = n.split(/\s+\u2014\s+/);
                        h || (h = o[0]);
                        var i = a("p", "at-role");
                        i.innerHTML = (t.querySelector(".notion-semantic-string") || t).innerHTML, x.appendChild(i);
                        var r = a("p", "at-when");
                        o.length > 1 && r.appendChild(a("span", "at-co", o[0] + " \u2014 ")), r.appendChild(document.createTextNode(o.slice(1).join(" \u2014 ") || n)), 
                        x.appendChild(r);
                      }), m && m.co === h) [].slice.call(x.children).forEach(function(t) {
                        m.col.appendChild(t);
                      }); else {
                        var g = a("span", "at-ic"), b = s.querySelector("img");
                        b && (b.loading = "eager", b.alt = "", g.appendChild(b)), /* white icons (Universitat de Barcelona, Grupo Bimbo) get a hairline so they separate from the page */ s.querySelector(".notion-image:is(#block-3e90ae07b1dc80f39bece44e6a51677f,#block-3e90ae07b1dc80439596d56de91d4617)") && g.classList.add("at-ring"), g.setAttribute("aria-hidden", "true"), 
                        d.appendChild(g), x.insertBefore(a("p", "at-cn", h), x.firstChild), d.appendChild(a("p", "at-n", h)), 
                        d.appendChild(x), m = {
                          co: h,
                          col: x
                        };
                      }
                      s.style.setProperty("display", "none", "important");
                    } else s.textContent.trim() || s.querySelector("img") || s.classList.contains("portfolio-dark-lead-in") || s.style.setProperty("display", "none", "important");
                    s = u;
                  }
                  c.parentNode.insertBefore(d, c.nextSibling);
                }
                var y = document.createElement("style");
                y.textContent = e + " > h1.portfolio-dark-copy," + e + " > h1.portfolio-dark-copy *{font-size:44px!important;line-height:50px!important;letter-spacing:-.03em!important;font-weight:450!important}@media (max-width:768px){" + e + " > h1.portfolio-dark-copy," + e + " > h1.portfolio-dark-copy *{font-size:32px!important;line-height:38px!important}}", 
                document.head.appendChild(y);
                var v = document.createElement("style"), A = e + ":not(#at-a):not(#at-b) > h1.portfolio-dark-copy", w = e + ":not(#at-a):not(#at-b) #block-3e90ae07b1dc80a7914cd72daadf67d1";
                v.textContent = A + "," + A + " *{font-size:64px!important;line-height:67.2px!important;letter-spacing:-.04em!important;font-weight:450!important}" + w + "," + w + " *:not(.at-cta):not(.at-cta *){font-size:18px!important;line-height:28px!important;color:#bdbdbd!important;font-weight:400!important}@media (max-width:768px){" + A + "," + A + " *{font-size:40px!important;line-height:42px!important}}", 
                document.head.appendChild(v);
                var E = function() {
                  for (var t = n.querySelector(":scope > h1.portfolio-dark-copy"), a = n.querySelector(":scope > .portfolio-dark-lead-in"), o = t && t.nextElementSibling; o && (!o.classList.contains("notion-text") || !o.textContent.trim()); ) o = o.nextElementSibling;
                  if (t && a && o) {
                    var i = matchMedia("(max-width:768px)").matches, r = n.querySelector(".at-story .at-t");
                    if (!i && r && Math.max(0, r.getBoundingClientRect().left - n.getBoundingClientRect().left), 
                    !E.cs) {
                      E.cs = 1;
                      var p = document.createElement("style");
                      p.textContent = "@media (min-width:769px){" + e + " > h1.portfolio-dark-copy," + e + " > h1.portfolio-dark-copy *," + e + " #block-3e90ae07b1dc80a7914cd72daadf67d1," + e + " #block-3e90ae07b1dc80a7914cd72daadf67d1 *{text-align:center!important;text-wrap:balance}" + e + " #block-3e90ae07b1dc80a7914cd72daadf67d1 .at-cta{justify-content:center!important}", 
                      document.head.appendChild(p);
                    }
                    [ t, o ].forEach(function(t) {
                      t.style.setProperty("margin-left", "0px", "important"), t.style.setProperty("max-width", "none", "important"), 
                      t.style.setProperty("width", "100%", "important");
                    });
                    var l = document.querySelector(".super-navbar,header nav,nav"), c = l ? Math.min(l.getBoundingClientRect().height, 120) : 64, d = document.querySelector(".site-footer"), s = d ? d.getBoundingClientRect().height : 88, m = t.getBoundingClientRect().top, u = o.getBoundingClientRect().bottom, f = Math.min(.85 * (innerHeight - c), 760) - (u - m) - s, h = Math.round(Math.max(i ? 80 : 120, (f + s) / 2)), x = Math.round(Math.max(i ? 48 : 64, f - h)), g = parseFloat(o.style.marginBottom) || 0, b = d ? d.getBoundingClientRect().top - (u + g) + (s - 20) / 2 : 60;
                    x = Math.round(Math.max(0, (i ? 72 : 96) - b)), h = i ? 126 : 144, t.style.setProperty("padding-top", Math.max(0, h - 126) + "px", "important"), 
                    o.style.setProperty("margin-bottom", x + "px", "important");
                  }
                };
                [ 300, 1e3, 2500 ].forEach(function(t) {
                  setTimeout(E, t);
                }), addEventListener("resize", function() {
                  clearTimeout(E.t), E.t = setTimeout(E, 150);
                });
              }
            }
            t.textContent = e + " > .at-rb{display:grid!important;grid-template-columns:160px minmax(0,1fr);column-gap:32px;row-gap:28px;align-items:start;width:min(800px,calc(325px + min(600px,50vw - 80px)))!important;max-width:none!important;margin:0 0 0 calc(50% - 325px)!important;padding:0!important}" + e + " > .at-rb + .at-rb{margin-top:28px!important}" + e + " .at-rb .at-n{grid-column:1;margin:0!important;font-size:16px!important;line-height:26px!important;font-weight:450!important;color:#111!important;letter-spacing:0!important;text-transform:none!important}" + e + " .at-rb .at-t{grid-column:2;margin:0!important;display:flex;flex-direction:column;gap:16px}" + e + " .at-rb .at-t p{margin:0!important;padding:0!important;font-size:16px!important;line-height:26px!important;font-weight:400!important;color:#4f4d4d!important;letter-spacing:0!important;text-wrap:pretty}" + e + " .at-rb .at-t .at-role{color:#111!important}" + e + " .at-rb .at-t .at-role a{color:inherit!important}" + e + " .at-rb .at-t .at-when{color:#737373!important;margin-top:-16px!important}" + e + " > .at-h{margin:120px 0 40px calc(50% - 325px)!important;padding:0!important;width:auto!important;max-width:none!important;font-size:44px!important;line-height:50px!important;font-weight:450!important;letter-spacing:-.03em!important;color:#111!important;text-transform:none!important;text-wrap:balance}" + e + " > .at-story{margin-top:96px!important}@media (max-width:768px){" + e + " > .at-rb{grid-template-columns:1fr;row-gap:4px;width:auto!important;margin:0!important}" + e + " .at-rb .at-n," + e + " .at-rb .at-t{grid-column:1}" + e + " .at-rb .at-t{margin-bottom:24px!important}" + e + " > .at-h{margin:72px 0 28px!important;font-size:32px!important;line-height:38px!important}" + e + " > .at-story{margin-top:56px!important}}", 
            t.textContent += e + " > .at-exp{grid-template-columns:52px max-content minmax(0,1fr);column-gap:16px}" + e + " .at-exp .at-n{grid-column:2;white-space:nowrap}" + e + " .at-exp .at-t{grid-column:3;padding-left:16px}" + e + " .at-exp .at-ic{grid-column:1;display:block;width:52px;height:52px;margin-top:0;border-radius:0;overflow:visible;background:none}" + e + " .at-exp .at-ic img{border-radius:0!important}" + e + " .at-exp .at-ic img{display:block!important;position:static!important;opacity:1!important;visibility:visible!important;max-width:none!important;width:100%!important;height:100%!important;object-fit:cover;border-radius:0;outline:none;filter:none;margin:0!important}@media (max-width:768px){" + e + " > .at-exp{grid-template-columns:44px minmax(0,1fr);column-gap:12px}" + e + " .at-exp .at-ic{width:44px!important;height:44px!important;border-radius:0!important}" + e + " .at-exp .at-ic img{border-radius:0!important}" + e + " .at-exp .at-n{grid-column:2;align-self:center}" + e + " .at-exp .at-t{grid-column:2;padding-left:0}" + e + " .at-exp .at-ic{margin-top:0}}", 
            t.textContent += e + " > .at-exp{grid-template-columns:52px minmax(0,1fr);column-gap:24px;row-gap:40px}" + e + " .at-exp .at-n{display:none!important}" + e + " .at-exp .at-t{grid-column:2;padding-left:0}@media (max-width:768px){" + e + " > .at-exp{grid-template-columns:44px minmax(0,1fr);column-gap:16px;row-gap:28px}" + e + " .at-exp .at-t{grid-column:2;margin-bottom:0!important}}", 
            t.textContent += e + " .at-exp .at-cn{display:none}", t.textContent += e + " .at-exp .at-ic{position:relative}" + e + " .at-exp .at-ic.at-ring::after{content:'';position:absolute;inset:0;pointer-events:none;background:rgba(0,0,0,.1);-webkit-mask:url(data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%20100%20100%27%3E%3Cpath%20d%3D%27M99.95%2050.00%20L99.92%2051.74%20L99.93%2053.49%20L99.92%2055.25%20L99.95%2057.02%20L99.91%2058.80%20L99.91%2060.61%20L99.94%2062.45%20L99.94%2064.32%20L99.92%2066.22%20L99.92%2068.17%20L99.94%2070.18%20L99.91%2072.22%20L99.94%2074.36%20L99.84%2076.50%20L99.81%2078.76%20L99.44%2080.89%20L99.22%2083.20%20L98.67%2085.36%20L97.87%2087.40%20L96.79%2089.26%20L95.58%2091.04%20L94.33%2092.81%20L92.81%2094.33%20L91.04%2095.58%20L89.26%2096.79%20L87.40%2097.87%20L85.36%2098.67%20L83.20%2099.22%20L80.89%2099.44%20L78.76%2099.81%20L76.50%2099.84%20L74.36%2099.94%20L72.22%2099.91%20L70.18%2099.94%20L68.17%2099.92%20L66.22%2099.92%20L64.32%2099.94%20L62.45%2099.94%20L60.61%2099.91%20L58.80%2099.91%20L57.02%2099.95%20L55.25%2099.92%20L53.49%2099.93%20L51.74%2099.92%20L50.00%2099.95%20L48.26%2099.92%20L46.51%2099.93%20L44.75%2099.92%20L42.98%2099.95%20L41.20%2099.91%20L39.39%2099.91%20L37.55%2099.94%20L35.68%2099.94%20L33.78%2099.92%20L31.83%2099.92%20L29.82%2099.94%20L27.78%2099.91%20L25.64%2099.94%20L23.50%2099.84%20L21.24%2099.81%20L19.11%2099.44%20L16.80%2099.22%20L14.64%2098.67%20L12.60%2097.87%20L10.74%2096.79%20L8.96%2095.58%20L7.19%2094.33%20L5.67%2092.81%20L4.42%2091.04%20L3.21%2089.26%20L2.13%2087.40%20L1.33%2085.36%20L0.78%2083.20%20L0.56%2080.89%20L0.19%2078.76%20L0.16%2076.50%20L0.06%2074.36%20L0.09%2072.22%20L0.06%2070.18%20L0.08%2068.17%20L0.08%2066.22%20L0.06%2064.32%20L0.06%2062.45%20L0.09%2060.61%20L0.09%2058.80%20L0.05%2057.02%20L0.08%2055.25%20L0.07%2053.49%20L0.08%2051.74%20L0.05%2050.00%20L0.08%2048.26%20L0.07%2046.51%20L0.08%2044.75%20L0.05%2042.98%20L0.09%2041.20%20L0.09%2039.39%20L0.06%2037.55%20L0.06%2035.68%20L0.08%2033.78%20L0.08%2031.83%20L0.06%2029.82%20L0.09%2027.78%20L0.06%2025.64%20L0.16%2023.50%20L0.19%2021.24%20L0.56%2019.11%20L0.78%2016.80%20L1.33%2014.64%20L2.13%2012.60%20L3.21%2010.74%20L4.42%208.96%20L5.85%207.36%20L7.36%205.85%20L8.96%204.42%20L10.74%203.21%20L12.60%202.13%20L14.64%201.33%20L16.80%200.78%20L19.11%200.56%20L21.24%200.19%20L23.50%200.16%20L25.64%200.06%20L27.78%200.09%20L29.82%200.06%20L31.83%200.08%20L33.78%200.08%20L35.68%200.06%20L37.55%200.06%20L39.39%200.09%20L41.20%200.09%20L42.98%200.05%20L44.75%200.08%20L46.51%200.07%20L48.26%200.08%20L50.00%200.05%20L51.74%200.08%20L53.49%200.07%20L55.25%200.08%20L57.02%200.05%20L58.80%200.09%20L60.61%200.09%20L62.45%200.06%20L64.32%200.06%20L66.22%200.08%20L68.17%200.08%20L70.18%200.06%20L72.22%200.09%20L74.36%200.06%20L76.50%200.16%20L78.76%200.19%20L80.89%200.56%20L83.20%200.78%20L85.36%201.33%20L87.40%202.13%20L89.26%203.21%20L91.04%204.42%20L92.64%205.85%20L94.15%207.36%20L95.58%208.96%20L96.79%2010.74%20L97.87%2012.60%20L98.67%2014.64%20L99.22%2016.80%20L99.44%2019.11%20L99.81%2021.24%20L99.84%2023.50%20L99.94%2025.64%20L99.91%2027.78%20L99.94%2029.82%20L99.92%2031.83%20L99.92%2033.78%20L99.94%2035.68%20L99.94%2037.55%20L99.91%2039.39%20L99.91%2041.20%20L99.95%2042.98%20L99.92%2044.75%20L99.93%2046.51%20L99.92%2048.26Z%27%2F%3E%3C%2Fsvg%3E) center/100% 100% no-repeat,url(data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%20100%20100%27%3E%3Cpath%20d%3D%27M99.95%2050.00%20L99.92%2051.74%20L99.93%2053.49%20L99.92%2055.25%20L99.95%2057.02%20L99.91%2058.80%20L99.91%2060.61%20L99.94%2062.45%20L99.94%2064.32%20L99.92%2066.22%20L99.92%2068.17%20L99.94%2070.18%20L99.91%2072.22%20L99.94%2074.36%20L99.84%2076.50%20L99.81%2078.76%20L99.44%2080.89%20L99.22%2083.20%20L98.67%2085.36%20L97.87%2087.40%20L96.79%2089.26%20L95.58%2091.04%20L94.33%2092.81%20L92.81%2094.33%20L91.04%2095.58%20L89.26%2096.79%20L87.40%2097.87%20L85.36%2098.67%20L83.20%2099.22%20L80.89%2099.44%20L78.76%2099.81%20L76.50%2099.84%20L74.36%2099.94%20L72.22%2099.91%20L70.18%2099.94%20L68.17%2099.92%20L66.22%2099.92%20L64.32%2099.94%20L62.45%2099.94%20L60.61%2099.91%20L58.80%2099.91%20L57.02%2099.95%20L55.25%2099.92%20L53.49%2099.93%20L51.74%2099.92%20L50.00%2099.95%20L48.26%2099.92%20L46.51%2099.93%20L44.75%2099.92%20L42.98%2099.95%20L41.20%2099.91%20L39.39%2099.91%20L37.55%2099.94%20L35.68%2099.94%20L33.78%2099.92%20L31.83%2099.92%20L29.82%2099.94%20L27.78%2099.91%20L25.64%2099.94%20L23.50%2099.84%20L21.24%2099.81%20L19.11%2099.44%20L16.80%2099.22%20L14.64%2098.67%20L12.60%2097.87%20L10.74%2096.79%20L8.96%2095.58%20L7.19%2094.33%20L5.67%2092.81%20L4.42%2091.04%20L3.21%2089.26%20L2.13%2087.40%20L1.33%2085.36%20L0.78%2083.20%20L0.56%2080.89%20L0.19%2078.76%20L0.16%2076.50%20L0.06%2074.36%20L0.09%2072.22%20L0.06%2070.18%20L0.08%2068.17%20L0.08%2066.22%20L0.06%2064.32%20L0.06%2062.45%20L0.09%2060.61%20L0.09%2058.80%20L0.05%2057.02%20L0.08%2055.25%20L0.07%2053.49%20L0.08%2051.74%20L0.05%2050.00%20L0.08%2048.26%20L0.07%2046.51%20L0.08%2044.75%20L0.05%2042.98%20L0.09%2041.20%20L0.09%2039.39%20L0.06%2037.55%20L0.06%2035.68%20L0.08%2033.78%20L0.08%2031.83%20L0.06%2029.82%20L0.09%2027.78%20L0.06%2025.64%20L0.16%2023.50%20L0.19%2021.24%20L0.56%2019.11%20L0.78%2016.80%20L1.33%2014.64%20L2.13%2012.60%20L3.21%2010.74%20L4.42%208.96%20L5.85%207.36%20L7.36%205.85%20L8.96%204.42%20L10.74%203.21%20L12.60%202.13%20L14.64%201.33%20L16.80%200.78%20L19.11%200.56%20L21.24%200.19%20L23.50%200.16%20L25.64%200.06%20L27.78%200.09%20L29.82%200.06%20L31.83%200.08%20L33.78%200.08%20L35.68%200.06%20L37.55%200.06%20L39.39%200.09%20L41.20%200.09%20L42.98%200.05%20L44.75%200.08%20L46.51%200.07%20L48.26%200.08%20L50.00%200.05%20L51.74%200.08%20L53.49%200.07%20L55.25%200.08%20L57.02%200.05%20L58.80%200.09%20L60.61%200.09%20L62.45%200.06%20L64.32%200.06%20L66.22%200.08%20L68.17%200.08%20L70.18%200.06%20L72.22%200.09%20L74.36%200.06%20L76.50%200.16%20L78.76%200.19%20L80.89%200.56%20L83.20%200.78%20L85.36%201.33%20L87.40%202.13%20L89.26%203.21%20L91.04%204.42%20L92.64%205.85%20L94.15%207.36%20L95.58%208.96%20L96.79%2010.74%20L97.87%2012.60%20L98.67%2014.64%20L99.22%2016.80%20L99.44%2019.11%20L99.81%2021.24%20L99.84%2023.50%20L99.94%2025.64%20L99.91%2027.78%20L99.94%2029.82%20L99.92%2031.83%20L99.92%2033.78%20L99.94%2035.68%20L99.94%2037.55%20L99.91%2039.39%20L99.91%2041.20%20L99.95%2042.98%20L99.92%2044.75%20L99.93%2046.51%20L99.92%2048.26Z%27%2F%3E%3C%2Fsvg%3E) center/calc(100% - 2px) calc(100% - 2px) no-repeat;-webkit-mask-composite:xor;mask:url(data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%20100%20100%27%3E%3Cpath%20d%3D%27M99.95%2050.00%20L99.92%2051.74%20L99.93%2053.49%20L99.92%2055.25%20L99.95%2057.02%20L99.91%2058.80%20L99.91%2060.61%20L99.94%2062.45%20L99.94%2064.32%20L99.92%2066.22%20L99.92%2068.17%20L99.94%2070.18%20L99.91%2072.22%20L99.94%2074.36%20L99.84%2076.50%20L99.81%2078.76%20L99.44%2080.89%20L99.22%2083.20%20L98.67%2085.36%20L97.87%2087.40%20L96.79%2089.26%20L95.58%2091.04%20L94.33%2092.81%20L92.81%2094.33%20L91.04%2095.58%20L89.26%2096.79%20L87.40%2097.87%20L85.36%2098.67%20L83.20%2099.22%20L80.89%2099.44%20L78.76%2099.81%20L76.50%2099.84%20L74.36%2099.94%20L72.22%2099.91%20L70.18%2099.94%20L68.17%2099.92%20L66.22%2099.92%20L64.32%2099.94%20L62.45%2099.94%20L60.61%2099.91%20L58.80%2099.91%20L57.02%2099.95%20L55.25%2099.92%20L53.49%2099.93%20L51.74%2099.92%20L50.00%2099.95%20L48.26%2099.92%20L46.51%2099.93%20L44.75%2099.92%20L42.98%2099.95%20L41.20%2099.91%20L39.39%2099.91%20L37.55%2099.94%20L35.68%2099.94%20L33.78%2099.92%20L31.83%2099.92%20L29.82%2099.94%20L27.78%2099.91%20L25.64%2099.94%20L23.50%2099.84%20L21.24%2099.81%20L19.11%2099.44%20L16.80%2099.22%20L14.64%2098.67%20L12.60%2097.87%20L10.74%2096.79%20L8.96%2095.58%20L7.19%2094.33%20L5.67%2092.81%20L4.42%2091.04%20L3.21%2089.26%20L2.13%2087.40%20L1.33%2085.36%20L0.78%2083.20%20L0.56%2080.89%20L0.19%2078.76%20L0.16%2076.50%20L0.06%2074.36%20L0.09%2072.22%20L0.06%2070.18%20L0.08%2068.17%20L0.08%2066.22%20L0.06%2064.32%20L0.06%2062.45%20L0.09%2060.61%20L0.09%2058.80%20L0.05%2057.02%20L0.08%2055.25%20L0.07%2053.49%20L0.08%2051.74%20L0.05%2050.00%20L0.08%2048.26%20L0.07%2046.51%20L0.08%2044.75%20L0.05%2042.98%20L0.09%2041.20%20L0.09%2039.39%20L0.06%2037.55%20L0.06%2035.68%20L0.08%2033.78%20L0.08%2031.83%20L0.06%2029.82%20L0.09%2027.78%20L0.06%2025.64%20L0.16%2023.50%20L0.19%2021.24%20L0.56%2019.11%20L0.78%2016.80%20L1.33%2014.64%20L2.13%2012.60%20L3.21%2010.74%20L4.42%208.96%20L5.85%207.36%20L7.36%205.85%20L8.96%204.42%20L10.74%203.21%20L12.60%202.13%20L14.64%201.33%20L16.80%200.78%20L19.11%200.56%20L21.24%200.19%20L23.50%200.16%20L25.64%200.06%20L27.78%200.09%20L29.82%200.06%20L31.83%200.08%20L33.78%200.08%20L35.68%200.06%20L37.55%200.06%20L39.39%200.09%20L41.20%200.09%20L42.98%200.05%20L44.75%200.08%20L46.51%200.07%20L48.26%200.08%20L50.00%200.05%20L51.74%200.08%20L53.49%200.07%20L55.25%200.08%20L57.02%200.05%20L58.80%200.09%20L60.61%200.09%20L62.45%200.06%20L64.32%200.06%20L66.22%200.08%20L68.17%200.08%20L70.18%200.06%20L72.22%200.09%20L74.36%200.06%20L76.50%200.16%20L78.76%200.19%20L80.89%200.56%20L83.20%200.78%20L85.36%201.33%20L87.40%202.13%20L89.26%203.21%20L91.04%204.42%20L92.64%205.85%20L94.15%207.36%20L95.58%208.96%20L96.79%2010.74%20L97.87%2012.60%20L98.67%2014.64%20L99.22%2016.80%20L99.44%2019.11%20L99.81%2021.24%20L99.84%2023.50%20L99.94%2025.64%20L99.91%2027.78%20L99.94%2029.82%20L99.92%2031.83%20L99.92%2033.78%20L99.94%2035.68%20L99.94%2037.55%20L99.91%2039.39%20L99.91%2041.20%20L99.95%2042.98%20L99.92%2044.75%20L99.93%2046.51%20L99.92%2048.26Z%27%2F%3E%3C%2Fsvg%3E) center/100% 100% no-repeat,url(data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%20100%20100%27%3E%3Cpath%20d%3D%27M99.95%2050.00%20L99.92%2051.74%20L99.93%2053.49%20L99.92%2055.25%20L99.95%2057.02%20L99.91%2058.80%20L99.91%2060.61%20L99.94%2062.45%20L99.94%2064.32%20L99.92%2066.22%20L99.92%2068.17%20L99.94%2070.18%20L99.91%2072.22%20L99.94%2074.36%20L99.84%2076.50%20L99.81%2078.76%20L99.44%2080.89%20L99.22%2083.20%20L98.67%2085.36%20L97.87%2087.40%20L96.79%2089.26%20L95.58%2091.04%20L94.33%2092.81%20L92.81%2094.33%20L91.04%2095.58%20L89.26%2096.79%20L87.40%2097.87%20L85.36%2098.67%20L83.20%2099.22%20L80.89%2099.44%20L78.76%2099.81%20L76.50%2099.84%20L74.36%2099.94%20L72.22%2099.91%20L70.18%2099.94%20L68.17%2099.92%20L66.22%2099.92%20L64.32%2099.94%20L62.45%2099.94%20L60.61%2099.91%20L58.80%2099.91%20L57.02%2099.95%20L55.25%2099.92%20L53.49%2099.93%20L51.74%2099.92%20L50.00%2099.95%20L48.26%2099.92%20L46.51%2099.93%20L44.75%2099.92%20L42.98%2099.95%20L41.20%2099.91%20L39.39%2099.91%20L37.55%2099.94%20L35.68%2099.94%20L33.78%2099.92%20L31.83%2099.92%20L29.82%2099.94%20L27.78%2099.91%20L25.64%2099.94%20L23.50%2099.84%20L21.24%2099.81%20L19.11%2099.44%20L16.80%2099.22%20L14.64%2098.67%20L12.60%2097.87%20L10.74%2096.79%20L8.96%2095.58%20L7.19%2094.33%20L5.67%2092.81%20L4.42%2091.04%20L3.21%2089.26%20L2.13%2087.40%20L1.33%2085.36%20L0.78%2083.20%20L0.56%2080.89%20L0.19%2078.76%20L0.16%2076.50%20L0.06%2074.36%20L0.09%2072.22%20L0.06%2070.18%20L0.08%2068.17%20L0.08%2066.22%20L0.06%2064.32%20L0.06%2062.45%20L0.09%2060.61%20L0.09%2058.80%20L0.05%2057.02%20L0.08%2055.25%20L0.07%2053.49%20L0.08%2051.74%20L0.05%2050.00%20L0.08%2048.26%20L0.07%2046.51%20L0.08%2044.75%20L0.05%2042.98%20L0.09%2041.20%20L0.09%2039.39%20L0.06%2037.55%20L0.06%2035.68%20L0.08%2033.78%20L0.08%2031.83%20L0.06%2029.82%20L0.09%2027.78%20L0.06%2025.64%20L0.16%2023.50%20L0.19%2021.24%20L0.56%2019.11%20L0.78%2016.80%20L1.33%2014.64%20L2.13%2012.60%20L3.21%2010.74%20L4.42%208.96%20L5.85%207.36%20L7.36%205.85%20L8.96%204.42%20L10.74%203.21%20L12.60%202.13%20L14.64%201.33%20L16.80%200.78%20L19.11%200.56%20L21.24%200.19%20L23.50%200.16%20L25.64%200.06%20L27.78%200.09%20L29.82%200.06%20L31.83%200.08%20L33.78%200.08%20L35.68%200.06%20L37.55%200.06%20L39.39%200.09%20L41.20%200.09%20L42.98%200.05%20L44.75%200.08%20L46.51%200.07%20L48.26%200.08%20L50.00%200.05%20L51.74%200.08%20L53.49%200.07%20L55.25%200.08%20L57.02%200.05%20L58.80%200.09%20L60.61%200.09%20L62.45%200.06%20L64.32%200.06%20L66.22%200.08%20L68.17%200.08%20L70.18%200.06%20L72.22%200.09%20L74.36%200.06%20L76.50%200.16%20L78.76%200.19%20L80.89%200.56%20L83.20%200.78%20L85.36%201.33%20L87.40%202.13%20L89.26%203.21%20L91.04%204.42%20L92.64%205.85%20L94.15%207.36%20L95.58%208.96%20L96.79%2010.74%20L97.87%2012.60%20L98.67%2014.64%20L99.22%2016.80%20L99.44%2019.11%20L99.81%2021.24%20L99.84%2023.50%20L99.94%2025.64%20L99.91%2027.78%20L99.94%2029.82%20L99.92%2031.83%20L99.92%2033.78%20L99.94%2035.68%20L99.94%2037.55%20L99.91%2039.39%20L99.91%2041.20%20L99.95%2042.98%20L99.92%2044.75%20L99.93%2046.51%20L99.92%2048.26Z%27%2F%3E%3C%2Fsvg%3E) center/calc(100% - 2px) calc(100% - 2px) no-repeat;mask-composite:exclude}", t.textContent += e + " .at-exp .at-t .at-cn{display:block;color:#111!important;font-weight:450!important}" + e + " .at-exp .at-t .at-cn + .at-role{margin-top:-16px!important}" + e + " .at-exp .at-t .at-role," + e + " .at-exp .at-t .at-role *{color:#4f4d4d!important;font-weight:400!important}" + e + " .at-exp .at-co{display:none}", 
            t.textContent += e + " > .at-exp{margin-bottom:120px!important}@media (max-width:768px){" + e + " > .at-exp{margin-bottom:72px!important}}", 
            t.textContent += "@media (min-width:769px){" + e + " > .at-exp," + e + " > .at-h{box-sizing:border-box!important;padding-left:192px!important}}", 
            t.textContent += "@media (min-width:769px){" + e + " > .at-rb," + e + " > .at-h{margin-left:calc((100% - min(800px,calc(325px + min(600px,50vw - 80px))))/2)!important}" + e + " > .at-h{width:min(800px,calc(325px + min(600px,50vw - 80px)))!important}}", 
            document.head.appendChild(t), document.addEventListener("at-ready", n), n();
          }(), e = 0, a = "main.page__about", (n = document.createElement("style")).textContent = a + " .at-cta{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:24px}" + a + " .at-split{display:inline-flex;border-radius:8px;overflow:hidden;background:#fff}" + a + " .at-btn{display:inline-flex!important;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 22px;font-family:inherit!important;font-size:16px!important;font-weight:500!important;line-height:1!important;text-decoration:none!important;border:0;border-bottom:0!important;cursor:pointer;transition-property:background-color,border-color,scale;transition-duration:150ms;transition-timing-function:ease-out;box-sizing:border-box;-webkit-tap-highlight-color:transparent}" + a + " .at-btn:active{scale:.96}" + a + " .at-mail{background:#fff!important;color:#111!important}" + a + " .at-copy{background:#fff;color:#111;padding:0 16px 0 14px;border-left:1px solid #e3e3e3!important}@media (hover:hover){" + a + " .at-mail:hover," + a + " .at-copy:hover{background:#ededed!important}" + a + " .at-ghost:hover{border-color:#fff!important}}" + a + " .at-ghost{color:#fff!important;background:transparent!important;border:1px solid rgba(255,255,255,.35)!important;border-radius:8px!important}" + a + " .at-btn:focus-visible{outline:2px solid #fff;outline-offset:3px}" + a + " .at-toast{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" + a + " .at-cta a::after," + a + " .at-cta a::before{content:none!important}" + a + " .at-cta .at-btn," + a + " .at-cta .at-btn *{font-size:16px!important;line-height:1!important;font-weight:500!important}" + a + " .at-cta a.at-mail," + a + " .at-cta a.at-mail *{color:#111!important}" + a + " .at-split.is-copied .at-copy{display:none!important}" + a + " .at-split.is-copied .at-mail{flex:1}" + a + " .at-split .at-mail svg{flex:none}" + a + ":not(#at-a):not(#at-b):not(#at-c) #block-3e90ae07b1dc80a7914cd72daadf67d1 .at-cta a.at-mail," + a + ":not(#at-a):not(#at-b):not(#at-c) #block-3e90ae07b1dc80a7914cd72daadf67d1 .at-cta a.at-mail *{color:#111!important;-webkit-text-fill-color:#111!important;opacity:1!important}" + a + ":not(#at-a):not(#at-b):not(#at-c) #block-3e90ae07b1dc80a7914cd72daadf67d1 .at-cta a.at-ghost{color:#fff!important}", 
          document.head.appendChild(n), function t() {
            var a = document.getElementById("block-3e90ae07b1dc80a7914cd72daadf67d1");
            if (a && a.querySelector("a")) {
              if (!a.dataset.atCta) {
                a.dataset.atCta = 1;
                var n = a.querySelector(".notion-semantic-string") || a, o = [].slice.call(a.querySelectorAll("a")), i = o.filter(function(t) {
                  return /mailto|@/.test(t.href + t.textContent);
                })[0], r = o.filter(function(t) {
                  return /linkedin/i.test(t.href);
                })[0];
                if (i && r) {
                  var p = 0 === i.href.indexOf("mailto:") ? decodeURIComponent(i.href.slice(7).split("?")[0]) : i.textContent.replace(/[^\w.@+-]/g, ""), l = r.href, c = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>', d = {
                    a: "If any of this resonates, let's talk.",
                    b: "Building something that matters? I'd love to hear about it.",
                    c: "Always happy to talk about design, AI or LEGO.",
                    home: "Building something? Tell me about it."
                  }, s = (/[?&]ct=(a|b|c|home)/.exec("") || [])[1] || "b", m = document.getElementById("block-61d218be0cf545b7a440f39a6dd5d5f3");
                  !function() {
                    var Wc = n.cloneNode(!0);
                    [].forEach.call(Wc.querySelectorAll("a"), function(x) {
                      x.remove();
                    });
                    var WT = Wc.textContent.replace(/\s+/g, " ").replace(/\s+([.,!?:;])/g, "$1").trim();
                    WT && (d.b = WT);
                  }(), n.innerHTML = "", n.appendChild(document.createTextNode(d[s]));
                  var u = document.createElement("span");
                  u.className = "at-cta", u.innerHTML = '<span class="at-split"><a class="at-btn at-mail" href="mailto:' + p + '">Email me</a><button type="button" class="at-btn at-copy" aria-label="Copy email address" title="Copy ' + p + '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button></span><a class="at-btn at-ghost" href="' + l + '" target="_blank" rel="noopener">LinkedIn \u2197</a><span class="at-toast" role="status" aria-live="polite"></span>', 
                  n.appendChild(u);
                  var f = u.querySelector(".at-copy"), h = u.querySelector(".at-toast"), x = u.querySelector(".at-split"), g = u.querySelector(".at-mail");
                  f.onclick = function() {
                    navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(p).then(b, y) : y();
                  };
                }
              }
            } else e++ < 200 && setTimeout(t, 50);
            function b() {
              x.classList.contains("is-copied") || (x.style.width = x.offsetWidth + "px", x.classList.add("is-copied"), 
              g.innerHTML = c + "<span>Copied</span>", h.textContent = "Email copied"), clearTimeout(f._t), 
              f._t = setTimeout(function() {
                x.classList.remove("is-copied"), g.textContent = "Email me", x.style.width = "", 
                h.textContent = "";
              }, 2e3);
            }
            function y() {
              var t = document.createElement("textarea");
              t.value = p, t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t), 
              t.select();
              try {
                document.execCommand("copy");
              } catch (t) {}
              t.remove(), b();
            }
          }();
        } catch (t) {
          console.error("about", t);
        }
        var e, a, n;
        document.dispatchEvent(new CustomEvent("at-ready"));
      }, 0) : setTimeout(function() {
        e(a + 1);
      }, 50);
    }
    t && !t.classList.contains("at-on") && ("complete" === document.readyState ? e(0) : addEventListener("load", function() {
      e(0);
    }, {
      once: !0
    }));
  }();
} catch (e) {}
