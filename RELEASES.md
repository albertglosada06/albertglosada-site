# Releases

What the live site loads. Newest first.

| Date | File | Commit | Notes |
|---|---|---|---|
| 2026-12-07 | dist/site-buttons.min.css, dist/site-buttons.min.js | 978710884867e8dec3fe130df643ebb57df98d75 | First release, linked from the site HEAD. YouTube-style light on every site button: About "View resume" (#0f0f0f, hover #272727), Email me + copy (#f1f1f1) and LinkedIn (white 10%) on the About and home closings, plus the light under the pointer. Reusable classes .ag-btn-dark / .ag-btn-light / .ag-btn-tonal. |
| 2026-12-07 | dist/site-head.min.js | a64caa63fa168872523eedb1ec4d5dc9358e42ad | Case index: own eased scroll that re-measures the section every frame and holds it while images above load, so it no longer overshoots and snaps back. Was 9647efde. |
| 2026-12-05 | dist/password-page.min.js | (this commit, see git log) | Password field text and placeholder 18px -> 16px (prose size). |
| 2026-12-05 | dist/password-page.min.js | (this commit, see git log) | Headline to field gap 32 -> 20px, same as field to contact line. |
| 2026-12-05 | dist/password-page.min.js | (this commit, see git log) | Eyebrow shows only the case name (the headline already says it is private). |
| 2026-12-05 | dist/password-page.min.js | (this commit, see git log) | Plainer field for everyone (Albert picked ?pwv=b, keeping the lock): white field with a thin line, ghost arrow button. Test class removed. |
| 2026-12-05 | dist/case-system.min.css, dist/home-head.min.js | 694ee76752269cd3f2b039499121200652a66c58 | Corner radius 16px → 12px for cards, photos and videos (home project cards and Snippets, case images, videos, Before/After, wide callouts). Buttons unchanged. Linked from the home head and every case head that loads the case system. Same day in Super: site style sets --border-radii-layout to 12px, home style card halves, site head column images + case index sheet. |
| 2026-12-05 | dist/about-body.min.js | e365ba7e2135cdca6b6819d58a6279e63ed71c44 | About "View resume" button: the CV screenshot is replaced by a two-column skeleton sheet (SVG); the sheet is placed from the label, so it stays beside it at any button width. |
| 2026-12-05 | dist/password-page.min.js | (this commit, see git log) | Polish review: concentric button radius (6px), lock weight 400, site link line + 44px touch area on links, no size jump when typing, 300ms icon swap, darker placeholder. Test ?pwv=b: plainer white field with a ghost arrow. |
| 2026-12-05 | dist/home-head.min.js | 87f16be7468eb3eea2f7b0642cb0508b60a980bf | Home card scope lines come from the Scope property of each case in the Content Database (class property-6557753d), not from the hidden Home texts callout, which now keeps only the two company headers. |
| 2026-12-04 | dist/password-page.min.js | 110dd14c809dd191be18d0ecca14a9f6c29315e8 | Reverted to 14/20 eyebrow and contact line (16px looked too big). Live link points back to 110dd14. |
| 2026-12-04 | dist/password-page.min.js | (this commit, see git log) | Eyebrow and contact line on the prose scale (16/26 desktop, 17/28 phones), lock 20px. |
| 2026-12-04 | dist/password-page.min.js | (this commit, see git log) | Desktop: the column shrinks to the headline width so the whole block is centred. |
| 2026-12-04 | dist/password-page.min.js | (this commit, see git log) | Shorter headline: "Almost there." / "This case is private, ask me for the password." |
| 2026-12-04 | dist/password-page.min.js | 4d8903073e259f7f8dbb21aac131db0578f3c205 | First release: new case password page for every visitor (was the ?pw=a test). The test file pw-test.js is removed. |
| 2026-12-04 | dist/site-body.min.js, dist/site-components.min.css | 4d8903073e259f7f8dbb21aac131db0578f3c205 | Old password page links script and its .pw-links rules removed (password-page.js draws its own links). |
| 2026-12-04 | dist/site-head.min.js | (this commit, see git log) | Hubs case live at /work/cabify-hubs: its class replaces the -preview one in the case index list. |
| 2026-12-04 | dist/site-head.min.js | (this commit, see git log) | Super App case live at /work/cabify-super-app: its class replaces the -preview one in the case index list. |
| 2026-12-04 | dist/site-body.min.js | (this commit, see git log) | Dark footer band also on the Cabify cases: the closing CTA heading is found by its text on the four review pages and the four final /work/cabify-* paths. |
| 2026-12-04 | dist/site-body.min.js | (this commit, see git log) | Shared case footer also on the four Cabify review pages (*-preview). |
| 2026-12-04 | dist/site-head.min.js | (this commit, see git log) | Case index pill also on the four Cabify review pages (/work/cabify-super-app-preview, -hubs-preview, -offer-preview, -design-ops-preview). |
| 2026-12-04 | dist/home-head.min.js, img/logos/*-stack.webp | (this commit, see git log) | Snippets logo stack uses 168px images with a transparent margin drawn in, shown at 42px, so the edge of each rotated image is transparent (iOS Safari does not smooth it). Same layout as before. |
| 2026-12-04 | dist/home-head.min.js | (this commit, see git log) | Snippets logo stack: 1px transparent padding (CSS). REVERTED: the padding rule outranked the overlap margins and spread the stack. |
| 2026-12-04 | dist/home-head.min.js, dist/about-body.min.js, img/logos/grupo-bimbo.webp | (this commit, see git log) | No shadows on logos. Only white logos get a 1px hairline that follows the icon shape: home Grupo Bimbo (drawn into the image), About UB and Grupo Bimbo (CSS mask ring). |
| 2026-12-04 | dist/home-head.min.js, dist/about-body.min.js, img/logos/grupo-bimbo.webp | 7b1a7f72b2f3eacd849160d9df518cd6373a20b1 | Logo hairline is a CSS drop-shadow that follows the logo shape (home Bimbo, About Experience icons); About icons no longer clipped by a CSS radius. |
| 2026-12-04 | dist/about-body.min.js | a47740f01ef2babdf23e2e1a3716740d60fd5a5a | First release. Loaded by the About page body slot (was inline). |
| 2026-12-04 | dist/case-body.min.js | a47740f01ef2babdf23e2e1a3716740d60fd5a5a | First release. Loaded by the body slot of noa-notes, noa-evidence and smart-personalization-preview (was pasted inline in each). |
| 2026-12-04 | dist/home-head.min.js | 34c346e7f2d92cb95700415d2b1b4a2de91b47c7 | Home company icons and Snippets logos use the 160px images, no CSS clipping, drop-shadow. |
| 2026-12-04 | img/logos/*.webp (5 logos) | fbf3216f77aa09db3b72cf84c4438dc01bcb170f | 160px lossless; adds cabify.webp and docplanner.webp; Grupo Bimbo hairline drawn into the image. |
| 2026-12-04 | dist/home-body.min.js | da0d06bd4522e28691f3bb318d2e114d7a8fe027 | First release. Loaded by the home page body slot (was inline). |
| 2026-12-04 | img/logos/failfast.webp, img/logos/grupo-bimbo.webp, img/logos/cba-design.webp | 9b97aa6371b5a7636f7d8aa23618a1c1be39b9e8 | First release. The home page head loads them for the overlapped logo stack before the Snippets header. |
| 2026-12-04 | dist/site-head.min.js | 81e03a2a0e38eebda44f5972c1097a8b449fdaf5 | Home: the address bar shows #projects instead of the block id (old links still work), and the logo clears the section hash when it scrolls to the top. |
| 2026-12-04 | every file the site loads | 5f6c9e163b911a5ec68130fb59c6f726f3588d89 | The repository was recreated with a cleaned history, so every commit hash changed. All links in Super (site head and body, the three case page heads) now point here. The older hashes below no longer exist and are kept only as a log. |
| 2026-12-03 | dist/site-menu.min.css | c513d3e33704a37b9d660b8147e4e1f7a40f7992 | First release, linked from the site HEAD. The phone and tablet menu styles left the Super site style slot (62.9k → 55.9k). |
| 2026-12-03 | dist/site-head.min.js | 66196ee2c3d12854f9b34e39cb6c7d36c8be2088 | First release. Super site head slot loads this (plain script, no defer) instead of 8 inline scripts (62k → 36.8k). Scripts that touch the page wait for React hydration, which removed React error #418 on the case pages. Same day, briefly: 9596e917, 8ba6193b. |
| 2026-12-03 | dist/site-components.min.css | 93bef226a9daee33f83269988d0ef4050b24632f | First release, linked from the site HEAD. 56 site style rules for our own classes (password links, footer, dark lead-in, carousel buttons) left the Super site style slot (62.5k → 54.9k). Email selectors there no longer hold the full address. |
| 2026-12-03 | dist/site-body.min.js | 1ba8c80645520f79d224eee4efb9b975de5e8c84 | The email address is assembled at run time, so it never appears whole in the public file. |
| 2026-12-03 | dist/icons.min.css, css/icons-overrides.css, dist/icons.js, js/icons-swap.js | 39b9baec9e83a3d82a674fc30baad8beadbe9809 | Icons on Material Symbols Rounded, site-wide from the site HEAD (outline 600, filled 400). Same day: cd6b0b1e54948fdc04ec4129e032f551330a71e3 was the first site-wide release. |
| 2026-12-03 | dist/site-body.min.js | de80d56af1866f9cbbb649532021d8f556bc7276 | First release. Super site body slot now loads this instead of its 15 inline scripts (63k → 3k). |
| 2026-12-03 | dist/case-system.min.css | 64d3bb6491c02ea499b762e3935225c0ac08ebce | Concept cards + carousel peek styles moved in. LIVE on /work/noa-notes, /work/noa-evidence and /work/smart-personalization-preview (page heads); page styles emptied. |
| 2026-12-03 | dist/case-system.min.css | 565cae4005ac90699f451224b41567ff9891c2eb | Reveals the case article once loaded (page style hides it, 3s fallback), so the unstyled content never flashes. Three case test pages. |
| 2026-12-03 | dist/case-system.min.css | a1d29b16b74cabca3e91393f016835e113e31b8c | Title wrap also on H4 eyebrows. Three case test pages. |
| 2026-12-03 | dist/case-system.min.css | 6005053b205ae0ddc7c87359a5951fa4163d359b | Drop the last-H2 override (the site rule it fought was removed). Three case test pages. |
| 2026-12-03 | dist/case-system.min.css | 25385a690065812af37b85d468dd85c1da4f49f2 | Titles fill the line (pretty, not balance); a last H2 that opens a section stays left-aligned. Three case test pages. |
| 2026-12-03 | dist/case-system.min.css | 329e60e4a46746698d67e19e65b45fed74b05387 | No outline on the case hero image. Loaded by the three case test pages. |
| 2026-12-03 | dist/case-system.min.css | cff6a20f4a9de22872c8dff893dd5f4fee5061b0 | First release. Loaded by the three case test pages (Notes, Evidence, Smart Personalization). |
