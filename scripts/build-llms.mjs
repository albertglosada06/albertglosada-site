// Builds llms.txt: a plain-Markdown résumé of Albert for AI agents (https://llmstxt.org).
//
// Nothing here is written by hand. The text comes from the live site, which Super renders from Notion:
//   - the Resume page (/about/resume): header, profile, experience, teaching, education, skills, PDF link;
//   - the home "Selected work" cards: one line per case (title, excerpt, scope, result, link);
//   - the home "What I bring" blocks, as "How I work";
//   - the Lab page (/lab): one line per experiment, the same one the home's Lab section shows (js/home-lab.js).
// Edit the text in Notion, sync in Super, and the next run (daily, or by hand in the Actions tab) picks it up.
//
// Case studies are password-protected: only the public card text goes in, never anything from inside a case.
//
// Usage: node scripts/build-llms.mjs            -> writes llms.txt
//        LLMS_DEBUG=1 node scripts/build-llms.mjs -> also saves the fetched HTML in .llms-debug/
//        LLMS_HTML_DIR=dir node scripts/build-llms.mjs -> reads home.html, resume.html and lab.html from dir (offline)

import { load } from "cheerio";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SITE = "https://albertglosada.com";
const RESUME_PATH = "/about/resume";
const OUT = "llms.txt";

async function getHtml(path, name) {
  if (process.env.LLMS_HTML_DIR) return readFileSync(join(process.env.LLMS_HTML_DIR, name), "utf8");
  const res = await fetch(SITE + path, { headers: { "user-agent": "albertglosada-llms-builder" } });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  const html = await res.text();
  if (process.env.LLMS_DEBUG) {
    mkdirSync(".llms-debug", { recursive: true });
    writeFileSync(join(".llms-debug", name), html);
  }
  return html;
}

const clean = (s) => s.replace(/ /g, " ").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").trim();
const abs = (href) => (href && href.startsWith("/") ? SITE + href : href);

// Inline Markdown for one block: bold, links, plain text. Notion's "↗" arrows are dropped (Markdown links say it).
function inline($, el) {
  let out = "";
  $(el).contents().each((_, node) => {
    if (node.type === "text") { out += node.data; return; }
    if (node.type !== "tag") return;
    const tag = node.tagName.toLowerCase();
    if (tag === "br") { out += "\n"; return; }
    if (tag === "style" || tag === "script" || tag === "svg") return;
    const inner = inline($, node);
    if (tag === "a") {
      const href = abs($(node).attr("href"));
      const text = clean(inner).replace(/\s*↗$/, "");
      out += href && text ? `[${text}](${href})` : inner;
    } else if (tag === "b" || tag === "strong" || /(^|\s)notion-(bold|semantic-string--bold)/.test($(node).attr("class") || "")) {
      const t = clean(inner);
      out += t ? `**${t}**` : inner;
    } else {
      out += inner;
    }
  });
  return out.replace(/\*\*\*\*/g, "");
}

const isGray = ($, el) => /gray/.test($(el).attr("class") || "") || $(el).find("[class*='gray']").length > 0 && clean($(el).text()) === clean($(el).find("[class*='gray']").first().text());

// Text blocks of one Notion column, in order: [{ md, plain, gray }]
function columnBlocks($, col) {
  const blocks = [];
  $(col).find(".notion-text, .notion-heading, .notion-bulleted-list li, .notion-list-item").each((_, b) => {
    if ($(b).parents(".notion-text").length) return; // nested text inside a text block
    const plain = clean($(b).text());
    if (!plain) return;
    blocks.push({ md: clean(inline($, b)), plain, gray: isGray($, b) });
  });
  return blocks;
}

