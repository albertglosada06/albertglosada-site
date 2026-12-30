/* Home page head scripts · albertglosada.com (home page only).
   Moved out of the Super HOME page head slot on 4 Dec 2026. Loaded by one <script src> (no defer, no async) in that slot,
   so each script still runs at the same moment as when it was inline. Each one is wrapped in try/catch so one failure
   does not stop the others (they used to be separate <script> tags). The Material Symbols <link> stays inline in Super.
   These scripts were already minified when they moved here; this file is the terser-beautified version. */

/* Home: metadata icons + NEW HOME polish (shipped 2 Dec 2026 from /home-test) */
/* LAYOUT POSITION (22 Dec 2026) */
window.__htFlat = function flat(e) {
  /* where e sits in the layout, without the transforms of the scroll reveals (transform or translate, 6-8px) or the hover shrink:
     measuring mid-animation gave a gap a few px off and the page moved seconds later (22 Dec 2026) */
  var r = e.getBoundingClientRect(), h = r.height, y = (r.top + r.bottom) / 2, p = e, c, m;
  for (; p && p !== document.documentElement; p = p.parentElement) {
    c = getComputedStyle(p); m = c.transform; y -= parseFloat(c.translate.split(" ")[1]) || 0; /* the closing lines move with "translate" */
    if (m && m !== "none") { m = new DOMMatrixReadOnly(m); y -= m.m42; if (p === e && m.m22 !== 1) h = e.offsetHeight; }
  }
  return { top: y - h / 2, bottom: y + h / 2 };
};

try {
  window.__NH = !0;

  window.__HTX = function() {
    if (window.__HTXc) return window.__HTXc;
    var r = {
      h: [],
      s: {}
    }, c = [].filter.call(document.querySelectorAll("article.notion-root .notion-callout"), function(e) {
      return /^\s*Home texts/i.test(e.textContent);
    })[0];
    if (!c) return r;
    c.style.setProperty("display", "none", "important");
    var X = document.createElement("div");
    X.innerHTML = c.innerHTML.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|h[1-6]|li)>/gi, "\n");
    X.textContent.split("\n").forEach(function(t) {
      t = t.replace(/\s+/g, " ").trim();
      var i;
      if (!t || /^Home texts/i.test(t)) return;
      if (t.indexOf(" | ") > 0) {
        var q = t.split(" | ");
        r.h.push([ q[0].trim(), q[1].trim() ]);
      } else if ((i = t.indexOf(": ")) > 0) r.s[t.slice(0, i).trim()] = t.slice(i + 2).trim();
    });
    return window.__HTXc = r;
  };

  !function() {
    if (window.__NH && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
      var t = document.createElement("style");
      t.textContent = "html:not(.ht-in) main.page__index article.notion-root,html:not(.ht-in) main.page__index .ht-bandbg{opacity:0!important}html:not(.ht-in):has(main.page__index)::after{content:'';--agl-size:clamp(32px,3vw,44px);position:fixed;left:50%;top:50%;width:var(--agl-size);height:var(--agl-size);margin:calc(var(--agl-size) / -2) 0 0 calc(var(--agl-size) / -2);background:var(--agl-wave) center/contain no-repeat;opacity:0;animation:agl-in .2s ease .4s forwards;pointer-events:none;z-index:50}", 
      document.head.appendChild(t), function f(n) {
        setTimeout(function() {
          var d = document.documentElement;
          if (d.classList.contains("ht-in")) return;
          if (document.querySelector("main.ht-ready") || n >= 4) d.classList.add("ht-in"); else f(n + 1);
        }, n ? 1e3 : 2500);
      }(0);
    }
  }();
} catch (e) {}

