// TEMP (remove before merge): captures for the ?rthumb=1 resume thumbnail test. Run by .github/workflows/rthumb-shot.yml
const { chromium } = require('playwright');
const fs = require('fs');
const { execSync } = require('child_process');
const HASH = process.env.HASH;
const OUT = 'shots/rthumb' + (process.env.MODE === '2' ? '-skeleton' : process.env.MODE === '3' ? '-pila' : '') + (process.env.RDK ? '-' + process.env.RDK : '');
fs.mkdirSync(OUT, { recursive: true });
async function run(name, W, H, steps) {
  const dir = '/tmp/' + name; fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: W < 700, isMobile: W < 700 });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log(name, 'ERR', e.message));
  await p.goto('https://albertglosada.com/about?resume=0', { waitUntil: 'networkidle' });
  await p.goto('https://albertglosada.com/about?rthumb=' + (process.env.MODE || '1') + (process.env.RDK ? '&rdk=' + process.env.RDK : ''), { waitUntil: 'networkidle' });
  await p.evaluate((h) => { localStorage.setItem('agResumeLast', 'h'); sessionStorage.setItem('agResume', '1');
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@' + h + '/dist/resume-modal.min.js'; document.body.appendChild(s); }, HASH);
  await p.waitForFunction(() => { const m = document.querySelector('.at-peek .at-mini'); return m && (m.querySelector('.agr-snap') || m.classList.contains('agr-sk')); }, null, { timeout: 30000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const a = document.querySelector('a.at-peek'); window.scrollTo(0, Math.max(0, a.getBoundingClientRect().top + scrollY - innerHeight * 0.45)); });
  await p.waitForTimeout(600);
  const box = await p.evaluate(() => { const r = document.querySelector('a.at-peek').getBoundingClientRect(); return { x: Math.max(0, r.left - 24), y: r.top - 48, width: Math.min(r.width + 48, innerWidth - Math.max(0, r.left - 24)), height: r.height + 72 }; });
  const zoom = async (f) => p.screenshot({ path: OUT + '/' + name + '-' + f + '.png', clip: box });
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Animation.enable');
  const RATE = 0.1;
  const frames = []; let n = 0;
  const shot = async () => { const f = dir + '/f' + String(n++).padStart(4, '0') + '.jpg'; await p.screenshot({ path: f, type: 'jpeg', quality: 90 }); return f; };
  const grab = async (ms) => { const end = Date.now() + ms / RATE; while (Date.now() < end) { const t = Date.now(); const f = await shot(); frames.push({ f, t }); } frames.push({ f: await shot(), t: Date.now(), end: true }); };
  const hold = async (ms) => { frames.push({ f: await shot(), hold: ms }); };
  const tap = (sel) => p.evaluate((s) => document.querySelector(s).click(), sel);
  await hold(1000);
  for (const s of steps) {
    if (s === 'open' || s === 'close') {
      await cdp.send('Animation.setPlaybackRate', { playbackRate: RATE });
      await tap(s === 'open' ? 'a.at-peek' : 'dialog .agr-x');
      await grab(s === 'open' ? 950 : 800);
      await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 });
      await p.waitForTimeout(600);
      await hold(1100);
    } else if (s === 'ai' || s === 'h') {
      await tap('dialog .ag-rv-seg button[data-v="' + s + '"]');
      await p.waitForTimeout(700);
      await hold(1100);
    } else await zoom(s);
  }
  for (const slow of [1, 4]) {
    const list = [];
    frames.forEach((fr, i) => {
      let d;
      if (fr.hold) d = fr.hold / 1000;
      else if (fr.end) d = 1 / 60;
      else d = (frames[i + 1].t - fr.t) * RATE * slow / 1000;
      list.push("file '" + fr.f + "'", 'duration ' + Math.max(d, 1 / 120).toFixed(4));
    });
    list.push("file '" + frames[frames.length - 1].f + "'");
    fs.writeFileSync(dir + '/list.txt', list.join('\n'));
    execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${dir}/list.txt -vf "fps=60,format=yuv420p" -c:v libx264 -crf 20 -movflags +faststart ${OUT}/${name}${slow > 1 ? '-lenta-x' + slow : ''}.mp4`);
  }
  console.log(name, frames.length, 'frames');
  await b.close();
}
(async () => {
  await run('escritorio', 1440, 900, ['1-blanca', 'open', 'ai', 'close', '2-oscura', 'open', 'h', 'close', '3-blanca-otra-vez']);
  if (!process.env.SKIPMOVIL) await run('movil', 390, 844, ['1-blanca', 'open', 'ai', 'close', '2-oscura']);
})();
