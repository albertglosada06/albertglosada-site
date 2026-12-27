# albertglosada.com · custom code

Custom styles and scripts for the portfolio [albertglosada.com](https://albertglosada.com), built with Notion + Super.
Content lives in Notion. This repository only holds the code that changes how the site looks and behaves.

## Folders

| Folder | Contents |
|---|---|
| `css/` | Readable, commented stylesheets. Edit here. |
| `js/` | Readable scripts. Edit here. |
| `dist/` | The same files, minified. This is what the site loads. |
| `vendor/` | Third-party code copied as is, one folder per provider and version (e.g. `vendor/material-symbols/0.49.0/`). Never edited. |

## Files

- `css/case-system.css` → `dist/case-system.min.css`: shared style for every case study page (`/work/...`).
- `icons/icons.json` → `css/icons.css`, `dist/icons.min.css`, `dist/icons.js`: every icon on the site, all from Material Symbols Rounded (weight 600 for outline icons, 400 for filled data icons). Rebuild with `python3 scripts/build-icons.py`. The original SVGs live in `vendor/material-symbols/`.
- `css/icons-overrides.css`: moves the icons the site draws with CSS to Material (decision rows, navbar "E-mail me ↗", video play/pause, footer heart, home card metadata in one 20px box, home "View" pill, "Copied" check).
- `js/icons-swap.js`: replaces the old inline SVGs (carousels, copy email, Before / After handle, case index pill, heart, restart video) with the Material ones, and turns the home snippet arrows and the LinkedIn button arrow (text characters) into icons. On About it does the same with the arrow typed at the end of a text link ("View resume →").
- `css/site-menu.css` → `dist/site-menu.min.css`: the phone and tablet menu (up to 768px), moved out of the Super site style slot. Linked from the site HEAD. Minify by stripping comments and whitespace (same as site-components).
- `js/site-body.js` → `dist/site-body.min.js`: the scripts that used to live in Super's site body slot (footer, video player, carousel, odometer, favicon...). Build with `npx terser js/site-body.js -c -m --comments false` and keep the one-line header.
- `js/site-head.js` → `dist/site-head.min.js`: the scripts that used to live inline in Super's site head slot (scroll guard, tab titles, phone menu, Before / After, case index...). Loaded with a plain `<script src>` (no defer), so they run at the same moment as before. Build with `npx terser js/site-head.js -c -m --comments false -f ascii_only=true` and keep the one-line header.
- `js/home-head.js` → `dist/home-head.min.js`: the scripts of the HOME page head slot (new home layout, Home texts reader, stuck header line, Snippets logos and tags, hero word tooltips). Loaded with a plain `<script src>` (no defer) in that slot. Build with `npx terser js/home-head.js -c -m --comments false -f ascii_only=true` and keep the one-line header.
- `js/home-body.js` → `dist/home-body.min.js`: the scripts of the HOME page body slot (Snippets carousel, blur reveal, closing section split). Same build command.
- `js/home-lab.js` → `dist/home-lab.min.js` and `css/home-lab.css` → `dist/home-lab.min.css`: the Lab section of the HOME (black band after Snippets, progress bars). Content is read from the Notion page "Lab" through /lab; it loads its own CSS. The rows follow the page's order; a first image captioned "Phone" is the picture for phones. Panot draws itself before the stone appears: the lines are `dist/home-lab-panot.json`, made by `scripts/home-lab` for the two pictures of its row; run it again if they change (with another file name there is no drawing). LIVE for everyone; `?lab=1` adds what is still a test (the rows of `dist/lab-draft.html` and "How I work"). Texts of its own in the Home texts callout: `Lab button: …`, and `Lab <name>: …` for the line of a piece (without it, the first sentence of its text on /lab). Same build command; the CSS is minified like site-components.
- `js/about-body.js` → `dist/about-body.min.js`: the scripts of the ABOUT page body slot (Lego word, new About layout, resume button, footer CTA, block reveal). Same build command as the home scripts.
- `js/about-gallery.js` → `dist/about-gallery.min.js`: the row of photos that drifts on its own before "Experience" on ABOUT. Reads the images (and their captions) of the Notion page Components > About photos, through /components/about-photos. Captions show under the photo on hover with a mouse and always on touch screens. TEST: does nothing without `?gal=1`; not linked from Super yet. Same build command as the home scripts.
- `js/case-body.js` → `dist/case-body.min.js`: the script every Noa-style case page loads in its body slot (hides play buttons on video slides that only peek into a carousel). Same build command.
- `js/intro.js` → `dist/intro.min.js`: the home intro (typed "¡Hola! I'm Albert…" sentence, once a day per browser, skippable, never with reduced motion; `?intro=e` forces, `?intro=off` skips). Loaded with a plain `<script src>` (no defer) at the end of the Super SITE head, so it hides the page before first paint. Same build command as site-head.
- `css/site-buttons.css` → `dist/site-buttons.min.css` and `js/site-buttons.js` → `dist/site-buttons.min.js`: YouTube-style light on the site buttons (dark, white and tonal families, plus the light under the pointer). New buttons only need `.ag-btn-dark`, `.ag-btn-light` or `.ag-btn-tonal`. Both linked from the site HEAD. Minify the CSS like site-components; build the JS with terser like site-body.
- `js/a11y-fixes.js` → `dist/a11y-fixes.min.js`: the four accessibility blockers from the design-system audit (home card loops respect reduced motion on touch screens; failing greys #8a8a8a, #777 and rgb(120,118,115) darkened only where they fail 4.5:1; 62% scrim behind white chip text). `?a11y=0` turns it off for one page view. Loaded with one `<script src>`, the first in the Super SITE body: the resume modal stops its clicks, so a script after it never sees them. Same build command as site-head.
- `js/viewport-fixes.js` → `dist/viewport-fixes.min.js`: small layout fixes from the viewport audit (home Snippets controls up to 768px, About text measure 600–768px, the ↗ of external links never alone on a line). Loaded with one `<script src>` at the end of the Super SITE body. Same build command as site-head.
- `css/footer-lego.css` → `dist/footer-lego.min.css` and `js/footer-lego.js` → `dist/footer-lego.min.js`: the footer strip ("Made with ♥ by Albert" left, automatic "© year" right) on every page with the dark closing, and the Lego baseplate with movable bricks on About, with a "Play in 3D" link to bricks.albertglosada.com (repo albertglosada-labs). Minify the CSS like site-components; build the JS with terser like site-body.
- `css/site-components.css` → `dist/site-components.min.css`: site style rules that target only classes our own scripts add (footer, dark lead-in, carousel buttons). Loaded by a `<link>` in the Super site head.
- `js/password-page.js` → `dist/password-page.min.js`: the case password page design (headline, rounded field, square button with spinner, error state). Loaded by its own `<script src>` in the Super site body; the site style holds the gate hidden until the script marks it (`data-agpw`), shown anyway after 3s. The password of one case opens the others.
- `js/resume-llms.js` → `dist/resume-llms.min.js`: the Resume page action bar. "Download PDF" and "For AI agents" (a Notion text block linking to `/llms.txt`) sit together in one white tray, floating from 601px, docked full width on phones. Loaded with one `<script src>` in the Resume page body slot; the site style hides that Notion block until the script places it. Same build command as site-head.
- `js/resume-view.js` → `dist/resume-view.min.js`: "For humans / For AI" toggle row and the dark llms.txt view (TEST behind `?ai=1`). Not linked from Super: `resume-llms.min.js` (Resume page) and `resume-modal.min.js` (site body) load it from their own commit when the test is on. Texts from the purple callout at the end of the Resume page in Notion. Same build command as site-head.
- `scripts/build-llms.mjs` → `llms.txt`: a plain-Markdown résumé for AI agents. Built from the live site (the Resume page, the home case cards and "What I bring"), so the text always comes from Notion. Blue callouts on the Resume page are agent-only notes (hidden on the site), e.g. "What I'm looking for". The GitHub Action `.github/workflows/llms.yml` runs it every day and on demand, and commits `llms.txt` when it changes. `albertglosada.com/llms.txt` redirects to the raw file on `main`.
- `js/analytics.js` → `dist/analytics.min.js`: visits, counted with Umami, without cookies. One Umami website for this site and the Lab subdomains, which carry the same file (albertglosada-labs, `shared/analytics.js`): change both together. Every button, link and carousel counts as an Umami event with a clear name (the list is `click` in the source; a new button counts as "Button" without touching the code). Using a carousel and playing with the bricks count once per page. Locked cases: Password page, Wrong password, Unlock case and Contact from password page, each with its project; what people type is never sent. Cases also count how far people read: Read section (after two seconds in it, with the case and the section's number) and Finish case (the dark closing). The home, About and Lab count Reach the footer, and playing with its background: Sky switch, Play with bricks and Play with the pixels. The home's project cards count See project card, Look at project card and Open project, with their place. Time on page counts in steps (10 s to 10 min) while the tab is in sight. On the Lab subdomains the names start with the experiment, as in "Bricks: Undo" (`labClick`), and "Go to the portfolio" counts who comes to this site. `?stats=off` stops counting your own browser on every address (one cookie, only in that browser). Loaded with one `<script src>` at the end of the Super SITE body. Same build command as site-head.
- `css/site-inline.css`: a readable mirror of what stays in Super's site style slot. Not loaded by the site. Those rules touch Super or Notion classes, so they must stay inline to keep their place in the cascade.
- `dist/panot-phone-wide.webp`: Panot's picture for the wide frame of the home band (from 1281px), made with its drawing by `scripts/home-lab/spread.py` from the picture captioned "Phone" on /lab. It is tied to that picture by its name: if the one in Notion changes, run the scripts again (until then the band shows the new one as it is).
- `dist/lab-draft.html` (+ `lab-draft-nuri.mp4/.jpg`): TEST, rows being tried on the Lab page before they exist in Notion. Only the home's test link reads it (`?lab=1`). When a row goes to Notion, delete it here; when the test goes live, remove `drafts()` from js/home-lab.js and these files.
- `css/labs.css` → `dist/labs.min.css` and `js/labs.js` → `dist/labs.min.js`: the Labs page (/labs). Content comes from the Notion page "Labs"; the CSS lays it out, in black together with the navbar, the phone menu and the resume modal while on that page, and the script draws Panot's picture (lines from `dist/home-lab-panot.json`, made by `scripts/home-lab`), draws the pixel closing, turns a Notion video into the row's silent loop (the image next to it is its first frame, that image's caption its label) and a link-only paragraph into the row's button. `js/labs-play.js` → `dist/labs-play.min.js`: the sky, playable in its row; labs.min.js loads it from its own commit, only on /labs. Minify the CSS with `npx esbuild css/labs.css --minify --target=chrome111,safari16,firefox113`; build the JS with terser like site-body.

## How the site loads it

Super links the files in `dist/` through jsDelivr, pinned to one commit:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@<commit>/dist/case-system.min.css">
```

`<commit>` is the full commit hash. A pinned link never changes, so a new commit never reaches the site by accident.
To ship a change: commit it, then update the hash in Super. Rolling back means putting the previous hash back.
The live hash for each file is listed in `RELEASES.md`.

## Conventions

- One repository per project or site, named in lowercase with hyphens: `<project>-site` (e.g. `albertglosada-site`).
- Same folder structure everywhere: `css/`, `dist/`, `vendor/` (plus `js/` when needed).
- File names in lowercase with hyphens that say what the file is (`case-system.css`, not `styles2.css`).
- Everything in the repository is written in English: docs, code comments and commit messages.