try {
  !function() {
    if (!window.__NH) return;
    var t = 0;
    function e(t) {
      return [ t ].concat([].slice.call(t.querySelectorAll("*")));
    }
    function o(t, e) {
      for (var o in e) t.style.setProperty(o, e[o], "important");
    }
    function n(t) {
      var e = document.createElement("style");
      e.textContent = t, document.head.appendChild(e);
    }
    var a = "main.page__index :is(.ht-sec,.ht-sw):not(#ht-a):not(#ht-b):not(#ht-c)";
    n(a + "," + a + " *{font-size:44px!important;line-height:50px!important;font-weight:450!important;letter-spacing:-.03em!important;color:#111!important;text-transform:none!important}" + a + "{border-top:0!important;padding-top:0!important}@media (max-width:768px){" + a + "," + a + " *{font-size:32px!important;line-height:38px!important}}");
    var i = "main.page__index:not(#ht-a):not(#ht-b):not(#ht-c)", r = i + " .notion-collection-gallery:not(.notion-callout *) .notion-collection-card__property:not(.notion-property__title)";
    n(r + "," + r + " *{font-size:16px!important;line-height:26px!important;letter-spacing:0!important;font-weight:400!important;font-feature-settings:normal!important;font-variant-numeric:normal!important}" + i + " .notion-collection-card__property.ht-scope ~ .notion-collection-card__property:not(.notion-property__title){margin-top:-6px!important}" + i + " :is(#block-3be53098a03d47b7bfe495605a39dfd5,#block-3e80ae07b1dc8051a52ecdd235ab61a9,.notion-property__title,.ht-sec,.ht-sw)," + i + " :is(#block-3be53098a03d47b7bfe495605a39dfd5,#block-3e80ae07b1dc8051a52ecdd235ab61a9,.notion-property__title,.ht-sec,.ht-sw) *{text-wrap:balance!important}" + i + " :is(#block-3eb0ae07b1dc805b946ad21f7a6e3878,#block-4240ae07b1dc81ec8e75e841b8c6245b,.ht-rb-t,.notion-collection-card__property,.ht-rh)," + i + " :is(#block-3eb0ae07b1dc805b946ad21f7a6e3878,#block-4240ae07b1dc81ec8e75e841b8c6245b,.ht-rb-t,.notion-collection-card__property,.ht-rh) *{text-wrap:pretty!important}");
    var c = i + " #block-3be53098a03d47b7bfe495605a39dfd5";
    n(c + "," + c + " *{font-size:44px!important;line-height:50px!important;letter-spacing:-.03em!important}@media (max-width:768px){" + c + "," + c + " *{font-size:32px!important;line-height:38px!important}}" + c + ":not(.ht-split-ok){visibility:hidden!important}" + i + " #block-3eb0ae07b1dc805b946ad21f7a6e3878{display:none!important}"), 
    new MutationObserver(function(t) {
      t.forEach(function(t) {
        [].forEach.call(t.addedNodes, function(t) {
          1 === t.nodeType && [].concat(t.classList && t.classList.contains("ht-sw") ? [ t ] : [], [].slice.call(t.querySelectorAll ? t.querySelectorAll(".ht-sw") : [])).forEach(function(t) {
            [ "font-size", "line-height", "letter-spacing", "font-weight", "color", "font-family" ].forEach(function(e) {
              t.style.removeProperty(e);
            });
          });
        });
      });
    }).observe(document.documentElement, {
      childList: !0,
      subtree: !0
    }), function a() {
      var i = document.querySelector("main.ht-ready");
      if (i) {
        var r = matchMedia("(max-width:768px)").matches, c = "main.page__index:not(#ht-a):not(#ht-b)", l = document.getElementById("block-3be53098a03d47b7bfe495605a39dfd5"), p = l && (l.querySelector(".notion-semantic-string") || l);
        if (p) {
          var T = l.dataset.src;
          if (!T) {
            var X = document.createElement("div");
            X.innerHTML = p.innerHTML.replace(/<br\s*\/?>/gi, "\n");
            T = X.textContent;
            l.dataset.src = T;
          }
          var K = T.indexOf("\n");
          p.textContent = "";
          var s = document.createElement("span"), d = document.createElement("span");
          s.textContent = (K < 0 ? T : T.slice(0, K)).trim(), o(s, {
            color: "#111"
          }), d.textContent = K < 0 ? "" : T.slice(K + 1).replace(/\s*\n\s*/g, " ").trim(), 
          o(d, {
            color: "var(--soft,#8c8c8c)",
            display: "block"
          }), p.appendChild(s), p.appendChild(d), l.classList.add("ht-split-ok"), e(l).forEach(function(t) {
            // Size comes from the stylesheet above (44/50, 32/38 up to 768px), so it follows window resizes.
            o(t, {
              "letter-spacing": "-.03em"
            });
          });
        }
        var f = document.getElementById("block-3eb0ae07b1dc805b946ad21f7a6e3878");
        f && o(f, {
          display: "none"
        }), [].forEach.call(i.querySelectorAll("#block-3be53098a03d47b7bfe495605a39dfd5,#block-3e80ae07b1dc8051a52ecdd235ab61a9,.notion-collection-gallery .notion-property__title"), function(t) {
          e(t).forEach(function(t) {
            o(t, {
              "font-weight": "450"
            });
          });
        }), n("@media (min-width:769px){" + c + " .ht-snips .ht-sn{height:min(calc(var(--ht-sw) * 11 / 16),calc(100svh - 140px))!important}}");
        var u = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M11.5121 13.6625C11.3538 13.6209 11.1996 13.5584 11.0496 13.475L2.59961 8.87502C2.41628 8.77502 2.28711 8.65002 2.21211 8.50002C2.13711 8.35002 2.09961 8.18336 2.09961 8.00002C2.09961 7.81669 2.13711 7.65002 2.21211 7.50002C2.28711 7.35002 2.41628 7.22502 2.59961 7.12502L11.0496 2.52502C11.1996 2.44169 11.3538 2.37919 11.5121 2.33752C11.6704 2.29586 11.8329 2.27502 11.9996 2.27502C12.1663 2.27502 12.3288 2.29586 12.4871 2.33752C12.6454 2.37919 12.7996 2.44169 12.9496 2.52502L21.3996 7.12502C21.5829 7.22502 21.7121 7.35002 21.7871 7.50002C21.8621 7.65002 21.8996 7.81669 21.8996 8.00002C21.8996 8.18336 21.8621 8.35002 21.7871 8.50002C21.7121 8.65002 21.5829 8.77502 21.3996 8.87502L12.9496 13.475C12.7996 13.5584 12.6454 13.6209 12.4871 13.6625C12.3288 13.7042 12.1663 13.725 11.9996 13.725C11.8329 13.725 11.6704 13.7042 11.5121 13.6625ZM11.9996 11.725L18.8246 8.00002L11.9996 4.27502L5.17461 8.00002L11.9996 11.725ZM11.9996 15.725L19.8496 11.45C19.8829 11.4334 20.0413 11.3917 20.3246 11.325C20.6079 11.325 20.8454 11.4209 21.0371 11.6125C21.2288 11.8042 21.3246 12.0417 21.3246 12.325C21.3246 12.5084 21.2829 12.675 21.1996 12.825C21.1163 12.975 20.9829 13.1 20.7996 13.2L12.9496 17.475C12.7996 17.5584 12.6454 17.6209 12.4871 17.6625C12.3288 17.7042 12.1663 17.725 11.9996 17.725C11.8329 17.725 11.6704 17.7042 11.5121 17.6625C11.3538 17.6209 11.1996 17.5584 11.0496 17.475L3.19961 13.2C3.01628 13.1 2.88294 12.975 2.79961 12.825C2.71628 12.675 2.67461 12.5084 2.67461 12.325C2.67461 12.0417 2.77044 11.8042 2.96211 11.6125C3.15378 11.4209 3.39128 11.325 3.67461 11.325C3.75794 11.325 3.83711 11.3375 3.91211 11.3625C3.98711 11.3875 4.06628 11.4167 4.14961 11.45L11.9996 15.725ZM11.9996 19.725L19.8496 15.45C19.8829 15.4334 20.0413 15.3917 20.3246 15.325C20.6079 15.325 20.8454 15.4209 21.0371 15.6125C21.2288 15.8042 21.3246 16.0417 21.3246 16.325C21.3246 16.5084 21.2829 16.675 21.1996 16.825C21.1163 16.975 20.9829 17.1 20.7996 17.2L12.9496 21.475C12.7996 21.5584 12.6454 21.6209 12.4871 21.6625C12.3288 21.7042 12.1663 21.725 11.9996 21.725C11.8329 21.725 11.6704 21.7042 11.5121 21.6625C11.3538 21.6209 11.1996 21.5584 11.0496 21.475L3.19961 17.2C3.01628 17.1 2.88294 16.975 2.79961 16.825C2.71628 16.675 2.67461 16.5084 2.67461 16.325C2.67461 16.0417 2.77044 15.8042 2.96211 15.6125C3.15378 15.4209 3.39128 15.325 3.67461 15.325C3.75794 15.325 3.83711 15.3375 3.91211 15.3625C3.98711 15.3875 4.06628 15.4167 4.14961 15.45L11.9996 19.725Z'/%3E%3C/svg%3E";
        n(c + " .notion-collection-gallery:not(.notion-callout *) .notion-collection-card .notion-collection-card__property.ht-scope::before" + '{content:""!important;font-size:0!important;background-color:var(--muted,#6b6b6b)!important;-webkit-mask:url("' + (u = u.replace("M11.9996 11.725L18.8246 8.00002L11.9996 4.27502L5.17461 8.00002L11.9996 11.725Z", "")) + '") center/22px 22px no-repeat!important;mask:url("' + u + '") center/22px 22px no-repeat!important}');
        var b = "main.page__index :is(.ht-sec,.ht-sw):not(#ht-a):not(#ht-b):not(#ht-c)";
        n(b + "," + b + " *{font-size:44px!important;line-height:50px!important;font-weight:450!important;letter-spacing:-.03em!important;color:#111!important;text-transform:none!important}" + b + "{border-top:0!important;padding-top:0!important}@media (max-width:768px){" + b + "," + b + " *{font-size:32px!important;line-height:38px!important}}"), 
        n("@media (prefers-reduced-motion:reduce){main.super-content.page__index:not(#ht-a):not(#ht-b) #block-3e80ae07b1dc8051a52ecdd235ab61a9 .portfolio-make-lines > span,main.super-content.page__index:not(#ht-a):not(#ht-b) #block-3e80ae07b1dc8051a52ecdd235ab61a9 .portfolio-make-lines > span *{color:var(--ink,#111)!important;transition:none!important}}"), 
        n("@media (hover:none){" + c + " :is(.ht-mail,.ht-copy):hover{background:#fff!important}" + c + " .ht-ctl button:hover{background:#fff!important}" + c + " .ht-ghost:hover{border-color:rgba(255,255,255,.35)!important}}"), 
        n("@media (forced-colors:active){" + c + " .notion-root .notion-collection-gallery:not(.notion-callout *) > .notion-collection-card," + c + " .ht-snips .ht-sn," + c + " .ht-ctl button{border:1px solid CanvasText!important}}"), 
        n("@media (max-width:768px){" + c + " .ht-snips .ht-sn{width:calc(100vw - 56px)!important}}"), 
        [ 300, 1e3, 2500 ].forEach(function(t) {
          setTimeout(C, t);
        }), setTimeout(function() {
          /* 7 Dec 2026: cards and Snippets get a soft shadow plus a 1px 10% black line in multiply (.ht-cardborder / ::after, drawn over images and the card loops); buttons keep the ring. The card ::after "View" pill is replaced by the pointer pill (POINTER VIEW PILL block). Phones: no 650px minimum card height (site style). */
          var t = "0 0 0 1px rgba(0,0,0,.06),0 1px 2px -1px rgba(0,0,0,.06),0 2px 4px 0 rgba(0,0,0,.04)", sh = "var(--shadow-rest,0 1px 2px -1px rgba(0,0,0,.06),0 2px 4px 0 rgba(0,0,0,.04))", ln = "1px solid rgba(0,0,0,.1)!important;mix-blend-mode:multiply!important;border-radius:12px!important;pointer-events:none!important;z-index:6!important;position:absolute!important;inset:0!important;margin:0!important;padding:0!important", e = c + " .notion-root .notion-collection-gallery:not(.notion-callout *) > .notion-collection-card";
          [].forEach.call(i.querySelectorAll(".ht-snips .ht-sn"), function(e) {
            o(e, {
              "box-shadow": sh
            });
          }), n(c + " .ht-snips .ht-sn{box-shadow:" + sh + "!important}" + c + " .ht-snips .ht-sn::after{display:block!important;content:''!important;border:" + ln + "}" + c + " .ht-snips .ht-ctl button{border:0!important;box-shadow:" + t + "!important}@media (hover:hover){" + c + " .ht-snips .ht-ctl button:hover{box-shadow:0 0 0 1px rgba(0,0,0,.08),0 1px 2px -1px rgba(0,0,0,.08),0 2px 4px 0 rgba(0,0,0,.06)!important}}" + e + "{border:0!important;outline:0!important;box-shadow:" + sh + "!important}" + e + " > .ht-cardborder{display:block!important;border:" + ln + "}" + e + "::before," + e + "::after{display:none!important}" + e + " :is(.notion-collection-card__content,.notion-collection-card__cover){border:0!important}@media (max-width:768px){" + e + "{min-height:0!important}}");
        }, 600);
        var g = function() {
          var t = i.querySelector("#block-3e80ae07b1dc8051a52ecdd235ab61a9 .portfolio-make-lines"), e = i.querySelector("#block-3e80ae07b1dc8051a52ecdd235ab61a9 > strong.portfolio-footer-text"), n = document.getElementById("block-2ef54b4fc1a74555b9e10a2a175461f3");
          if (t && e && n) {
            var a = matchMedia("(max-width:768px)").matches, r = getComputedStyle(e), c = getComputedStyle(n), l = parseFloat(r.paddingTop) || 0, p = parseFloat(c.paddingBottom) || 0, s = __htFlat(t).bottom, d = __htFlat(e).top + l, m = __htFlat(n).bottom - p, h = d - l - s, f = document.querySelector(".super-navbar,header nav,nav"), u = f ? Math.min(f.getBoundingClientRect().height, 120) : 64, b = i.querySelector(".site-footer"), g = b ? b.getBoundingClientRect().height : 96, x = Math.min((a ? .7 : .85) * ((window.__htV || (window.__htV = function() {
              var d = document.createElement("div");
              d.style.cssText = "position:fixed;top:0;left:0;width:1px;height:100svh;visibility:hidden;pointer-events:none";
              document.body.appendChild(d);
              var v = d.offsetHeight || innerHeight;
              d.remove();
              return v;
            }())) - u), 760) - (m - d) - g, y = Math.round(Math.max(a ? 80 : 120, (x + g) / 2)), C = Math.round(Math.max(a ? 48 : 64, x - y));
            o(e, {
              "padding-top": Math.max(0, y - h) + "px"
            }), o(n, {
              "padding-bottom": C + "px"
            });
          }
        };
        window.__htW = innerWidth, [ 300, 1e3, 2500 ].forEach(function(t) {
          setTimeout(g, t);
        }), addEventListener("resize", function() {
          innerWidth !== window.__htW && (window.__htW = innerWidth, window.__htV = 0, clearTimeout(g.t), 
          g.t = setTimeout(g, 150));
        });
        var x = "main.page__index:not(#ht-a):not(#ht-b):not(#ht-c) #block-3e80ae07b1dc8051a52ecdd235ab61a9 > strong.portfolio-footer-text", y = "main.page__index:not(#ht-a):not(#ht-b):not(#ht-c) #block-2ef54b4fc1a74555b9e10a2a175461f3";
        n("@media (min-width:769px){" + x + "{display:block!important;width:100%!important;max-width:none!important;margin-left:0!important;margin-right:0!important;text-align:center!important;text-wrap:balance!important}" + x + " *{text-align:center!important}" + y + "," + y + " *{text-align:center!important;text-wrap:balance}" + y + "{margin-left:0!important;margin-right:0!important;width:100%!important;max-width:none!important}" + y + " .ht-cta{justify-content:center!important}"), 
        setTimeout(function() {
          var t = document.documentElement;
          if (!t.classList.contains("ht-in")) {
            var e = matchMedia("(prefers-reduced-motion:reduce)").matches, n = [].slice.call(i.querySelectorAll("article.notion-root > *, .ht-sw, .ht-rh, .notion-collection-gallery > .notion-collection-card")).filter(function(t) {
              var e = t.getBoundingClientRect();
              return e.height > 4 && e.top < innerHeight + 200 && e.bottom > 0 && "none" !== getComputedStyle(t).display && (t.textContent.trim() || t.querySelector("img,svg,video") || t.classList.contains("ht-bandbg"));
            });
            var W = n.filter(function(t) {
              return n.some(function(e) {
                return e !== t && t.contains(e);
              });
            });
            (n = n.filter(function(t) {
              return W.indexOf(t) < 0;
            })).sort(function(t, e) {
              var o = t.getBoundingClientRect(), n = e.getBoundingClientRect();
              return Math.abs(o.top - n.top) < 16 ? o.left - n.left : o.top - n.top;
            }), e ? t.classList.add("ht-in") : (W.forEach(function(t) {
              o(t, {
                opacity: "0",
                transition: "none"
              });
            }), n.forEach(function(t) {
              t.dataset.htRv && (t.dataset.htRv = "e"), o(t, {
                opacity: "0",
                filter: "blur(4px)",
                transform: "none",
                transition: "none"
              });
            }), t.classList.add("ht-in"), requestAnimationFrame(function() {
              requestAnimationFrame(function() {
                W.forEach(function(w) {
                  var k = 0;
                  n.some(function(x, i) {
                    return w.contains(x) && (k = i, !0);
                  });
                  var dl = 100 * Math.min(k, 7);
                  o(w, {
                    transition: "opacity 300ms ease-out " + dl + "ms",
                    opacity: "1"
                  }), setTimeout(function() {
                    // What the entrance has shown stays shown. It reaches 200px below the window, where the scroll reveal had already hidden things
                    // (.reveal-blur): without this they faded out again, in sight under the floating bar of Safari on iPhone.
                    w.classList.contains("reveal-blur") && w.classList.add("is-visible");
                    [ "opacity", "transition" ].forEach(function(p) {
                      w.style.removeProperty(p);
                    });
                  }, dl + 400);
                }), n.forEach(function(t, e) {
                  var n = 100 * Math.min(e, 7);
                  o(t, {
                    transition: "opacity 300ms ease-out " + n + "ms,filter 300ms ease-out " + n + "ms,transform 300ms ease-out " + n + "ms",
                    opacity: "1",
                    filter: "blur(0)",
                    transform: "translateY(0)"
                  }), setTimeout(function() {
                    t.classList.contains("reveal-blur") && t.classList.add("is-visible");
                    [ "opacity", "filter", "transform", "transition" ].forEach(function(e) {
                      t.style.removeProperty(e);
                    });
                  }, n + 400);
                });
              });
            }));
          }
        }, 350), n('main.page__index [data-ht-rv="v"]:not([style*="filter"]){filter:none!important;will-change:auto!important}main.page__index .reveal-blur.is-visible{will-change:auto!important}'), 
        function() {
          var t = !1, e = matchMedia("(prefers-reduced-motion:reduce)").matches, n = "blur(10px)", a = "translateY(6px)", r = 700, c = "cubic-bezier(.22,1,.36,1)", l = [], p = 0;
          function s(t) {
            t.dataset.htRv || (t.dataset.htRv = "h", e || o(t, {
              opacity: "0",
              filter: n,
              transform: a,
              transition: "none"
            }));
          }
          function d(n) {
            n.classList && n.classList.contains("reveal-blur") && (n.classList.contains("is-visible") ? function(n) {
              if (!document.documentElement.classList.contains("ht-in")) return void setTimeout(function() {
                d(n);
              }, 120);
              "h" === n.dataset.htRv && (n.dataset.htRv = "v", e || (l.push(n), p || (p = setTimeout(function() {
                p = 0, l.sort(function(t, e) {
                  return t.getBoundingClientRect().top - e.getBoundingClientRect().top || t.getBoundingClientRect().left - e.getBoundingClientRect().left;
                }), l.forEach(function(e, n, K) {
                  K = l.filter(function(x) {
                    return !(x.classList.contains("ht-rb-t") && l.indexOf(x.previousElementSibling) >= 0);
                  });
                  n = K.indexOf(K.indexOf(e) < 0 ? e.previousElementSibling : e);
                  var a = t ? 0 : 100 * Math.min(n, 4);
                  o(e, {
                    transition: "opacity " + r + "ms " + c + " " + a + "ms,filter " + r + "ms " + c + " " + a + "ms,transform " + r + "ms " + c + " " + a + "ms"
                  }), requestAnimationFrame(function() {
                    o(e, {
                      opacity: "1",
                      filter: "blur(0)",
                      transform: "translateY(0)"
                    });
                  }), setTimeout(function() {
                    [ "opacity", "filter", "transform", "transition" ].forEach(function(t) {
                      e.style.removeProperty(t);
                    });
                  }, r + a + 100);
                }), l = [];
              }, 40))));
            }(n) : s(n));
          }
          [].forEach.call(i.querySelectorAll(".reveal-blur:not(.is-visible)"), s), new MutationObserver(function(t) {
            t.forEach(function(t) {
              "attributes" === t.type ? d(t.target) : [].forEach.call(t.addedNodes, function(t) {
                t.querySelectorAll && (d(t), [].forEach.call(t.querySelectorAll(".reveal-blur"), d));
              });
            });
          }).observe(i, {
            subtree: !0,
            childList: !0,
            attributes: !0,
            attributeFilter: [ "class" ]
          });
        }();
      } else t++ < 100 && setTimeout(a, 100);
      function C() {
        [].forEach.call(i.querySelectorAll(".ht-rh, .ht-rh *, .ht-snips *, .ht-rh-s *"), function(t) {
          "rgb(115, 115, 115)" === getComputedStyle(t).color && o(t, {
            color: "var(--muted,#6b6b6b)"
          });
        });
        for (var t, n = document.createTreeWalker(i, NodeFilter.SHOW_TEXT); t = n.nextNode(); ) /0\s*\u2192\s*1/.test(t.nodeValue) && !/0\xa0\u2192\xa01/.test(t.nodeValue) && (t.nodeValue = t.nodeValue.replace(/0\s*\u2192\s*1/g, "0\xa0\u2192\xa01"));
        function a(t, n) {
          [].forEach.call(i.querySelectorAll(t), function(t) {
            e(t).forEach(function(t) {
              o(t, {
                "text-wrap-style": n
              });
            });
          });
        }
        [].forEach.call(i.querySelectorAll(".ht-scope"), function(t) {
          var e = t.closest(".notion-collection-card"), n = e && e.querySelectorAll(".notion-collection-card__property")[3];
          n && n !== t && o(n, {
            "margin-top": "-6px"
          });
        }), [].forEach.call(i.querySelectorAll(".notion-collection-gallery:not(.notion-callout *) .notion-collection-card__property:not(.notion-property__title)"), function(t) {
          e(t).forEach(function(t) {
            o(t, {
              "font-size": "16px",
              "line-height": "26px",
              "letter-spacing": "0",
              "font-weight": "400",
              "font-feature-settings": "normal",
              "font-variant-numeric": "normal"
            });
          });
        }), [].forEach.call(i.querySelectorAll(".ht-sec,.ht-sw"), function(t) {
          e(t).forEach(function(t) {
            // No inline size: the stylesheet rule for .ht-sec/.ht-sw switches 44/50 to 32/38 at 768px, also on resize.
            o(t, {
              "font-weight": "450",
              "letter-spacing": "-.03em",
              color: "#111",
              "text-transform": "none"
            });
          }), o(t, {
            "border-top": "0",
            "padding-top": "0"
          });
          var n = t.classList.contains("ht-sw") && parseFloat(getComputedStyle(t.parentElement).rowGap) || 0;
          o(t, {
            "margin-bottom": (r ? 28 : 40) - n + "px"
          });
        }), a("#block-3be53098a03d47b7bfe495605a39dfd5,#block-3e80ae07b1dc8051a52ecdd235ab61a9,.notion-property__title,.ht-sec,.ht-sw", "balance"), 
        a("#block-3eb0ae07b1dc805b946ad21f7a6e3878,#block-4240ae07b1dc81ec8e75e841b8c6245b,.ht-rb-t,.notion-collection-card__property,.ht-rh", "pretty");
        var c = ("?raw=1&scope=1&hl=split&shadow=skill&lead=1".match(/[?&]rh=(a|b|0)/) || [])[1] || "b";
        "0" === c && (c = null), c && !r && [].forEach.call(i.querySelectorAll(".ht-rh:not(.ht-rh-s)"), function(t) {
          var e = t.querySelector(".ht-rh-a"), n = t.querySelector(".ht-rh-b");
          if (e && n && !t.dataset.rh) {
            if (t.dataset.rh = 1, "b" === c) {
              var a = e.textContent.split(" \xb7 ");
              if (2 === a.length) {
                var i = n.textContent;
                e.textContent = a[0];
                var r = document.createElement("span");
                r.textContent = " \xb7 " + i, o(r, {
                  color: "var(--muted,#6b6b6b)",
                  "font-weight": "400"
                }), e.appendChild(r), n.textContent = a[1];
              }
            }
            o(e.parentElement, {
              display: "flex",
              "align-items": "baseline",
              "justify-content": "space-between",
              gap: "24px",
              flex: "1 1 auto",
              "min-width": "0"
            }), o(n, {
              "text-align": "right",
              "white-space": "nowrap"
            });
          }
        });
      }
    }();
  }();
} catch (e) {}

