/* Dimensional icons TEST · albertglosada.com (/about "How I work" cards, ?how=1).
   Inert unless the URL has ?dim=1 (3D objects) or ?dim=line (line drawings); kept for the tab in sessionStorage agDim, ?dim=0 off.
   One 3D object per card, generated with one prompt and one style anchor (see img/dim-icons/README.md).
   Each object plays one rigid action when its card is hovered (fine pointers) or the icon is tapped:
   no squash and stretch, at most one overshoot, a contact shadow that stays on the floor.
   Nothing moves under prefers-reduced-motion. Images load from the same jsDelivr pin as this file. */

(() => {
  try {
    const q = new URLSearchParams(location.search).get("dim");
    if (q === "0") sessionStorage.removeItem("agDim");
    else if (q !== null) sessionStorage.setItem("agDim", q || "1");
    if (!sessionStorage.getItem("agDim")) return;
  } catch (e) {
    if (!/[?&]dim=(1|line[23]?)/.test(location.search)) return;
  }
  let MODE = "3d";
  try { const v = sessionStorage.getItem("agDim"); MODE = /^line[23]?$/.test(v || "") ? v : "3d"; } catch (e) { const m = location.search.match(/[?&]dim=(line[23]?)/); if (m) MODE = m[1]; }

  const me = document.currentScript && document.currentScript.src;
  const base = me && /\/(dist|js)\/[^/]+$/.test(me)
    ? me.replace(/\/(dist|js)\/[^/]+$/, "/img/dim-icons/")
    : "https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@main/img/dim-icons/";

  // Card label -> object and its action.
  const MAP = {
    // floor = where the object stands, as a fraction of the icon from the bottom (measured from the PNG).
    judgement: { src: "scale", motion: "rock", floor: .195 },
    systems: { src: "bricks", motion: "hop", floor: .172 },
    craft: { src: "plane", motion: "press", floor: .148 },
    agency: { src: "camera", motion: "press", floor: .184 },
    care: { src: "wateringcan", motion: "pour", floor: .156 },
    learning: { src: "lamp", motion: "float", glow: true, floor: .113 }
  };

  // Keyframes: [offset, translateY (% of icon), scale, rotate (deg)]. Timings from the skill
  // (measured from Airbnb's tab icons for press / float / rock); pour is our own, same feel.
  const MOTIONS = {
    press: { ms: 900, k: [[0, 0, 1, 0], [.12, 3, .97, 0], [.42, -1, 1.01, 0], [.7, .3, 1, 0], [1, 0, 1, 0]], sweep: true },
    float: { ms: 1300, k: [[0, 0, 1, 0], [.25, -8, 1, 0], [.58, 3.5, 1, 0], [.8, -1, 1, 0], [1, 0, 1, 0]] },
    hop: { ms: 800, k: [[0, 0, 1, 0], [.35, -7, 1, 0], [.62, 0, 1, 0], [.78, 1.2, 1, 0], [1, 0, 1, 0]] },
    rock: { ms: 1700, k: [[0, 0, 1, 0], [.25, 0, 1, -2], [.5, 0, 1, 2], [.75, 0, 1, -1], [1, 0, 1, 0]] },
    pour: { ms: 1300, k: [[0, 0, 1, 0], [.3, -2, 1, 9], [.62, -2, 1, 9], [.86, 0, 1, -1], [1, 0, 1, 0]], origin: "70% 85%" },
    rattle: { ms: 800, k: [[0, 0, 1, 0], [.12, 0, 1, 6], [.3, 0, 1, -5], [.48, 0, 1, 3.5], [.66, 0, 1, -2], [.84, 0, 1, 1], [1, 0, 1, 0]] }
  };

  const css = `
.agdim{position:relative;display:block;width:80px;height:80px;margin:-12px 0 4px -10px;cursor:pointer;-webkit-tap-highlight-color:transparent;border:0;padding:0;background:none}
.agdim-o{position:absolute;inset:0;will-change:transform;transform-origin:50% 88%}
.agdim-o img{display:block;width:100%;height:100%;pointer-events:none;user-select:none;-webkit-user-drag:none}
.agdim-sw{position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%) no-repeat;background-size:250% 100%;background-position:120% 0;-webkit-mask:var(--agdim-m) center/100% 100% no-repeat;mask:var(--agdim-m) center/100% 100% no-repeat}
.agdim-sh{position:absolute;left:24%;right:24%;bottom:calc(var(--agdim-f,.15)*100% - 4%);height:8%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.16),rgba(0,0,0,0));z-index:-1;transform-origin:50% 50%}
.agdim-gl{position:absolute;left:-6%;top:6%;width:62%;height:62%;border-radius:50%;pointer-events:none;opacity:0;background:radial-gradient(closest-side,rgba(255,214,150,.75),rgba(255,214,150,0));transition:opacity .45s ease}
.agdim.is-on .agdim-gl{opacity:1}
.wbc-c{isolation:isolate}
@media (max-width:768px){.agdim{width:72px;height:72px;margin:-10px 0 2px -9px}}
`;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");

  function play(icon, name) {
    if (reduce.matches || icon._busy) return;
    const m = MOTIONS[name];
    if (!m) return;
    icon._busy = true;
    const o = icon.querySelector(".agdim-o"), sh = icon.querySelector(".agdim-sh"), sw = icon.querySelector(".agdim-sw");
    o.style.transformOrigin = m.origin || "";
    const ease = "cubic-bezier(.33,0,.2,1)";
    const frames = m.k.map(([offset, y, s, r]) => ({ offset, transform: `translateY(${y}%) scale(${s}) rotate(${r}deg)` }));
    // Shadow stays on the floor: shrinks and fades when the object lifts, darkens when pressed.
    const shadow = m.k.map(([offset, y, s]) => {
      const lift = Math.max(0, -y) / 8, press = Math.max(0, y) / 3;
      return { offset, transform: `scaleX(${1 - .28 * lift + .06 * press})`, opacity: 1 - .55 * lift + .25 * press };
    });
    const a = o.animate(frames, { duration: m.ms, easing: ease });
    sh.animate(shadow, { duration: m.ms, easing: ease });
    if (m.sweep) sw.animate([{ opacity: 0, backgroundPosition: "120% 0" }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .7 }, { opacity: 0, backgroundPosition: "-20% 0" }], { duration: m.ms * .8, delay: 60, easing: "ease-out" });
    a.onfinish = a.oncancel = () => { icon._busy = false; };
  }

  function build(card) {
    if (card.querySelector(".agdim")) return;
    const label = card.querySelector(".wbc-k");
    const key = label && label.textContent.trim().toLowerCase();
    const def = MAP[key];
    if (!def) return;
    const url = base + def.src + ".png";
    const icon = document.createElement("span");
    icon.className = "agdim";
    icon.setAttribute("aria-hidden", "true");
    icon.style.setProperty("--agdim-m", `url("${url}")`);
    icon.style.setProperty("--agdim-f", def.floor);
    icon.innerHTML = `<span class="agdim-sh"></span>${def.glow ? '<span class="agdim-gl"></span>' : ""}<span class="agdim-o"><img alt="" src="${url}" width="80" height="80" decoding="async"><span class="agdim-sw"></span></span>`;
    label.before(icon);
    const go = () => {
      play(icon, def.motion);
      if (def.glow) icon.classList.add("is-on");
    };
    card.addEventListener("pointerenter", () => { if (fine.matches) go(); });
    card.addEventListener("pointerleave", () => { if (def.glow && fine.matches) icon.classList.remove("is-on"); });
    icon.addEventListener("click", e => {
      e.preventDefault();
      play(icon, def.motion);
      if (def.glow) icon.classList.toggle("is-on");
    });
  }

  /* ?dim=line: Linear-style isometric line drawings instead of the 3D objects (line-illustrations skill by
     Batuhan Karasakal; source geometry in img/line-illustrations/set.json, rendered with its renderer).
     Each SVG is inlined so it takes the card's grey and draws itself once when the card comes into view. */
  const LINE = MODE === "line3"
    // ?dim=line3: third pass (20 Dec 2026): v2 set with a paper sketch + pencil for Agency
    ? { judgement: "v3-judgement", systems: "v3-systems", craft: "v3-craft", agency: "v3-agency", care: "v3-care", learning: "v3-learning" }
    : MODE === "line2"
    // ?dim=line2: second pass, objects closer to each text (19 Dec 2026)
    ? { judgement: "v2-judgement", systems: "02-systems", craft: "v2-craft", agency: "v2-agency", care: "v2-care", learning: "v2-learning" }
    : { judgement: "01-judgement", systems: "02-systems", craft: "03-craft", agency: "04-agency", care: "05-care", learning: "06-learning" };
  const lineBase = base.replace(/dim-icons\/$/, "line-illustrations/");
  const lineCss = `.agline{display:flex;align-items:flex-end;height:84px;margin:-4px 0 12px;color:#4f4d4d;--k:1}.agline svg{display:block;height:calc(var(--h) * var(--k));width:auto;max-width:100%;max-height:100%;overflow:visible}.agline-flip svg{transform:scaleX(-1)}@media (max-width:768px){.agline{height:76px;--k:.9}}`;
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    fetch(e.target.dataset.src).then(r => r.text()).then(t => { if (/^<svg[\s>]/.test(t.trim())) place(e.target, t); });
  }), { rootMargin: "0px 0px -15% 0px" }) : null;
  // Same visual weight for every drawing: wide slabs come out shorter, upright ones taller
  // (height = 78px x aspect^-0.35, so a 1.85:1 slab is ~63px tall and a 0.9:1 box ~81px).
  function place(el, t) {
    el.innerHTML = t;
    const svg = el.querySelector("svg"), v = svg && svg.viewBox.baseVal;
    if (v && v.width && v.height) svg.style.setProperty("--h", Math.round(78 * Math.pow(v.width / v.height, -0.35)) + "px");
  }
  // ?flip=1: mirror the line drawings (kept for the tab in sessionStorage agDimFlip; ?flip=0 off)
  let FLIP = false;
  try {
    const f = new URLSearchParams(location.search).get("flip");
    if (f === "0") sessionStorage.removeItem("agDimFlip"); else if (f !== null) sessionStorage.setItem("agDimFlip", "1");
    FLIP = !!sessionStorage.getItem("agDimFlip");
  } catch (e) { FLIP = /[?&]flip=1/.test(location.search); }
  function buildLine(card) {
    if (card.querySelector(".agline")) return;
    const label = card.querySelector(".wbc-k");
    const f = label && LINE[label.textContent.trim().toLowerCase()];
    if (!f) return;
    const el = document.createElement("span");
    el.className = "agline" + (FLIP ? " agline-flip" : "");
    el.setAttribute("aria-hidden", "true");
    el.dataset.src = lineBase + f + ".svg";
    label.before(el);
    if (io) io.observe(el); else fetch(el.dataset.src).then(r => r.text()).then(t => place(el, t));
  }

  function run() {
    if (!document.getElementById("agdim-css")) {
      const s = document.createElement("style");
      s.id = "agdim-css";
      s.textContent = MODE !== "3d" ? lineCss : css;
      document.head.appendChild(s);
    }
    document.querySelectorAll(".wbc .wbc-c").forEach(MODE !== "3d" ? buildLine : build);
  }

  // The cards are built by another script and Super navigates client-side: keep watching.
  run();
  setInterval(run, 400);
  window.__agDim = { play, MOTIONS };
})();