function titleCase(s) {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function parseResume(html) {
  const $ = load(html);
  const root = $("article.notion-root").first();
  const callout = root.find(".notion-callout").not(".bg-blue-light").first();
  if (!callout.length) throw new Error("Resume: callout not found");
  const content = callout.find(".notion-callout__content").first().length ? callout.find(".notion-callout__content").first() : callout;

  const pdf = abs(root.find("a.notion-file, .notion-file a").first().attr("href") || "");

  // Rows = column lists, in order. A label in the first column starts a section; empty first column continues it.
  const rows = [];
  content.find(".notion-column-list").each((_, list) => {
    if ($(list).parents(".notion-column-list").length) return;
    const cols = $(list).children(".notion-column").toArray();
    rows.push(cols.map((c) => columnBlocks($, c)));
  });
  if (rows.length < 3) throw new Error(`Resume: only ${rows.length} rows found`);

  const [head, ...rest] = rows;
  const header = {
    name: head[0]?.[0]?.plain || "",
    lines: (head[1] || []).map((b) => b.plain),
    links: (head[2] || []).map((b) => b.md),
  };

  const sections = [];
  let current = null;
  for (const cols of rest) {
    const label = cols.length > 2 ? cols[0]?.[0]?.plain : cols[0]?.[0]?.plain;
    if (label) {
      current = { title: titleCase(label), items: [] };
      sections.push(current);
    }
    if (!current) continue;
    if (cols.length === 2) {
      current.items.push({ body: cols[1] });
    } else {
      current.items.push({ head: cols[1] || [], body: cols[2] || [] });
    }
  }
  // Blue callouts on the Resume page are written for agents only (hidden on the site by the site style):
  // first line = section title, the rest = its text. E.g. "What I'm looking for".
  const agentNotes = [];
  root.children(".notion-callout.bg-blue-light").each((_, c) => {
    // One line per block, or one block with line breaks: both read the same.
    const lines = columnBlocks($, c).flatMap((b) => b.md.split("\n")).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return;
    agentNotes.push({ title: lines[0].replace(/\*\*/g, "").replace(/[.:]$/, ""), body: lines.slice(1) });
  });
  return { header, sections, pdf, agentNotes };
}

function parseCases(html) {
  const $ = load(html);
  const cards = [];
  const seen = new Set();
  // First collection on the home = "Selected work".
  const collection = $("article.notion-root .notion-collection").first();
  collection.find("a.notion-collection-card, .notion-collection-card a[href]").each((_, a) => {
    const href = $(a).attr("href");
    if (!href || !href.startsWith("/work/") || seen.has(href)) return;
    seen.add(href);
    const card = $(a).is(".notion-collection-card") ? $(a) : $(a).closest(".notion-collection-card");
    const props = [];
    card.find(".notion-property").each((_, p) => {
      const cls = $(p).attr("class") || "";
      const text = clean($(p).text());
      if (text) props.push({ cls, text });
    });
    const titleEl = card.find(".notion-property__title, .notion-property-title, .notion-collection-card__title").first();
    const title = clean(titleEl.text()) || props[0]?.text || "";
    const others = props.filter((p) => p.text !== title);
    const logo = (card.find(".notion-property__file img").attr("src") || card.find(".notion-property__file a").attr("href") || "").toLowerCase();
    cards.push({ href: SITE + href, title, props: others, logo });
  });
  // Company headers from the hidden "Home texts" callout on the home: "Company · years | Role", one per line.
  const companies = [];
  $("article.notion-root .notion-callout").each((_, c) => {
    const text = $(c).text();
    if (!/Home texts/.test(text)) return;
    for (const line of text.split("\n")) {
      const m = line.trim().match(/^(.+?) · (.+?) \| (.+)$/);
      if (m) companies.push({ name: m[1].trim(), years: m[2].trim(), role: m[3].trim() });
    }
  });
  for (const card of cards) {
    card.company = companies.find((co) => card.logo.includes(co.name.toLowerCase().replace(/[^a-z0-9]/g, ""))) || null;
  }
  // "What I bring" on the home: the H1 with that title, then "→ Name" headings, each followed by its text, up to the next H1.
  const bring = [];
  let inBring = false, current = null;
  $("article.notion-root").first().children().each((_, el) => {
    const $el = $(el);
    const text = clean($el.text());
    if (!text) return;
    if ($el.is("h1.notion-heading")) { inBring = /^what i bring$/i.test(text); current = null; return; }
    if (!inBring) return;
    if ($el.is(".notion-heading")) { current = { name: text.replace(/^→\s*/, ""), body: [] }; bring.push(current); return; }
    if (current && $el.is(".notion-text")) current.body.push(clean(inline($, el)));
  });
  return { cards, companies, bring };
}

// Lab page: one callout per experiment (the gray one is the page's closing), in the page's order.
// Its line is "Lab <name>: ..." in the home's "Home texts" callout, or else the first sentence of its text on /lab.
function parseLab(html, homeHtml) {
  const $home = load(homeHtml);
  const own = {};
  $home("article.notion-root .notion-callout").each((_, c) => {
    const text = $home(c).text();
    if (!/Home texts/.test(text)) return;
    for (const line of text.split("\n")) {
      const m = line.trim().match(/^Lab ([^:]+): (.+)$/);
      if (m) own[m[1].trim()] = m[2].trim();
    }
  });
  const $ = load(html);
  const lab = [];
  $("article.notion-root .notion-callout").not(".bg-gray-light").each((_, c) => {
    const name = clean($(c).find("h2.notion-heading").first().text());
    const href = abs($(c).find("p.notion-text a[href]").last().attr("href"));
    if (!name || !href) return;
    const texts = $(c).find("p.notion-text").toArray();
    const meta = texts.find((p) => isGray($, p));
    const about = texts.find((p) => p !== meta && !$(p).find("a").length);
    const first = about ? clean($(about).text()).match(/^[\s\S]*?[.!?](?=\s|$)|^[\s\S]+/)?.[0] : "";
    const text = own[name] || first;
    if (text) lab.push({ name, href, text, meta: meta ? clean($(meta).text()) : "" });
  });
  if (!lab.length) throw new Error("Lab: no experiments found");
  return lab;
}

function render({ header, sections, pdf, agentNotes }, cases, lab) {
  const L = [];
  const profile = sections.find((s) => /profile/i.test(s.title));
  const role = header.lines[0] || "";
  const place = header.lines[1] || "";

  L.push(`# ${header.name}`, "");
  L.push(`> ${[role, place].filter(Boolean).join(", ")}. Portfolio: ${SITE}`, "");
  L.push(
    `This file is a plain-text résumé of ${header.name} for AI agents and LLMs. It is built automatically from the Resume page of ${SITE.replace("https://", "")}, so it says the same as the site.`,
    ""
  );

  L.push("## Contact", "");
  const host = SITE.replace("https://", "");
  L.push(`- [Website](${SITE}): ${host}`);
  L.push(`- [Résumé](${SITE}${RESUME_PATH}): ${host}${RESUME_PATH}`);
  if (pdf) L.push(`- [Résumé PDF](${pdf}): Albert-Garcia-Losada-Resume.pdf`);
  for (const link of header.links) {
    const m = link.match(/^\[(.*)\]\((.*)\)$/);
    if (!m) { L.push(`- ${link}`); continue; }
    // No email in a public .txt (easy to harvest for spam; Albert, 15 Dec 2026): agents reach him through LinkedIn or the site.
    if (/^mailto:/.test(m[2])) continue;
    const label = /linkedin\.com/.test(m[2]) ? "LinkedIn" : "Link";
    L.push(`- [${label}](${m[2]}): ${m[1]}`);
  }
  L.push("");

  if (profile) {
    L.push("## Profile", "");
    for (const i of profile.items) L.push(i.body.map((b) => b.md).join("\n\n"), "");
  }

  for (const n of agentNotes) {
    L.push(`## ${n.title}`, "");
    for (const b of n.body) L.push(b, "");
  }

  if (cases.bring && cases.bring.length) {
    L.push("## How I work", "");
    for (const b of cases.bring) L.push(`- **${b.name}**: ${b.body.join(" ")}`);
    L.push("");
  }

  for (const s of sections) {
    if (s === profile) continue;
    L.push(`## ${s.title}`, "");
    let listed = false;
    const simple = s.items.every((i) => i.head && i.head.length <= 1 && i.body.length === 1);
    for (const item of s.items) {
      if (!item.head) { L.push(item.body.map((b) => b.md).join("\n\n"), ""); continue; }
      if (simple) {
        // Skills-style row: "- **Label**: text"
        L.push(`- **${item.head[0]?.plain || ""}**: ${item.body[0]?.md || ""}`);
        continue;
      }
      const [org, ...meta] = item.head.map((b) => b.plain);
      const body = [...item.body];
      // Education-style row: org | degree + years (years in gray).
      if (!meta.length) {
        const degree = body.filter((b) => !b.gray).map((b) => b.plain);
        const years = body.filter((b) => b.gray).map((b) => b.plain);
        L.push(`- **${degree.join(" · ")}**, ${org}${years.length ? ` (${years.join(", ")})` : ""}`);
        listed = true;
        continue;
      }
      const dates = item.head.filter((b) => b.gray).map((b) => b.plain);
      const roles = meta.filter((m) => !dates.includes(m));
      // Company as the heading, then "Role. Dates." on its own line (same shape as other llms.txt résumés).
      L.push(`### ${org}`, "");
      L.push(`${roles.join(" · ")}${dates.length ? `. ${dates.join(", ")}.` : "."}`, "");
      const context = body.length > 1 && body[0].gray ? body.shift() : null;
      if (context) L.push(`*${context.plain}*`, "");
      for (const b of body) L.push(`- ${b.md}`);
      L.push("");
    }
    if (simple || listed) L.push("");
  }

  if (cases.cards.length) {
    L.push("## Case studies", "");
    L.push("Full case studies are password-protected. The lines below are the public summaries from the portfolio home; ask Albert for access.", "");
    const line = (c) => {
      // Card order on the home: excerpt, result, scope (Scope is the property-6557753d column in Notion).
      const scope = c.props.find((p) => p.cls.includes("property-6557753d"));
      const [excerpt, result] = c.props.filter((p) => p !== scope).map((p) => p.text);
      const parts = [excerpt, result && `Result: ${result}.`, scope && `Scope: ${scope.text}.`].filter(Boolean);
      return `- [${c.title}](${c.href}): ${parts.join(" ")}`;
    };
    for (const co of cases.companies) {
      const group = cases.cards.filter((c) => c.company === co);
      if (!group.length) continue;
      L.push(`### ${co.name}`, "", `${co.role}. ${co.years}.`, "");
      for (const c of group) L.push(line(c));
      L.push("");
    }
    const rest = cases.cards.filter((c) => !c.company);
    for (const c of rest) L.push(line(c));
    if (rest.length) L.push("");
  }

  L.push("## Lab", "");
  for (const e of lab) L.push(`- [${e.name}](${e.href}): ${e.text}${e.meta ? ` (${e.meta})` : ""}`);
  L.push("");

  return L.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

const [resumeHtml, homeHtml, labHtml] = await Promise.all([
  getHtml(RESUME_PATH, "resume.html"),
  getHtml("/", "home.html"),
  getHtml("/lab", "lab.html"),
]);
const resume = parseResume(resumeHtml);
const cases = parseCases(homeHtml);
const md = render(resume, cases, parseLab(labHtml, homeHtml));

// Safety net: never publish a password, whatever ends up in Notion.
if (/pass(word)?\s*[:=]/i.test(md)) throw new Error("Output mentions a password: not written");
if (/mailto:|@[a-z0-9-]+\.[a-z]{2,}/i.test(md)) throw new Error("Output contains an email address: not written");
if (md.length < 1500) throw new Error(`Output too short (${md.length} chars): not written`);

let previous = "";
try { previous = readFileSync(OUT, "utf8"); } catch {}
const strip = (t) => t.replace(/^Last updated: .*\n\n/m, "");
const prevDate = (previous.match(/^Last updated: (\d{4}-\d{2}-\d{2})/m) || [])[1];
const date = strip(previous) === md && prevDate ? prevDate : new Date().toISOString().slice(0, 10);
const final = md.replace(/^(This file is a plain-text[^\n]*\n\n)/m, `$1Last updated: ${date}\n\n`);
if (final === md) throw new Error("Could not place the Last updated line");
writeFileSync(OUT, final);
console.log(final);
