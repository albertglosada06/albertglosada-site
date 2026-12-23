/* <site-closing>: the strip that ends every page of Labs, the same one as at the foot of albertglosada.com
   (js/footer-lego.js in albertglosada-site): © year and name, linked to the site, made with ♥ (the hearts are those of css/site-components.css: same sizes, times and red), and back to top.

   Use:   <script type="module" src="closing.js"></script>   and   <site-closing></site-closing>   as the last thing of the page.
   Light pages: <site-closing light>. Pages that do not scroll: <site-closing still>, without "Back to top".
   Sober pages: <site-closing plain>, only © year and name, without "Made with ♥" (the panot, Albert, 23 Dec). TODO: take this attribute to the original.
   Air above it, on pages that scroll: 64px (--space-8) from the content to its line of text. 16 are its own padding, the page adds a margin-top of 48.
   It takes the font of the page and spans the box it is in. Colours: --closing-muted, --closing-text, --closing-strong.

   This file is the original. Each experiment is deployed from its own folder, so it carries a copy: edit here, then run shared/copy.sh. */
const HEART = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>';
const UP = '<svg viewBox="0 -960 960 960" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M440.39-662.82v477.34q0 16.89 11.33 28.53Q463.04-145.3 480-145.3t28.28-11.65q11.33-11.64 11.33-28.53v-477.34l210.61 210.6q11.82 11.83 28.16 12.16 16.34.32 28.31-11.55 12.05-11.87 11.77-28.29-.29-16.42-12.11-28.45l-278-278q-6.23-6.08-13.5-9.23-7.28-3.16-14.91-3.16-7.64 0-14.87 3.16-7.23 3.15-13.42 9.23l-278 278.57q-12.39 12.67-12.39 28.49 0 15.81 12.52 27.64 11.87 11.82 27.74 11.82t27.7-11.82l211.17-211.17Z"/></svg>';
const CSS = `
:host{--m:var(--closing-muted,#8a8a8a);--t:var(--closing-text,var(--on-dark-text,rgba(255,255,255,.72)));--s:var(--closing-strong,var(--on-dark,#fff));display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 24px;box-sizing:border-box;min-height:56px;padding:16px 0 calc(16px + env(safe-area-inset-bottom));font-size:14px;line-height:20px;font-weight:400;color:var(--m)}
:host([light]){--m:var(--closing-muted,var(--muted,#6b6b6b));--t:var(--closing-text,var(--text,#4a4a4a));--s:var(--closing-strong,var(--ink,#111))}
:host([hidden]){display:none}
p{display:flex;align-items:center;gap:4px;margin:0}
a,button{margin:-12px -8px;padding:12px 8px;border:0;border-radius:var(--radius-btn,8px);background:none;color:var(--t);font:inherit;text-decoration:none;white-space:nowrap;cursor:pointer;transition:color .15s var(--ease-out,ease-out);-webkit-tap-highlight-color:transparent}
button{display:inline-flex;align-items:center;gap:6px}
svg{display:block;flex:none}button svg{transition:transform .2s var(--ease-out,ease-out)}
a:focus-visible,button:focus-visible{outline:var(--focus-width,2px) solid var(--s);outline-offset:-4px;color:var(--s)}
a{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px;text-decoration-color:color-mix(in srgb,currentColor 45%,transparent)}
.dot{margin:0 4px;opacity:.6}
.heart{position:relative;display:inline-flex;margin:0 1px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:color .15s}.heart::after{content:"";position:absolute;inset:-13px}
.heart>span{display:block;animation:beat 1.4s ease-in-out infinite}
.heart i{position:absolute;left:50%;top:50%;opacity:0;pointer-events:none;transform:translate(-50%,-50%) scale(.8)}.heart i svg{width:10px;height:10px}
.heart:is(:hover,.on){color:#f0473c}.heart:is(:hover,.on) i{animation:float 1.4s ease-out infinite}
@media(hover:hover){a:hover,button:hover{color:var(--s)}button:hover svg{transform:translateY(-2px)}}
.heart i:nth-of-type(1){--x:-12px}.heart i:nth-of-type(2){--x:8px;animation-delay:.25s!important}.heart i:nth-of-type(3){--x:-4px;animation-delay:.5s!important}.heart i:nth-of-type(4){--x:14px;animation-delay:.75s!important}
@keyframes beat{0%,100%{transform:scale(1)}10%{transform:scale(1.18)}20%{transform:scale(1)}30%{transform:scale(1.12)}42%{transform:scale(1)}}
@keyframes float{0%{opacity:0;transform:translate(-50%,-20%) scale(.55)}15%{opacity:.9}70%{opacity:.5}100%{opacity:0;transform:translate(calc(-50% + var(--x)),-55px) scale(1)}}
@media(max-width:600px){p{flex-basis:100%}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
customElements.define("site-closing", class extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return; const root = this.attachShadow({ mode: "open" }); this.setAttribute("role", "contentinfo");
    root.innerHTML = `<style>${CSS}</style><p><span>© ${new Date().getFullYear()}</span><a href="https://albertglosada.com/">Albert Garcia</a>${this.hasAttribute("plain") ? "" : `<span class="dot" aria-hidden="true">·</span><span>Made with</span><span class="heart" role="img" aria-label="love"><span>${HEART}</span>${`<i>${HEART}</i>`.repeat(4)}</span>`}</p>${this.hasAttribute("still") ? "" : `<button type="button">Back to top${UP}</button>`}`;
    const heart = root.querySelector(".heart"); let calm = 0; heart?.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") return; heart.classList.add("on"); clearTimeout(calm); calm = setTimeout(() => heart.classList.remove("on"), 2800); }); // with a finger: a tap lets them out, twice over
    root.querySelector("button")?.addEventListener("click", () => { scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); const first = document.querySelector("a[href],button"); if (first && !this.contains(first)) first.focus({ preventScroll: true }); }); // keyboards go on from the top too
  }
});