/* NEW HOME (shipped 2 Dec 2026 from /home-test): layout, copy and polish on top of the Notion home. */
try {
  !function() {
    if (!window.__NH) return;
    if (!window.__ht) {
      window.__ht = 1;
      var t = "?raw=1&scope=1&hl=split&shadow=skill&lead=1", e = document.querySelector("main.super-content");
      window.HTICONS = {
        Docplanner_favicon: "https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@c1351c111775558d84961b26ba1b086078f0681f/img/logos/docplanner.webp",
        Cabify_favicon: "https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@c1351c111775558d84961b26ba1b086078f0681f/img/logos/cabify.webp"
      }, "complete" === document.readyState ? W(0) : addEventListener("load", function() {
        W(0);
      }, {
        once: !0
      });
    }
    function W(k) {
      var a = document.querySelector("article.notion-root");
      a && Object.keys(a).some(function(x) {
        return 0 === x.indexOf("__reactFiber");
      }) || k > 80 ? setTimeout(s, 0) : setTimeout(function() {
        W(k + 1);
      }, 50);
    }
    function n(t, e) {
      return (e || document).querySelector(t);
    }
    function i(t, e) {
      return [].slice.call((e || document).querySelectorAll(t));
    }
    function o(t) {
      return t && (t.querySelector(".notion-text__content") || t);
    }
    function a(t) {
      return document.createTextNode(t);
    }
    function r(t) {
      var e = n(".notion-property__title", t);
      return e ? e.textContent : "";
    }
    function p() {
      var t = document.getElementById("block-18b4d7c81f4947f89b58ae2380662954"), e = document.getElementById("block-1bffe53b9cdc4a09982a55cad433dc09") || n("article.notion-root .notion-collection");
      if (t && e) {
        var o = innerWidth < 769;
        e.style.marginTop = (o ? 88 : 144) + "px", e.style.marginBottom = (o ? 32 : 48) + "px";
        var a = o ? 48 : 80, p = n(".notion-collection-gallery", e) || e;
        if (function(t) {
          if (n(".ht-rh", t)) return;
          var e = i(":scope > .notion-collection-card", t);
          function o(t, e, i) {
            var o = document.createElement("div");
            o.className = "ht-rh", o.innerHTML = '<img alt="" hidden><div><p class="ht-rh-a"></p><p class="ht-rh-b"></p></div>', 
            n(".ht-rh-a", o).textContent = e, n(".ht-rh-b", o).textContent = i;
            var a = n("img", o);
            return window.HTICONS && HTICONS[t] && (a.src = HTICONS[t], a.hidden = !1), o;
          }
          e[0] && t.insertBefore(o("Docplanner_favicon", (__HTX().h[0] || [])[0] || "Docplanner \xb7 2024 \u2013 Present", (__HTX().h[0] || [])[1] || "Staff Product Designer"), e[0]);
          var a = e.filter(function(t) {
            return /Super App|Hubs|Make your Offer/.test(r(t));
          })[0];
          a && t.insertBefore(o("Cabify_favicon", (__HTX().h[1] || [])[0] || "Cabify \xb7 2021 \u2013 2024", (__HTX().h[1] || [])[1] || "Senior Product Designer"), a);
          e.forEach(function(t) {
            i(".notion-property:not(.notion-property__title)", t).forEach(function(t) {
              [ t ].concat(i("*", t)).forEach(function(t) {
                t.style.setProperty("font-size", "16px", "important"), t.style.setProperty("line-height", "26px", "important"), 
                t.style.setProperty("letter-spacing", "0", "important");
              });
            });
          }), e.forEach(function(t) {
            i(".notion-collection-card__property:is(:nth-child(4),:nth-child(5))", t).forEach(function(t) {
              [ t ].concat(i("*", t)).forEach(function(t) {
                t.style.setProperty("font-size", "18px", "important"), t.style.setProperty("line-height", "26px", "important");
              });
            });
          });
          var p = null, c = 0;
          e[0] && i("p,div,span", e[0]).forEach(function(t) {
            if (!t.children.length) {
              var e = t.textContent.trim().length;
              e > c && (c = e, p = t);
            }
          });
          var l = getComputedStyle(t), s = parseFloat(l.rowGap) || 0;
          i(".ht-rh").forEach(function(t) {
            p && n(".ht-rh-b", t).style.setProperty("color", getComputedStyle(p).color, "important");
          }), i(".ht-rh", t).forEach(function(t) {
            var e = innerWidth < 769 ? 20 : 16;
            s > e && t.style.setProperty("margin-bottom", e - s + "px", "important");
          });
          /* Card scope line: the "Scope" text property of each case in the Content Database. The home gallery view shows
             it in the last slot; Super gives it the class property-6557753d (made from the Notion property id, so it stays
             the same while the property exists). Fallback: the last text property. A card whose scope is empty hides it.
             Legacy: a card still showing the old "Role" text takes its scope from "Card name: scope" lines of the hidden
             Home texts callout, if any are left there. */
          var d = __HTX().s, R = /^\s*(Staff|Senior|Lead|Principal)?\s*Product Designer\s*$/i;
          e.forEach(function(t) {
            var a = i(".notion-collection-card__property.notion-property__text", t), e = n(".property-6557753d", t) || a.length > 2 && a[a.length - 1], c = r(t), l = null;
            if (e) {
              if (!e.classList.contains("ht-scope") && R.test(e.textContent)) Object.keys(d).forEach(function(t) {
                c.indexOf(t) >= 0 && (l = d[t]);
              }), l && ((i("*", e).filter(function(t) {
                return !t.children.length && t.textContent.trim();
              })[0] || e).textContent = l); else l = e.textContent.trim();
              if (l) {
                e.classList.add("ht-scope"), [ e ].concat(i("*", e)).forEach(function(t) {
                  t.style.setProperty("font-size", "16px", "important"), t.style.setProperty("font-weight", "400", "important"), 
                  t.style.setProperty("color", "var(--muted,#6b6b6b)", "important");
                }), e.style.setProperty("order", "3", "important"), e.style.setProperty("margin-top", "auto", "important");
                var o = i(".notion-collection-card__property", t)[3];
                o && o !== e && (o.style.setProperty("order", "4", "important"), o.style.setProperty("margin-top", "2px", "important"));
              } else e.style.setProperty("display", "none", "important");
            }
          });
          var m = n(".super-navbar") || n("header"), f = m ? Math.max(0, Math.floor(m.getBoundingClientRect().bottom)) : 0;
          i(".ht-rh").forEach(function(t) {
            t.style.setProperty("top", f + "px", "important");
          });
        }(p), !n(".ht-sw", p)) {
          var c = i("article.notion-root h1, article.notion-root h2, article.notion-root h3").filter(function(t) {
            return /^What I bring/i.test(t.textContent.trim());
          })[0], l = document.createElement("h2");
          l.className = "ht-sw", l.textContent = ((document.getElementById("block-18b4d7c81f4947f89b58ae2380662954") || {}).textContent || "").trim() || "Selected work";
          var s = c && (n("*", c) && n("*", c).textContent.trim() ? n("*", c) : c);
          if (s) {
            var d = getComputedStyle(s);
            [ "font-family", "font-size", "font-weight", "line-height", "letter-spacing", "color" ].forEach(function(t) {
              l.style.setProperty(t, d.getPropertyValue(t), "important");
            });
          }
          var h = parseFloat(getComputedStyle(p).rowGap) || 0;
          l.style.setProperty("padding", "0", "important"), l.style.setProperty("margin", "0 0 " + ((o ? 24 : 32) - h) + "px 0", "important"), 
          p.insertBefore(l, n(":scope > .ht-rh", p) || p.firstChild);
        }
        i(":scope > .notion-collection-card", p).forEach(function(t) {
          if (!n(":scope > .ht-cardborder", t)) {
            var e = document.createElement("span");
            e.className = "ht-cardborder", e.setAttribute("aria-hidden", "true"), t.appendChild(e);
          }
        }), function(t, e, i) {
          var o = n("article.notion-root");
          if (o) {
            o.style.position = "relative", o.style.isolation = "isolate";
            var a = document.createElement("div");
            a.className = "ht-bandbg " + t, a.setAttribute("aria-hidden", "true"), o.appendChild(a), 
            r(), window.ResizeObserver && new ResizeObserver(r).observe(o), addEventListener("resize", r), 
            addEventListener("load", r), [ 300, 1e3, 2500 ].forEach(function(t) {
              setTimeout(r, t);
            });
          }
          function r() {
            var t = o.getBoundingClientRect(), n = e(t), r = i(t);
            a.style.top = n + "px", a.style.height = Math.max(0, r - n) + "px";
          }
        }("ht-caseband", function(t) {
          return p.getBoundingClientRect().top - t.top - a;
        }, function(t) {
          return (n(".ht-snips") || p).getBoundingClientRect().bottom - t.top + a;
        });
      }
    }
    function c() {
      var e = n("article.notion-root .notion-callout.bg-orange-light"), o = n(".notion-root .notion-collection-gallery:not(.notion-callout *)");
      if (e && o && !n(".ht-snips")) {
        var a = i(".notion-collection-card", e);
        if (a.length) {
          for (var r = e.previousElementSibling, p = []; r && !/^Snippets/i.test(r.textContent.trim()); ) p.push(r), 
          r = r.previousElementSibling;
          var c = "Snippets", l = "";
          r && (c = r.textContent.trim(), p.forEach(function(t) {
            !l && t.textContent.trim() && (l = t.textContent.trim());
          }), p.push(r)), p.concat([ e ]).forEach(function(t) {
            t.style.setProperty("display", "none", "important");
          });
          var s = document.createElement("div");
          s.className = "ht-snips", s.dataset.a = c, s.dataset.b = l;
          s.innerHTML = '<div class="ht-sn-wrap"><div class="ht-sn-track" tabindex="0" aria-label="Snippets"></div></div><div class="ht-ctl"><button type="button" class="ht-prev" aria-label="Previous snippet">\u2190</button><button type="button" class="ht-next" aria-label="Next snippet">\u2192</button><span class="ht-bar"><i></i></span><button type="button" class="ht-pause" aria-label="Pause autoplay">Pause</button></div>';
          var d = n(".ht-sn-track", s);
          a.forEach(function(t) {
            t.classList.add("ht-sn"), d.appendChild(t);
          }), [ "click", "auxclick", "dblclick" ].forEach(function(t) {
            addEventListener(t, function(t) {
              t.target && t.target.closest && t.target.closest(".ht-sn-track .ht-sn") && (t.preventDefault(), 
              t.stopImmediatePropagation());
            }, !0);
          }), i("a", d).forEach(function(t) {
            t.removeAttribute("href"), t.removeAttribute("target"), t.setAttribute("tabindex", "-1");
          }), a.forEach(function(t) {
            "A" === t.tagName && (t.removeAttribute("href"), t.removeAttribute("target")), t.removeAttribute("role"), 
            t.setAttribute("tabindex", "-1");
          });
          var h = null;
          d.addEventListener("dragstart", function(t) {
            t.preventDefault();
          }), d.addEventListener("pointerdown", function(t) {
            "mouse" === t.pointerType && 0 === t.button && (h = {
              x: t.clientX,
              l: d.scrollLeft,
              m: !1
            }, d.style.scrollSnapType = "none", d.style.cursor = "grabbing");
          }), addEventListener("pointermove", function(t) {
            if (h) {
              var e = t.clientX - h.x;
              Math.abs(e) > 4 && (h.m = !0), d.scrollLeft = h.l - e;
            }
          }), addEventListener("pointerup", function(t) {
            if (h) {
              var e = t.clientX - h.x;
              h = null, d.style.cursor = "";
              var n = i(":scope > .notion-collection-card", d), o = d.getBoundingClientRect().left + d.clientWidth / 2, a = 0, r = 1e9;
              n.forEach(function(t, e) {
                var n = t.getBoundingClientRect(), i = Math.abs(n.left + n.width / 2 - o);
                i < r && (r = i, a = e);
              });
              var p = n[a];
              if (Math.abs(e) > 40 && p) {
                var c = p.getBoundingClientRect();
                e < 0 && c.left + c.width / 2 < o + 8 && n[a + 1] && (p = n[a + 1]), e > 0 && c.left + c.width / 2 > o - 8 && n[a - 1] && (p = n[a - 1]);
              }
              if (p) {
                var l = p.getBoundingClientRect();
                d.scrollTo({
                  left: d.scrollLeft + l.left + l.width / 2 - o,
                  behavior: "smooth"
                });
              }
              setTimeout(function() {
                d.style.scrollSnapType = "";
              }, 450);
            }
          }), setTimeout(function() {
            try {
              !function(e, o) {
                var a = +new URLSearchParams(t).get("dur") || 7e3, r = matchMedia("(prefers-reduced-motion: reduce)").matches, p = r, c = !1, l = !1, s = 0, d = 0, h = n(".ht-bar i", o), m = n(".ht-pause", o);
                function f() {
                  return i(":scope > .notion-collection-card", e);
                }
                function g(t) {
                  var e = t.getBoundingClientRect();
                  return e.left + e.width / 2;
                }
                function u() {
                  var t = g(e), n = 0, i = 1e9;
                  return f().forEach(function(e, o) {
                    var a = Math.abs(g(e) - t);
                    a < i && (i = a, n = o);
                  }), n;
                }
                function x(t) {
                  var n = f();
                  t = (t + n.length) % n.length, e.scrollTo({
                    left: e.scrollLeft + g(n[t]) - g(e),
                    behavior: r ? "auto" : "smooth"
                  });
                }
                function b() {
                  p = !0, h.style.width = "0", o.classList.add("is-stopped"), m.textContent = "Play", 
                  m.setAttribute("aria-label", "Play autoplay");
                }
                function v(t) {
                  requestAnimationFrame(v), p || c || !l || document.hidden ? s = t : (d += t - s, 
                  s = t, h.style.width = 100 * Math.min(d / a, 1) + "%", d >= a && (d = 0, x(u() + 1)));
                }
                requestAnimationFrame(function(t) {
                  s = t, v(t);
                }), new IntersectionObserver(function(t) {
                  l = t[0].isIntersecting && t[0].intersectionRatio > .5, t[0].isIntersecting && [].forEach.call(e.children, function(t) {
                    t.classList.add("is-visible");
                  });
                }, {
                  threshold: [ 0, .5, 1 ]
                }).observe(e), e.addEventListener("focusin", function() {
                  c = !0;
                }), e.addEventListener("focusout", function() {
                  c = !1;
                }), [ "touchstart", "wheel", "pointerdown" ].forEach(function(t) {
                  e.addEventListener(t, function(e) {
                    ("wheel" !== t || Math.abs(e.deltaX) > Math.abs(e.deltaY)) && b();
                  }, {
                    passive: !0
                  });
                }), n(".ht-prev", o).onclick = function() {
                  b(), x(u() - 1);
                }, n(".ht-next", o).onclick = function() {
                  b(), x(u() + 1);
                }, m.onclick = function() {
                  p && !r ? (p = !1, d = 0, o.classList.remove("is-stopped"), m.textContent = "Pause", 
                  m.setAttribute("aria-label", "Pause autoplay")) : b();
                }, e.addEventListener("keydown", function(t) {
                  "ArrowRight" === t.key && (t.preventDefault(), b(), x(u() + 1)), "ArrowLeft" === t.key && (t.preventDefault(), 
                  b(), x(u() - 1));
                }), r && b();
              }(d, n(".ht-ctl", s));
            } catch (t) {
              console.error("home", t);
            }
          }, 0);
          var m = document.createElement("div");
          m.className = "ht-rh ht-rh-s", m.innerHTML = '<div><p class="ht-rh-a"></p><p class="ht-rh-b"></p></div>', 
          n(".ht-rh-a", m).textContent = c, n(".ht-rh-b", m).textContent = l, s.insertBefore(m, s.firstChild), 
          o.parentNode.insertBefore(s, o.nextSibling), f(), addEventListener("resize", f), 
          setTimeout(f, 300);
        }
      }
      function f() {
        var t = o.getBoundingClientRect();
        if (t.width) {
          var e = matchMedia("(max-width:768px)").matches ? t.width : Math.min(t.width, Math.max(.8 * t.width, 16 * (innerHeight - 140) / 11)), i = t.left + (t.width - e) / 2;
          s.style.setProperty("--ht-sw", Math.round(e) + "px"), s.style.setProperty("--ht-sl", Math.round(i) + "px");
          var a = n(".ht-rh-s", s);
          a && (a.style.setProperty("padding-left", Math.round(t.left) + "px", "important"), 
          a.style.setProperty("padding-right", Math.round(innerWidth - t.right) + "px", "important"));
          var r = n(".ht-ctl", s);
          r && r.parentElement && (r.style.setProperty("margin-left", Math.round(i - r.parentElement.getBoundingClientRect().left) + "px", "important"), 
          r.style.setProperty("margin-right", "0", "important"));
        }
      }
    }
    function l() {
      var t = document.getElementById("block-3e80ae07b1dc8051a52ecdd235ab61a9"), e = t && n(".portfolio-make-lines", t);
      if (e) {
        var i = n(":scope > span", e);
        if (i) {
          for (var o = t.previousElementSibling; o && (!o.offsetHeight || !o.textContent.trim()); ) o = o.previousElementSibling;
          if (o) {
            var a = parseFloat(getComputedStyle(e).paddingBottom) || 0, r = parseFloat(t.style.marginTop) || parseFloat(getComputedStyle(t).marginTop) || 0, p = __htFlat(i).top - __htFlat(o).bottom;
            t.style.setProperty("margin-top", Math.round(r - (p - a)) + "px", "important");
          }
        }
      }
    }
    function s() {
      e.classList.add("ht-raw");
      var r = "var(--surface-subtle,#f5f5f3)", s = t.match(/[?&]case=(paper|stone|sand|oat|linen|chalk|ivory|bone|straw|sage|mist|taupe|greige)/);
      s && (r = {
        paper: "#f6f4f0",
        stone: "#f3f1ee",
        sand: "#f5f1ea",
        oat: "#f1ece4",
        linen: "#f5f2ec",
        chalk: "#f5f3ef",
        ivory: "#f7f5ee",
        bone: "#f5f4ef",
        straw: "#f4f4ee",
        sage: "#f4f5f2",
        mist: "#f4f5f3",
        taupe: "#e5dfd8",
        greige: "#efebe6"
      }[s[1]]);
      var d = "main.page__index .notion-root .notion-collection-gallery:not(.notion-callout *) > .notion-collection-card", h = document.createElement("style");
      h.textContent = "main.page__index .notion-header{display:none}html:has(main.page__index){overflow-x:clip}@media (min-width:769px){main.page__index .notion-root.max-width{width:650px!important;max-width:650px!important;margin-left:auto!important;margin-right:auto!important}}.ht-bandbg{position:absolute;left:calc(50% - 50vw);width:100vw;z-index:-1;pointer-events:none}.ht-caseband{background:" + r + "}" + d + "{position:relative!important;border-radius:12px!important;box-shadow:0 1px 2px -1px rgba(0,0,0,.06),0 2px 4px 0 rgba(0,0,0,.04)!important}" + d + " > .ht-cardborder{position:absolute!important;inset:0!important;border:1px solid rgba(0,0,0,.1)!important;mix-blend-mode:multiply!important;border-radius:12px!important;pointer-events:none!important;z-index:6!important;display:block!important;margin:0!important;padding:0!important}" + d + " .notion-collection-card__content{border-color:transparent!important}main.page__index .ht-rh{display:flex!important;align-items:center;gap:14px;grid-column:1/-1;align-self:start;width:100%;margin:0!important;padding:12px 0!important;position:sticky!important;z-index:20!important;background:" + r + "!important;box-shadow:0 0 0 100vmax " + r + "!important;clip-path:inset(-2px -100vmax 0 -100vmax)!important}main.page__index .ht-rh{border:0!important}@media (min-width:769px){main.page__index .ht-rh{padding:16px 0!important}}" + d + ' .notion-collection-card__property:has(img){display:none!important}@media (min-width:1181px){main.page__index.page__index.page__index .notion-collection-gallery:not(.notion-callout *) > .notion-collection-card.notion-collection-card{height:clamp(460px,calc((100vh - 64px) * .66),540px)!important}}main.page__index .ht-snips{position:relative;width:100vw;margin:56px 0 0 calc(50% - 50vw)!important;padding:0!important}main.page__index .ht-snips .ht-rh.ht-rh-s{padding-left:var(--ht-sl)!important;padding-right:var(--ht-sl)!important;margin-bottom:16px!important;box-sizing:border-box}@media (max-width:768px){main.page__index .ht-snips{margin-top:48px!important}main.page__index .ht-snips .ht-rh.ht-rh-s{margin-bottom:8px!important}}main.page__index .ht-snips{--ht-sw:min(1040px,calc(100vw - 160px),calc((100svh - 270px) * 16 / 11));--ht-sl:calc(50vw - var(--ht-sw) / 2)}main.page__index.page__index.page__index .notion-collection-gallery:not(.notion-callout *) .notion-collection-card.notion-collection-card .notion-collection-card__property:is(:nth-child(4),:nth-child(5))::before{font-size:22px!important;flex:0 0 22px!important;width:22px!important;height:26px!important;transform:translateY(-.75px)}main.page__index.page__index.page__index .notion-collection-gallery:not(.notion-callout *) .notion-collection-card.notion-collection-card .notion-collection-card__property.ht-scope.ht-scope::before{content:"layers"!important;color:var(--muted,#6b6b6b)!important}main.page__index .ht-sn-wrap{position:relative}main.page__index .ht-sn-track{cursor:grab;user-select:none;-webkit-user-select:none}main.page__index .ht-sn-track img{-webkit-user-drag:none;pointer-events:none}main.page__index .ht-sn-track .ht-sn,main.page__index .ht-sn-track .ht-sn *{cursor:inherit!important}main.page__index .ht-sn-wrap > [hidden]{display:none!important}main.page__index .ht-snips .carousel-button{z-index:5}main.page__index .ht-snips .carousel-button.left{left:calc(var(--ht-sl) + 16px)!important}main.page__index .ht-snips .carousel-button.right{right:calc(var(--ht-sl) + 16px)!important}main.page__index .ht-snips .carousel-button{top:calc(50% - 6px)!important}main.page__index .ht-sn-track{display:flex;gap:24px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0;padding:2px var(--ht-sl) 14px;outline:0!important;scrollbar-width:none;overscroll-behavior-x:contain}main.page__index .ht-sn-track::-webkit-scrollbar{display:none}main.page__index .ht-sn-track:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}main.page__index .ht-snips .ht-sn{flex:0 0 auto!important;display:block!important;position:relative!important;width:var(--ht-sw)!important;height:min(calc(var(--ht-sw) * 11 / 16),calc(100svh - 270px))!important;margin:0!important;padding:0!important;border-radius:12px!important;overflow:hidden!important;scroll-snap-align:center;background:#fff!important;border:0!important;transform:none!important;box-shadow:0 1px 2px -1px rgba(0,0,0,.06),0 2px 4px 0 rgba(0,0,0,.04)!important;cursor:default}main.page__index .ht-snips .ht-sn::after{content:"";position:absolute;inset:0;border-radius:12px;border:1px solid rgba(0,0,0,.1);mix-blend-mode:multiply;pointer-events:none;z-index:6}main.page__index .ht-snips .ht-sn::before{display:none!important}main.page__index .ht-snips .ht-sn :is(.notion-collection-card__cover,.notion-collection-card__cover img,a){display:block!important;width:100%!important;height:100%!important;min-height:100%!important;max-height:none!important;object-fit:cover!important;border-radius:0!important;margin:0!important}main.page__index .ht-snips .ht-sn .notion-collection-card__content{display:none!important}main.page__index .ht-snips .ht-ctl{display:flex;align-items:center;gap:8px;width:var(--ht-sw);margin:14px auto 0;padding:0}main.page__index .ht-snips .ht-ctl button{font:500 14px/1 inherit;font-family:inherit;height:36px;min-width:36px;padding:0 12px;border:1px solid var(--line-strong,rgba(0,0,0,.12));background:#fff;color:#111;border-radius:8px;cursor:pointer}main.page__index .ht-snips .ht-ctl :is(.ht-prev,.ht-next){width:36px!important;min-width:36px!important;padding:0!important;display:inline-flex!important;align-items:center;justify-content:center;flex:none}main.page__index .ht-snips .ht-ctl button:hover{background:var(--surface-subtle,#f5f5f3)}@media (max-width:768px){main.page__index .ht-ctl.ht-ctl{gap:10px!important}main.page__index .ht-ctl.ht-ctl button{height:44px!important;min-width:44px!important;width:auto!important;font-size:16px!important;border-radius:10px!important;padding:0 14px!important;text-align:center!important;justify-content:center!important}main.page__index .ht-snips .ht-ctl.ht-ctl :is(.ht-prev,.ht-next),main.page__index .ht-ctl.ht-ctl :is(.ht-prev,.ht-next){width:44px!important;min-width:44px!important;max-width:44px!important;height:44px!important;padding:0!important}}main.page__index .ht-snips .ht-ctl button:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}main.page__index .ht-snips .ht-bar{flex:1;height:2px;background:rgba(0,0,0,.1);border-radius:2px;overflow:hidden;margin:0 8px}main.page__index .ht-snips .ht-bar i{display:block;height:100%;background:#111;width:0;transform:none}main.page__index .ht-snips .ht-ctl.is-stopped .ht-bar{opacity:0}@media (max-width:768px){main.page__index .ht-snips{--ht-sw:calc(100vw - 32px);--ht-sl:16px}main.page__index .ht-sn-track{gap:12px}main.page__index .ht-snips .ht-sn{width:calc(100vw - 32px)!important;height:auto!important;aspect-ratio:16/11}main.page__index .ht-snips .carousel-button{width:36px!important;height:36px!important}main.page__index .ht-snips .ht-ctl{width:calc(100vw - 32px)}}main.page__index .ht-rb{display:grid;grid-template-columns:160px minmax(0,1fr);column-gap:32px;row-gap:28px;align-items:start;width:min(800px,calc(325px + min(600px,50vw - 80px)));margin:32px 0 0!important;padding:0!important}main.page__index .ht-rb .ht-rb-n{grid-column:1!important}main.page__index .ht-rb p.ht-rb-n{font-weight:500!important}main.page__index .ht-rb .ht-rb-t{grid-column:2!important}main.page__index .ht-rb p{margin:0!important;padding:0!important;font-size:16px!important;line-height:26px!important;font-weight:400!important;letter-spacing:normal}main.page__index .ht-rb .ht-rb-k{grid-column:1;font-size:15px!important;line-height:1.9!important;text-transform:uppercase;letter-spacing:.02em;color:var(--muted,#6b6b6b)!important}main.page__index .ht-rb .ht-rb-n{grid-column:2;color:#111!important}main.page__index .ht-rb .ht-rb-t{grid-column:3;color:var(--text,#4a4a4a)!important}main.page__index :is(#block-3eb0ae07b1dc805b946ad21f7a6e3878#block-3eb0ae07b1dc805b946ad21f7a6e3878,#block-4240ae07b1dc81ec8e75e841b8c6245b#block-4240ae07b1dc81ec8e75e841b8c6245b),main.page__index :is(#block-3eb0ae07b1dc805b946ad21f7a6e3878#block-3eb0ae07b1dc805b946ad21f7a6e3878,#block-4240ae07b1dc81ec8e75e841b8c6245b#block-4240ae07b1dc81ec8e75e841b8c6245b) *:not(.barcelona-weather-emoji){color:var(--text,#4a4a4a)!important}main.page__index .ht-snips .ht-rh.ht-rh-s{position:static!important}@media (max-width:768px){main.page__index .ht-rb{grid-template-columns:1fr;row-gap:4px;width:auto;margin:28px 0 0!important}main.page__index .ht-rb .ht-rb-k{grid-row:auto!important;margin-bottom:20px!important}main.page__index .ht-rb .ht-rb-n,main.page__index .ht-rb .ht-rb-t{grid-column:1!important}main.page__index .ht-rb .ht-rb-t{margin-bottom:24px!important}}@media (min-width:769px){main.page__index .notion-root > #block-3be53098a03d47b7bfe495605a39dfd5{padding-top:48px!important}}@media (max-width:768px){main.page__index .notion-root > #block-3be53098a03d47b7bfe495605a39dfd5{padding-top:28px!important}}main.page__index .ht-cta{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:24px}main.page__index .ht-split{display:inline-flex;border-radius:8px;overflow:hidden;background:#fff}main.page__index .ht-btn{display:inline-flex!important;align-items:center;justify-content:center;height:44px;padding:0 22px;font-family:inherit!important;font-size:16px!important;font-weight:500!important;line-height:1!important;text-decoration:none!important;border:0;border-bottom:0!important;cursor:pointer;transition:background .2s,border-color .2s,color .2s;box-sizing:border-box}main.page__index .ht-mail{background:#fff!important;color:#111!important}main.page__index .ht-copy{background:#fff;color:#111;padding:0 16px 0 14px;border-left:1px solid var(--line-strong,rgba(0,0,0,.12))!important}@media (hover:hover){main.page__index .ht-mail:hover,main.page__index .ht-copy:hover{background:#ededed!important}}main.page__index .ht-ghost{color:#fff!important;background:transparent!important;border:1px solid rgba(255,255,255,.35)!important;border-radius:8px!important}main.page__index .ht-ghost:hover{border-color:#fff!important}main.page__index .ht-btn:focus-visible{outline:var(--focus-width,2px) solid var(--on-dark,#fff);outline-offset:var(--focus-offset,2px)}main.page__index .ht-toast{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}main.page__index .ht-cta a::after,main.page__index .ht-cta a::before{content:none!important}main.super-content.page__index #block-2ef54b4fc1a74555b9e10a2a175461f3 .ht-cta a.ht-mail{color:#111!important}main.super-content.page__index #block-2ef54b4fc1a74555b9e10a2a175461f3 .ht-cta .ht-btn,main.super-content.page__index #block-2ef54b4fc1a74555b9e10a2a175461f3 .ht-cta .ht-btn *{font-size:16px!important;line-height:1!important;font-weight:500!important}main.page__index .ht-split.is-copied .ht-copy{display:none!important}main.page__index .ht-split.is-copied .ht-mail{flex:1;gap:8px}main.page__index .ht-split .ht-mail svg{flex:none}body:has(main.page__index) .super-navbar{background:#fff!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;opacity:1!important}body:has(main.page__index) .super-navbar::before,body:has(main.page__index) .super-navbar::after{opacity:0!important}main.page__index .ht-rh img{width:40px;height:40px;border-radius:0;flex:none;margin:0}main.page__index .ht-rh p{margin:0!important;padding:0!important;font-size:16px!important;line-height:24px!important;color:#111!important;font-weight:400!important}main.page__index .ht-rh .ht-rh-b{color:#a3a3a3!important}main.page__index .ht-rh .ht-rh-a{font-weight:500!important}main.page__index .ht-rh p,main.page__index .ht-rb p{letter-spacing:0!important}main.page__index.page__index.page__index .notion-collection-card.notion-collection-card .notion-collection-card__property .notion-property:not(.notion-property__title),main.page__index.page__index.page__index .notion-collection-card.notion-collection-card .notion-collection-card__property .notion-property:not(.notion-property__title) *{font-size:16px!important;line-height:26px!important;letter-spacing:0!important}', 
      document.head.appendChild(h);
      try {
        !function() {
          var t = document.getElementById("block-3eb0ae07b1dc805b946ad21f7a6e3878"), e = document.getElementById("block-4240ae07b1dc81ec8e75e841b8c6245b"), r = o(t), p = o(e);
          if (r && p) {
            var c = i("a", r).concat(i("a", p)), l = c.filter(function(t) {
              return /tooltip/.test(t.href);
            }), s = c.filter(function(t) {
              return /Noa/.test(t.textContent);
            })[0];
            if (s) {
              for (var d, h = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); d = h.nextNode(); ) /Noa.s AI experiences/.test(d.nodeValue) && (d.nodeValue = d.nodeValue.replace(/Noa.s AI experiences/, "Noa"));
              r.innerHTML = "", [ a("Hi! I'm Albert, a designer in Barcelona. I'm leading the design of "), s, a(" at Docplanner, clinical AI for doctors. Before that, Cabify's marketplace, a tech consultancy, and brand design since 2012. Real users, real stakes.") ].forEach(function(t) {
                r.appendChild(t);
              });
            }
            l.length >= 3 && (p.innerHTML = "", [ a("I blend "), l[0], a(", "), l[1], a(" and "), l[2], a(" to turn ambiguity into clear direction and coherent products.") ].forEach(function(t) {
              p.appendChild(t);
            }));
            var m = document.getElementById("block-3be53098a03d47b7bfe495605a39dfd5"), f = m && (n(".notion-semantic-string", m) || (m.matches("h1,h2,h3") ? m : n("h1,h2,h3", m) || m));
            var g = r.firstChild;
            g && 3 === g.nodeType && (g.nodeValue = g.nodeValue.replace("Hi! I'm Albert, a designer in Barcelona. I'm leading", "I'm a designer in Barcelona, leading")), 
            e.style.setProperty("display", "none", "important");
          }
        }();
      } catch (t) {
        console.error("home", t);
      }
      try {
        !function() {
          var t = o(document.getElementById("block-2ef54b4fc1a74555b9e10a2a175461f3"));
          if (t) {
            var e = i("a", t), n = e.filter(function(t) {
              return /mailto|@/.test(t.href + t.textContent);
            })[0], r = e.filter(function(t) {
              return /linkedin/i.test(t.href);
            })[0];
            if (n && r) {
              var p = 0 === n.href.indexOf("mailto:") ? decodeURIComponent(n.href.slice(7).split("?")[0]) : n.textContent.replace(/[^\w.@+-]/g, ""), c = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
              var Wc = t.cloneNode(!0);
              [].forEach.call(Wc.querySelectorAll("a,.ht-cta"), function(x) {
                x.remove();
              });
              var WT = Wc.textContent.replace(/\s+/g, " ").replace(/\s+([.,!?:;])/g, "$1").trim();
              var T = t.querySelector(".portfolio-footer-description-text") || t;
              T.innerHTML = "", T.appendChild(a(WT || "Building something? Tell me about it."));
              var l = document.createElement("span");
              l.className = "ht-cta", l.innerHTML = '<span class="ht-split"><a class="ht-btn ht-mail" href="mailto:' + p + '">Email me</a><button type="button" class="ht-btn ht-copy" aria-label="Copy email address" title="Copy ' + p + '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button></span><a class="ht-btn ht-ghost" href="' + r.href + '" target="_blank" rel="noopener">LinkedIn \u2197</a><span class="ht-toast" role="status" aria-live="polite"></span>', 
              T.appendChild(l);
              var s = l.querySelector(".ht-copy"), d = l.querySelector(".ht-toast"), h = l.querySelector(".ht-split"), m = l.querySelector(".ht-mail");
              s.onclick = function() {
                navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(p).then(f, g) : g();
              };
            }
          }
          function f() {
            h.classList.contains("is-copied") || (h.style.width = h.offsetWidth + "px", h.classList.add("is-copied"), 
            m.innerHTML = c + "<span>Copied</span>", d.textContent = "Email copied"), clearTimeout(s._t), 
            s._t = setTimeout(function() {
              h.classList.remove("is-copied"), m.textContent = "Email me", h.style.width = "", 
              d.textContent = "";
            }, 2e3);
          }
          function g() {
            var t = document.createElement("textarea");
            t.value = p, t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t), 
            t.select();
            try {
              document.execCommand("copy");
            } catch (t) {}
            t.remove(), f();
          }
        }();
      } catch (t) {
        console.error("home", t);
      }
      try {
        !function() {
          var t = [ "block-3c00ae07b1dc80dea5a6fa28bff249dd", "block-3e40ae07b1dc80c398c2c3cd071cb336", "block-3c00ae07b1dc8053a05bcc22969c5245", "block-3c00ae07b1dc806d852fc1cbdeb28346", "block-3e40ae07b1dc8056b711e50aa0cb4836" ].map(function(t) {
            return document.getElementById(t);
          }).filter(Boolean);
          if (t.length && !n(".ht-rb")) {
            for (var e = t[0].previousElementSibling; e && !/What I bring/i.test(e.textContent); ) e = e.previousElementSibling;
            e && e.classList.add("ht-rbh");
            var i = document.createElement("section");
            i.className = "ht-rb", i.innerHTML = '<p class="ht-rb-k">' + (e ? e.textContent.trim() : "What I bring") + "</p>", 
            t.forEach(function(t) {
              var e = t.nextElementSibling, n = document.createElement("p"), o = document.createElement("p");
              n.className = "ht-rb-n", o.className = "ht-rb-t", n.textContent = t.textContent.replace(/^[\s\u2192>-]+/, "").trim(), 
              o.textContent = e ? e.textContent.trim() : "", i.appendChild(n), i.appendChild(o), 
              t.style.setProperty("display", "none", "important"), e && e.style.setProperty("display", "none", "important");
            }), i.removeChild(n(".ht-rb-k", i)), t[0].parentNode.insertBefore(i, t[0]);
          }
        }();
      } catch (t) {
        console.error("home", t);
      }
      try {
        c();
      } catch (t) {
        console.error("home", t);
      }
      try {
        !function() {
          if (!n(".site-footer")) {
            var t = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="currentColor"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>', i = document.createElement("footer");
            i.className = "site-footer", i.remove = function() {}, i.innerHTML = '<div class="site-footer__content"><span>Made with</span><span class="site-footer__heart" role="img" aria-label="love"><span class="site-footer__heart-base">' + t + "</span>" + [ 1, 2, 3, 4 ].map(function() {
              return '<span class="site-footer__floating-heart">' + t + "</span>";
            }).join("") + "</span><span>by Albert</span></div>", e.appendChild(i);
          }
        }();
      } catch (t) {
        console.error("home", t);
      }
      setTimeout(function() {
        try {
          p();
        } catch (t) {
          console.error("home", t);
        }
        try {
          !function() {
            var t = i(".ht-sec, .ht-rbh, .notion-root .notion-collection-gallery:not(.notion-callout *) > .notion-collection-card, .ht-rb > p, .ht-rh, .ht-snips .ht-ctl"), WB = function() {
              for (var x = (document.querySelector(".ht-rb") || {}).previousElementSibling; x && !/What\s+I\s+bring/i.test(x.textContent); ) x = x.previousElementSibling;
              return x;
            }();
            WB && t.indexOf(WB) < 0 && t.unshift(WB);
            if (t.length) {
              var e = new IntersectionObserver(function(t) {
                t.forEach(function(t) {
                  t.isIntersecting && (t.target.classList.add("is-visible"), t.target.classList.contains("ht-rb-n") && t.target.nextElementSibling && t.target.nextElementSibling.classList.add("is-visible"), 
                  WB && WB !== t.target && t.target.parentNode && t.target.parentNode.classList && t.target.parentNode.classList.contains("ht-rb") && (WB.classList.add("is-visible"), 
                  e.unobserve(WB)), e.unobserve(t.target));
                });
              }, {
                threshold: 0,
                rootMargin: "0px 0px 5% 0px"
              });
              t.forEach(function(t) {
                if (!t.dataset.htReveal) {
                  t.dataset.htReveal = "1";
                  var n = t.getBoundingClientRect();
                  n.top < innerHeight && n.bottom > 0 || (t.classList.add("reveal-blur"), t.classList.contains("ht-rb-t") && t.previousElementSibling && t.previousElementSibling.classList.contains("reveal-blur") || e.observe(t));
                }
              });
            }
          }();
        } catch (t) {
          console.error("home", t);
        }
      }, 50), [ 400, 1200, 2500 ].forEach(function(t) {
        setTimeout(function() {
          try {
            l();
          } catch (t) {
            console.error("home", t);
          }
        }, t);
      }), addEventListener("resize", function() {
        try {
          l();
        } catch (t) {}
      }), e.classList.add("ht-ready");
    }
  }();
} catch (e) {}

