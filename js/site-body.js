/* Site body scripts for albertglosada.com (Super site body slot).
   Loaded by one <script src> in the Super site body; the two small <style> blocks stay there.
   Each script is wrapped in try/catch so one failure does not stop the others.
   Build: npx terser js/site-body.js -c -m --comments false -o dist/site-body.min.js */

/* ===== SHARP IMAGES · ask Super for 3840px-wide assets on every image ===== */
try {
(function () {
  // Settings
  var TARGET_W = 3840;                 // Target width on spr.so
  var MIN_W = 600;                     // Leave small images alone
  var MIN_H = 300;
  var DEBOUNCE_MS = 120;               // Avoid scanning 200 times in a row
  var EXCLUDE_SELECTOR = [
    ".super-navbar img",
    ".super-footer img",
    ".super-sidebar img",
    ".notion-icon img",
    ".notion-callout__icon img",
    ".notion-collection-card__icon img"
  ].join(",");

  function isSprSoImage(url) {
    return !!url && url.includes("images.spr.so") && url.includes("imagedelivery");
  }

  function bumpUrl(url) {
    if (!url) return url;
    // Replace every w=xxxx with w=TARGET_W
    if (url.includes("w=")) return url.replace(/w=\d+/g, "w=" + TARGET_W);
    return url;
  }

  function shouldSkip(img) {
    if (!img) return true;

    // Excluded areas (navbar/footer/sidebar/icons)
    try {
      if (EXCLUDE_SELECTOR && img.matches(EXCLUDE_SELECTOR)) return true;
    } catch (e) {}

    // If it is marked as do-not-touch
    if (img.closest("[data-no-hq]")) return true;

    // If its attributes say it is very small
    var wAttr = parseInt(img.getAttribute("width") || "0", 10);
    var hAttr = parseInt(img.getAttribute("height") || "0", 10);
    if ((wAttr && wAttr < MIN_W) || (hAttr && hAttr < MIN_H)) return true;

    // If it is very small on screen
    var rect = img.getBoundingClientRect();
    if ((rect.width && rect.width < MIN_W) || (rect.height && rect.height < MIN_H)) return true;

    return false;
  }

  function applyAntiFlicker(img) {
    // Small transition so the source swap is not noticed
    img.style.transition = "opacity 120ms ease";
    img.style.opacity = "0.999"; // forces a repaint without a flicker
    requestAnimationFrame(function () {
      img.style.opacity = "1";
    });
  }

  /* Super moved images to assets.super.so. Its srcset tops out at
     ?width=1600 (even the 3840w entry), but the original is stored at
     full size, so ask for the width the screen really needs. */
  var STEPS = [800, 1200, 1600, 2000, 2400, 3200, 3840];
  function isSuperAsset(url) {
    return !!url && url.indexOf("assets.super.so/") !== -1 && url.indexOf("/images/") !== -1;
  }
  function upgradeAsset(img) {
    if (EXCLUDE_SELECTOR && img.matches(EXCLUDE_SELECTOR)) return;
    if (img.closest("[data-no-hq]")) return;
    var r = img.getBoundingClientRect();
    var w = r.width || img.offsetWidth;
    if (!w || w < 120) return;
    /* object-fit: cover paints the image wider than its box when the box is
       taller than the image ratio (home cards: 600x612 box, 800x612 image). */
    if (img.naturalWidth && img.naturalHeight && r.height &&
        getComputedStyle(img).objectFit === "cover") {
      w = Math.max(w, r.height * img.naturalWidth / img.naturalHeight);
    } else if (!img.complete) {
      img.addEventListener("load", function () { upgradeAsset(img); }, { once: true });
    }
    var need = w * Math.min(window.devicePixelRatio || 1, 2.5);
    var pick = STEPS[STEPS.length - 1];
    for (var k = 0; k < STEPS.length; k++) { if (STEPS[k] >= need) { pick = STEPS[k]; break; } }
    var have = parseInt(img.dataset.hqWidth || "0", 10);
    if (have >= pick) return;
    var src = img.currentSrc || img.getAttribute("src") || "";
    var base = src.split("?")[0];
    img.dataset.hqWidth = String(pick);
    img.setAttribute("data-hq-applied", "1");
    img.removeAttribute("srcset");
    img.removeAttribute("sizes");
    var p = img.parentElement;
    if (p && p.tagName === "PICTURE") {
      p.querySelectorAll("source").forEach(function (s) { s.remove(); });
    }
    img.setAttribute("src", base + "?width=" + pick);
  }

  function upgrade(img) {
    if (!img) return;
    var anySrc = img.currentSrc || img.getAttribute("src") || "";
    if (isSuperAsset(anySrc)) {
      if (img.offsetWidth === 0 && img.offsetHeight === 0) return;
      try { upgradeAsset(img); } catch (e) {}
      return;
    }
    if (img.dataset.hqApplied === "1") return;

    // Skip images outside spr.so imagedelivery
    var src = img.getAttribute("src") || "";
    if (!isSprSoImage(src)) return;

    // Wait for a real layout before deciding
    if (img.offsetWidth === 0 && img.offsetHeight === 0) return;

    if (shouldSkip(img)) return;

    // Marker for CSS/debugging
    img.dataset.hqApplied = "1";
    img.setAttribute("data-hq-applied", "1");

    // Drop a broken srcset and odd sizes
    img.removeAttribute("srcset");
    img.removeAttribute("sizes");

    // Raise the URL to full quality
    var newSrc = bumpUrl(src);
    if (newSrc !== src) {
      applyAntiFlicker(img);
      img.setAttribute("src", newSrc);
    }
  }

  function scan(root) {
    var scope = root || document;
    scope.querySelectorAll("img").forEach(upgrade);
  }

  // Debounce for the MutationObserver
  var t = null;
  function scheduleScan(root) {
    if (t) clearTimeout(t);
    t = setTimeout(function () {
      scan(root || document);
    }, DEBOUNCE_MS);
  }

  // First pass
  scan(document);

  // Re-scan when images load late or the DOM changes
  var mo = new MutationObserver(function (mutations) {
    // Scan only added nodes when possible
    mutations.forEach(function (m) {
      if (m.addedNodes && m.addedNodes.length) {
        m.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.tagName === "IMG") upgrade(node);
          else scheduleScan(node);
        });
      }
    });
  });

  mo.observe(document.body, { childList: true, subtree: true });

  // Second pass once everything has loaded
  window.addEventListener("load", function () {
    scan(document);
  });

  // In case of lazy loading on scroll
  window.addEventListener("scroll", function () {
    scheduleScan(document);
  }, { passive: true });
})();
} catch (e) { console.error("[site-body] SHARP IMAGES", e); }

