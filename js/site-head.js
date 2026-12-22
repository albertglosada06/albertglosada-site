/* Site head scripts · albertglosada.com.
   Moved out of the Super site head slot on 3 Dec 2026. Loaded by one <script src> (no defer, no async) in the site head,
   so each one still runs at the same moment as when it was inline. The font preload stays inline in Super. */

/* Shared by the scripts below: true once React has hydrated the page (article.notion-root carries a __reactFiber key),
   or when there is no article, or after 4s. Touching the page content earlier makes React throw error #418 and render it again.
   When it returns false it calls retry again 60ms later. */
var agT0 = Date.now();
function agReady(retry) {
  var a = document.querySelector("article.notion-root");
  if (!a || Date.now() - agT0 > 4000 || Object.keys(a).some(function (k) { return k.indexOf("__reactFiber") === 0; })) return true;
  setTimeout(retry, 60);
  return false;
}

/* ===== CASE HERO HOLD (16 Dec 2026) =====
   Super's loader (the mark) leaves as soon as the case is drawn, but the hero image is lazy and only starts loading then,
   so the case showed its text and an empty band, and the picture landed seconds later. Now, on /work pages, the case
   stays hidden behind the same mark until the hero image has loaded and decoded (at most 2.5s), and that image is
   requested first (eager, high priority). Works for the first load, after the password and on in-site navigation.
   Only a <style> in the head is switched, so React's markup is never touched. When the hold ends, html gets
    .ag-case-shown: the site style keeps the navbar hidden on a case until then (17 Dec 2026), so a first load no longer
    shows navbar, then the loader, then the navbar again. */
try{
(function(){
 var MAX=2500,st=null,root=null,timer=0;
 /* First load of a case: mark html before the body is parsed (the navbar comes before main, so CSS can't key on the page
    class in time). The site style hides the navbar while html.ag-case-load has neither .ag-case-shown nor .agpw-on. */
 if(/^\/work\/[^/]+\/?$/.test(location.pathname))document.documentElement.classList.add("ag-case-load");
 var CSS=":root body article.notion-root.notion-root.notion-root{visibility:hidden!important}"
  +".super-navbar{opacity:0!important;visibility:hidden!important}"
  +"body::after{--agl-size:clamp(32px,3vw,44px);content:'';position:fixed;z-index:60;left:50%;top:50%;width:var(--agl-size);height:var(--agl-size);margin:calc(var(--agl-size) / -2) 0 0 calc(var(--agl-size) / -2);background:var(--agl-wave) center/contain no-repeat;pointer-events:none;opacity:0;animation:ag-hold-in .2s ease .15s forwards}"
  +"html.theme-dark body::after{filter:invert(1)}"
  +"@keyframes ag-hold-in{to{opacity:1}}";
 function hold(on){
  if(on){if(!st){st=document.createElement("style");st.id="ag-hero-hold";st.textContent=CSS}if(!st.isConnected)document.head.appendChild(st)}
  else{if(st&&st.isConnected)st.remove();document.documentElement.classList.add("ag-case-shown")}}
 function release(r){if(r!==root)return;clearTimeout(timer);hold(false)}
 function check(){
  var a=document.querySelector("article.notion-root");if(!a||a===root)return;root=a;clearTimeout(timer);
  if(!/^\/work\/[^/]+\/?$/.test(location.pathname)){hold(false);return}
  var img=a.querySelector(".notion-callout.bg-green-light .notion-image img");if(!img){hold(false);return}
  try{img.loading="eager";img.fetchPriority="high"}catch(e){}
  var done=function(){(img.decode?img.decode():Promise.resolve()).catch(function(){}).then(function(){release(a)})};
  if(img.complete&&img.naturalWidth){done();if(!st||!st.isConnected)return}
  hold(true);timer=setTimeout(function(){release(a)},MAX);
  if(!(img.complete&&img.naturalWidth)){img.addEventListener("load",done,{once:true});img.addEventListener("error",function(){release(a)},{once:true})}}
 new MutationObserver(check).observe(document.documentElement,{childList:true,subtree:true});
 check();
})();
}catch(e){console.error("[site-head] CASE HERO HOLD",e)}

/* ===== READ-ONLY TEAM TABLES ===== */

try{
/* Read-only team tables; preserve horizontal scrolling and text selection. */
(function(){
  if(window.__portfolioReadOnlyTeamTables)return;
  window.__portfolioReadOnlyTeamTables=true;
  var selector=".parent-page__work:not(.page__work-content-database,.page__work-content-database-1) .notion-root > .notion-collection .notion-collection-table";
  function tableOf(target){
    return target && target.closest ? target.closest(selector) : null;
  }
  function blockActivation(event){
    if(!tableOf(event.target))return;
    if(event.type==="keydown" && event.key!=="Enter" && event.key!==" ")return;
    if(event.type==="contextmenu" && !event.target.closest("a,[role=link]"))return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  ["click","auxclick","dblclick","keydown","contextmenu"].forEach(function(type){
    window.addEventListener(type,blockActivation,true);
  });
  function mark(){
    if(!agReady(schedule))return;
    document.querySelectorAll(selector).forEach(function(table){
      table.setAttribute("data-portfolio-static-team","true");
      table.querySelectorAll("a,button,[role=link],[role=button],[tabindex]").forEach(function(el){
        if(el.getAttribute("tabindex")!=="-1")el.setAttribute("tabindex","-1");
        if(el.getAttribute("aria-disabled")!=="true")el.setAttribute("aria-disabled","true");
      });
    });
  }
  var pending=false;
  function schedule(){
    if(pending)return;
    pending=true;
    requestAnimationFrame(function(){pending=false;mark();});
  }
  function start(){
    schedule();
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    document.addEventListener("routeChangeComplete",schedule);
    window.addEventListener("popstate",schedule);
  }
  if(document.body && document.readyState!=="loading")start();
  else document.addEventListener("DOMContentLoaded",start,{once:true});
})();
}catch(e){console.error("[site-head] READ-ONLY TEAM TABLES",e)}

/* ===== PROJECT INITIAL SCROLL GUARD ===== */
try{
/* PROJECT INITIAL SCROLL GUARD | START */
(function () {
  if (window.__portfolioProjectInitialScroll) return;
  window.__portfolioProjectInitialScroll = true;

  var active = false, frame = 0, timer = 0, settle = 0, observer = null;
  var lastPath = location.pathname;
  var paths = new Set([
    "/work/barca-culers",
    "/work/cabify-super-app",
    "/work/digital-health",
    "/work/cabify-hubs",
    "/work/cabify-offer",
    "/work/cabify-design-ops",
    "/work/noa-evidence",
    "/work/noa-evidence-case",
    "/work/noa-notes",
    "/work/noa-notes-case"
  ]);

  function path() { return location.pathname.replace(/\/+$/, ""); }
  function eligible() { return paths.has(path()) && !location.hash; }

  function stop() {
    active = false;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    clearTimeout(settle);
    frame = timer = settle = 0;
    if (observer) { observer.disconnect(); observer = null; }
  }

  function correct() {
    frame = 0;
    if (!active || !eligible()) return;
    // Wait for actual project content; do not reposition password screens.
    if (!document.querySelector(".super-content.parent-page__work .notion-root")) return;
    if (window.scrollY > 1) window.scrollTo({ top: 0, behavior: "instant" });
  }

  function schedule() {
    if (active && !frame) frame = requestAnimationFrame(correct);
  }

  function loaded() {
    if (!active) return;
    schedule();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule);
    }
    // Allow late image/font/layout changes, within a bounded initial window.
    clearTimeout(settle);
    settle = setTimeout(function () {
      correct();
      stop();
    }, 1800);
  }

  function start() {
    stop();
    if (!eligible()) return;
    active = true;
    document.documentElement.setAttribute("data-portfolio-project-scroll-guard", "ready");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    timer = setTimeout(function () { correct(); stop(); }, 6500);
    observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    schedule();
    if (document.readyState === "complete") loaded();
  }

  // Never fight a person's own scrolling or interaction.
  ["wheel", "touchstart", "pointerdown"].forEach(function (type) {
    window.addEventListener(type, stop, { capture: true, passive: true });
  });
  window.addEventListener("keydown", function (event) {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab"].includes(event.key)) stop();
  }, true);

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  document.addEventListener("load", schedule, true);
  window.addEventListener("load", loaded, { once: true });
  window.addEventListener("hashchange", stop);
  window.addEventListener("popstate", function () {
    stop();
    lastPath = location.pathname;
  });
  window.addEventListener("pagehide", stop);
  document.addEventListener("routeChangeComplete", function () {
    if (location.pathname === lastPath) return;
    lastPath = location.pathname;
    start();
  });

  // Preserve native history traversal and intentional deep links.
  var navigation = performance.getEntriesByType("navigation")[0];
  if (!navigation || navigation.type === "navigate") start();
})();
/* PROJECT INITIAL SCROLL GUARD | END */
}catch(e){console.error("[site-head] PROJECT INITIAL SCROLL GUARD",e)}