/* STUCK HEADER LINE (4 Dec 2026): 1px hairline under a company header while it is stuck below the navbar. 7 Dec 2026: 8% black in multiply (10% read too dark on the band, 6% too faint). */
try {
  !function() {
    var s = document.createElement("style");
    s.textContent = "main.page__index .ht-rh:not(.ht-rh-s)::after{content:'';position:absolute;left:0;right:0;bottom:0;height:1px;border-image:linear-gradient(var(--line,rgba(0,0,0,.1)),var(--line,rgba(0,0,0,.1))) fill 0/0/0 100vmax;mix-blend-mode:multiply;pointer-events:none;opacity:0;transition:opacity 150ms ease-out}main.page__index .ht-rh.is-stuck::after{opacity:1}";
    document.head.appendChild(s);
    var f = 0;
    function u() {
      f = 0;
      [].forEach.call(document.querySelectorAll("main.page__index .ht-rh"), function(e) {
        var t = parseFloat(getComputedStyle(e).top);
        e.classList.toggle("is-stuck", !isNaN(t) && Math.abs(e.getBoundingClientRect().top - t) < 1.5 && scrollY > 0);
      });
    }
    function q() {
      f || (f = requestAnimationFrame(u));
    }
    addEventListener("scroll", q, {
      passive: !0
    });
    addEventListener("resize", q);
    setInterval(q, 1e3);
  }();
} catch (e) {}