/* ===== NAVIGATION · no scroll restoration; home project cards open their case ===== */
try {
(function () {

  /* Do not restore scroll positions */
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  document.addEventListener("click", function (event) {

    var link = event.target.closest("a[href]");
    var card = event.target.closest(
      ".page__index .notion-collection-gallery:not(.notion-callout *) > .notion-collection-card"
    );
    if (card) {
      var projectLink = card.querySelector('a[href^="/work/"], a[href^="' + location.origin + '/work/"]');
      if (projectLink) link = projectLink;
    }
    if (!link) return;

    /* Cmd/Ctrl click, new tab, etc. */
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    var url;

    try {
      url = new URL(link.href, location.href);
    } catch (e) {
      return;
    }

    /* Only links to this site */
    if (url.origin !== location.origin) return;

    /* Downloads (the resume's "Download .md" makes a blob: link) are the browser's job, not a page to open */
    if (link.hasAttribute("download") || url.protocol === "blob:") return;

    /* =====================================
       PROJECTS / ANCHORS
       ===================================== */

    if (url.hash) {
      return;
    }

    /* =====================================
       SAME PAGE
       ===================================== */

    if (
      url.pathname === location.pathname &&
      url.search === location.search
    ) {
      return;
    }

    /*
     * Cancel the click completely
     * before Super can handle it.
     */
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    // Load the destination without replacing the current history entry.
    location.assign(url.href);

  }, true);

})();
} catch (e) { console.error("[site-body] NAVIGATION", e); }

/* ===== FOOTER · shared animated footer on the home, About and listed cases ===== */
try {
(function () {

  const projectPaths = new Set([
    "/work/cabify-super-app",
    "/work/cabify-hubs",
    "/work/cabify-offer",
    "/work/cabify-design-ops",
    "/work/noa-evidence",
    "/work/noa-notes",
    "/work/noa-notes-case",
    "/work/smart-personalization-preview",
    "/work/cabify-super-app-preview",
    "/work/cabify-hubs-preview",
    "/work/cabify-offer-preview",
    "/work/cabify-design-ops-preview"
  ]);

  function currentPath() {
    return window.location.pathname.replace(/\/+$/, "") || "/";
  }

  function shouldShowFooter() {
    const path = currentPath();
    return path === "/" || path === "/about" || path === "/lab" || path === "/labs" || projectPaths.has(path);
  }

  function hideLegacyProjectFooter() {
    if (!projectPaths.has(currentPath())) return;
    const root = document.querySelector(".notion-root");
    if (!root) return;

    /* The old footer is a three-column Notion block.
       Keep the unique CTA and the Crafted at... credit. */
    const candidates = Array.from(root.querySelectorAll(".notion-column-list"));
    const legacy = candidates.reverse().find(function (node) {
      const text = (node.textContent || "").replace(/\s+/g, " ");
      return text.includes("© Albert Garcia") &&
        text.includes("About") && text.includes("Contact");
    });
    if (!legacy || legacy.classList.contains("portfolio-legacy-footer")) return;
    legacy.classList.add("portfolio-legacy-footer");

    /* Hide the old separator and blank spacers right before the links;
       the shared animated footer provides its own separator. */
    let previous = legacy.previousElementSibling;
    let inspected = 0;
    while (previous && inspected++ < 8) {
      if (previous.classList.contains("notion-divider")) {
        previous.classList.add("portfolio-legacy-footer-divider");
        break;
      }
      if (previous.classList.contains("notion-text") &&
          !(previous.textContent || "").trim()) {
        previous.classList.add("portfolio-legacy-footer-spacer");
        previous = previous.previousElementSibling;
      } else {
        break;
      }
    }
  }

  function createFooter() {

    const existingFooter = document.querySelector(".site-footer");

    if (projectPaths.has(currentPath())) hideLegacyProjectFooter();

    /* Do not display the project footer on the password gate. */
    if (!shouldShowFooter() ||
        (projectPaths.has(currentPath()) &&
         document.querySelector(".super-password-protection"))) {

      if (existingFooter) {
        existingFooter.remove();
      }

      return;
    }


    /* ====================================== */
    /* FIND CONTENT                           */
    /* ====================================== */

    const content = document.querySelector(".super-content");

    if (!content) return;


    /* ====================================== */
    /* ALREADY EXISTS                         */
    /* ====================================== */

    if (existingFooter) {
      return;
    }


    /* ====================================== */
    /* CREATE FOOTER                          */
    /* ====================================== */

    const footer = document.createElement("footer");

    footer.className = "site-footer";

    footer.innerHTML = `
      <div class="site-footer__content">

        <span>Made with</span>

        <span
          class="site-footer__heart"
          role="img"
          aria-label="love"
        >

          <span class="site-footer__heart-base"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="currentColor"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg></span>

          <span class="site-footer__floating-heart"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="currentColor"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg></span>
          <span class="site-footer__floating-heart"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="currentColor"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg></span>
          <span class="site-footer__floating-heart"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="currentColor"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg></span>
          <span class="site-footer__floating-heart"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="currentColor"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg></span>

        </span>

        <span>by Albert</span>

      </div>
    `;


    /* ====================================== */
    /* INSERT AT END OF PAGE                  */
    /* ====================================== */

    content.appendChild(footer);

  }


  /* ====================================== */
  /* INITIAL LOAD                            */
  /* ====================================== */

  createFooter();


  /* ====================================== */
  /* SUPER SPA NAVIGATION                    */
  /* ====================================== */

  const observer = new MutationObserver(function () {
    createFooter();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

})();
} catch (e) { console.error("[site-body] FOOTER", e); }

/* ===== LEGO BRICK · inline brick image next to the word Lego in one heading ===== */
try {
(() => {
  const headingId = 'block-6c6edf0c336b428f92932121984f4aa4';
  const brickUrl = 'https://superso.b-cdn.net/519845d4-c7ad-4331-a304-84fcd81f09b8/uploads/logo/dba3507b-c98a-4bf1-a287-48ef913578bc.png';

  function init() {
    const heading = document.getElementById(headingId);
    if (!heading || heading.querySelector('.ag-lego')) return;

    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement.closest('a, button, script, style')) continue;
      const match = /\bLego\b/.exec(node.textContent);
      if (!match) continue;

      const word = node.splitText(match.index);
      word.splitText(match[0].length);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ag-lego';
      button.textContent = match[0];
      const image = document.createElement('img');
      image.className = 'ag-lego__brick';
      image.src = brickUrl;
      image.alt = '';
      image.setAttribute('aria-hidden', 'true');
      image.width = 84;
      image.height = 84;
      image.draggable = false;
      button.appendChild(image);
      word.replaceWith(button);

      const show = () => button.classList.add('is-visible');
      const hide = () => button.classList.remove('is-visible');
      button.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') show();
      });
      button.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'touch') hide();
      });
      button.addEventListener('focus', () => {
        if (button.matches(':focus-visible')) show();
      });
      button.addEventListener('blur', hide);
      button.addEventListener('click', event => {
        if (event.detail === 0 || matchMedia('(hover: none)').matches) {
          button.classList.toggle('is-visible');
        }
      });
      button.addEventListener('keydown', event => {
        if (event.key === 'Escape') hide();
      });
      break;
    }
  }

  function start() {
    if (window.__agLegoObserver) window.__agLegoObserver.disconnect();
    init();
    // Super can mount About after navigating from another page.
    const observer = new MutationObserver(init);
    observer.observe(document.body, { childList: true, subtree: true });
    window.__agLegoObserver = observer;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
} catch (e) { console.error("[site-body] LEGO BRICK", e); }

