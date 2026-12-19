/* Case carousel stepper · albertglosada.com
 * Dots under every case carousel (the current slide is a short bar). Both pills
 * resize together with the slide scroll, the fill fades instead of snapping, and
 * the stepper follows the slide while it scrolls. Only the leadership deck
 * autoplays (6.5 s per slide, in view only, pauses on hover, stops at the end or
 * on any manual interaction, never with reduced motion).
 * Each dot is a 14x44 hit area (like the home carousels); the row stays 20px tall.
 * Moved from the Smart Personalization page body test (2026-12-09 v3) on 17 Dec 2026.
 * Spacing (18 Dec 2026, Albert): 16px image to dots (--space-4) and 12px dots to the caption line box
 * (--space-3), about 20px to the letters.
 */
(function(){
  if(window.__agCaseStepper)return; window.__agCaseStepper=1;
  var css=''+
    '.ag-st{display:flex;justify-content:center;align-items:center;gap:0;height:20px;margin:-7px 0 0;box-sizing:border-box}'+
    '.ag-st button{all:unset;cursor:pointer;height:44px;margin:-12px 0;padding:0 4px;display:flex;align-items:center;-webkit-tap-highlight-color:transparent}'+
    '.ag-st button span{position:relative;display:block;width:6px;height:6px;border-radius:3px;background:rgba(0,0,0,.16);overflow:hidden;transition:background-color 200ms var(--ease-out,cubic-bezier(.22,1,.36,1))}'+
    '.ag-st button span i{position:absolute;inset:0;background:var(--ink,#111);border-radius:3px;transform:scaleX(0);transform-origin:left center;opacity:0;will-change:transform}'+
    '.ag-st button.is-on span{width:28px}'+
    '.ag-st button.is-on span i{opacity:1}'+
    '.ag-st button:not(.is-on):hover span{background:rgba(0,0,0,.32)}'+
    '.ag-st button:focus-visible span{outline:var(--focus-width,2px) solid var(--focus-color,#111);outline-offset:var(--focus-offset,2px)}'+
    /* Carousels without per-slide captions: the article's own rule zeroes margin-bottom, so this one needs !important. -6px leaves about 20px from the dots to the letters of the next line. */
    'html body .notion-root > .ag-st.ag-st:not(#ag1):not(#ag2){margin-bottom:-6px !important}'+
    '.ag-st-in > .ag-st{position:absolute;margin:0;z-index:2}'+
    'html body .notion-callout.ag-st-in:not(#ag1):not(#ag2) .notion-caption{margin-top:34px !important}'+
    '@media (prefers-reduced-motion:reduce){.ag-st button span,.ag-st button span i{transition:none}}';
  var st=document.createElement('style'); st.id='ag-case-stepper'; st.textContent=css; document.head.appendChild(st);

  var DUR=6500;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setup(c,auto){
    if(c.dataset.agSt)return; c.dataset.agSt='1';
    var ct=c.querySelector('.notion-callout__content');
    var sl=[].slice.call(ct.querySelectorAll(':scope > .notion-image, :scope > .notion-video'));
    var n=sl.length; if(n<2)return;
    var idx=0, playing=auto&&!reduce, stopped=!playing, inView=false, hover=false, t0=0, elapsed=0, raf=0, prog=false, pt;
    var row=document.createElement('div'); row.className='ag-st'; row.setAttribute('role','group'); row.setAttribute('aria-label','Slides');
    var dots=sl.map(function(_,i){ var b=document.createElement('button'); b.type='button'; b.setAttribute('aria-label','Slide '+(i+1)+' of '+n); b.innerHTML='<span><i></i></span>'; b.addEventListener('click',function(){ manual(); go(i); }); row.appendChild(b); return b; });
    /* Order is always image, stepper, caption. Carousels with per-slide captions get the stepper inside the callout, right under the image, and the captions move down to make room. */
    var inC=sl.some(function(s){ return s.querySelector('.notion-caption'); }), im=sl[0].querySelector('img, video')||sl[0];
    function align(){ var pad=parseFloat(getComputedStyle(ct).paddingLeft)||0, tr=ct.getBoundingClientRect(); row.style.width=Math.round(sl[0].offsetWidth)+'px'; if(inC){ var cr=c.getBoundingClientRect(); row.style.left=Math.round(tr.left-cr.left+pad)+'px'; row.style.top=Math.round(im.getBoundingClientRect().bottom-cr.top+9)+'px'; } else { var pr=row.parentElement.getBoundingClientRect(); row.style.marginLeft=Math.round(tr.left-pr.left+pad)+'px'; } }
    if(inC){ c.classList.add('ag-st-in'); c.appendChild(row); } else c.after(row);
    align(); window.addEventListener('resize',align); if(window.ResizeObserver) new ResizeObserver(align).observe(im);
    function fill(i){ return dots[i].querySelector('i'); }
    function setFill(i,p){ fill(i).style.transform='scaleX('+p+')'; }
    function left(i){ return sl[i].offsetLeft-sl[0].offsetLeft; }
    function running(){ return playing&&!stopped&&inView&&!hover; }
    /* The outgoing fill fades out while its pill shrinks; it is only reset to 0 once invisible, so nothing snaps. */
    function paint(){
      dots.forEach(function(b,i){ var on=i===idx; b.classList.toggle('is-on',on); b.setAttribute('aria-current',on?'true':'false'); });
      clearTimeout(pt);
      if(stopped||!playing){ dots.forEach(function(_,i){ setFill(i,1); }); return; }
      pt=setTimeout(function(){ dots.forEach(function(b,i){ if(i!==idx) setFill(i,0); }); },700);
    }
    function go(i){ idx=Math.max(0,Math.min(n-1,i)); prog=true; ct.scrollTo({left:left(idx),behavior:reduce?'auto':'smooth'}); clearTimeout(go.t); go.t=setTimeout(function(){prog=false;},900); elapsed=0; t0=0; if(playing&&!stopped) setFill(idx,0); paint(); }
    function tick(ts){ raf=0; if(!running())return; if(!t0)t0=ts; var p=Math.min(1,(elapsed+ts-t0)/DUR); setFill(idx,p); if(p>=1){ if(idx>=n-1){ playing=false; paint(); return; } go(idx+1); } raf=requestAnimationFrame(tick); }
    function start(){ if(raf||!running())return; t0=0; raf=requestAnimationFrame(tick); }
    function hold(){ if(raf){ cancelAnimationFrame(raf); raf=0; } if(t0){ elapsed+=performance.now()-t0; t0=0; } }
    function manual(){ if(stopped)return; stopped=true; hold(); paint(); }
    [].forEach.call(c.querySelectorAll('.portfolio-carousel-btn'),function(b){ b.addEventListener('click',manual); });
    ['pointerdown','touchstart','keydown'].forEach(function(ev){ ct.addEventListener(ev,manual,{passive:true}); });
    ct.addEventListener('wheel',function(e){ if(Math.abs(e.deltaX)>Math.abs(e.deltaY)) manual(); },{passive:true});
    /* The stepper is driven by the scroll position itself, frame by frame, so it moves exactly with the image and caption (arrows, swipe, trackpad, autoplay): each pill's length and fill follow how close its slide is to the snap point. */
    function morph(){ var step=(left(1)||1), f=ct.scrollLeft/step; dots.forEach(function(b,i){ var k=Math.max(0,1-Math.abs(f-i)); b.firstChild.style.width=(6+22*k).toFixed(2)+'px'; fill(i).style.opacity=k.toFixed(3); }); }
    var sr=0; ct.addEventListener('scroll',function(){ if(sr)return; sr=requestAnimationFrame(function(){ sr=0; morph(); if(prog)return; var x=ct.scrollLeft, best=0, d=1e9; sl.forEach(function(_,i){ var dd=Math.abs(left(i)-x); if(dd<d){ d=dd; best=i; } }); if(best!==idx){ manual(); idx=best; paint(); } }); },{passive:true});
    window.addEventListener('resize',morph); morph();
    if(playing){
      c.addEventListener('mouseenter',function(){ hover=true; hold(); });
      c.addEventListener('mouseleave',function(){ hover=false; start(); });
      new IntersectionObserver(function(es){ es.forEach(function(e){ inView=e.isIntersecting; if(inView) start(); else hold(); }); },{threshold:.6}).observe(c);
    }
    paint();
  }
  function find(){ var cs=[].slice.call(document.querySelectorAll('.notion-callout[data-carousel-ready]')); cs.forEach(function(c){ setup(c,!!c.querySelector('img[src*="08_deck_"]')); }); return cs.length&&cs.every(function(c){ return c.dataset.agSt; }); }
  var tries=0; (function poll(){ find(); if(++tries>40)return; setTimeout(poll,500); })();
})();
