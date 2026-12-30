# Working on albertglosada.com

## Rule: build with the design system

Anything new (a component, a page block, a test, a fix) uses the site's design system, so the site stays coherent. Albert set this rule on 22 Dec 2026.

- **Use the tokens.** They are defined in `:root` in `css/site-components.css` and loaded on every page. Write `var(--token, fallback)` and never a new hex, shadow, radius, curve or size:
  - Colour: `--ink`, `--ink-hover`, `--text`, `--muted`, `--soft` (large text only), and on dark surfaces `--on-dark`, `--on-dark-text`, `--on-dark-muted`.
  - Lines: `--line`, `--line-strong`, `--line-soft`, and on dark surfaces `--line-on-dark`.
  - Surfaces: `--surface`, `--surface-subtle`, `--surface-sunken`, `--surface-ink`, `--glass`, `--chip-light`, `--scrim`, `--scrim-strong`.
  - Shadows: `--shadow-rest`, `--shadow-float` (and `--shadow-float-drop` for `filter`), `--shadow-sheet`, `--shadow-paper` (the resume sheet only).
  - Radius: `--radius-sm` 4, `--radius-btn` 8, `--radius-card` 12, `--radius-tray` 16, `--radius-full`.
  - Motion: `--ease-out`, `--ease-in`, `--ease-in-out`. Press scale is .96.
  - Type: `--type-*`, each with `-lh` and `-ls` (`--type-title-row` 24/30 is the Lab's opening line on phones and its names on the home). Weights are 400 for text, 450 for display at 28px and up, and 500 for small headings and UI.
  - Focus: `--focus-width`, `--focus-offset`, `--focus-color`.
  - Spacing: `--space-1`…`--space-8` (4, 8, 12, 16, 24, 32, 48, 64). Case sections have 96px before H4 eyebrows and 64px before H2.
- **Reuse the components before making a new one.** Buttons use `.ag-btn-dark`, `.ag-btn-light` or `.ag-btn-tonal` from `css/site-buttons.css`; carousel dots use `js/case-stepper.js`; case blocks use `css/case-system.css`.
- **Hit areas** are 44px on touch, and 40px or more on dense desktop UI.
- **If a value is missing, propose a token.** Don't hardcode an exception. Add it to `:root`, and record it in the design system artifact (tokens.json + README) in the same change.
- **Exceptions are deliberate and documented in code:** the case colour tints, the Lego pieces, the resume paper and the Notion highlights.

## Other house rules

- Content lives in Notion, never hardcoded. Code lives here and is served by jsDelivr, pinned to full 40-character commit hashes. Every live change gets a row in `RELEASES.md`.
- Docs, comments and commits are in English. Images and videos are exported at 2x.
- Nothing goes to production without Albert's explicit OK. Visual changes are shown to him first.
