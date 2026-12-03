# albertglosada.com · custom code

Custom styles and scripts for the portfolio [albertglosada.com](https://albertglosada.com), built with Notion + Super.
Content lives in Notion. This repository only holds the code that changes how the site looks and behaves.

## Folders

| Folder | Contents |
|---|---|
| `css/` | Readable, commented stylesheets. Edit here. |
| `dist/` | The same files, minified. This is what the site loads. |
| `vendor/` | Third-party code copied as is, one folder per provider and version (e.g. `vendor/material-symbols/0.49.0/`). Never edited. |

## Files

- `css/case-system.css` → `dist/case-system.min.css`: shared style for every case study page (`/work/...`).

## How the site loads it

Super links the files in `dist/` from the site head through jsDelivr, pinned to a version:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/albertglosada06/albertglosada-site@v1.0.0/dist/case-system.min.css">
```

Every change ships as a new version tag (`v1.0.1`, `v1.1.0`…) and the number is updated in Super.
A change never reaches the site by accident, and rolling back means changing the number.

## Conventions

- One repository per project or site, named in lowercase with hyphens: `<project>-site` (e.g. `albertglosada-site`).
- Same folder structure everywhere: `css/`, `dist/`, `vendor/` (plus `js/` when needed).
- File names in lowercase with hyphens that say what the file is (`case-system.css`, not `styles2.css`).
- Everything in the repository is written in English: docs, code comments and commit messages.
