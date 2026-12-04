/* Home page body scripts · albertglosada.com (home page only).
   Moved out of the Super HOME page body slot on 4 Dec 2026. Loaded by one <script src> in that slot.
   Each script is wrapped in try/catch so one failure does not stop the others. */

/* SNIPPETS CAROUSEL · orange callout gallery → slideshow with arrows, thumbnails, swipe and autoplay */
try {
  (function() {
    var SCOPE_SELECTOR = ".notion-callout.bg-orange-light .notion-collection-gallery";
    var AUTOPLAY_DELAY = 4e3;
    function qs(root, sel) {
      return (root || document).querySelector(sel);
    }
    function qsa(root, sel) {
      return Array.prototype.slice.call((root || document).querySelectorAll(sel));
    }
    function firstUrlFromSrcset(srcset) {
      if (!srcset) return null;
      var first = srcset.split(",")[0].trim().split(" ")[0].trim();
      return first || null;
    }
    function extractUrlFromCssBg(el) {
      if (!el) return null;
      var bg = (getComputedStyle(el).backgroundImage || "").trim();
      if (!bg || bg === "none") return null;
      var m = bg.match(/url\((['"]?)(.*?)\1\)/i);
      return m && m[2] ? m[2] : null;
    }
    function getBestThumbUrlFromCard(card) {
      if (!card) return null;
      var spanFull = qs(card, "span[data-full-size]");
      if (spanFull && spanFull.getAttribute("data-full-size")) return spanFull.getAttribute("data-full-size");
      var spanLb = qs(card, "span[data-lightbox-src]");
      if (spanLb && spanLb.getAttribute("data-lightbox-src")) return spanLb.getAttribute("data-lightbox-src");
      var cover = qs(card, ".notion-collection-card__cover");
      var bgUrl = extractUrlFromCssBg(cover);
      if (bgUrl) return bgUrl;
      var img = qs(card, ".notion-collection-card__cover img") || qs(card, "img");
      if (img) {
        if (img.currentSrc) return img.currentSrc;
        var src = img.getAttribute("src") || img.src;
        if (src) return src;
        var srcset = img.getAttribute("srcset");
        var fromSet = firstUrlFromSrcset(srcset);
        if (fromSet) return fromSet;
        var source = qs(img.parentElement, "source[srcset]");
        if (source) {
          var sset = source.getAttribute("srcset");
          var sUrl = firstUrlFromSrcset(sset);
          if (sUrl) return sUrl;
        }
      }
      return null;
    }
    function ensureAspect(gallery) {
      var rect = gallery.getBoundingClientRect();
      if (rect.height < 60) gallery.style.minHeight = "420px";
    }
    function buildCarousel(gallery) {
      if (!gallery || gallery.dataset.slideshowBuilt === "1") return;
      var cards = qsa(gallery, ".notion-collection-card");
      if (!cards.length) return;
      gallery.dataset.slideshowBuilt = "1";
      ensureAspect(gallery);
      var index = 0;
      var intervalId = null;
      cards.forEach(function(c, i) {
        c.classList.toggle("active", i === 0);
      });
      cards.forEach(function(card) {
        card.addEventListener("click", function(e) {
          if (e.target.closest(".carousel-button") || e.target.closest(".carousel-thumb")) return;
          e.preventDefault();
          e.stopPropagation();
        }, true);
        qsa(card, "a").forEach(function(a) {
          a.style.pointerEvents = "none";
          a.setAttribute("tabindex", "-1");
        });
      });
      var prev = document.createElement("button");
      prev.className = "carousel-button left";
      prev.type = "button";
      prev.setAttribute("aria-label", "Previous");
      prev.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
      var next = document.createElement("button");
      next.className = "carousel-button right";
      next.type = "button";
      next.setAttribute("aria-label", "Next");
      next.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
      gallery.appendChild(prev);
      gallery.appendChild(next);
      var thumbs = document.createElement("div");
      thumbs.className = "carousel-thumbs";
      gallery.insertAdjacentElement("afterend", thumbs);
      var thumbBtns = cards.map(function(card, i) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "carousel-thumb" + (i === 0 ? " is-active" : "");
        btn.setAttribute("aria-label", "Go to slide " + (i + 1));
        var img = document.createElement("img");
        img.loading = "lazy";
        img.decoding = "async";
        img.alt = "Thumbnail " + (i + 1);
        btn.appendChild(img);
        btn.addEventListener("click", function() {
          setIndex(i);
          stopAutoplay();
        });
        thumbs.appendChild(btn);
        return btn;
      });
      function refreshThumbs(triesLeft) {
        triesLeft = typeof triesLeft === "number" ? triesLeft : 40;
        var anyMissing = false;
        cards.forEach(function(card, i) {
          var thumbImg = qs(thumbBtns[i], "img");
          if (!thumbImg) return;
          var current = thumbImg.getAttribute("src");
          if (current && current.trim()) return;
          var url = getBestThumbUrlFromCard(card);
          if (url) {
            thumbImg.setAttribute("src", url);
          } else {
            anyMissing = true;
          }
        });
        if (anyMissing && triesLeft > 0) {
          setTimeout(function() {
            refreshThumbs(triesLeft - 1);
          }, 250);
        }
      }
      function setIndex(newIndex) {
        index = (newIndex + cards.length) % cards.length;
        cards.forEach(function(c, i) {
          c.classList.toggle("active", i === index);
        });
        thumbBtns.forEach(function(t, i) {
          t.classList.toggle("is-active", i === index);
        });
        refreshThumbs(8);
        var activeThumb = thumbBtns[index];
        if (activeThumb) {
          var container = activeThumb.closest(".carousel-thumbs");
          if (container) {
            var left = activeThumb.offsetLeft - container.clientWidth / 2 + activeThumb.clientWidth / 2;
            container.scrollTo({
              left: left,
              behavior: "smooth"
            });
          }
        }
      }
      function startAutoplay() {
        stopAutoplay();
        intervalId = setInterval(function() {
          setIndex(index + 1);
        }, AUTOPLAY_DELAY);
      }
      function stopAutoplay() {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      }
      prev.addEventListener("click", function() {
        setIndex(index - 1);
        stopAutoplay();
      });
      next.addEventListener("click", function() {
        setIndex(index + 1);
        stopAutoplay();
      });
      var startX = null;
      gallery.addEventListener("touchstart", function(e) {
        if (!e.touches || !e.touches.length) return;
        startX = e.touches[0].clientX;
        stopAutoplay();
      }, {
        passive: true
      });
      gallery.addEventListener("touchend", function(e) {
        if (startX == null) return;
        var endX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : startX;
        var dx = endX - startX;
        startX = null;
        if (Math.abs(dx) < 30) return;
        if (dx > 0) setIndex(index - 1); else setIndex(index + 1);
      }, {
        passive: true
      });
      gallery.addEventListener("mouseenter", stopAutoplay);
      gallery.addEventListener("mouseleave", startAutoplay);
      refreshThumbs(40);
      startAutoplay();
    }
    function scan() {
      qsa(document, SCOPE_SELECTOR).forEach(buildCarousel);
    }
    scan();
    new MutationObserver(scan).observe(document.body, {
      childList: true,
      subtree: true
    });
  })();
} catch (e) {}

/* BLUR REVEAL · blocks below the first screen fade in; closing section: split the 6 lines, reveal each sentence, then the contact copy ~400ms after "Let's keep making…" */
try {
  (function() {
    var HOME_SELECTOR = '[id*="page-index"]';
    var BLOCKS = [ ".notion-heading", ".notion-text", ".notion-image", ".notion-video", ".notion-quote", ".notion-callout", ".notion-collection-card" ].join(",");
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0,
      rootMargin: "0px 0px 5% 0px"
    });
    function initReveal() {
      var home = document.querySelector(HOME_SELECTOR);
      if (!home) return;
      var footerStart = home.querySelector(".notion-root > h1.notion-heading:last-of-type");
      if (footerStart && document.readyState === "complete" && !footerStart.dataset.footerLinesInit) {
        footerStart.dataset.footerLinesInit = "1";
        var lines = document.createElement("span");
        lines.className = "portfolio-make-lines";
        var closing = footerStart.querySelector(":scope > strong, :scope > b, :scope > .notion-semantic-string:has(b, strong)");
        if (closing) {
          var source = document.createRange();
          source.setStart(footerStart, 0);
          source.setEndBefore(closing);
          var content = source.cloneContents();
          content.querySelectorAll("br").forEach(function(br) {
            br.replaceWith("\n");
          });
          content.querySelectorAll(".notion-heading__anchor").forEach(function(anchor) {
            anchor.remove();
          });
          var sentences = content.textContent.split("\n").map(function(text) {
            return text.trim();
          }).filter(Boolean);
          if (sentences.length) {
            sentences.forEach(function(text) {
              var line = document.createElement("span");
              line.className = "portfolio-footer-line";
              line.textContent = text;
              lines.appendChild(line);
            });
            source.deleteContents();
            footerStart.prepend(lines);
            footerStart.classList.add("portfolio-has-make-lines");
          }
        }
        var copy = footerStart.nextElementSibling;
        while (copy && !copy.textContent.trim()) copy = copy.nextElementSibling;
        var targets = Array.from(lines.children);
        if (closing) targets.push(closing);
        var copyText = null;
        if (copy) {
          copyText = document.createElement("span");
          copyText.className = "portfolio-footer-description-text";
          while (copy.firstChild) copyText.appendChild(copy.firstChild);
          copy.appendChild(copyText);
          targets.push(copyText);
        }
        var closingShownAt = closing ? 0 : 1, copySeen = false, copyQueued = false;
        function showCopy() {
          if (!copyText || !copySeen || !closingShownAt || copyQueued) return;
          copyQueued = true;
          setTimeout(function() {
            copyText.classList.add("is-visible");
          }, Math.max(0, closingShownAt + 400 - Date.now()));
        }
        var footerObserver = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (!entry.isIntersecting) return;
            if (entry.target === closing && entry.intersectionRatio < .7) return;
            footerObserver.unobserve(entry.target);
            if (entry.target === copyText) {
              copySeen = true;
              showCopy();
              return;
            }
            entry.target.classList.add("is-visible");
            if (entry.target === closing) {
              closingShownAt = Date.now();
              showCopy();
            }
          });
        }, {
          threshold: [ .12, .7 ],
          rootMargin: "0px 0px -6% 0px"
        });
        targets.forEach(function(target) {
          target.classList.add("portfolio-footer-text");
          footerObserver.observe(target);
        });
      }
      home.querySelectorAll(BLOCKS).forEach(function(el) {
        if (footerStart && (el === footerStart || footerStart.contains(el) || footerStart.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) {
          el.classList.remove("reveal-blur");
          return;
        }
        var card = el.closest(".notion-collection-card");
        if (card && !el.classList.contains("notion-collection-card")) {
          return;
        }
        if (el.dataset.revealInit === "1") return;
        el.dataset.revealInit = "1";
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          return;
        }
        el.classList.add("reveal-blur");
        observer.observe(el);
      });
    }
    initReveal();
    if (document.readyState !== "complete") window.addEventListener("load", initReveal, {
      once: true
    });
    var mutationObserver = new MutationObserver(function() {
      initReveal();
    });
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  })();
} catch (e) {}