/* SNIPPETS LOGO STACK (4 Dec 2026): FailFast, Grupo Bimbo and CBA logos overlapped before the Snippets header; they spread on hover (desktop) or tap (touch, closes on scroll). */
try {
  !function() {
    var B = "https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@308b1232cc63a8dddd0ccee5c328ca02edac232a/img/logos/", L = [ "failfast", "grupo-bimbo", "cba-design" ], st = document.createElement("style");
    st.textContent = "main.page__index .ht-rh.ht-rh-s{display:flex!important;align-items:center!important;gap:14px!important}main.page__index .ht-sni-st{display:flex;flex:none;padding:0 2px}main.page__index .ht-rh .ht-sni-st img{position:relative;width:42px;height:42px;border-radius:0;transition:transform 300ms var(--ease-out,cubic-bezier(.22,1,.36,1)),margin 300ms var(--ease-out,cubic-bezier(.22,1,.36,1)),filter 300ms var(--ease-out,cubic-bezier(.22,1,.36,1))}main.page__index .ht-rh .ht-sni-st img:nth-child(2){filter:none}main.page__index .ht-sni-st{cursor:pointer;-webkit-tap-highlight-color:transparent}main.page__index .ht-sni-st img+img{margin-left:-16px}main.page__index .ht-sni-st img:nth-child(1){transform:rotate(-5deg);z-index:1}main.page__index .ht-sni-st img:nth-child(2){transform:rotate(3deg) translateY(-1px);z-index:2}main.page__index .ht-sni-st img:nth-child(3){transform:rotate(-2deg);z-index:3}@media (hover:hover){main.page__index .ht-sni-st:hover img{transform:none;filter:none}main.page__index .ht-sni-st:hover img+img{margin-left:6px}}@media (prefers-reduced-motion:reduce){main.page__index .ht-sni-st img{transition:none}}main.page__index .ht-sni-st img+img{margin-left:-20px}main.page__index .ht-sni-st.is-open img{transform:none;filter:none}main.page__index .ht-sni-st.is-open img+img{margin-left:6px}@media (max-width:768px){main.page__index .ht-rh.ht-rh-s{flex-direction:column!important;align-items:flex-start!important;gap:12px!important}}";
    document.head.appendChild(st);
    var n = 0;
    !function t() {
      var h = document.querySelector("main.page__index .ht-rh-s");
      if (!h) return n++ < 150 && setTimeout(t, 100);
      if (h.querySelector(".ht-sni-st")) return;
      var w = document.createElement("span");
      w.className = "ht-sni-st";
      w.setAttribute("aria-hidden", "true");
      L.forEach(function(s) {
        var i = new Image;
        i.alt = "";
        i.src = B + s + "-stack.webp";
        w.appendChild(i);
      });
      h.insertBefore(w, h.firstChild);
      var y = 0;
      w.addEventListener("click", function() {
        y = scrollY;
        w.classList.toggle("is-open");
      });
      addEventListener("scroll", function() {
        w.classList.contains("is-open") && Math.abs(scrollY - y) > 8 && w.classList.remove("is-open");
      }, {
        passive: !0
      });
    }();
  }();
} catch (e) {}