/* ===== VIDEO PLAYER · autoplay player with play/pause, restart and timer ===== */
try {
(function () {
  "use strict";

  /* ===================================================== */
  /* GLOBAL VIDEO SYSTEM                                   */
  /* ===================================================== */

  if (window.__portfolioScopedVideosV2) return;
  window.__portfolioScopedVideosV2 = true;

  const VIDEO_SELECTOR = ".notion-video video";

  const CALLOUT_SELECTOR =
    '.notion-callout[class*="bg-"]:not(.bg-default)';

  const VISIBILITY_THRESHOLD = 0.35;

  const customVideos = new Map();
  const normalVideos = new WeakSet();

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );


  /* ===================================================== */
  /* BUTTON STATE                                          */
  /* ===================================================== */

  function updateButton(video) {
    const state = customVideos.get(video);
    if (!state) return;

    const paused = video.paused;

    state.button.classList.toggle(
      "is-paused",
      paused
    );

    const label = paused
      ? "Play video"
      : "Pause video";

    state.button.setAttribute("aria-label", label);
    state.button.setAttribute("title", label);
  }


  /* ===================================================== */
  /* PLAYBACK RULES                                        */
  /* ===================================================== */

  function shouldPlay(state) {
    if (
      document.hidden ||
      state.userPaused
    ) {
      return false;
    }

    // Manual playback is allowed with reduced motion.
    // It stops when the video leaves the viewport.

    if (state.manualPlaying) {
      return state.inViewport;
    }

    // Automatic playback

    return (
      state.inView &&
      !reducedMotion.matches
    );
  }


  /* ===================================================== */
  /* PLAY VIDEO                                            */
  /* ===================================================== */

  function playVideo(video) {
    const state = customVideos.get(video);

    if (
      !state ||
      !video.paused ||
      state.playPending
    ) {
      return;
    }

    try {
      const result = video.play();

      if (
        result &&
        typeof result.then === "function"
      ) {
        state.playPending = true;

        result
          .then(function () {
            state.playPending = false;

            // Respect changes while playback was pending

            if (!shouldPlay(state)) {
              video.pause();
            }

            updateButton(video);
          })
          .catch(function () {
            state.playPending = false;
            updateButton(video);
          });
      }
    } catch (error) {
      state.playPending = false;
      updateButton(video);
    }
  }


  /* ===================================================== */
  /* SYNCHRONIZE PLAYBACK                                  */
  /* ===================================================== */

  function syncPlayback(video) {
    const state = customVideos.get(video);
    if (!state) return;

    if (shouldPlay(state)) {
      playVideo(video);
    } else if (!video.paused) {
      video.pause();
    }

    updateButton(video);
  }


  /* ===================================================== */
  /* VIEWPORT OBSERVER                                     */
  /* ===================================================== */

  const visibilityObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        const video = entry.target;
        const state = customVideos.get(video);

        if (!state) return;

        state.inViewport = entry.isIntersecting;

        state.inView =
          entry.isIntersecting &&
          entry.intersectionRatio >= VISIBILITY_THRESHOLD;

        // Reset manual playback when fully outside

        if (!state.inViewport) {
          state.manualPlaying = false;
        }

        syncPlayback(video);
      });
    },
    {
      threshold: [
        0,
        VISIBILITY_THRESHOLD,
        0.75,
        1
      ]
    }
  );


  /* ===================================================== */
  /* NORMAL VIDEO                                          */
  /* Outside colored callouts                              */
  /* ===================================================== */

  function setupNormalVideo(video) {
    if (normalVideos.has(video)) return;

    normalVideos.add(video);

    // Disable autoplay

    video.autoplay = false;
    video.removeAttribute("autoplay");

    // Enable native browser controls

    video.controls = true;
    video.setAttribute("controls", "");

    // Native controls, but no download, playback speed, cast or picture-in-picture
    // (25 Nov 2026: this block used to restore them, undoing the no-download lock)

    video.setAttribute("controlslist", "nodownload noplaybackrate noremoteplayback");

    video.disablePictureInPicture = true;
    video.setAttribute("disablepictureinpicture", "");

    video.disableRemotePlayback = true;
    video.setAttribute("disableremoteplayback", "");

    video.addEventListener("contextmenu", function (e) { e.preventDefault(); });

    // Preserve original muted and loop settings

    video.pause();
  }


  /* ===================================================== */
  /* CUSTOM VIDEO                                          */
  /* Inside colored callouts                               */
  /* ===================================================== */

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "--:--";
    const elapsed = Math.max(0, Math.floor(seconds));
    return String(Math.floor(elapsed / 60)).padStart(2, "0") + ":" +
      String(elapsed % 60).padStart(2, "0");
  }

  function addVideoControls(video, frame) {

    const extras = document.createElement("div");
    extras.className = "video-autoplay-extras";

    const restart = document.createElement("button");
    restart.type = "button";
    restart.className = "video-autoplay-restart";
    restart.setAttribute("aria-label", "Restart video");
    restart.title = "Restart video";
    restart.innerHTML = '<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20C14.2333 20 16.125 19.225 17.675 17.675C19.225 16.125 20 14.2333 20 12C20 9.76667 19.225 7.875 17.675 6.325C16.125 4.775 14.2333 4 12 4C10.85 4 9.75 4.2375 8.7 4.7125C7.65 5.1875 6.75 5.86667 6 6.75V5C6 4.71667 5.90417 4.47917 5.7125 4.2875C5.52083 4.09583 5.28333 4 5 4C4.71667 4 4.47917 4.09583 4.2875 4.2875C4.09583 4.47917 4 4.71667 4 5V10C4 10.2833 4.09583 10.5208 4.2875 10.7125C4.47917 10.9042 4.71667 11 5 11H10C10.2833 11 10.5208 10.9042 10.7125 10.7125C10.9042 10.5208 11 10.2833 11 10C11 9.71667 10.9042 9.47917 10.7125 9.2875C10.5208 9.09583 10.2833 9 10 9H6.8C7.33333 8.06667 8.0625 7.33333 8.9875 6.8C9.9125 6.26667 10.9167 6 12 6C13.6667 6 15.0833 6.58333 16.25 7.75C17.4167 8.91667 18 10.3333 18 12C18 13.6667 17.4167 15.0833 16.25 16.25C15.0833 17.4167 13.6667 18 12 18C10.8667 18 9.82917 17.7125 8.8875 17.1375C7.94583 16.5625 7.21667 15.7917 6.7 14.825C6.56667 14.5917 6.37917 14.4292 6.1375 14.3375C5.89583 14.2458 5.65 14.2417 5.4 14.325C5.13333 14.4083 4.94167 14.5833 4.825 14.85C4.70833 15.1167 4.71667 15.3667 4.85 15.6C5.53333 16.9333 6.50833 18 7.775 18.8C9.04167 19.6 10.45 20 12 20Z"/></svg>';

    const timer = document.createElement("span");
    timer.className = "video-autoplay-timer";

    function updateTimer() {
      const text = formatTime(video.currentTime) + " / " + formatTime(video.duration);
      if (text !== timer.textContent) timer.textContent = text;
      restart.disabled = video.readyState === 0;
    }

    ["loadedmetadata", "durationchange", "timeupdate", "seeked", "emptied"].forEach(function (type) {
      video.addEventListener(type, updateTimer);
    });

    restart.addEventListener("click", function (event) {
      event.stopPropagation();
      video.currentTime = 0;
      updateTimer();
    });

    const hoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let idleTimer;

    function showControlsOnPointer(event) {
      if (event.pointerType === "touch" || !hoverPointer.matches) return;
      clearTimeout(idleTimer);
      frame.classList.remove("video-autoplay-idle", "video-autoplay-resumed");
      idleTimer = setTimeout(function () {
        frame.classList.add("video-autoplay-idle");
      }, 2500);
    }

    frame.addEventListener("pointerenter", showControlsOnPointer);
    frame.addEventListener("pointermove", showControlsOnPointer);
    frame.addEventListener("pointerleave", function () {
      clearTimeout(idleTimer);
      frame.classList.remove("video-autoplay-idle", "video-autoplay-resumed");
    });

    frame.addEventListener("focusout", function (event) {
      if (!frame.contains(event.relatedTarget)) frame.classList.remove("video-autoplay-resumed");
    });

    extras.append(restart, timer);
    frame.append(extras);
    updateTimer();
    addProgressRing(video, frame);
  }

  // Ring inside the play/pause button that fills with the video. Touch only (css/site-components.css):
  // with a mouse the timer already shows on hover. Only on videos long enough that you wonder how much is left.
  const RING_MIN_SECONDS = 30;

  function addProgressRing(video, frame) {
    const button = frame.querySelector(".video-playback-toggle");
    if (!button || button.querySelector(".video-ring")) return;

    button.insertAdjacentHTML("beforeend", '<svg class="video-ring" aria-hidden="true" focusable="false" width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="18.5"/><circle cx="22" cy="22" r="18.5" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100"/></svg>');

    const progress = button.querySelector(".video-ring").lastElementChild;
    let frameId = 0;

    function draw() {
      const long = video.duration >= RING_MIN_SECONDS && Number.isFinite(video.duration);
      button.classList.toggle("has-ring", long);
      if (long) progress.setAttribute("stroke-dashoffset", (100 - 100 * video.currentTime / video.duration).toFixed(2));
    }

    function loop() {
      draw();
      frameId = video.paused || !video.isConnected ? 0 : requestAnimationFrame(loop);
    }

    ["loadedmetadata", "durationchange", "seeked", "pause"].forEach(function (type) {
      video.addEventListener(type, draw);
    });
    video.addEventListener("play", function () { if (!frameId) loop(); });

    draw();
  }

  function setupCustomVideo(video) {
    if (customVideos.has(video)) return;

    const container = video.closest(".notion-video");
    if (!container) return;


    /* --------------------------------------------------- */
    /* VIDEO SETTINGS                                      */
    /* --------------------------------------------------- */

    video.muted = true;
    video.defaultMuted = true;

    video.loop = true;
    video.playsInline = true;

    video.setAttribute("muted", "");
    video.setAttribute("loop", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    // Autoplay is managed through IntersectionObserver

    video.autoplay = false;
    video.removeAttribute("autoplay");


    /* --------------------------------------------------- */
    /* DISABLE NATIVE CONTROLS                             */
    /* --------------------------------------------------- */

    function disableNativeControls() {
      if (
        video.controls ||
        video.hasAttribute("controls")
      ) {
        video.controls = false;
        video.removeAttribute("controls");
      }
    }

    disableNativeControls();

    video.setAttribute(
      "controlslist",
      "nodownload noplaybackrate noremoteplayback"
    );

    video.disablePictureInPicture = true;
    video.setAttribute(
      "disablepictureinpicture",
      ""
    );

    video.disableRemotePlayback = true;
    video.setAttribute(
      "disableremoteplayback",
      ""
    );


    /* --------------------------------------------------- */
    /* OBSERVE NATIVE CONTROLS                             */
    /* --------------------------------------------------- */

    // If Super or another script restores controls,
    // disable them again.

    const nativeControlsObserver = new MutationObserver(
      function () {
        disableNativeControls();
      }
    );

    nativeControlsObserver.observe(video, {
      attributes: true,
      attributeFilter: ["controls"]
    });


    /* --------------------------------------------------- */
    /* INITIAL PLAYBACK STATE                              */
    /* --------------------------------------------------- */

    video.pause();


    /* --------------------------------------------------- */
    /* CREATE VIDEO FRAME                                  */
    /* --------------------------------------------------- */

    // The frame wraps only the video.
    // Captions remain outside the frame.

    let frame = video.closest(
      ".portfolio-video-frame"
    );

    if (!frame) {
      frame = document.createElement("div");
      frame.className = "portfolio-video-frame";

      video.parentNode.insertBefore(frame, video);
      frame.appendChild(video);
    }


    /* --------------------------------------------------- */
    /* CREATE PLAY / PAUSE BUTTON                          */
    /* --------------------------------------------------- */

    let button = frame.querySelector(
      ".video-playback-toggle"
    );

    if (!button) {
      button = document.createElement("button");

      button.type = "button";
      button.className =
        "video-playback-toggle is-paused";

      frame.appendChild(button);
    }

    button.setAttribute(
      "aria-label",
      "Play video"
    );

    button.setAttribute(
      "title",
      "Play video"
    );


    /* --------------------------------------------------- */
    /* INTERNAL STATE                                      */
    /* --------------------------------------------------- */

    const state = {
      button: button,

      inView: false,
      inViewport: false,

      userPaused: false,
      manualPlaying: false,

      playPending: false,

      nativeControlsObserver: nativeControlsObserver
    };

    customVideos.set(video, state);
    addVideoControls(video, frame);


    /* --------------------------------------------------- */
    /* MANUAL PLAY / PAUSE                                 */
    /* --------------------------------------------------- */

    button.addEventListener(
      "click",
      function (event) {
        event.preventDefault();
        event.stopPropagation();

        const resuming = video.paused;
        frame.classList.toggle("video-autoplay-paused", !resuming);
        frame.classList.toggle("video-autoplay-resumed", resuming);

        if (resuming) {
          // User explicitly requests playback

          state.userPaused = false;
          state.manualPlaying = true;
          state.inViewport = true;

          playVideo(video);
        } else {
          // User explicitly pauses playback

          state.userPaused = true;
          state.manualPlaying = false;

          video.pause();
        }

        updateButton(video);
      }
    );


    /* --------------------------------------------------- */
    /* VIDEO EVENTS                                        */
    /* --------------------------------------------------- */

    video.addEventListener(
      "play",
      function () {
        // Prevent unwanted playback

        if (!shouldPlay(state)) {
          video.pause();
        }

        disableNativeControls();
        updateButton(video);
      }
    );

    video.addEventListener(
      "pause",
      function () {
        updateButton(video);
      }
    );

    video.addEventListener(
      "ended",
      function () {
        updateButton(video);
      }
    );


    /* --------------------------------------------------- */
    /* MEDIA READY EVENTS                                  */
    /* --------------------------------------------------- */

    video.addEventListener(
      "loadedmetadata",
      function () {
        syncPlayback(video);
      }
    );

    video.addEventListener(
      "canplay",
      function () {
        syncPlayback(video);
      }
    );


    /* --------------------------------------------------- */
    /* START OBSERVING                                     */
    /* --------------------------------------------------- */

    updateButton(video);

    visibilityObserver.observe(video);
  }


  /* ===================================================== */
  /* DETECT VIDEO TYPE                                     */
  /* ===================================================== */

  function setupVideo(video) {
    const coloredCallout = video.closest(
      CALLOUT_SELECTOR
    );

    if (coloredCallout) {
      setupCustomVideo(video);
    } else {
      setupNormalVideo(video);
    }
  }


  /* ===================================================== */
  /* SCAN VIDEOS                                           */
  /* ===================================================== */

  function scanVideos() {
    document
      .querySelectorAll(VIDEO_SELECTOR)
      .forEach(setupVideo);


    /* --------------------------------------------------- */
    /* CLEAN UP DISCONNECTED VIDEOS                        */
    /* --------------------------------------------------- */

    customVideos.forEach(function (state, video) {
      if (!video.isConnected) {
        visibilityObserver.unobserve(video);

        // Disconnect per-video observer

        if (state.nativeControlsObserver) {
          state.nativeControlsObserver.disconnect();
        }

        customVideos.delete(video);
      }
    });
  }


  /* ===================================================== */
  /* SUPER DYNAMIC NAVIGATION                              */
  /* ===================================================== */

  let scanScheduled = false;

  function scheduleScan() {
    if (scanScheduled) return;

    scanScheduled = true;

    requestAnimationFrame(function () {
      scanScheduled = false;
      scanVideos();
    });
  }


  function start() {
    scanVideos();

    const mutationObserver = new MutationObserver(
      scheduleScan
    );

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }


  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );
  } else {
    start();
  }


  /* ===================================================== */
  /* BACKGROUND TABS                                       */
  /* ===================================================== */

  document.addEventListener(
    "visibilitychange",
    function () {
      customVideos.forEach(function (state, video) {
        syncPlayback(video);
      });
    }
  );


  /* ===================================================== */
  /* REDUCED MOTION                                        */
  /* ===================================================== */

  if (
    typeof reducedMotion.addEventListener === "function"
  ) {
    reducedMotion.addEventListener(
      "change",
      function () {
        customVideos.forEach(function (state, video) {
          syncPlayback(video);
        });
      }
    );
  }

})();
} catch (e) { console.error("[site-body] VIDEO PLAYER", e); }