/* CLOSING SECTION SPLIT (26 Nov 2026) · tells the CSS where the "Make it …" lines end, so the white stops and the dark band starts exactly there (--ag-split on the closing heading). */
try {
  (function() {
    var ID = "block-3e80ae07b1dc8051a52ecdd235ab61a9", ro = null, seen = null;
    function measure(h) {
      var m = h.querySelector(".portfolio-make-lines");
      if (!m) return;
      var y = m.getBoundingClientRect().bottom - h.getBoundingClientRect().top;
      h.style.setProperty("--ag-split", Math.round(y) + "px");
    }
    function mount() {
      var h = document.getElementById(ID);
      if (!h || !h.querySelector(".portfolio-make-lines")) return;
      measure(h);
      if (seen === h) return;
      seen = h;
      if (ro) ro.disconnect();
      ro = new ResizeObserver(function() {
        measure(h);
      });
      ro.observe(h);
    }
    var p = false;
    function sch() {
      if (p) return;
      p = true;
      requestAnimationFrame(function() {
        p = false;
        mount();
      });
    }
    if (document.readyState === "complete") sch(); else window.addEventListener("load", sch, {
      once: true
    });
    new MutationObserver(sch).observe(document.body, {
      childList: true,
      subtree: true
    });
    document.addEventListener("routeChangeComplete", sch);
  })();
} catch (e) {}