/* ===== CASE UNLOCK SCROLL (16 Dec 2026) =====
   On iPad Albert typed the case password and the case opened scrolled down, with the hero image cut under the navbar.
   Typing (touch, keys) stops the scroll guard above, and Safari had scrolled the page to keep the field above the
   keyboard, so the case was drawn at that offset. Now, when a password screen gives way to the case, the field loses
   focus (the keyboard closes) and the page goes back to the top, and stays there for 1.5s while the keyboard and
   the toolbar settle, unless the reader scrolls or touches the page first. Deep links (#section) are left alone. */
try{
(function(){
 var gated=false,until=0,raf=0;
 function top(){raf=0;if(Date.now()>until)return;if(window.scrollY>0||document.documentElement.scrollTop>0)window.scrollTo(0,0)}
 function again(){if(Date.now()<=until&&!raf)raf=requestAnimationFrame(top)}
 function cancel(){until=0}
 function check(){
  if(document.querySelector(".super-password-protection")){gated=true;return}
  if(!gated||!document.querySelector("article.notion-root"))return;
  gated=false;if(location.hash)return;
  try{var f=document.activeElement;if(f&&f!==document.body&&f.blur)f.blur()}catch(e){}
  until=Date.now()+1500;top();again()}
 new MutationObserver(check).observe(document.documentElement,{childList:true,subtree:true});check();
 window.addEventListener("scroll",again,{passive:true});window.addEventListener("resize",again,{passive:true});
 if(window.visualViewport){visualViewport.addEventListener("resize",again);visualViewport.addEventListener("scroll",again)}
 ["wheel","touchstart","pointerdown"].forEach(function(t){window.addEventListener(t,function(){if(!gated)cancel()},{capture:true,passive:true})});
 window.addEventListener("keydown",function(){if(!gated)cancel()},true);
})();
}catch(e){console.error("[site-head] CASE UNLOCK SCROLL",e)}

/* ===== PROJECT TAB TITLES ===== */
try{
/* Project tab titles, including content revealed after a password unlock. */
(function () {
  if (window.__portfolioProjectTabTitle) return;
  window.__portfolioProjectTabTitle = true;

  // Wait until React has hydrated the page (article.notion-root carries a __reactFiber key):
  // changing the title earlier makes React throw error #418 and render the page again.
  var t0 = Date.now();
  function hydrated() {
    var a = document.querySelector("article.notion-root");
    return !!a && Object.keys(a).some(function (k) { return k.indexOf("__reactFiber") === 0; });
  }

  function updateTitle() {
    var project = location.pathname.match(/^\/work\/([^/]+)\/?$/);
    if (!project) return;
    if (!hydrated() && Date.now() - t0 < 4000) { setTimeout(scheduleUpdate, 60); return; }
    var gate = document.querySelector(".super-password-protection");
    if (gate && gate.getClientRects().length) return;

    var page = document.querySelector("main.super-content.page__work-" + CSS.escape(project[1]));
    var root = page && page.querySelector(".notion-root");
    if (!root) return;

    var hero = root.querySelector(":scope > .notion-callout.bg-green-light .notion-heading");
    var header = page.querySelector(".notion-header__title");
    var heading = root.querySelector(".notion-heading");
    var title = [hero, header, heading]
      .map(function (element) { return element ? element.textContent.trim() : ""; })
      .find(Boolean);
    if (title && document.title !== title) document.title = title;
  }

  var frame = 0;
  function scheduleUpdate() {
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      updateTitle();
    });
  }

  new MutationObserver(scheduleUpdate).observe(document.documentElement, {
    childList: true,
    characterData: true,
    subtree: true
  });
  document.addEventListener("routeChangeComplete", scheduleUpdate);
  window.addEventListener("popstate", scheduleUpdate);
  window.addEventListener("pageshow", scheduleUpdate);
  scheduleUpdate();
})();
}catch(e){console.error("[site-head] PROJECT TAB TITLES",e)}

/* ===== SCROLL DIRECTION ===== */
try{
(function () {
  const root = document.documentElement;
  let last = window.scrollY;
  let scroller = document;
  let frame = 0;

  function update() {
    frame = 0;
    const y = Math.max(0, scroller === document ? window.scrollY : scroller.scrollTop);
    const delta = y - last;
    if (y <= 16 || delta <= -8) {
      delete root.dataset.scrollBrand;
    } else if (delta >= 8) {
      root.dataset.scrollBrand = "mark";
    } else {
      return;
    }
    last = y;
  }

  document.addEventListener("scroll", function (event) {
    const target = event.target;
    if (target !== document && !(target instanceof Element && target.querySelector(".notion-root"))) return;
    if (target !== scroller) {
      scroller = target;
      last = 0;
    }
    if (!frame) frame = requestAnimationFrame(update);
  }, { capture: true, passive: true });

  function reset() {
    delete root.dataset.scrollBrand;
    last = scroller === document ? window.scrollY : scroller.scrollTop;
  }
  window.addEventListener("pageshow", reset);
})();
}catch(e){console.error("[site-head] SCROLL DIRECTION",e)}