/* ===== DARK FOOTER · dark lead-in band before the footer (v2) ===== */
try {
(function () {
  "use strict";
  if (window.__portfolioDarkFooterV2) return;
  window.__portfolioDarkFooterV2 = true;
  const cta = {
    "/":"block-3e80ae07b1dc8051a52ecdd235ab61a9",
    "/about":"block-61d218be0cf545b7a440f39a6dd5d5f3",
    "/work/cabify-super-app":"block-f47e2e00c96a46f1abdeb805c613907c",
    "/work/cabify-hubs":"block-b70155c1d4d447a6965671113bb48828",
    "/work/cabify-offer":"block-345f39b490b442c9842a9a0c5792ffa6",
    "/work/cabify-design-ops":"block-aba6dca611fd4dc9a26ad9e0edcd31ce",
    "/work/noa-evidence":"block-3420ae07b1dc8197a1bdc4a46afdf27d",
    "/work/noa-evidence-case":"block-3670ae07b1dc809983b8ee49d3a35689",
    "/work/noa-notes":"block-2fa0ae07b1dc8065b717eb9b704bb3d5",
    "/work/noa-notes-case":"block-2ec0ae07b1dc811cac87f7056f6cdcfd"
  };
  let observedRoot=null, observedContent=null, observedFooter=null;
  const layoutObserver=typeof ResizeObserver==="function"?new ResizeObserver(schedule):null;
  function path(){return location.pathname.replace(/\/+$/,"")||"/";}
  function run(){
    const content=document.querySelector(".super-content");
    if(!content||document.querySelector(".super-password-protection"))return;
    /* Pages without a fixed block id (e.g. the Noa Notes draft, whose blocks
       change when it is rewritten) find the closing CTA heading by its text. */
    const byText=["/work/noa-notes","/work/noa-notes-draft","/work/noa-evidence","/work/noa-evidence-draft","/work/cabify-super-app","/work/cabify-hubs","/work/cabify-offer","/work/cabify-design-ops","/work/cabify-super-app-preview","/work/cabify-hubs-preview","/work/cabify-offer-preview","/work/cabify-design-ops-preview"];
    let heading=document.getElementById(cta[path()]);
    if(!heading&&byText.indexOf(path())!==-1){
      heading=Array.from(content.querySelectorAll(".notion-root > .notion-heading, .notion-root h1.notion-heading")).find(function(h){
        return /Let.s create something meaningful/i.test(h.textContent||"");
      })||null;
    }
    const footer=content.querySelector(".site-footer");
    if(!heading||!footer)return;
    const root=heading.closest(".notion-root");
    if(!root)return;
    let node=heading;
    while(node&&node.parentElement!==root)node=node.parentElement;
    if(!node||node.parentElement!==root)return;
    if(layoutObserver&&(root!==observedRoot||content!==observedContent||footer!==observedFooter)){
      layoutObserver.disconnect();
      layoutObserver.observe(root);
      layoutObserver.observe(content);
      layoutObserver.observe(footer);
      observedRoot=root; observedContent=content; observedFooter=footer;
    }
    let spacer=node.previousElementSibling;
    if(!spacer||!spacer.classList.contains("portfolio-dark-lead-in")){
      spacer=document.createElement("div");
      spacer.className="portfolio-dark-lead-in";
      spacer.setAttribute("aria-hidden","true");
      root.insertBefore(spacer,node);
    }
    if(!heading.classList.contains("portfolio-dark-copy")){
      let previous=spacer.previousElementSibling;
      for(let i=0;previous&&i<6;i++){
        if(previous.classList.contains("notion-divider")){
          previous.classList.add("portfolio-dark-previous-divider");
          break;
        }
        if(previous.classList.contains("notion-text")&&!(previous.textContent||"").trim())
          previous=previous.previousElementSibling;
        else break;
      }
      let el=node;
      while(el&&el.id!=="block-052d9097092741ea9a90c89790b18d31"){
        el.classList.add("portfolio-dark-copy");
        if(el.classList.contains("notion-text")&&!(el.textContent||"").trim())
          el.classList.add("portfolio-closing-empty");
        el=el.nextElementSibling;
      }
    }
    let backdrop=content.querySelector(".portfolio-dark-backdrop");
    if(!backdrop){
      backdrop=document.createElement("div");
      backdrop.className="portfolio-dark-backdrop";
      backdrop.setAttribute("aria-hidden","true");
    }
    if(backdrop.parentElement!==spacer)spacer.appendChild(backdrop);
    /* The top is anchored by CSS to the spacer in document flow.
       Only the length to the signature is measured. */
    const start=backdrop.getBoundingClientRect().top;
    const bottom=footer.getBoundingClientRect().bottom+4;
    const height=Math.max(0,bottom-start);
    if(height>0&&Math.abs((parseFloat(backdrop.style.height)||0)-height)>0.5){
      backdrop.style.height=height+"px";
    }
  }
  let scheduled=false;
  function schedule(){
    if(scheduled)return;
    scheduled=true;
    requestAnimationFrame(function(){
      scheduled=false;
      run();
    });
  }
  function start(){
    schedule();
    window.addEventListener("resize",schedule);
    window.addEventListener("pageshow",schedule);
    document.addEventListener("routeChangeComplete",schedule);
    window.addEventListener("popstate",schedule);
    document.addEventListener("load",schedule,true);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(schedule);
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==="complete")start();
  else window.addEventListener("load",start,{once:true});
})();
} catch (e) { console.error("[site-body] DARK FOOTER", e); }

