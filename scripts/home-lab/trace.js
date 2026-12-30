// The drawings that panot.albertglosada.com traces while its stone loads, as the page places them (wide and phone).
// Usage: node trace.js OUTDIR  ->  OUTDIR/trace-panot.json, OUTDIR/trace-panot-phone.json. Then: python3 lines.py (see there).
const { chromium } = require('playwright'), fs = require('fs'), out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  await Promise.all([['panot', 1440, 900], ['panot-phone', 390, 844]].map(async ([name, width, height]) => {
    const p = await b.newPage({ viewport: { width, height } });
    await p.addInitScript(() => { // the page removes the drawing once the stone is in: keep a copy
      const remove = Element.prototype.remove;
      Element.prototype.remove = function () { if (this.id === 'trace') window.kept = [...this.querySelectorAll('path')].map(e => [e.getAttribute('d'), parseFloat(e.style.animationDelay)]); return remove.call(this); };
    });
    await p.goto('https://panot.albertglosada.com/');
    await p.waitForFunction(() => window.kept, null, { timeout: 60000 });
    fs.writeFileSync(`${out}/trace-${name}.json`, JSON.stringify(await p.evaluate(() => window.kept)));
  }));
  await b.close();
})();
