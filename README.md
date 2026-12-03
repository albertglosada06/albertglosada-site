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
- `js/site-body.js` → `dist/site-body.min.js`: the scripts that used to live in Super's site body slot (footer, video player, carousel, odometer, favicon...). Build with `npx terser js/site-body.js -c -m --comments false` and keep the one-line header.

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