/* ===== NAVBAR · home logo scrolls to top ===== */
try {
/* NAVBAR | home logo scroll-to-top */
(function () {
  if (window.__portfolioHomeLogoScroll) return;
  window.__portfolioHomeLogoScroll = true;
  window.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if ((location.pathname.replace(/\/+$/, "") || "/") !== "/") return;
    const link = event.target && event.target.closest && event.target.closest(".super-navbar a");
    if (!link || !link.querySelector(".super-navbar__logo-text")) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== "/") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, true);
  document.documentElement.setAttribute("data-portfolio-logo-scroll", "ready");
})();
} catch (e) { console.error("[site-body] NAVBAR", e); }

/* ===== CAROUSEL · brown callout: prev/next arrows, hidden at the ends ===== */
try {
/* CAROUSEL · brown callout: prev/next arrows, hidden at the ends. */
(function () {
  "use strict";
  if (window.__portfolioCarousel) return;
  window.__portfolioCarousel = true;
  var SEL = ".super-content .notion-callout.bg-brown-light";
  var ICON = {
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>'
  };
  function cardStep(track) {
    var card = track.querySelector(":scope > .notion-image, :scope > .notion-video");
    if (!card) return track.clientWidth;
    var gap = parseFloat(getComputedStyle(track).columnGap) || 16;
    return card.getBoundingClientRect().width + gap;
  }
  function update(callout) {
    var track = callout.querySelector(":scope > .notion-callout__content");
    var prev = callout.querySelector(".portfolio-carousel-btn--prev");
    var next = callout.querySelector(".portfolio-carousel-btn--next");
    if (!track || !prev || !next) return;
    var max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
    var ref = callout.parentElement;
    if (ref) {
      var r = ref.getBoundingClientRect();
      var cs = getComputedStyle(ref);
      var left = r.left + (parseFloat(cs.paddingLeft) || 0);
      callout.style.setProperty("--pc-text-left", Math.max(16, Math.round(left)) + "px");
    }
    var img = track.querySelector(":scope > .notion-image img, :scope > .notion-video video");
    if (img && img.offsetHeight) {
      callout.style.setProperty("--pc-arrow-top", (img.offsetTop + img.offsetHeight / 2) + "px");
    }
  }
  function setup(callout) {
    if (callout.dataset.carouselReady === "1") { update(callout); return; }
    var track = callout.querySelector(":scope > .notion-callout__content");
    if (!track || track.querySelectorAll(":scope > .notion-image, :scope > .notion-video").length < 2) return;
    callout.dataset.carouselReady = "1";
    ["prev", "next"].forEach(function (dir) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "portfolio-carousel-btn portfolio-carousel-btn--" + dir;
      b.setAttribute("aria-label", dir === "prev" ? "Previous image" : "Next image");
      b.innerHTML = ICON[dir];
      b.addEventListener("click", function () {
        track.scrollBy({ left: (dir === "prev" ? -1 : 1) * cardStep(track), behavior: "smooth" });
      });
      callout.appendChild(b);
    });
    track.addEventListener("scroll", function () { update(callout); }, { passive: true });
    // A carousel the reader hasn't touched starts at its first slide. The case
    // CSS arrives after the page is drawn; when it lands, Chrome re-snaps the
    // track and lands on the second slide (17 Dec 2026, Noa Evidence "Explored").
    // Any scroll of an untouched track while the carousel is off screen is undone.
    var touched = false;
    var touch = function (e) {
      if (e.type === "wheel" && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      var t = e.target;
      if (t && t.closest && (callout.contains(t) || (callout.nextElementSibling && callout.nextElementSibling.contains(t)))) touched = true;
    };
    ["pointerdown", "touchstart", "keydown", "wheel"].forEach(function (ev) {
      document.addEventListener(ev, touch, { passive: true, capture: true });
    });
    var home = function () {
      if (touched || track.scrollLeft < 2) return;
      var r = callout.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) return;
      track.scrollTo({ left: 0, behavior: "instant" });
    };
    track.addEventListener("scroll", home, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(home).observe(track);
    home();
    var imgs = track.querySelectorAll("img");
    imgs.forEach(function (img) {
      img.addEventListener("load", function () { update(callout); });
    });
    // Slides off to the side never enter the viewport, so lazy loading
    // would leave them unmeasured. Load them all once the carousel is near
    // the screen (P12, 2 Dec 2026), not on page load.
    var eager = function () { imgs.forEach(function (img) { if (img.loading === "lazy") img.loading = "eager"; }); };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); eager(); }
      }, { rootMargin: "800px 0px" });
      io.observe(callout);
    } else eager();
    update(callout);
  }
  var timer = null;
  function runNow() {
    timer = null;
    try { document.querySelectorAll(SEL).forEach(setup); }
    catch (e) { console.error("[carousel]", e); }
  }
  function scan() {
    if (timer) return;
    timer = setTimeout(runNow, 60);
  }
  function start() {
    runNow();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", scan);
    document.addEventListener("routeChangeComplete", scan);
  }
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  setTimeout(runNow, 1500);
})();
} catch (e) { console.error("[site-body] CAROUSEL", e); }

