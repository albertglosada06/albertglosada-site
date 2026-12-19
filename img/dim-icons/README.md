# Dimensional icons (test, 19 Dec 2026)

Airbnb-style 3D object icons for the About "How I work" cards, following the method of the
`dimensional-icons` skill by Batuhan Karasakal (one prompt template, one style anchor, clean cutout,
one rigid action per object). Generated with Figma's image generator (gpt-image-2.5-flare) in the
"Portfolio · Case study images" file, nodes 790:2-790:8. Anchor: `camera.png`.

| File | Object | Card | Motion |
| --- | --- | --- | --- |
| scale.png | Balance scale | Judgement | rock |
| bricks.png | Building bricks | Systems | hop |
| plane.png | Hand plane | Craft | press |
| camera.png | Instant camera (anchor) | Agency | press |
| wateringcan.png | Watering can | Care | pour |
| lamp.png | Desk lamp | Learning | float + warm glow |
| padlock.png | Padlock | (password gate, not wired) | rattle |

256 x 256 PNG with alpha, 10% padding, centred at the same optical size (shown at 80px = 3x).
Cut out on a light background: on dark pages the contact shading reads as a pale rim; re-cut before
using them on dark. Runtime: `js/dim-icons.js` (inert unless `?dim=1`).
