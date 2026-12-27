/*
 * ABOUT GALLERY: a row of photos that drifts on its own, right before "Experience" on /about.
 * ?gal=0 turns it off (kept for the tab in sessionStorage agGal; ?gal=1 clears it).
 *
 * Content lives in Notion, in the page Components > About photos (/components/about-photos): every image
 * there joins the row in page order, and its Notion caption is its caption. Same idea as closings.js.
 * Without images there is no row. Its space is kept while they arrive, so Experience never jumps.
 *
 * - The first photo starts second or third in the window, so there is time to see it before it leaves.
 * - Horizontal photos are lower, vertical ones taller; all share the same bottom edge, so captions share one line.
 * - Mouse: the photo under the pointer stops the row and shows its caption. Touch: captions always show.
 * - Drag, swipe or trackpad moves it by hand. Tap stops and resumes. Keyboard: a Pause button appears on focus.
 * - Reduced motion: it never moves on its own.
 */
try {
  (() => {
    const KEY = "agGal";
    const SRC = "/components/about-photos";
    const flag = /[?&]gal=([01])/.exec(location.search);
    let on = flag && flag[1];
    try {
      if (on) sessionStorage.setItem(KEY, on);
      else on = sessionStorage.getItem(KEY);
    } catch (e) {}
    if (on === "0") return;

    const SPEED = 40; // px per second
    const LONG = 120; // seconds one animation lasts before the next takes over
    const MIDDLE = 100000; // px of scroll kept on each side
    const AROUND = 1000; // px at each side of the window where photos are ready to be seen
    const DRAG = 6; // px before a press counts as a drag

    const CSS = `
main.page__about .notion-root > .ag-gal{--h:clamp(240px,80px + 11.111vw,320px);--v:clamp(324px,108px + 15vw,432px);--gap:var(--space-6,32px);--cap:calc(var(--space-3,12px) + var(--type-label-lh,20px));
  position:relative;box-sizing:border-box;width:100vw!important;max-width:none!important;margin:calc(var(--space-7,48px) + var(--space-6,32px)) 0 0 calc(50% - 50vw)!important;padding:0!important}
.ag-gal-view{min-height:calc(var(--v) + var(--cap));overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:none;cursor:grab;user-select:none;-webkit-user-select:none}
.ag-gal-view::-webkit-scrollbar{display:none}
.ag-gal-view.is-drag{cursor:grabbing}
.ag-gal-track{display:flex;width:max-content}
.ag-gal-set{display:flex;flex:none;align-items:flex-start;margin:0;padding:0;list-style:none}
.ag-gal-item{flex:none;will-change:transform;margin:0 var(--gap) 0 0!important;padding:0!important;pointer-events:none}
.ag-gal-fig{display:block;margin:0!important;padding:0!important}
.ag-gal-box{display:flex;align-items:flex-end;height:var(--v)}
.ag-gal .ag-gal-pic{position:relative;display:block;height:var(--h);width:calc(var(--h) * var(--r));border-radius:var(--radius-card,12px);overflow:hidden;background:var(--surface-sunken,#f0f0f0);pointer-events:auto}
.ag-gal .is-v .ag-gal-pic{height:var(--v);width:calc(var(--v) * var(--r))}
.ag-gal .ag-gal-pic img{display:block!important;width:100%!important;height:100%!important;max-width:none!important;margin:0!important;border-radius:0!important;object-fit:cover;-webkit-user-drag:none}
.ag-gal .ag-gal-pic::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px var(--line,rgba(0,0,0,.1));pointer-events:none}
.ag-gal .ag-gal-cap{width:0;min-width:100%;box-sizing:border-box;margin:0!important;padding:var(--space-3,12px) 0 0!important;min-height:var(--cap);font-size:var(--type-label,14px)!important;line-height:var(--type-label-lh,20px)!important;font-weight:400!important;color:var(--muted,#6b6b6b)!important;text-align:left!important;text-wrap:pretty}
.ag-gal-btn{position:absolute!important;right:var(--space-5,24px);bottom:100%;margin-bottom:var(--space-3,12px);height:44px;padding:0 var(--space-4,16px);border:0;border-radius:var(--radius-btn,8px);font-family:inherit;font-size:var(--type-label,14px);font-weight:500;line-height:1;cursor:pointer}
.ag-gal-btn:not(:focus-visible){clip-path:inset(50%);pointer-events:none}
.ag-gal-btn:focus-visible{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}
/* With a mouse the caption waits for the hover. Its line is always kept, so nothing moves; the margin below gives that line back. */
@media (hover:hover) and (pointer:fine){
  main.page__about .notion-root > .ag-gal{margin-bottom:-32px!important}
  .ag-gal .ag-gal-cap{opacity:0;transition:opacity 150ms var(--ease-out,cubic-bezier(.22,1,.36,1))}
  .ag-gal .ag-gal-item.is-on .ag-gal-cap,.ag-gal:has(.ag-gal-btn:focus-visible) .ag-gal-cap{opacity:1}
}
@media (max-width:768px){
  main.page__about .notion-root > .ag-gal{--h:200px;--v:272px;--gap:var(--space-2,8px);margin-top:var(--space-7,48px)!important}
}
@media (prefers-reduced-motion:reduce){.ag-gal .ag-gal-cap{transition:none}}`;

    const el = (tag, cls) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      return n;
    };

    // Super resizes its own copies
    const sized = (src, width) => /assets\.super\.so/.test(src) ? src.split("?")[0] + "?width=" + width : src;

    // The images of the Notion page, in order
    function parse(html) {
      const root = new DOMParser().parseFromString(html, "text/html").querySelector(".notion-root");
      if (!root) return [];
      return [...root.querySelectorAll(".notion-image")].map(b => {
        const img = b.querySelector("img"), full = b.querySelector("[data-full-size]"), cap = b.querySelector(".notion-caption,figcaption");
        // Right after an edit Super still points to Notion's own signed address (the img src); minutes later, to its copy
        const own = full && full.getAttribute("data-full-size");
        const src = own && /assets\.super\.so/.test(own) ? own : (img && img.getAttribute("src")) || own;
        const w = img ? +img.getAttribute("width") : 0, h = img ? +img.getAttribute("height") : 0;
        return { src, alt: (img && img.getAttribute("alt")) || "", r: w && h && w !== h ? w / h : 0, cap: cap ? cap.textContent.trim() : "" };
      }).filter(d => d.src);
    }
    // Super says 1000 x 1000 when Notion has not stored the size of an image, so ask a tiny copy for its shape
    const measured = d => d.r ? d : new Promise(done => {
      const tiny = new Image();
      tiny.onload = () => { d.r = tiny.naturalWidth / tiny.naturalHeight; done(d); };
      tiny.onerror = () => done(d);
      tiny.src = sized(d.src, 64);
    });
    const photos = fetch(SRC, { credentials: "same-origin" }).then(r => r.ok ? r.text() : "").then(t => Promise.all(parse(t).map(measured))).catch(() => []);

    function item(d) {
      const li = el("li", "ag-gal-item"), fig = el("figure", "ag-gal-fig"), box = el("div", "ag-gal-box"), pic = el("div", "ag-gal-pic");
      const shape = r => {
        pic.style.setProperty("--r", r);
        li.classList.toggle("is-v", r < 1);
      };
      shape(d.r || 1.5);
      const img = el("img");
      // 1080px wide covers the biggest photo at 2x, and at 3x on phones
      img.dataset.src = sized(d.src, 1080);
      img.alt = d.alt !== "image" && d.alt !== d.cap ? d.alt : "";
      img.decoding = "async";
      img.draggable = false;
      if (!d.r) img.addEventListener("load", () => shape(img.naturalWidth / img.naturalHeight));
      pic.append(img);
      box.append(pic);
      fig.append(box);
      if (d.cap) {
        const c = el("figcaption", "ag-gal-cap");
        c.textContent = d.cap;
        fig.append(c);
      }
      li.append(fig);
      return li;
    }

    function run(sec, view, track, first, btn) {
      // Two movements add up, and the browser runs both, because iPhones in Low Power Mode run scripts at 30 frames
      // a second and anything moved by a script looks jerky:
      // - fingers and trackpads scroll the view natively, so its own momentum fades into the drift with no joint;
      // - the drift is one animation per photo (one layer as long as the whole row was left unpainted on iPhone).
      // Photos far from the window are hidden, and jump a whole lap to stay around it, so the row never ends.
      const still = matchMedia("(prefers-reduced-motion:reduce)");
      let x = 0, span = 0, cells = [], seg = null, timer = 0, raf = 0, scrolledAt = 0, loaded = false, begun = false;
      let paused = still.matches, hover = null, focus = false, seen = false, drag = null;

      // A stretch of movement: starts at speed v and settles into the speed `goal`
      const time = () => document.timeline.currentTime;
      const path = (s, t) => s.goal * t + (s.v - s.goal) / s.rate * (1 - Math.exp(-s.rate * t));
      const age = () => Math.min(LONG, (time() - seg.t) / 1000);
      const where = () => seg ? seg.x + path(seg, age()) : x;
      const speed = () => seg ? seg.goal + (seg.v - seg.goal) * Math.exp(-seg.rate * age()) : 0;

      const play = (c, base) => {
        const settle = 6 / seg.rate, frames = [];
        for (let i = 0; i <= 48; i++) frames.push(settle * i / 48);
        frames.push(LONG);
        const a = c.n.animate(
          frames.map(t => ({ offset: t / LONG, transform: `translate3d(${base - seg.x - path(seg, t)}px,0,0)` })),
          { duration: LONG * 1000, fill: "both" }
        );
        a.startTime = seg.t; // all on one clock, so the gaps never change
        return a;
      };
      // Puts every photo in the lap closest to the window. Without `all`, only those that change lap or come near
      const place = all => {
        if (!span) return;
        const now = where(), edge = view.clientWidth, shift = MIDDLE - view.scrollLeft;
        for (const c of cells) {
          const from = c.at - now + shift;
          const lap = -Math.round((from + c.w / 2 - edge / 2) / span);
          const left = from + lap * span, near = left < edge + AROUND && left + c.w > -AROUND;
          if (!all && lap === c.lap && near === c.near) continue;
          c.lap = lap;
          c.near = near;
          const old = c.run, base = lap * span + MIDDLE;
          c.run = null;
          c.n.style.visibility = near ? "" : "hidden";
          if (near) {
            c.n.style.transform = `translate3d(${base - now}px,0,0)`;
            if (seg) c.run = play(c, base);
          }
          if (old) old.cancel();
        }
      };
      const freeze = () => {
        if (!seg) return;
        x = where();
        seg = null;
        place(true);
      };
      const watch = () => {
        clearTimeout(timer);
        if (!seg) return;
        timer = setTimeout(() => {
          if (!sec.isConnected || !seg) return;
          if (!seg.goal) freeze(); // it has come to rest
          else if (age() > LONG - 20) move(speed());
          else place();
          watch();
        }, seg.goal ? 4000 : 6000 / seg.rate);
      };
      const move = (v, rate = 8) => {
        const goal = paused || hover || focus ? 0 : SPEED;
        x = where();
        seg = goal || Math.abs(v) > 1 ? { x, v, goal, rate, t: time() } : null;
        place(true);
        watch();
      };
      const wake = () => {
        if (drag && drag.moved) return;
        if (!seen || document.hidden) return freeze();
        const goal = paused || hover || focus ? 0 : SPEED;
        if (seg ? seg.goal !== goal : goal) move(speed());
      };

      // The first photo of Notion opens the row, but not at the edge it leaves by: up to two photos (the last ones
      // of the page) go before it, as many as let it be seen whole. On phones none fits, so it starts at the right.
      const begin = () => {
        const count = first.children.length, opener = cells[0], total = cells[count] ? cells[count].at : span;
        const gap = parseFloat(getComputedStyle(first.firstChild).marginRight) || 0;
        const room = view.clientWidth - opener.w - gap;
        let lead = 0;
        for (let k = 1; k <= Math.min(2, count - 1); k++) {
          const before = total - cells[count - k].at + gap;
          if (before <= room) lead = before;
        }
        return -(lead || Math.max(0, room));
      };

      const measure = () => {
        x = where();
        cells.forEach(c => c.run && c.run.cancel());
        const width = first.getBoundingClientRect().width;
        if (!width) return;
        const widest = Math.max(...[...first.children].map(i => i.offsetWidth));
        const need = Math.ceil((view.clientWidth + widest) / width);
        while (track.children.length > need) track.lastChild.remove();
        while (track.children.length < need) {
          const c = first.cloneNode(true);
          c.setAttribute("aria-hidden", "true");
          c.querySelectorAll(".is-on").forEach(n => n.classList.remove("is-on"));
          track.append(c);
        }
        track.style.width = MIDDLE * 2 + "px";
        const from = track.getBoundingClientRect().left;
        span = width * need;
        cells = [...track.querySelectorAll(".ag-gal-item")].map(n => {
          n.style.transform = "none";
          const b = n.getBoundingClientRect();
          return { n, at: b.left - from, w: b.width, lap: null, near: null, run: null };
        });
        if (!view.scrollLeft) view.scrollLeft = MIDDLE;
        if (!begun) {
          begun = true;
          x = begin();
        }
        if (seg) seg = { x, v: speed(), goal: seg.goal, rate: 8, t: time() };
        if (loaded) load();
        place(true);
      };
      const load = () => track.querySelectorAll("img[data-src]").forEach(i => {
        i.src = i.dataset.src;
        i.removeAttribute("data-src");
      });
      const label = () => {
        btn.textContent = paused ? "Play" : "Pause";
        btn.setAttribute("aria-label", (paused ? "Play" : "Pause") + " the photo row");
      };
      const point = it => {
        if (it === hover) return;
        hover && hover.classList.remove("is-on");
        hover = it;
        hover && hover.classList.add("is-on");
        wake();
      };

      view.addEventListener("scroll", () => {
        scrolledAt = performance.now();
        if (!raf) raf = requestAnimationFrame(() => {
          raf = 0;
          place();
        });
      }, { passive: true });

      view.addEventListener("pointerover", e => {
        if (e.pointerType === "mouse" && !drag) point(e.target.closest(".ag-gal-item"));
      });
      view.addEventListener("pointerleave", e => {
        if (e.pointerType === "mouse" && !drag) point(null);
      });
      // The mouse drags the row; a finger scrolls it, and only its taps matter here
      view.addEventListener("pointerdown", e => {
        if (e.button) return;
        const touch = e.pointerType !== "mouse";
        drag = { id: e.pointerId, touch, from: e.clientX, at: 0, px: e.clientX, t: e.timeStamp, v: 0, moved: false, catches: performance.now() - scrolledAt < 150 };
        if (!touch) freeze();
        drag.at = x;
      });
      addEventListener("pointermove", e => {
        if (!drag || drag.touch || e.pointerId !== drag.id) return;
        const d = e.clientX - drag.from;
        if (!drag.moved) {
          if (Math.abs(d) < DRAG) return;
          drag.moved = true;
          view.classList.add("is-drag");
          try { view.setPointerCapture(drag.id); } catch (_) {}
        }
        const dt = e.timeStamp - drag.t;
        if (dt > 0) drag.v = .7 * (drag.px - e.clientX) / dt * 1000 + .3 * drag.v;
        drag.px = e.clientX;
        drag.t = e.timeStamp;
        seg = null;
        x = drag.at - d;
        place(true);
      });
      const drop = e => {
        if (!drag || e.pointerId !== drag.id) return;
        const g = drag;
        drag = null;
        view.classList.remove("is-drag");
        if (g.touch) {
          // A tap that catches the row while it still glides only stops the glide
          if (e.type === "pointerup" && !g.catches && Math.abs(e.clientX - g.from) < DRAG) {
            paused = !paused;
            label();
          }
          return wake();
        }
        if (g.moved) {
          const under = document.elementFromPoint(e.clientX, e.clientY);
          point(under && view.contains(under) ? under.closest(".ag-gal-item") : null);
          if (!still.matches && e.type === "pointerup" && e.timeStamp - g.t < 80) return move(Math.max(-2400, Math.min(2400, g.v)), 4);
        }
        wake();
      };
      addEventListener("pointerup", drop);
      addEventListener("pointercancel", drop);

      btn.addEventListener("click", () => {
        paused = !paused;
        focus = false;
        label();
        wake();
      });
      btn.addEventListener("focus", () => {
        focus = btn.matches(":focus-visible");
        wake();
      });
      btn.addEventListener("blur", () => {
        focus = false;
        wake();
      });
      still.addEventListener("change", () => {
        paused = still.matches;
        label();
        wake();
      });
      document.addEventListener("visibilitychange", wake);
      new IntersectionObserver(es => {
        seen = es[es.length - 1].isIntersecting;
        wake();
        // Back to the middle of the scroll while nobody looks
        if (!seen && Math.abs(view.scrollLeft - MIDDLE) > MIDDLE / 4) {
          x += view.scrollLeft - MIDDLE;
          view.scrollLeft = MIDDLE;
          place(true);
        }
      }).observe(view);
      // The photos load when the row is about a screen away
      const near = new IntersectionObserver(es => {
        if (!es[es.length - 1].isIntersecting) return;
        near.disconnect();
        loaded = true;
        load();
      }, { rootMargin: "800px 0px" });
      near.observe(view);
      const ro = new ResizeObserver(measure);
      ro.observe(view);
      ro.observe(first);
      label();
      measure();
    }

    async function build() {
      const main = document.querySelector("main.page__about.at-ready");
      const root = main && main.querySelector(".notion-root");
      if (!root || root.querySelector(":scope > .ag-gal")) return;
      const title = root.querySelector(":scope > .at-h"); // "Experience", built by about-body.js
      if (!title) return;
      if (!document.getElementById("ag-gal-css")) {
        const st = el("style");
        st.id = "ag-gal-css";
        st.textContent = CSS;
        document.head.append(st);
      }
      const sec = el("section", "ag-gal"), view = el("div", "ag-gal-view"), track = el("div", "ag-gal-track"), set = el("ul", "ag-gal-set"), btn = el("button", "ag-gal-btn ag-btn-light");
      sec.setAttribute("aria-label", "Photos");
      btn.type = "button";
      view.tabIndex = -1; // the Pause button is its only stop with the keyboard
      track.append(set);
      view.append(track);
      sec.append(btn, view);
      root.insertBefore(sec, title);
      const data = await photos;
      if (!data.length) return sec.remove();
      if (!sec.isConnected) return;
      data.forEach(d => set.append(item(d)));
      run(sec, view, track, set, btn);
    }

    document.addEventListener("at-ready", build);
    build();
  })();
} catch (e) {}
