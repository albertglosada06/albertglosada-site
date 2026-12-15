// TEST ONLY (delete before merging): screenshots of the live Resume page with the "For AI agents" button,
// as it will look once the Notion block exists. Adds a stand-in for that block, the site-style hide rule and js/resume-llms.js.
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
const js = readFileSync("js/resume-llms.js", "utf8");
const LABEL = process.env.LABEL || "For AI agents ↗";
mkdirSync("shots", { recursive: true });
const browser = await chromium.launch();
for (const [w, h, name] of [[1440, 900, "desktop-1440"], [1024, 768, "tablet-1024"], [390, 844, "phone-390"], [768, 1024, "tablet-768"]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await page.goto("https://albertglosada.com/about/resume?llms=1", { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  await page.evaluate(({ js, label }) => {
    const root = document.querySelector("article.notion-root");
    const d = document.createElement("div");
    d.className = "notion-text";
    d.innerHTML = '<p class="notion-text__content"><a class="notion-link" href="https://albertglosada.com/llms.txt">' + label + "</a></p>";
    root.insertBefore(d, root.querySelector(".notion-callout"));
    const st = document.createElement("style");
    st.textContent = '.page__about-resume .notion-root>.notion-text:has(a[href*="llms.txt"]){display:none!important}';
    document.head.appendChild(st);
    new Function(js)();
  }, { js, label: LABEL });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `shots/${name}.png` });
  await page.hover('a[href*="llms.txt"]').catch(() => {});
  await page.waitForTimeout(300);
  if (w > 800) await page.screenshot({ path: `shots/${name}-hover.png`, clip: { x: w / 2 - 260, y: h - 110, width: 520, height: 110 } });
  await page.close();
}
await browser.close();