/* ===== PHONE MENU ===== */
try{
(function () {
  const phone = matchMedia("(max-width: 768px)");
  const menuLink = '.super-navbar__menu a[href^="mailto:"]';

  function blockBackgroundScroll(event) {
    if (phone.matches && document.querySelector(menuLink) && event.cancelable) {
      event.preventDefault();
    }
  }

  for (const type of ["touchmove", "wheel"]) {
    document.addEventListener(type, blockBackgroundScroll, { capture: true, passive: false });
  }

  // The Projects menu URL is already shared; land on the current heading.
  const projectsHash = "#block-37b0ae07b1dc8028b102efe9886798de";
  // 4 Dec 2026: the address bar shows a readable #projects instead of Super's block id (both keep working).
  const projectsPretty = "#projects";
  const isProjectsHash = function (h) { return h === projectsHash || h === projectsPretty; };
  function tidyProjectsHash() {
    if (location.pathname === "/" && location.hash === projectsHash) {
      history.replaceState(history.state, "", location.pathname + location.search + projectsPretty);
    }
  }
  const projectsHeading = ".page__index #block-18b4d7c81f4947f89b58ae2380662954";
  let projectsFrame;

  // Glide to the projects band, re-measured on every frame (images and carousels above it may still settle).
  // Same curve as the case index; a wheel, touch or key from the reader stops it.
  let glideStop = null, holdStop = null, menuUntil = 0;
  function glideTo(measure) {
    if (glideStop) glideStop();
    if (holdStop) holdStop();
    const y0 = window.scrollY, root = document.documentElement;
    const duration = Math.min(900, Math.max(380, 260 + Math.sqrt(Math.abs(measure())) * 9));
    let start = 0, frame = 0;
    const events = ["wheel", "touchstart", "keydown", "pointerdown"];
    glideStop = function () {
      cancelAnimationFrame(frame);
      root.style.scrollBehavior = "";
      for (const type of events) window.removeEventListener(type, glideStop, true);
      glideStop = null;
    };
    for (const type of events) window.addEventListener(type, glideStop, { capture: true, passive: true });
    root.style.scrollBehavior = "auto";
    frame = requestAnimationFrame(function step(now) {
      if (!start) start = now;
      const p = Math.min(1, (now - start) / duration);
      const eased = p < .5 ? 4 * p * p * p : 1 - Math.pow(2 - 2 * p, 3) / 2;
      const target = window.scrollY + measure();
      window.scrollTo({ top: Math.round(y0 + (target - y0) * eased), behavior: "instant" });
      if (p < 1) frame = requestAnimationFrame(step); else { glideStop(); hold(measure, .2, 1500); }
    });
  }

  // The page above can still change height after landing (band, fonts, hero), and Safari has no scroll anchoring: the title
  // ended up cut by the navbar. Stay on the target for a moment, until the reader touches, scrolls or types.
  // ease: share of the gap closed per frame (1 = at once, for an arrival from another page).
  function hold(measure, ease, ms) {
    if (holdStop) holdStop();
    const until = performance.now() + ms, events = ["wheel", "touchstart", "keydown", "pointerdown"];
    let frame = 0;
    holdStop = function () {
      cancelAnimationFrame(frame);
      for (const type of events) window.removeEventListener(type, holdStop, true);
      holdStop = null;
    };
    for (const type of events) window.addEventListener(type, holdStop, { capture: true, passive: true });
    frame = requestAnimationFrame(function step() {
      if (location.pathname !== "/" || performance.now() > until) return holdStop();
      const gap = measure();
      if (Math.abs(gap) > 1) window.scrollBy({ top: Math.sign(gap) * Math.max(1, Math.round(Math.abs(gap) * ease)), behavior: "instant" });
      frame = requestAnimationFrame(step);
    });
  }

  function scheduleProjectsScroll(fromMenu = false) {
    if (!fromMenu && !isProjectsHash(location.hash)) return;
    // The hash change of a menu click on the home also lands here: the click has its own glide.
    if (!fromMenu && performance.now() < menuUntil) return;

    cancelAnimationFrame(projectsFrame);
    const deadline = performance.now() + 4000;
    function scrollWhenReady() {
      const heading = location.pathname === "/" && isProjectsHash(location.hash)
        ? document.querySelector(projectsHeading)
        : null;
      const mobileMenuOpen = phone.matches && document.querySelector(menuLink);
      if (!heading || mobileMenuOpen) {
        if (performance.now() < deadline) projectsFrame = requestAnimationFrame(scrollWhenReady);
        return;
      }

      const navbar = document.querySelector(".super-navbar");
      // 3 Dec 2026: land with the section's coloured band (.ht-caseband) flush under the navbar, not the heading 16px below it
      // (looked up on every measure: on a fresh page the band is drawn after the first landing)
      let band = null;
      const navH = navbar ? navbar.getBoundingClientRect().height : 0;
      const measure = function () {
        if (!band || !band.isConnected) band = document.querySelector(".page__index .ht-caseband");
        return band && band.isConnected ? band.getBoundingClientRect().top - navH : heading.getBoundingClientRect().top - navH - 16;
      };
      // From the menu on the home itself it glides; arriving from another page it lands there directly.
      if (fromMenu && !matchMedia("(prefers-reduced-motion: reduce)").matches) glideTo(measure);
      else if (!glideStop) {
        window.scrollBy({ top: measure(), behavior: "instant" });
        hold(measure, 1, 3000);
      }
      tidyProjectsHash();
    }
    projectsFrame = requestAnimationFrame(function () {
      projectsFrame = requestAnimationFrame(scrollWhenReady);
    });
  }

  window.addEventListener("click", function (event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    // 4 Dec 2026: the logo (or any navbar link to the bare home) on the home scrolls to the top; clear the #section from the address too.
    const home = event.target instanceof Element && event.target.closest(".super-navbar a[href]");
    if (home && location.pathname === "/" && location.hash) {
      const to = new URL(home.href);
      if (to.origin === location.origin && to.pathname === "/" && !to.hash) {
        setTimeout(function () {
          if (location.pathname === "/" && location.hash) history.replaceState(history.state, "", "/" + location.search);
        }, 0);
        return;
      }
    }

    const link = event.target instanceof Element && event.target.closest(
      ':is(.super-navbar, .super-navbar__menu) a[href$="' + projectsHash + '"]'
    );
    if (!link) return;

    const destination = new URL(link.href);
    if (destination.origin === location.origin && destination.pathname === "/" && location.pathname !== "/") {
      // A fresh document prevents Super's route scroll restoration from carrying over the case study position.
      event.preventDefault();
      event.stopPropagation();
      location.assign(destination.href);
      return;
    }
    menuUntil = performance.now() + 1500;
    // on the phone the menu folds first (it keeps the frame loop waiting until it is gone)
    setTimeout(function () { scheduleProjectsScroll(true); }, phone.matches ? 150 : 0);
  }, true);

  window.addEventListener("hashchange", function () { scheduleProjectsScroll(); });
  document.addEventListener("routeChangeComplete", function () { scheduleProjectsScroll(); });
  if (document.readyState === "complete") scheduleProjectsScroll();
  else window.addEventListener("load", function () { scheduleProjectsScroll(); }, { once: true });
})();
}catch(e){console.error("[site-head] PHONE MENU",e)}