/* ===== VIDEOS · no download item in the browser's video menu ===== */
try {
(function(){
  function lock(v){
    if(v.dataset.noDl) return; v.dataset.noDl='1';
    v.setAttribute('controlsList','nodownload noremoteplayback noplaybackrate');
    v.setAttribute('disablePictureInPicture','');
    v.disablePictureInPicture=true;
    v.addEventListener('contextmenu',function(e){e.preventDefault();});
  }
  function run(){document.querySelectorAll('video').forEach(lock);}
  run();
  new MutationObserver(run).observe(document.documentElement,{childList:true,subtree:true});
})();
} catch (e) { console.error("[site-body] VIDEOS", e); }

/* ===== DECISIONS INDEX · pink four-column callout with numbered items ===== */
try {
/* Decisions index · a pink four-column callout with numbered items and matching Decision headings. */
(function () {
  if (window.__portfolioDecisionsIndex) return;
  window.__portfolioDecisionsIndex = true;

  var calloutSelector = ".notion-callout.bg-pink-light";
  var targets = new WeakMap();
  var corrections = [];
  var scheduled = false;

  function mount() {
    scheduled = false;
    document.querySelectorAll(".super-content .notion-root").forEach(function (root) {
      var callouts = Array.from(root.querySelectorAll(calloutSelector)).map(function (callout) {
        var columns = Array.from(callout.querySelectorAll(":scope > .notion-callout__content > .notion-column-list > .notion-column"));
        if (columns.length !== 4) return null;

        var numbers = columns.map(function (column) {
          var title = column.querySelector(":scope > .notion-text");
          var match = title && title.textContent.trim().match(/^0?([1-4])\b/);
          return match ? Number(match[1]) : null;
        });
        if (!numbers.every(Boolean) || new Set(numbers).size !== 4) return null;
        return { callout: callout, columns: columns, numbers: numbers };
      }).filter(Boolean);

      if (!callouts.length) return;
      var headings = Array.from(root.querySelectorAll(".notion-heading"));
      callouts.forEach(function (index, position) {
        var next = callouts[position + 1];
        var sectionHeadings = new Map();
        headings.forEach(function (heading) {
          if (!(index.callout.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
          if (index.callout.contains(heading)) return;
          if (next && !(heading.compareDocumentPosition(next.callout) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
          var match = heading.textContent.trim().match(/^DECISION\s+0?([1-4])\b/i);
          if (match && !sectionHeadings.has(Number(match[1]))) sectionHeadings.set(Number(match[1]), heading);
        });

        if (!index.numbers.every(function (number) { return sectionHeadings.has(number); })) return;
        index.callout.setAttribute("data-decision-index", "");
        index.columns.forEach(function (column, i) {
          targets.set(column, sectionHeadings.get(index.numbers[i]));
          column.setAttribute("tabindex", "0");
          column.setAttribute("role", "link");
        });
      });
    });
  }

  function scheduleMount() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(mount);
  }

  function jump(event) {
    var item = event.target.closest && event.target.closest("[data-decision-index] .notion-column");
    var heading = targets.get(item);
    if (!heading || !heading.isConnected) return;
    event.preventDefault();
    corrections.forEach(clearTimeout);
    corrections = [];

    function destination() {
      var navbar = document.querySelector(".super-navbar");
      var offset = (navbar ? navbar.getBoundingClientRect().height : 64) + 24;
      return Math.max(0, heading.getBoundingClientRect().top + window.scrollY - offset);
    }

    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: destination(), behavior: reducedMotion ? "instant" : "smooth" });
    // Re-align if lazy-loaded media shifts the destination during the jump.
    corrections = [350, 800, 1300, 1900].map(function (delay, index, delays) {
      return setTimeout(function () {
        if (!heading.isConnected) return;
        var top = destination();
        if (Math.abs(window.scrollY - top) > 4) {
          window.scrollTo({ top: top, behavior: reducedMotion || index === delays.length - 1 ? "instant" : "smooth" });
        }
      }, delay);
    });
  }

  function start() {
    mount();
    new MutationObserver(scheduleMount).observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener("click", jump);
    document.addEventListener("keydown", function (event) {
      if ((event.key === "Enter" || event.key === " ") && !event.repeat) jump(event);
    });
  }

  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
})();
} catch (e) { console.error("[site-body] DECISIONS INDEX", e); }

/* ===== SHARP IMAGES ON PHONES ===== */
try {
/* SHARP IMAGES ON PHONES (26 Nov 2026) · on small screens Super requests case images at width=640/800, which looks soft on 3x screens and blurs on pinch-zoom.
   Ask the image service for 2048px instead (case pages and project cards only). Only the src attribute changes; no node is moved. */
(function(){
  if(window.__portfolioSharpPhone)return;window.__portfolioSharpPhone=true;
  var mq=matchMedia("(max-width: 1023px)"),W=2048;
  var sel=".parent-page__work .notion-root :is(.notion-image,.notion-collection-card__cover) img, .page__index .notion-collection-card__cover img";
  function bump(){
    if(!mq.matches)return;
    document.querySelectorAll(sel).forEach(function(img){
      var s=img.getAttribute("src")||"";
      var m=s.match(/[?&]width=(\d+)/);
      if(!m||+m[1]>=W||s.indexOf("assets.super.so")<0)return;
      img.setAttribute("src",s.replace(/([?&]width=)\d+/,"$1"+W));
      if(img.hasAttribute("srcset"))img.removeAttribute("srcset");
    });
  }
  var pending=false;function schedule(){if(pending)return;pending=true;requestAnimationFrame(function(){pending=false;bump();});}
  function start(){bump();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});document.addEventListener("routeChangeComplete",schedule);}
  if(document.readyState==="complete")start();else window.addEventListener("load",start,{once:true});
})();
} catch (e) { console.error("[site-body] SHARP IMAGES ON PHONES", e); }