/* SNIPPETS TAGS (4 Dec 2026): grey pills per carousel slide, matched by image filename (K: file key, brand, labels split by |). */
try {
  !function() {
    var b = !1, K = [ [ "DonutsPocket", "Donuts", "Brand identity" ], [ "DONUTS_POCKET", "Donuts", "Advertising|Packaging" ], [ "TazaRoja", "Nescaf\xe9", "Brand identity" ], [ "Nescafe", "Nescaf\xe9", "Point of sale" ], [ "3D_DONETTES", "Donettes", "Out of home" ], [ "LaVuelta_Present", "La Vuelta", "Brand identity" ], [ "LaVuelta", "La Vuelta", "Brand identity" ], [ "DONETTES_MUPI", "Donettes", "Out of home" ], [ "FontVella", "Font Vella", "Brand identity" ], [ "Milkana", "Milkana", "Packaging" ] ], s = document.createElement("style");
    s.textContent = ".ht-snips .ht-sn{position:relative}.ht-sn-tags{position:absolute;top:16px;left:16px;right:16px;z-index:2;display:flex;flex-wrap:wrap;gap:6px;pointer-events:none}.ht-sn-tag{padding:5px 12px;border-radius:999px;background:rgba(255,255,255,.88);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:var(--ink,#111);font:500 13px/20px var(--font-reading,sans-serif);letter-spacing:0;white-space:nowrap;pointer-events:none}@media (max-width:768px){.ht-sn-tags{top:12px;left:12px;right:12px}}";
    document.head.appendChild(s);
    function f(c) {
      var i = c.querySelector("img"), u = "";
      if (i) {
        u = [ i.currentSrc, i.src, i.getAttribute("data-src"), i.getAttribute("srcset") ].join(" ");
        try {
          u = decodeURIComponent(u);
        } catch (e) {}
      }
      for (var j = 0; j < K.length; j++) if (u.indexOf(K[j][0]) > -1) return K[j];
      return null;
    }
    var n = 0, t = setInterval(function() {
      var c = document.querySelectorAll(".ht-snips .ht-sn");
      if (c.length) {
        [].forEach.call(c, function(e, x) {
          if (e.querySelector(".ht-sn-tags")) return;
          var k = f(e) || K[x];
          if (!k) return;
          var g = document.createElement("span");
          g.className = "ht-sn-tags";
          g.setAttribute("aria-hidden", "true");
          (b ? [ k[1] ] : []).concat(k[2].split("|")).forEach(function(l) {
            var p = document.createElement("span");
            p.className = "ht-sn-tag";
            p.textContent = l;
            g.appendChild(p);
          });
          e.appendChild(g);
        });
      }
      if (++n > 40) clearInterval(t);
    }, 400);
  }();
} catch (e) {}