/* ===== BEFORE / AFTER COMPARE ===== */
try{
/* BEFORE / AFTER COMPARE (global since 26 Nov 2026, was copied into the Noa Notes and Noa Evidence page code).
   In any case under /work, a callout whose first text is "Before / After" and holds exactly two images becomes a slider.
   Its styles still live in each case's page style. Image compare adapted from Bencho (MIT, bencho.dev/licence). */
(function(){
if(window.__agCompare)return;window.__agCompare=true;
/* NEXT PROJECT (11 Dec 2026) · when the reader reaches the credits ("Main team", not in the index) the index pill turns into
   a dark card that links to the next case; it steps aside when the dark closing band arrives, and turns back into the pill
   when they scroll up. Which case: the home "Selected work" cards in their order (Notion Card order), skipping the current
   one and those this browser has already read (half of the case scrolled, kept in localStorage); when every case has been
   read, the next card of the same company (Docplanner cases point to each other, Cabify ones loop). Title, cover and order
   come from the home page HTML (the Content Database), the company name from the "Home texts" callout headers.
   LIVE 12 Dec 2026. ?next=reset forgets the cases this browser has seen. */
function mount(){
if(!agReady(schedule))return;
document.querySelectorAll('.parent-page__work .notion-callout:not(.portfolio-compare-ready)').forEach(function(c){
var content=c.querySelector(':scope > .notion-callout__content');if(!content)return;
/* the first text of the callout names the two sides: "Before / After", "Interface / Prompt"... (27 Nov 2026) */
var labels=null,marker=Array.from(content.children).find(function(n){if(!n.matches('p,.notion-text'))return false;var m=n.textContent.trim().match(/^([^/]{1,24}) \/ ([^/]{1,24})$/);if(m)labels=[m[1].trim(),m[2].trim()];return !!m;});
if(!marker)return;
var blocks=Array.from(content.children).filter(function(n){return n.classList.contains('notion-image');});
if(blocks.length!==2)return;
var imgs=blocks.map(function(b){return b.querySelector('img');});if(imgs.some(function(i){return !i||!i.src;}))return;
var box=document.createElement('div');box.className='portfolio-compare';
box.innerHTML='<div class="compare-after"></div><div class="compare-before"></div><span class="compare-chip compare-chip-before"></span><span class="compare-chip compare-chip-after"></span><svg class="compare-curve" aria-hidden="true"><path/></svg><span class="compare-grip"><span class="compare-knob"><svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M5 1 1 5l4 4M11 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span>';
box.querySelector('.compare-chip-before').textContent=labels[0];box.querySelector('.compare-chip-after').textContent=labels[1];
box.tabIndex=0;box.setAttribute('role','slider');box.setAttribute('aria-label','Compare '+labels[0]+' and '+labels[1]);box.setAttribute('aria-valuemin','0');box.setAttribute('aria-valuemax','100');
['.compare-before','.compare-after'].forEach(function(sel,i){var img=imgs[i].cloneNode(true),own=(imgs[i].alt||'').trim();img.removeAttribute('style');img.loading='eager';img.alt=labels[i]+(own?': '+own:'');img.draggable=false;box.querySelector(sel).appendChild(img);});
var cur=.5,target=null,ends={x:.5,v:0},raf=0,drag=null;
var reduced=matchMedia('(prefers-reduced-motion: reduce)');
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
function draw(){
var w=box.clientWidth,h=box.clientHeight,x=cur*w;
var bend=reduced.matches?0:clamp((cur-ends.x)*w*.5,-9,9),top=x-bend;
box.querySelector('.compare-before').style.clipPath='path("M 0 0 L '+top+' 0 Q '+(x+bend)+' '+h/2+' '+top+' '+h+' L 0 '+h+' Z")';
var svg=box.querySelector('.compare-curve');svg.setAttribute('viewBox','0 0 '+w+' '+h);
svg.querySelector('path').setAttribute('d','M '+top+' 0 Q '+(x+bend)+' '+h/2+' '+top+' '+h);
box.querySelector('.compare-grip').style.left=x+'px';
box.setAttribute('aria-valuenow',Math.round(cur*100));
box.querySelector('.compare-chip-before').style.opacity=clamp((cur-.14)*4,0,1);
box.querySelector('.compare-chip-after').style.opacity=clamp((.86-cur)*4,0,1);
}
function loop(){
if(raf)return;var prev=performance.now();
function step(t){
if(!box.isConnected){raf=0;return;}
var dt=Math.min(.033,(t-prev)/1000);prev=t;
if(target!==null){cur+=(target-cur)*(1-Math.pow(.0004,dt));if(Math.abs(target-cur)<.0005){cur=target;target=null;}}
ends.v+=((cur-ends.x)*620-ends.v*44)*dt;ends.x+=ends.v*dt;
draw();
if(target===null&&Math.abs(cur-ends.x)<.0006&&Math.abs(ends.v)<.002){ends.x=cur;ends.v=0;draw();raf=0;return;}
raf=requestAnimationFrame(step);
}raf=requestAnimationFrame(step);
}
function glide(v){if(reduced.matches){cur=ends.x=v;target=null;draw();return;}target=v;loop();}
function at(e){var r=box.getBoundingClientRect();return clamp((e.clientX-r.left)/r.width,0,1);}
box.addEventListener('keydown',function(){box.classList.add('kb');});box.addEventListener('pointerdown',function(e){box.classList.remove('kb');if(e.pointerType==='mouse'&&e.button!==0)return;box.focus({preventScroll:true});box.setPointerCapture(e.pointerId);drag={v:0,t:performance.now(),last:at(e)};box.dataset.held='true';glide(at(e));});
box.addEventListener('pointermove',function(e){if(!drag)return;var v=at(e),now=performance.now();drag.v=(v-drag.last)/Math.max(1,now-drag.t);drag.t=now;drag.last=v;target=null;cur=v;draw();loop();});
box.addEventListener('pointerup',function(e){var d=drag;drag=null;delete box.dataset.held;
if(d&&performance.now()-d.t<100&&Math.abs(d.v)>.0025)glide(d.v>0?1:0);
});
['pointercancel','lostpointercapture'].forEach(function(type){box.addEventListener(type,function(){drag=null;delete box.dataset.held;});});
box.addEventListener('keydown',function(e){var v=target===null?cur:target;
if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();glide(clamp(v+(e.key==='ArrowRight'?.1:-.1),0,1));}
if(e.key==='Home'||e.key==='End'){e.preventDefault();glide(e.key==='Home'?0:1);}
});
new ResizeObserver(draw).observe(box);draw();
blocks.forEach(function(b){b.classList.add('compare-original');});marker.classList.add('compare-original');content.appendChild(box);c.classList.add('portfolio-compare-ready');
});
}
var pending=false;function schedule(){if(pending||document.readyState!=='complete')return;pending=true;requestAnimationFrame(function(){pending=false;mount();});}
if(document.readyState==='complete')schedule();else window.addEventListener('load',schedule,{once:true});
document.addEventListener('routeChangeComplete',schedule);window.addEventListener('popstate',schedule);new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});
})();
}catch(e){console.error("[site-head] BEFORE / AFTER COMPARE",e)}

