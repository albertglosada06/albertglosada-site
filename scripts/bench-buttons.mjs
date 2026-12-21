// Benchmark: measure button-like controls (buttons, pills, toggles, segmented controls) on reference sites at desktop width.
// Writes bench/results.json + 2x screenshots of each page's first screen. Temporary: delete before merging.
import { chromium } from 'playwright';
import fs from 'node:fs';
const SITES = [
  ['linear', 'https://linear.app/'], ['linear-pricing', 'https://linear.app/pricing'],
  ['vercel', 'https://vercel.com/'], ['vercel-pricing', 'https://vercel.com/pricing'],
  ['stripe', 'https://stripe.com/'], ['stripe-pricing', 'https://stripe.com/pricing'],
  ['raycast', 'https://www.raycast.com/'], ['raycast-pricing', 'https://www.raycast.com/pricing'],
  ['figma', 'https://www.figma.com/'], ['notion', 'https://www.notion.com/'],
  ['ramp', 'https://ramp.com/'], ['framer', 'https://www.framer.com/'],
  ['github', 'https://github.com/'], ['apple', 'https://www.apple.com/'],
  ['brenofrias', 'https://brenofrias.com/'], ['brenofrias-cases', 'https://brenofrias.com/cases'],
  ['albert-resume', 'https://albertglosada.com/about/resume'], ['albert-home', 'https://albertglosada.com/'],
];
fs.mkdirSync('bench', { recursive: true });
const browser = await chromium.launch();
const out = {};
const race = (pr, ms) => Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
async function run([name, url]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'en-US',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' });
  const page = await ctx.newPage();
  try {
    await race(page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }), 35000).catch(() => {});
    await page.waitForTimeout(5000);
    out[name] = await race(page.evaluate(() => {
      const res = [];
      const els = document.querySelectorAll('button, a, [role=button], [role=tab], [role=radio], [role=switch], [aria-pressed], [role=tablist], [role=radiogroup]');
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.width < 16 || r.height < 18 || r.height > 72 || r.width > 420) continue;
        if (r.top > 2600 || r.bottom < 0) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
        const bg = cs.backgroundColor, hasBg = bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg);
        const bw = parseFloat(cs.borderTopWidth) || 0, sh = cs.boxShadow !== 'none';
        const role = el.getAttribute('role') || '';
        const groupy = /tablist|radiogroup/.test(role);
        if (!(hasBg || bw > 0 || sh || role || el.hasAttribute('aria-pressed'))) continue;
        const text = (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
        if (!text && !groupy) continue;
        res.push({ tag: el.tagName.toLowerCase(), role, text, top: Math.round(r.top), h: +r.height.toFixed(1), w: Math.round(r.width),
          fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight, pad: `${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`,
          radius: cs.borderTopLeftRadius, bg, border: bw ? `${cs.borderTopWidth} ${cs.borderTopColor}` : '', font: cs.fontFamily.split(',')[0] });
      }
      return res;
    }), 15000);
    await race(page.screenshot({ path: `bench/${name}.png`, timeout: 15000 }), 20000).catch(() => {});
  } catch (e) { out[name] = { error: String(e).slice(0, 200) }; }
  await race(ctx.close(), 10000).catch(() => {});
  console.log('done', name);
}
for (let i = 0; i < SITES.length; i += 4) await Promise.all(SITES.slice(i, i + 4).map(run));
fs.writeFileSync('bench/results.json', JSON.stringify(out, null, 1));
await race(browser.close(), 10000).catch(() => {});
process.exit(0);