/* HERO WORD TOOLTIPS (4 Dec 2026): hover easter egg on Judgement / Systems / Craft in the hero headline (mouse only, no underline). */
try {
  !function() {
    if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    var T = {
      Judgement: "Every 'yes' has a cost. Every 'no' has a why.",
      Systems: "Seeing the whole board before moving a piece.",
      Craft: "The 1% nobody sees. Everybody feels."
    }, st = document.createElement("style");
    st.textContent = "main.page__index .ht-tw{cursor:default;transition:color 150ms ease}main.page__index .ht-tw:hover{color:var(--muted,#6b6b6b)!important}.ht-tw-card{position:fixed;z-index:2147483647;max-width:calc(100vw - 32px);padding:7px 10px;background:#111;color:#fff;border-radius:8px;font:400 14px/1.4 var(--font-reading,sans-serif);letter-spacing:0;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-50%,4px);transition:opacity 150ms ease,transform 180ms var(--ease-out,cubic-bezier(.22,1,.36,1))}.ht-tw-card.is-on{opacity:1;transform:translate(-50%,0)}@media (prefers-reduced-motion:reduce){.ht-tw-card,main.page__index .ht-tw{transition:none}}";
    document.head.appendChild(st);
    var c, a;
    function show(w) {
      a = w;
      c || (c = document.createElement("div"), c.className = "ht-tw-card", c.setAttribute("role", "tooltip"), 
      document.body.appendChild(c));
      c.textContent = T[w.textContent];
      var r = w.getBoundingClientRect(), h = c.offsetHeight, hw = c.offsetWidth / 2, x = Math.min(Math.max(r.left + r.width / 2, 16 + hw), innerWidth - 16 - hw), y = r.top - h + 2;
      y < 16 && (y = r.bottom + 8);
      c.style.left = x + "px";
      c.style.top = y + "px";
      c.classList.add("is-on");
    }
    function hide() {
      a = null;
      c && c.classList.remove("is-on");
    }
    addEventListener("scroll", function() {
      a && show(a);
    }, {
      passive: !0
    });
    var n = 0;
    !function t() {
      var l = document.getElementById("block-3be53098a03d47b7bfe495605a39dfd5"), p = l && l.classList.contains("ht-split-ok") && (l.querySelector(".notion-semantic-string") || l), s = p && p.children[0];
      if (!s) return n++ < 200 && setTimeout(t, 100);
      if (s.querySelector(".ht-tw")) return;
      var x = s.textContent;
      s.textContent = "";
      x.split(/\b(Judgement|Systems|Craft)\b/).forEach(function(q, i) {
        if (i % 2) {
          var w = document.createElement("span");
          w.className = "ht-tw";
          w.textContent = q;
          w.addEventListener("mouseenter", function() {
            show(w);
          });
          w.addEventListener("mouseleave", hide);
          s.appendChild(w);
        } else q && s.appendChild(document.createTextNode(q));
      });
    }();
  }();
} catch (e) {}

/* Animated card loops: Noa Notes (5 Dec 2026), Noa Evidence (7 Dec 2026).
   A muted video sits on top of the card image, and the image is swapped for
   the video's first frame (2x), so play starts without a jump. Desktop plays it
   while the pointer is over the card, touch screens while the card is in view,
   and reduced motion keeps the still image. Source of the loop: Stageshow. */
try {
  !function() {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    var CDN = "https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@";
    // [case link, media base, object-position]. Narrow layouts crop the cover's height:
    // Noa Notes keeps the recorder (bottom of the frame) in view, Evidence stays centred.
    var CARDS = [
      [/\/noa-notes\/?$/, CDN + "30b6ed0b0c1e33aebdc3d44a292bc873ca967b92/media/home/noa-notes-card", "50% 92%"],
      [/\/noa-evidence\/?$/, CDN + "4a827f6d2ac6fd75b3514359483968488319d021/media/home/noa-evidence-card", "50% 50%"]
    ];
    var HOVER = matchMedia("(hover:hover) and (pointer:fine)").matches;
    var st = document.createElement("style");
    st.textContent = "main.page__index video.ht-cv{display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover!important;opacity:0;transition:opacity .2s ease;pointer-events:none;z-index:5!important}main.page__index video.ht-cv.is-on{opacity:1!important;visibility:visible!important}";
    document.head.appendChild(st);
    function hydrated() {
      var a = document.querySelector("article.notion-root");
      return a && Object.keys(a).some(function(x) { return 0 === x.indexOf("__reactFiber"); });
    }
    var D = /cvcheck/.test(location.search) && document.createElement("div"), T0 = Date.now();
    function log(m) {
      if (!D) return;
      D.parentNode || (D.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:99999;background:#000;color:#fff;font:12px/1.4 monospace;padding:6px 8px;max-width:90vw;white-space:pre-wrap", document.body.appendChild(D));
      D.textContent += (D.textContent ? "\n" : "") + ((Date.now() - T0) / 1e3).toFixed(1) + "s " + m;
    }
    CARDS.forEach(function(c) { setup(c[0], c[1], c[2]); });
    function setup(RE, BASE, POS) {
    var n = 0;
    !function t() {
      // Several links point to the case (the card, its View pill); take the one inside a card.
      var card = [].map.call(document.querySelectorAll("main.page__index .notion-collection-card a[href], main.page__index a.notion-collection-card[href]"), function(a) {
        return RE.test(a.getAttribute("href")) && !a.closest(".notion-callout") && a.closest(".notion-collection-card");
      }).filter(Boolean)[0];
      var host = card && card.querySelector(".notion-collection-card__cover");
      if (!host || !(hydrated() || n > 80)) return n++ < 200 && setTimeout(t, 100);
      if (card.querySelector("video.ht-cv")) return;
      log(BASE.split("/").pop() + " found n=" + n + " hydrated=" + !!hydrated() + " hover=" + HOVER);
      // The cover is often the <img> itself (an img cannot hold a video), so the video is laid over it, in its parent.
      var img = "IMG" === host.tagName ? host : host.querySelector("img"), v = document.createElement("video");
      v.className = "ht-cv";
      v.muted = !0; v.loop = !0; v.playsInline = !0;
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
      v.preload = "none";
      img && img.style.setProperty("object-position", POS, "important");
      // The still is the loop's first frame (2x), so play starts without a jump.
      img && (img.removeAttribute("srcset"), img.removeAttribute("sizes"), img.src = BASE + "-poster.webp");
      v.style.setProperty("object-position", POS, "important");
      host.classList.add("ht-cv-host");
      (img ? img.parentElement : host).appendChild(v);
      var loaded = !1;
      function load() {
        if (loaded) return;
        loaded = !0;
        // H.264 MP4 first: iPhone Safari picks the VP9 WebM but stalls on it (5 Dec 2026). WebM stays as a fallback.
        [["mp4", "video/mp4"], ["webm", 'video/webm; codecs="vp9"']].forEach(function(f) {
          var s = document.createElement("source");
          s.src = BASE + "." + f[0]; s.type = f[1]; v.appendChild(s);
        });
        v.preload = "auto"; v.load();
      }
      function play() { load(); var p = v.play(); p && p.catch && p.catch(function(e) { log("play blocked " + (e && e.name)); }); }
      function stop() { v.pause(); }
      // The cover can measure 0x0 in the home layout, so the video is laid over the image itself.
      function place() {
        var im = "IMG" === host.tagName ? host : host.querySelector("img");
        if (!im || !im.offsetWidth) return;
        var par = im.parentElement;
        v.parentElement !== par && par.appendChild(v);
        "static" === getComputedStyle(par).position && (par.style.position = "relative");
        v.style.setProperty("inset", "auto", "important");
        v.style.setProperty("left", im.offsetLeft + "px", "important");
        v.style.setProperty("top", im.offsetTop + "px", "important");
        v.style.setProperty("width", im.offsetWidth + "px", "important");
        v.style.setProperty("height", im.offsetHeight + "px", "important");
        // Round only the video corners that sit on the card's own corners. Safari does not clip a playing
        // video with the card's overflow:hidden + border-radius, so the video gets its own clip (8 Dec 2026).
        var box = par, R = 12;
        while (box && box !== document.body && !(parseFloat(getComputedStyle(box).borderTopLeftRadius) > 0 && box.offsetWidth)) box = box.parentElement;
        box && box !== document.body && (R = parseFloat(getComputedStyle(box).borderTopLeftRadius)) || (box = card);
        var a = v.getBoundingClientRect(), b = box.getBoundingClientRect(), L = a.left - b.left < 2, Rt = b.right - a.right < 2, Tp = a.top - b.top < 2, Bt = b.bottom - a.bottom < 2;
        var rr = [Tp && L ? R : 0, Tp && Rt ? R : 0, Bt && Rt ? R : 0, Bt && L ? R : 0].map(function(x) { return x + "px"; }).join(" ");
        v.style.setProperty("border-radius", rr, "important");
        v.style.setProperty("clip-path", "inset(0 round " + rr + ")", "important");
      }
      window.ResizeObserver && new ResizeObserver(place).observe(host);
      addEventListener("resize", place);
      v.addEventListener("playing", function() { place(); v.classList.add("is-on"); });
      // ?cvcheck shows a small log of the loop (files served, load and play events).
      D && ["webm", "mp4"].forEach(function(x) {
        fetch(BASE + "." + x, { method: "HEAD" }).then(function(r) { log(x + " " + r.status + " " + r.headers.get("content-type")); }, function(e) { log(x + " fetch fail " + e); });
      });
      ["loadstart", "loadeddata", "playing", "pause", "stalled"].forEach(function(e) { v.addEventListener(e, function() { log(e + " " + (v.currentSrc || "").split(".").pop()); }); });
      D && v.addEventListener("playing", function() {
        setTimeout(function() {
          var r = v.getBoundingClientRect(), cs = getComputedStyle(v), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          log("box " + Math.round(r.width) + "x" + Math.round(r.height) + " op " + cs.opacity + " vis " + cs.visibility + " disp " + cs.display + " t " + v.currentTime.toFixed(1));
          log("on top: " + (top ? top.tagName + "." + String(top.className).slice(0, 40) : "none"));
        }, 1200);
      });
      v.addEventListener("error", function(e) { log("error " + (e.target.tagName) + " " + (v.error && v.error.code)); }, !0);
      // Fetch the video once the card is near the screen, so a hover starts at once.
      // Observe the cover: the home layout can turn the card itself into display:contents.
      new IntersectionObserver(function(es, o) {
        es[0].isIntersecting && (load(), o.disconnect());
      }, { rootMargin: "600px 0px" }).observe(host);
      if (HOVER) {
        card.addEventListener("mouseenter", play);
        card.addEventListener("mouseleave", stop);
      } else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // Touch screens: the loop starts by itself when the card is 60% visible. With "reduce motion" on it stays on the poster
        // (16 Dec 2026 a11y audit; moved here from js/a11y-fixes.js on 17 Dec).
        new IntersectionObserver(function(es) {
          es[0].isIntersecting ? play() : stop();
        }, { threshold: .6 }).observe(host);
      }
    }();
    }
  }();
} catch (e) {}