/* ===== ADAPTIVE FAVICON · black mark on light browser chrome, white on dark ===== */
try {
(function(){
  var SVG='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Cstyle%3Erect%7Bfill:%230D0D0D%7D%40media (prefers-color-scheme:dark)%7Brect%7Bfill:%23fff%7D%7D%3C/style%3E%3Crect x=%226%22 y=%222%22 width=%227%22 height=%227%22/%3E%3Crect x=%2213%22 y=%222%22 width=%227%22 height=%227%22/%3E%3Crect x=%226%22 y=%229%22 width=%227%22 height=%227%22/%3E%3Crect x=%2220%22 y=%229%22 width=%227%22 height=%227%22/%3E%3Crect x=%226%22 y=%2216%22 width=%227%22 height=%227%22/%3E%3Crect x=%2213%22 y=%2216%22 width=%227%22 height=%227%22/%3E%3Crect x=%2220%22 y=%2216%22 width=%227%22 height=%227%22/%3E%3Crect x=%226%22 y=%2223%22 width=%227%22 height=%227%22/%3E%3Crect x=%2220%22 y=%2223%22 width=%227%22 height=%227%22/%3E%3C/svg%3E';
  function apply(){
    var el=document.getElementById("ag-favicon");
    if(!el){el=document.createElement("link");el.id="ag-favicon";el.rel="icon";el.type="image/svg+xml";el.href=SVG;}
    /* keep ours as the last icon link so it wins over the PNG */
    if(document.head.lastElementChild!==el)document.head.appendChild(el);
  }
  apply();
  var p=false;new MutationObserver(function(){if(p)return;p=true;requestAnimationFrame(function(){p=false;var l=document.querySelectorAll('link[rel~="icon"]');if(l[l.length-1]&&l[l.length-1].id!=="ag-favicon")apply();});}).observe(document.head,{childList:true});
})();
} catch (e) { console.error("[site-body] ADAPTIVE FAVICON", e); }