/* ===== CASE INDEX ===== */
try{
(function(){
var PAGES=["page__work-noa-notes","page__work-noa-evidence","page__work-smart-personalization-preview","page__work-cabify-super-app","page__work-cabify-hubs","page__work-cabify-offer-preview","page__work-cabify-design-ops-preview"],S=null;
function ok(){var sc=document.querySelector(".super-content");return !!sc&&PAGES.some(function(c){return sc.classList.contains(c)})}
function label(t){t=t.replace(/\s+/g," ").trim().toLowerCase().replace(/(^|·\s*)([a-z])/g,function(m,a,b){return a+b.toUpperCase()});return t.replace(/\bai\b/gi,"AI")}
function navH(){var n=document.querySelector(".super-navbar");return n?Math.round(n.getBoundingClientRect().height):64}
function syncType(root){var de=document.documentElement.style,p=root.querySelector(":scope > p.notion-text .notion-text__content, :scope > p.notion-text");
 if(p){var cs=getComputedStyle(p);de.setProperty("--ag-toc-body-fs",cs.fontSize);de.setProperty("--ag-toc-body-lh",cs.lineHeight)}
 var L=document.querySelectorAll(".super-navbar .super-navigation-menu__item-title, .super-navbar .super-navigation-menu__item");
 for(var i=0;i<L.length;i++){if(L[i].closest(".super-navbar__menu")||!L[i].getBoundingClientRect().width)continue;var ns=getComputedStyle(L[i]);
  de.setProperty("--ag-toc-nav-fs",ns.fontSize);de.setProperty("--ag-toc-nav-fw",ns.fontWeight);de.setProperty("--ag-toc-nav-lh",ns.lineHeight==="normal"?"1.4":ns.lineHeight);return}}
function off(){if(!S)return;if(S.stop)S.stop();S.nodes.forEach(function(n){n.remove()});S.ev.forEach(function(e){e[0].removeEventListener(e[1],e[2],e[3])});S=null}
function list(items){var ol=document.createElement("ol");items.forEach(function(it,i){var li=document.createElement("li"),a=document.createElement("a");a.href="#"+it.id;
 a.innerHTML='<span class="n">'+String(i+1).padStart(2,"0")+'</span><span class="t"></span>';a.querySelector(".t").textContent=it.text;li.appendChild(a);ol.appendChild(li)});return ol}
var NX=(function(){
 var Q=location.search,ss=window.sessionStorage,ls=window.localStorage,E="var(--ease-out,cubic-bezier(.22,1,.36,1))";
 // On for everyone since 12 Dec 2026. ?next=reset forgets the cases this browser has seen (for checks).
 try{if(/[?&]next=reset/.test(Q))ls.removeItem("agSeen")}catch(e){}
 var on=true;
 function norm(p){return (p||"").replace(/[?#].*$/,"").replace(/\/+$/,"").replace(/-(preview|case)$/,"")||"/"}
 function seen(){try{return JSON.parse(ls.getItem("agSeen")||"[]")}catch(e){return[]}}
 function markSeen(p){var s=seen();if(s.indexOf(p)<0){s.push(p);try{ls.setItem("agSeen",JSON.stringify(s))}catch(e){}}}
 function pick(img){if(!img)return"";var ss=img.getAttribute("srcset"),best=null;
  if(ss)ss.split(",").forEach(function(c){var m=c.trim().split(/\s+/),w=parseInt(m[1],10)||0;if(w>=384&&(!best||w<best.w))best={u:m[0],w:w}});
  var u=best?best.u:(img.getAttribute("src")||img.getAttribute("data-src")||"");
  try{return new URL(u,location.origin).href}catch(e){return u}}
 function parse(html){var d=new DOMParser().parseFromString(html,"text/html"),H=[],out=[],groups=[];
  var cb=[].filter.call(d.querySelectorAll(".notion-callout"),function(c){return /^\s*Home texts/i.test(c.textContent)})[0];
  if(cb){var X=d.createElement("div");X.innerHTML=cb.innerHTML.replace(/<br\s*\/?>/gi,"\n").replace(/<\/(p|div|h[1-6]|li)>/gi,"\n");
   X.textContent.split("\n").forEach(function(t){t=t.replace(/\s+/g," ").trim();if(/^Home texts/i.test(t))return;if(t.indexOf(" | ")>0)H.push(t.split(" | ")[0].split("·")[0].trim())})}
  [].forEach.call(d.querySelectorAll(".notion-collection-gallery .notion-collection-card"),function(c){if(c.closest(".notion-callout"))return;
   var a=c.matches("a[href]")?c:(c.querySelector('a[href*="/work/"]')||c.querySelector("a[href]"));if(!a)return;
   var path;try{path=new URL(a.getAttribute("href"),location.origin).pathname}catch(e){return}if(!/^\/work\//.test(path))return;
   var t=c.querySelector(".notion-property__title"),lg=c.querySelector(".notion-collection-card__property img"),key=lg?(lg.getAttribute("src")||"").split("?")[0]:"",
    g=groups.indexOf(key);if(g<0){groups.push(key);g=groups.length-1}
   var co="";try{var m=decodeURIComponent(key).match(/([A-Za-z]+)[\s_-]*(favicon|logo)[^\/]*$/i);if(m)co=m[1]}catch(e){}
   out.push({path:norm(path),href:path,title:t?t.textContent.replace(/\s+/g," ").trim():"",img:pick(c.querySelector("img.notion-collection-card__cover, .notion-collection-card__cover img")),g:g,co:co})});
  out.forEach(function(c){if(H[c.g])c.co=H[c.g]});
  return out}
 var cards=null,wait=[];
 function load(cb){if(cards)return cb(cards);wait.push(cb);if(wait.length>1)return;
  try{var c=JSON.parse(ss.getItem("agHomeCards3")||"null");if(c&&Date.now()-c.t<6e5&&c.v.length){cards=c.v;wait.splice(0).forEach(function(f){f(cards)});return}}catch(e){}
  // A card may link to an old path that redirects (e.g. /work/make-your-offer): follow each link once, so the case open
  // on this page is always recognised and never offered as the next one.
  fetch("/",{credentials:"same-origin"}).then(function(r){return r.text()}).then(function(h){var v=parse(h);
   return Promise.all(v.map(function(c){return fetch(c.href,{method:"HEAD",credentials:"same-origin"}).then(function(r){try{var u=new URL(r.url);if(u.origin===location.origin){c.href=u.pathname;c.path=norm(u.pathname)}}catch(e){}},function(){})})).then(function(){return v})})
  .then(function(v){cards=v;try{ss.setItem("agHomeCards3",JSON.stringify({t:Date.now(),v:cards}))}catch(e){}
   wait.splice(0).forEach(function(f){f(cards)})}).catch(function(e){console.error("[site-head] NEXT PROJECT",e)})}
 function choose(list,cur){var s=seen(),me=null,i;for(i=0;i<list.length;i++)if(list[i].path===cur)me=list[i];
  var c=list.filter(function(x){return x.path!==cur&&x.title});var u=c.filter(function(x){return s.indexOf(x.path)<0})[0];if(u)return u;
  if(me){var grp=list.filter(function(x){return x.g===me.g}),k=grp.indexOf(me);if(grp.length>1)return grp[(k+1)%grp.length]}
  return c[0]||null}
 // Card = a black shape (.agn-bg, clipped) with the content on top; the shadow is a drop-shadow on the link, so it follows the clip.
 var SH="var(--shadow-float-drop,drop-shadow(0 1px 2px rgba(0,0,0,.14)) drop-shadow(0 8px 16px rgba(0,0,0,.16)))";
 var CSS=".ag-next{position:fixed;z-index:30;left:50%;bottom:max(16px,env(safe-area-inset-bottom));width:var(--w,0);height:var(--h,0);color:#fff!important;text-decoration:none!important;border:0!important;background:none!important;filter:"+SH+";transform:translate(-50%,16px) scale(.92);transform-origin:50% 100%;opacity:0;visibility:hidden;transition:opacity .3s ease,transform .4s var(--ease-in-out,cubic-bezier(.65,0,.35,1)),visibility 0s linear .4s,filter .12s ease;-webkit-tap-highlight-color:transparent}"
 +".ag-next.is-on{opacity:1;visibility:visible;transform:translate(-50%,0) scale(1);transition:opacity .3s ease .06s,transform .55s "+E+" .06s,filter .2s ease}"
 +".ag-next.is-morph,.ag-next.is-morph.is-on{transform:translate(-50%,0);transition:filter .2s ease}"
 // No shadow while the card and the pill morph: Chrome animates the clip-path on the compositor and drew the drop-shadow
 // of the whole card around the shrinking pill (a white card that flickered, 16 Dec 2026). It fades back once the clip is done.
 +".ag-next.agn-flat{filter:none}"
 +".ag-next .agn-bg{position:absolute;inset:0;border-radius:16px;background:var(--ink,#111);-webkit-clip-path:var(--clip,inset(0 round 16px));clip-path:var(--clip,inset(0 round 16px));transition:-webkit-clip-path .4s "+E+",clip-path .4s "+E+",background-color .15s ease}"
 +".ag-next .agn-b{position:absolute;bottom:0;left:50%;transform:translateX(-50%);display:flex;align-items:center;width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;white-space:nowrap;gap:14px;padding:8px 18px 8px 8px;-webkit-clip-path:var(--clip,none);clip-path:var(--clip,none);transition:opacity .32s "+E+",-webkit-clip-path .4s "+E+",clip-path .4s "+E+"}"
 +".ag-next.agn-off .agn-b{opacity:0;transition:opacity .12s ease,-webkit-clip-path .4s "+E+",clip-path .4s "+E+"}"
 +".ag-next .agn-th{flex:0 0 auto;align-self:stretch;width:96px;height:auto;min-height:73px;border-radius:8px;background:#2a2a2a;overflow:hidden;position:relative;transition:transform .5s "+E+"}"
 +".ag-next .agn-th img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;margin:0;padding:0}"
 +".ag-next .agn-th::after{content:'';position:absolute;inset:0;border-radius:inherit;border:1px solid rgba(255,255,255,.12)}"
 +".ag-next .agn-tx{min-width:0;flex:0 1 auto;transition:transform .45s "+E+" .05s}"
 +".ag-next .agn-k{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;line-height:20px;font-weight:400;color:rgba(255,255,255,.6)}"
 +".ag-next .agn-t{display:block;margin-top:2px;max-width:260px;font-size:var(--ag-toc-body-fs,16px);line-height:1.3;font-weight:500;white-space:normal;text-wrap:pretty}"
 +".ag-next .agn-ar{flex:0 0 20px;width:20px;height:20px;margin-left:8px;background:#fff;-webkit-mask:var(--agn-ar) center/20px no-repeat;mask:var(--agn-ar) center/20px no-repeat;transition:transform .15s "+E+"}"
  +".ag-next,.ag-next *{letter-spacing:0!important;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}"
 +".ag-toc-pill.agn-fade>*{opacity:0;transition:opacity .12s ease}.ag-toc-pill>*{transition:opacity .15s ease}"
 +".ag-next.agn-snap,.ag-next.agn-snap *,.ag-toc-pill.agn-snap,.ag-toc-pill.agn-snap>*{transition:none!important}"
 +".ag-next:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}"
 /* same fill, relief and hover as the index pill and the dark buttons (.ag-btn-dark in site-buttons.css), 16 Dec 2026: the pill morphs into this card */
 +".ag-next .agn-bg{background-color:var(--ink,#111)}"
 +".ag-next .agn-bg::before,.ag-next .agn-bg::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none}"
 +".ag-next .agn-bg::after{background:linear-gradient(rgba(255,255,255,.145),rgba(255,255,255,.133) 18%,rgba(255,255,255,.106) 36%,rgba(255,255,255,.063) 55%,rgba(255,255,255,.024) 73%,rgba(255,255,255,0) 100%)}"
 +".ag-next .agn-bg::before{border:.5px solid transparent;box-sizing:border-box;background:linear-gradient(rgba(255,255,255,.14),transparent 35%,transparent 80%,rgba(0,0,0,.5)) border-box;-webkit-mask:linear-gradient(#fff 0 0) padding-box,linear-gradient(#fff 0 0) border-box;-webkit-mask-composite:xor;mask:linear-gradient(#fff 0 0) padding-box exclude,linear-gradient(#fff 0 0) border-box}"
 +"@media (hover:hover){.ag-next:hover .agn-bg{background-color:#272727}.ag-next.is-on:not(.agn-off):hover .agn-ar{transform:translateX(2px)}}"
 /* pointer light, same as the index pill and the dark buttons (site-buttons.css .ag-lt, 20 Dec 2026): a 100px white circle under the pointer,
    blurred 32px, 20% on hover, 35% pressed. It lives inside .agn-bg so the card's clip (and the morph) clips it; mouse only. */
 +".ag-next .ag-lt{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1}"
 +".ag-next .ag-lt i{position:absolute;left:0;top:0;width:0;height:0;transform:translate(-50%,-50%);border-radius:50%;filter:blur(32px);opacity:0;background:radial-gradient(circle,#fff 0,rgba(255,255,255,.5) 50%,rgba(255,255,255,.15) 80%,rgba(255,255,255,0) 100%)}"
 +"@media (prefers-reduced-motion:no-preference){.ag-next .ag-lt i{transition:opacity .3s,width .15s var(--ease-out,cubic-bezier(.22,1,.36,1)),height .15s var(--ease-out,cubic-bezier(.22,1,.36,1))}}"
 +"@media (hover:hover){.ag-next.is-on:not(.agn-off):hover .ag-lt i{opacity:.2;width:100px;height:100px}.ag-next.is-on:not(.agn-off):active .ag-lt i{opacity:.35;transition-duration:40ms}}"
 +"@media (min-width:1240px){.ag-next{left:auto;right:24px;bottom:24px;transform:translateY(16px) scale(.92);transform-origin:100% 100%}.ag-next.is-on,.ag-next.is-morph,.ag-next.is-morph.is-on{transform:none}.ag-next .agn-b{left:auto;right:0;transform:none}}"
 +"@media (max-width:768px){.ag-next .agn-b{max-width:calc(100vw - 24px);gap:10px;padding:8px 14px 8px 8px}.ag-next .agn-th{width:72px;min-height:56px}.ag-next .agn-t{max-width:none}.ag-next .agn-ar{margin-left:0}}"
 +"@supports (-webkit-touch-callout:none){@media (max-width:1239px){.ag-next{filter:drop-shadow(0 1px 2px rgba(0,0,0,.14)) drop-shadow(0 4px 8px rgba(0,0,0,.14))}}}"
 +"@media (prefers-reduced-motion:reduce){.ag-next,.ag-next *,.ag-toc-pill>*{transition:none!important}}@media print{.ag-next{display:none!important}}";
 var AR='url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 -960 960 960%22%3E%3Cpath d=%22M647-440H200q-17 0-28.5-11.5T160-480q0-17 11.5-28.5T200-520h447L451-716q-12-12-11.5-28t12.5-28q12-11 28-11.5t28 11.5l264 264q6 6 8.5 13t2.5 15q0 8-2.5 15t-8.5 13L508-188q-11 11-27.5 11T452-188q-12-12-12-28.5t12-28.5l195-195Z%22/%3E%3C/svg%3E")';
 function style(){if(document.getElementById("ag-next-css"))return;var s=document.createElement("style");s.id="ag-next-css";s.textContent=CSS;document.head.appendChild(s);document.documentElement.style.setProperty("--agn-ar",AR)}
 // The credits: the "Main team" heading after the last indexed section (else the team table).
 function trigger(root,last){var t=[].filter.call(root.querySelectorAll(":scope > :is(h1,h2,h3).notion-heading"),function(h){return /^\s*main team\s*$/i.test(h.textContent)})[0]||root.querySelector(":scope > .notion-table__wrapper");
  return t&&last&&(last.compareDocumentPosition(t)&4)?t:null}
 // Builds the card for one case page; returns {el, update(mode, pill), stop} or null.
 function make(root,last){if(!on)return null;var trig=trigger(root,last);if(!trig)return null;style();
  var cur=norm(location.pathname),el=document.createElement("a");el.className="ag-toc ag-next";el.setAttribute("aria-label","Next project");
  el.innerHTML='<span class="agn-bg" aria-hidden="true"><span class="ag-lt"><i></i></span></span><span class="agn-b"><span class="agn-th"></span><span class="agn-tx"><span class="agn-k"></span><span class="agn-t"></span></span><i class="agn-ar" aria-hidden="true"></i></span>';
  var B=el.querySelector(".agn-b"),ready=false,mode="",tm=0,done=false;
  // the pointer light is moved by js/site-buttons.js, like every other dark button
  load(function(list){var n=choose(list,cur);if(!n)return;el.href=n.href;el.querySelector(".agn-k").textContent="Next project"+(n.co?" · "+n.co:"");
   el.querySelector(".agn-t").textContent=n.title;el.setAttribute("aria-label","Next project: "+n.title);
   // The thumbnail is an <img> fetched and decoded now, well before the reader reaches the credits, so the first
   // transition does not wait for it (a CSS background was only fetched and decoded the first time it showed).
   function go(){if(ready)return;document.body.appendChild(el);toB();ready=true;if(api.kick)api.kick()}
   if(n.img){var im=new Image();im.alt="";im.decoding="async";im.src=n.img;el.querySelector(".agn-th").appendChild(im);
    (im.decode?im.decode():Promise.reject()).then(go,function(){im.complete?go():(im.onload=im.onerror=go)});setTimeout(go,4000)}else go()});
  var W=0,H=0,reduce=matchMedia("(prefers-reduced-motion: reduce)");
  function toB(){W=B.offsetWidth;H=B.offsetHeight;el.style.setProperty("--w",W+"px");el.style.setProperty("--h",H+"px")}
  // The clip that leaves only the pill's shape visible, anchored where the pill sits (bottom-right on wide screens, bottom-centre otherwise).
  function pillClip(pill){var pw=pill.offsetWidth,ph=pill.offsetHeight,wide=innerWidth>=1240,x=Math.max(0,W-pw);
   return "inset("+Math.max(0,H-ph)+"px "+(wide?0:x/2)+"px 0px "+(wide?x:x/2)+"px round "+ph/2+"px)"}
  function clip(v){el.style.setProperty("--clip",v||"inset(0px 0px 0px 0px round 16px)")}
  function snap(f,x){el.classList.add("agn-snap");x&&x.classList.add("agn-snap");f();void el.offsetWidth;requestAnimationFrame(function(){el.classList.remove("agn-snap");x&&x.classList.remove("agn-snap")})}
  function later(f,ms){tm=setTimeout(f,reduce.matches?0:ms)}
  var api={
   want:function(line,vh){if(!ready)return null;if(trig.getBoundingClientRect().top>line)return null;
    var dk=document.querySelector(".portfolio-dark-lead-in"),ft=document.querySelector(".site-footer, .super-footer"),b=dk||ft;
    return b&&b.getBoundingClientRect().top<vh-24?"none":"next"},
   seen:function(vh){if(done)return;var r=root.getBoundingClientRect();if(vh-r.top>=r.height*.5){done=true;markSeen(cur)}},
   // Index -> card, in steps: the pill's label fades out; the black pill grows into the card (a clip that opens, no layout);
   // then the card's content fades in. Card -> index is the same backwards. Card <-> nothing (dark band) fades and slides.
   set:function(m,pill){if(m===mode)return;var p=mode;mode=m;clearTimeout(tm);
    if(m==="next"&&p==="index"){toB();pill.classList.add("agn-fade");
     later(function(){if(mode!=="next")return;
      snap(function(){clip(pillClip(pill));el.classList.add("is-morph","agn-off","agn-flat","is-on");pill.classList.remove("is-on")},pill);
      requestAnimationFrame(function(){requestAnimationFrame(function(){if(mode!=="next")return;pill.classList.remove("agn-fade");clip();
       later(function(){if(mode!=="next")return;el.classList.remove("agn-off");later(function(){if(mode==="next")el.classList.remove("agn-flat")},400)},60)})})},90)}
    else if(m==="index"&&p==="next"){el.classList.add("agn-off","agn-flat");
     later(function(){if(mode!=="index")return;clip(pillClip(pill));
      later(function(){if(mode!=="index")return;
       snap(function(){pill.classList.add("agn-fade","is-on");el.classList.remove("is-on","is-morph")},pill);
       requestAnimationFrame(function(){requestAnimationFrame(function(){pill.classList.remove("agn-fade")})})},340)},40)}
    else if(m==="next"){toB();snap(function(){clip();el.classList.remove("is-morph","agn-off","agn-flat")});pill.classList.remove("is-on");pill.classList.remove("agn-fade");el.classList.add("is-on")}
    else{pill.classList.remove("agn-fade");el.classList.remove("is-morph","agn-off","agn-flat","is-on");pill.classList.toggle("is-on",m==="index")}},
   resize:function(){if(mode==="next")snap(function(){toB();clip()})},
   stop:function(){clearTimeout(tm);el.remove()}};
  return api}
 // NEXT PROJECT in the index sheet (20 Dec 2026, Albert): last row of the section list, after the last section, with the same
 // next case and label as the card. It scrolls with the list, so it is only in view near the end (the sheet opens centred on the
 // current section). Grey row 6px from the 12px sheet edge, radius 6 (concentric); thumbnail as in the card (96px, 8px inset, radius 4).
 var UCSS=".ag-toc-sheet li.un-li{margin:12px 0 -2px}"
 +".ag-toc-sheet li.un-li a.ag-un{display:flex;align-items:stretch;gap:12px;min-height:0;margin:0 -14px;padding:8px 14px 8px 8px;border:0!important;border-radius:6px;color:var(--toc-ink)!important;text-decoration:none!important;background:var(--surface-subtle,#f5f5f3);transition:background-color .15s ease}"
 +".ag-toc-sheet a.ag-un .un-th{flex:0 0 auto;width:96px;min-height:72px;border-radius:4px;overflow:hidden;position:relative;background:#e8e8e6}"
 +".ag-toc-sheet a.ag-un .un-th img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;margin:0}"
 +".ag-toc-sheet a.ag-un .un-th::after{content:'';position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}"
 +".ag-toc-sheet a.ag-un .un-tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;justify-content:center}"
 +".ag-toc-sheet a.ag-un .un-k{font-size:14px;line-height:20px;color:var(--toc-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
 +".ag-toc-sheet a.ag-un .un-t{font-size:var(--ag-toc-body-fs,16px);line-height:1.3;font-weight:500;color:var(--toc-ink);text-wrap:pretty}"
 +".ag-toc-sheet a.ag-un .un-ar{flex:0 0 20px;align-self:center;width:20px;height:20px;background:var(--toc-muted);-webkit-mask:var(--agn-ar) center/20px no-repeat;mask:var(--agn-ar) center/20px no-repeat;transition:transform .2s ease,background-color .15s ease}"
 +"@media (hover:hover){.ag-toc-sheet a.ag-un:hover{background:var(--surface-sunken,#f0f0f0)}.ag-toc-sheet a.ag-un:hover .un-ar{background:var(--toc-ink);transform:translateX(2px)}}"
 +".ag-toc-sheet a.ag-un:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:-2px}"
 +"@media (prefers-reduced-motion:reduce){.ag-toc-sheet a.ag-un,.ag-toc-sheet a.ag-un *{transition:none!important}}";
 function upNext(sheet){if(!on)return;style();
  if(!document.getElementById("ag-un-css")){var st=document.createElement("style");st.id="ag-un-css";st.textContent=UCSS;document.head.appendChild(st)}
  load(function(list){var n=choose(list,norm(location.pathname));if(!n||!sheet.isConnected||sheet.querySelector(".ag-un"))return;
   var a=document.createElement("a");a.className="ag-un";a.href=n.href;a.setAttribute("aria-label","Next project: "+n.title);
   a.innerHTML='<span class="un-th"></span><span class="un-tx"><span class="un-k"></span><span class="un-t"></span></span><i class="un-ar" aria-hidden="true"></i>';
   a.querySelector(".un-k").textContent="Next project"+(n.co?" · "+n.co:"");a.querySelector(".un-t").textContent=n.title;
   if(n.img){var im=new Image();im.alt="";im.decoding="async";im.src=n.img;a.querySelector(".un-th").appendChild(im)}else a.querySelector(".un-th").remove();
   var li=document.createElement("li");li.className="un-li";li.appendChild(a);sheet.querySelector("ol").appendChild(li)})}
 return {make:make,upNext:upNext}
})();
function mount(){
if(!agReady(schedule))return;
 if(!ok()){off();return}
 var root=document.querySelector("article.notion-root, .notion-root");if(!root||(S&&S.root===root))return;off();
 var hs=[].filter.call(root.querySelectorAll(":scope > h4.notion-heading"),function(h){return /gray/.test(h.className)||!!h.querySelector(".color-gray")});
 if(hs.length<3)hs=[].slice.call(root.querySelectorAll(":scope > h4.notion-heading"));if(hs.length<3)return;
 var items=hs.map(function(h,i){if(!h.id)h.id="s-"+(i+1);return{el:h,id:h.id,text:label(h.textContent)}});
 syncType(root);
 var pill=document.createElement("button");pill.type="button";pill.className="ag-toc ag-toc-pill ag-btn-dark";/* same fill, relief, hover and pointer light as the dark buttons (16 Dec 2026) */pill.setAttribute("aria-expanded","false");pill.setAttribute("aria-controls","ag-toc-sheet");
 pill.innerHTML='<span class="n">01</span><span class="t"></span><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 7.5 6 4.5l3 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 var sheet=document.createElement("nav");sheet.id="ag-toc-sheet";sheet.className="ag-toc ag-toc-sheet";sheet.setAttribute("aria-label","Sections");sheet.appendChild(list(items));
 document.body.appendChild(sheet);document.body.appendChild(pill);
 // Thin scrollbar (16 Dec 2026, CSS in the site head): the thumb only shows while the pointer is over the sheet.
 // Chrome does not repaint a scrollbar when :hover changes, so toggling overflow forces it.
 // The list scrolls, not the sheet (16 Dec 2026): the sheet clips with its rounded corners, so the scrollbar gutter never runs past them.
 var sc=sheet.firstElementChild;
 function sbRepaint(){sc.style.overflowY="hidden";sc.offsetHeight;sc.style.overflowY=""}
 sheet.addEventListener("mouseenter",sbRepaint);sheet.addEventListener("mouseleave",sbRepaint);
 var N=NX.make(root,items[items.length-1].el);NX.upNext(sheet);
 var links=[].slice.call(sheet.querySelectorAll("a")),footer=null,active=-2,openY=0,target=null,ticking=false,ev=[];
 function on(t,e,f,o){t.addEventListener(e,f,o);ev.push([t,e,f,o])}
 // On open, centre the current section in the list so the ones before and after it are in view too.
 function centreActive(){var a=sheet.querySelector("a.is-active");if(!a)return;var li=a.parentElement;sc.scrollTop=Math.max(0,li.offsetTop-(sc.clientHeight-li.offsetHeight)/2)}
 function setOpen(v){var was=sheet.classList.contains("is-open");if(v&&!was)centreActive();sheet.classList.toggle("is-open",v);pill.setAttribute("aria-expanded",v?"true":"false");if(v&&!was)openY=window.pageYOffset}
 function ty(it){return it.el.getBoundingClientRect().top+window.pageYOffset-navH()-24}
 // Jump (7 Dec 2026): our own eased scroll that re-measures the heading on every frame. The native smooth scroll aimed at a
 // position measured on click; images loading on the way moved the heading, so it overshot and then snapped back.
 // After landing it keeps the heading in place until the images above it have loaded (any scroll, tap or key by the person stops it).
 var anim=0,de=document.documentElement;
 function dest(it){return Math.max(0,Math.min(ty(it),de.scrollHeight-window.innerHeight))}
 function to(y){window.scrollTo({top:y,left:0,behavior:"instant"})}
 function cancel(){if(!target)return;target=null;cancelAnimationFrame(anim);de.style.scrollBehavior="";update()}
 function jump(it){cancelAnimationFrame(anim);
  // Only images above the target can move it: load those now, the rest stay lazy.
  var lim=it.el.getBoundingClientRect().top+window.innerHeight,wait=[];
  [].forEach.call(root.querySelectorAll("img"),function(im){if(im.getBoundingClientRect().top>=lim)return;if(im.loading==="lazy")im.loading="eager";if(!im.complete)wait.push(im)});
  target=it;de.style.scrollBehavior="auto";
  var y0=window.pageYOffset,t0=0,end=0,last=NaN,still=0,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,
   dur=reduce?0:Math.min(900,Math.max(380,260+Math.sqrt(Math.abs(dest(it)-y0))*9));
  function step(now){if(target!==it)return;if(!t0)t0=now;
   var d=dest(it),p=dur?Math.min(1,(now-t0)/dur):1,e=p<.5?4*p*p*p:1-Math.pow(2-2*p,3)/2;
   to(Math.round(y0+(d-y0)*e));
   if(p<1){anim=requestAnimationFrame(step);return}
   if(!end)end=now;if(Math.abs(d-last)>=1){last=d;still=now}
   if((now-still<300||wait.some(function(im){return !im.complete}))&&now-end<10000){anim=requestAnimationFrame(step);return}
   target=null;de.style.scrollBehavior="";update()}
  anim=requestAnimationFrame(step);update()}
 function update(){ticking=false;var vh=window.innerHeight,line=vh*.66,idx=-1;
  for(var i=0;i<items.length;i++)if(items[i].el.getBoundingClientRect().top<=line)idx=i;
  if(target)idx=items.indexOf(target);
  // Hide where the dark closing band starts (it sat on top of it before), else at the footer.
  if(!footer||!footer.isConnected)footer=document.querySelector(".portfolio-dark-lead-in")||document.querySelector(".super-footer, footer");
  var started=items[0].el.getBoundingClientRect().top<vh*.9,fTop=footer?footer.getBoundingClientRect().top:Infinity,show=started&&fTop>vh-24;
  if(N){N.seen(vh);var nm=target?null:N.want(line,vh);if(nm)show=false;if(nm==="next")setOpen(false);N.set(nm||(show?"index":"none"),pill)}
  else pill.classList.toggle("is-on",show);if(!show)setOpen(false);
  if(sheet.classList.contains("is-open")&&Math.abs(window.pageYOffset-openY)>24)setOpen(false);
  if(idx!==active){active=idx;links.forEach(function(a,k){a.classList.toggle("is-active",k===idx)});var j=Math.max(idx,0);
   pill.querySelector(".n").textContent=String(j+1).padStart(2,"0");pill.querySelector(".t").textContent=items[j].text}}
 function scroll(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
 sheet.addEventListener("click",function(e){var a=e.target.closest("a");if(!a||links.indexOf(a)<0)return;e.preventDefault();var it=items[links.indexOf(a)];setOpen(false);history.replaceState(null,"","#"+it.id);jump(it)});
 // Mouse and trackpad: the sheet opens on hover and stays open while the pointer is on the pill or the sheet
 // (a short delay covers the gap between them). Touch keeps tap to open.
 var fine=matchMedia("(hover: hover) and (pointer: fine)"),hoverT=null;
 function hIn(e){if(e.pointerType==="touch"||!fine.matches)return;clearTimeout(hoverT);setOpen(true)}
 function hOut(e){if(e.pointerType==="touch"||!fine.matches)return;clearTimeout(hoverT);hoverT=setTimeout(function(){setOpen(false)},280)}
 [pill,sheet].forEach(function(el){el.addEventListener("pointerenter",hIn);el.addEventListener("pointerleave",hOut)});
 pill.addEventListener("click",function(){if(fine.matches){clearTimeout(hoverT);setOpen(true);return}setOpen(!sheet.classList.contains("is-open"))});
 on(window,"scroll",scroll,{passive:true});
 on(window,"resize",function(){syncType(root);if(N)N.resize();scroll()});
 on(document,"click",function(e){if(sheet.classList.contains("is-open")&&!sheet.contains(e.target)&&!pill.contains(e.target))setOpen(false)},true);
 on(document,"keydown",function(e){if(e.key==="Escape")setOpen(false);else if(/^(Arrow|Page|Home|End| )/.test(e.key))cancel()});
 on(document,"touchmove",function(e){if(sheet.classList.contains("is-open")&&!sheet.contains(e.target))setOpen(false)},{passive:true});
 on(document,"touchstart",function(e){if(!e.target.closest||!e.target.closest(".ag-toc"))cancel()},{passive:true});
 on(document,"wheel",function(e){cancel();if(sheet.classList.contains("is-open")&&!sheet.contains(e.target))setOpen(false)},{passive:true});
 if(N)N.kick=scroll;
 S={root:root,nodes:[sheet,pill],ev:ev,stop:function(){cancel();if(N)N.stop()}};update()}
// Same bootstrap as the compare script: protected cases render their content after the unlock, so watch the DOM.
var pending=false;function schedule(){if(pending||document.readyState!=="complete")return;pending=true;requestAnimationFrame(function(){pending=false;mount()})}
if(document.readyState==="complete")schedule();else window.addEventListener("load",schedule,{once:true});
document.addEventListener("routeChangeComplete",schedule);window.addEventListener("popstate",schedule);
new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});
})();
}catch(e){console.error("[site-head] CASE INDEX",e)}

/* ===== CARDS NEW TAB ===== */
try{
(function(){
if(window.__agCardNewTab)return;window.__agCardNewTab=true;
function cardUrl(card){var a=card.matches("a[href]")?card:(card.querySelector('a[href^="/work/"]')||card.querySelector("a[href]"));if(!a)return null;try{return new URL(a.getAttribute("href"),location.href).href}catch(e){return null}}
function handle(e){
 var mod=e.metaKey||e.ctrlKey,middle=e.type==="auxclick"&&e.button===1;
 if(!(mod&&e.button===0)&&!middle)return;
 var card=e.target instanceof Element&&e.target.closest(".notion-collection-card");if(!card)return;
 var url=cardUrl(card);if(!url)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 window.open(url,"_blank","noopener");
}
window.addEventListener("click",handle,true);
window.addEventListener("auxclick",handle,true);
})();
}catch(e){console.error("[site-head] CARDS NEW TAB",e)}