/* POINTER VIEW PILL (7 Dec 2026; label weight 400 since 7 Dec evening, white on dark read heavy at 450; 8 Dec: 14px/20px, padding 6x12, 32px tall, was 16px/42px): on project cards, a "View" pill follows the native pointer (mouse only; the pointer itself is unchanged). Fades in and out, no movement of its own. Replaces the old pill fixed in the card corner. Label = "Card button: ..." line in the Notion "Home texts" callout. */
try {
  !function() {
    if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    var S = "main.page__index .notion-collection-gallery:not(.notion-callout *) > .notion-collection-card", v, k = 0;
    !function t() {
      var m = document.querySelector("main.page__index"), h = m && document.querySelector(S + " .notion-property__title");
      if (!h) return k++ < 150 && setTimeout(t, 100);
      var st = document.createElement("style");
      st.textContent = ".ht-vp{position:fixed;left:0;top:0;z-index:9999;pointer-events:none;padding:6px 12px;border-radius:999px;background:var(--scrim-strong,rgba(0,0,0,.62));backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font-size:14px;line-height:20px;font-weight:400;letter-spacing:0;white-space:nowrap;opacity:0;transition:opacity 150ms ease-out;will-change:transform}.ht-vp.is-on{opacity:1}@media (prefers-reduced-motion:reduce){.ht-vp{transition:none}}";
      document.head.appendChild(st);
      v = document.createElement("div");
      v.className = "ht-vp";
      v.setAttribute("aria-hidden", "true");
      var x = window.__HTX && window.__HTX().s || {};
      v.textContent = x["Card button"] || "View";
      v.style.fontFamily = getComputedStyle(h).fontFamily;
      document.body.appendChild(v);
      addEventListener("mousemove", function(e) {
        v.style.transform = "translate(" + (e.clientX + 14) + "px," + (e.clientY + 18) + "px)";
        v.classList.toggle("is-on", !!(e.target && e.target.closest && e.target.closest(S)));
      }, {
        passive: !0
      });
      document.addEventListener("mouseleave", function() {
        v.classList.remove("is-on");
      });
      addEventListener("scroll", function() {
        document.querySelector(S + ":hover") || v.classList.remove("is-on");
      }, {
        passive: !0
      });
    }();
  }();
} catch (e) {}

/* HERO OPTICAL CENTRE (7 Dec 2026; ?ctr=0 turns it off): on desktop the hero (avatar, byline, headline) sits in a 650px column, but its longest
   line is narrower, so the block looked pushed left. This measures the longest rendered line and shifts the three blocks right by half
   the spare width (translate only, so the wrapping does not change). */
try {
  !function() {
    if (/[?&]ctr=0/.test(location.search)) return;
    var H = "#block-3be53098a03d47b7bfe495605a39dfd5", A = "#block-078d72efc8224635bce3a9cdd47ac18a", k = 0;
    function run() {
      var h = document.querySelector("main.page__index " + H), a = document.querySelector("main.page__index " + A), b = a && a.nextElementSibling, root = h && h.closest(".notion-root");
      if (!h || !root) return;
      var els = [ a, b, h ].filter(Boolean);
      els.forEach(function(e) { e.style.removeProperty("translate"); });
      if (!matchMedia("(min-width:769px)").matches) return;
      var left = root.getBoundingClientRect().left, width = root.getBoundingClientRect().width, max = 0;
      els.forEach(function(e) {
        var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n, r = document.createRange();
        while (n = w.nextNode()) {
          if (!n.nodeValue.trim()) continue;
          r.selectNodeContents(n);
          [].forEach.call(r.getClientRects(), function(c) { c.width && (max = Math.max(max, c.right - left)); });
        }
        [].forEach.call(e.querySelectorAll("img"), function(i) { max = Math.max(max, i.getBoundingClientRect().right - left); });
      });
      var s = Math.max(0, Math.round((width - max) / 2));
      s && els.forEach(function(e) { e.style.setProperty("translate", s + "px 0", "important"); });
    }
    !function t() {
      if (!document.querySelector("main.page__index.ht-ready " + H)) return k++ < 150 && setTimeout(t, 100);
      run();
      document.fonts && document.fonts.ready.then(run);
      var w;
      addEventListener("resize", function() { clearTimeout(w); w = setTimeout(run, 100); });
    }();
  }();
} catch (e) {}

/* AVATAR HELLO BUBBLE (10 Dec 2026): the "Oh, hi there!" bubble over the avatar was a CSS ::after in the home page style, so its hand
   could not move on its own. This builds the same bubble as real elements (text read from that ::after, so it still lives in one place),
   hides the two pseudo-elements, sits 4px higher (clear of the hair), and waves the hand every time the bubble shows (hover, or tap on
   touch screens) with the same wave as the About headline. Nothing moves with reduced motion. ?hiwave=0 keeps the old CSS bubble. */
try {
  !function() {
    if (/[?&]hiwave=0/.test(location.search)) return;
    var A = "block-078d72efc8224635bce3a9cdd47ac18a", S = "main.page__index .notion-root > #" + A, RM = matchMedia("(prefers-reduced-motion:reduce)").matches, k = 0,
      RE = /(👋(?:\uD83C[\uDFFB-\uDFFF])?)/;
    !function t() {
      var a = document.querySelector("main.page__index.ht-ready .notion-root > #" + A);
      if (!a) return k++ < 150 && setTimeout(t, 100);
      if (a.querySelector(".ht-hi")) return;
      var txt = "";
      try { txt = getComputedStyle(a, "::after").content.replace(/^["']|["']$/g, ""); } catch (e) {}
      if (!txt || txt === "none" || txt === "normal") txt = "Oh, hi there! 👋🏼";
      var st = document.createElement("style");
      st.textContent = S + ".ht-hi-on::before," + S + ".ht-hi-on::after{content:none!important;display:none!important}" +
        S + " > :is(.ht-hi,.ht-hi-ar){position:absolute!important;left:50%;width:auto!important;max-width:none!important;height:auto!important;margin:0!important;opacity:0;visibility:hidden;transform:translate(-50%,4px);pointer-events:none;z-index:20;transition:opacity 150ms ease,transform 150ms ease,visibility 150ms ease}" +
        S + " > .ht-hi{bottom:calc(100% + 5px);padding:7px 10px!important;background:#111;color:#fff!important;border-radius:7px;font-family:var(--font-reading)!important;font-size:14px!important;font-weight:500!important;line-height:1.2!important;letter-spacing:normal;white-space:nowrap}" +
        S + " > .ht-hi-ar{bottom:calc(100% - 1px);width:0!important;height:0!important;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid #111}" +
        S + ":hover > :is(.ht-hi,.ht-hi-ar){opacity:1;visibility:visible;transform:translate(-50%,0)}" +
        "@media (max-width:768px){" + S + " > .ht-hi{left:0;transform:translate(0,4px)}" + S + ":hover > .ht-hi{transform:translate(0,0)}}" +
        ".ht-hi-w{display:inline-block;transform-origin:70% 80%}.ht-hi-w.is-on{animation:ht-hi-wave 1.4s var(--ease-in-out,cubic-bezier(.65,0,.35,1)) 100ms 1}" +
        "@keyframes ht-hi-wave{0%{transform:rotate(0)}12%{transform:rotate(16deg)}24%{transform:rotate(-8deg)}36%{transform:rotate(14deg)}48%{transform:rotate(-4deg)}60%{transform:rotate(10deg)}72%,100%{transform:rotate(0)}}" +
        "@media (prefers-reduced-motion:reduce){.ht-hi-w.is-on{animation:none}}";
      document.head.appendChild(st);
      var b = document.createElement("span"), ar = document.createElement("span"), w = null;
      b.className = "ht-hi";
      ar.className = "ht-hi-ar";
      b.setAttribute("aria-hidden", "true");
      ar.setAttribute("aria-hidden", "true");
      var i = txt.search(RE);
      if (i < 0) b.textContent = txt; else {
        var e = txt.match(RE)[1];
        b.appendChild(document.createTextNode(txt.slice(0, i)));
        w = document.createElement("span");
        w.className = "ht-hi-w";
        w.textContent = e;
        b.appendChild(w);
        b.appendChild(document.createTextNode(txt.slice(i + e.length)));
      }
      a.appendChild(b);
      a.appendChild(ar);
      a.classList.add("ht-hi-on");
      function wave() {
        if (!w || RM) return;
        w.classList.remove("is-on");
        void w.offsetWidth;
        w.classList.add("is-on");
      }
      a.addEventListener("mouseenter", wave);
      a.addEventListener("touchstart", wave, { passive: !0 });
    }();
  }();
} catch (e) {}