/* ===== METRIC ODOMETER · the big impact numbers in the cases roll in ===== */
try {
(function(){
  if(window.__agOdometer2)return;window.__agOdometer2=true;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  /* also the figures of the dark stats band (orange callout, right column: 5.8h, 45%, 4 in 10), added 27 Nov 2026 */
  var SEL=".parent-page__work .notion-root h1.notion-heading:has(.highlighted-background),.parent-page__work .notion-root .notion-callout.bg-orange-light .notion-column:last-child h3.notion-heading",DUR=1400,STEP=70;
  function prep(h){
    if(h.dataset.agOdo2)return;h.dataset.agOdo2="1";
    var w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),nodes=[],n;
    while((n=w.nextNode()))if(/\d/.test(n.nodeValue))nodes.push(n);
    if(!nodes.length)return;
    nodes.forEach(function(t){var f=document.createDocumentFragment();
      t.nodeValue.split("").forEach(function(c){if(/\s/.test(c)){f.appendChild(document.createTextNode(c));return}
        var s=document.createElement("span");s.className=/\d/.test(c)?"ag-c ag-d":"ag-c";s.textContent=c;f.appendChild(s)});
      t.parentNode.replaceChild(f,t)});
    h.classList.add("ag-odo-wait");io.observe(h);
  }
  function run(h){
    var hr=h.getBoundingClientRect(),layer=document.createElement("span");layer.className="ag-odo-layer";layer.setAttribute("aria-hidden","true");
    if(getComputedStyle(h).position==="static")h.style.position="relative";
    /* every character (digits and $, M, k, +, %) is redrawn in the same overlay, so they all snap to pixels the same way */
    var digits=h.querySelectorAll(".ag-c"),cols=[],j=0;
    digits.forEach(function(d){var isD=d.classList.contains("ag-d"),i=isD?j++:0;
      var r=d.getBoundingClientRect(),ds=getComputedStyle(d),win=document.createElement("span");win.className="ag-odo-win";
      win.style.cssText="left:"+(r.left-hr.left-h.clientLeft)+"px;top:"+(r.top-hr.top-h.clientTop)+"px;width:"+r.width+"px;height:"+r.height+"px";
      var col=document.createElement("span");col.className="ag-odo-col2";
      col.style.cssText="font:"+ds.font+"!important;letter-spacing:"+ds.letterSpacing+"!important;font-feature-settings:"+ds.fontFeatureSettings+"!important;color:"+getComputedStyle(d.parentNode).color+"!important;line-height:"+r.height+"px!important";
      if(!isD){var y=document.createElement("span");y.textContent=d.textContent;col.appendChild(y);win.appendChild(col);layer.appendChild(win);return}
      for(var k=0;k<20;k++){var x=document.createElement("span");x.textContent=k%10;col.appendChild(x)}
      win.appendChild(col);layer.appendChild(win);col.style.transitionDelay=(i*STEP)+"ms";col.dataset.to=10+(+d.textContent);cols.push(col);
    });
    h.appendChild(layer);h.classList.remove("ag-odo-wait");h.classList.add("ag-odo-rolling");
    requestAnimationFrame(function(){requestAnimationFrame(function(){cols.forEach(function(c){c.style.transform="translateY("+(-c.dataset.to*5)+"%)"})})});
    /* the rolled digits stay where they stopped: swapping back to the text re-snapped them by a pixel (visible on retina).
       Only a resize (layout changes under the overlay) hands the number back to the text. */
    layers.push([h,layer]);
  }
  var layers=[];
  window.addEventListener("resize",function(){var w=innerWidth;if(w===lastW)return;lastW=w;layers.forEach(function(p){p[0].classList.remove("ag-odo-rolling");p[1].remove()});layers=[]},{passive:true});
  var lastW=innerWidth;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);
    (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){run(e.target)})}})},{threshold:.6});
  var pend=false;
  function scan(){pend=false;document.querySelectorAll(SEL).forEach(prep)}
  function sched(){if(!pend){pend=true;requestAnimationFrame(scan)}}
  function start(){sched();new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});document.addEventListener("routeChangeComplete",sched)}
  if(document.readyState==="complete")start();else window.addEventListener("load",start,{once:true});
})();
} catch (e) { console.error("[site-body] METRIC ODOMETER", e); }

/* ===== MOBILE MENU EMAIL · the phone menu's E-mail button ===== */
try {
(function(){
var SEL='.super-navbar__menu a[href^="mailto:"]',el=null,CHK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',CPY='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
function build(a){
 var addr=decodeURIComponent(a.getAttribute("href").slice(7).split("?")[0]);
 var d=document.createElement("div");d.className="pf-mcta";
 d.innerHTML='<a class="pf-b pf-mail" href="mailto:'+addr+'">Email me</a><button type="button" class="pf-b pf-copy" aria-label="Copy email address">'+CPY+'</button><span class="pf-t" role="status" aria-live="polite"></span>';
 var m=d.querySelector(".pf-mail"),c=d.querySelector(".pf-copy"),t=d.querySelector(".pf-t");
 function done(){d.classList.add("is-copied");m.innerHTML=CHK+"<span>Copied</span>";t.textContent="Email copied";clearTimeout(c._t);c._t=setTimeout(function(){d.classList.remove("is-copied");m.textContent="Email me";t.textContent=""},2000)}
 function fb(){var x=document.createElement("textarea");x.value=addr;x.style.position="fixed";x.style.opacity="0";document.body.appendChild(x);x.select();try{document.execCommand("copy")}catch(e){}x.remove();done()}
 c.onclick=function(){navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(addr).then(done,fb):fb()};
 return d;
}
function sync(){
 var a=matchMedia("(max-width:768px)").matches&&document.querySelector(SEL);
 if(a&&!el){el=build(a);el.style.opacity="0";el.style.transition="opacity 150ms ease-out";document.body.appendChild(el);document.documentElement.classList.add("pf-mcta-on");track(el)}
 else if(!a&&el){el.remove();el=null;document.documentElement.classList.remove("pf-mcta-on")}
}
/* follow the hidden menu link every frame (the menu animates in), show only once it has settled */
function track(me){var last=null,still=0;(function tick(){if(el!==me)return;var a=document.querySelector(SEL);if(a){var r=a.getBoundingClientRect();if(r.height){var y=Math.round(r.top+(r.height-48)/2);if(y===last)still++;else{still=0;last=y;me.style.top=y+"px"}if(still>=4)me.style.opacity="1"}}requestAnimationFrame(tick)})()}
addEventListener("resize",function(){sched()});
var p=0;function sched(){if(!p){p=1;requestAnimationFrame(function(){p=0;sync()})}}
function start(){sync();new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",start,{once:true}):start();
})();
} catch (e) { console.error("[site-body] MOBILE MENU EMAIL", e); }
