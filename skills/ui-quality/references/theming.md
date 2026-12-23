# Theming

Every screen must hold in at least three looks: default; radius 0 with another primary; large
radius in dark mode. A component that only looks right in the default theme is a bug.

| id | rule | why | check |
|---|---|---|---|
| THM-01 | Colors only through semantic tokens (background, foreground, muted, primary, border, destructive…). No raw hex in components. | Raw colors break dark mode and rebrands. | code |
| THM-02 | Radius only through tokens or formulas based on the radius variable. Never a bare fixed radius on controls. | Changing the theme radius must change everything consistently. | auto |
| THM-03 | Pills on controls scale with the theme radius (e.g. `calc(var(--radius) * height / 7)` style formulas), not a forced full round. Avatars, status dots and count bubbles may stay round. | Forced pills ignore a square theme. | auto |
| THM-04 | Nested surfaces: inner radius = max(0, outer radius − padding). | Keeps corners concentric at every theme radius. | auto |
| THM-05 | Actions use the project's button component with its variant and color props; never hand-roll a button from foreground/background colors. | Hand-rolled buttons ignore theme, sizes and states. | code |
| THM-06 | Selected states and counts use the primary token. | Consistent meaning of "chosen". | look |
| THM-07 | One accent, used sparingly. Neutral decorative marks; data colors stay meaningful. | Many accents make a calm tool look loud. | look |
| THM-08 | Dark mode is designed, not inverted: lower-contrast borders, elevated surfaces slightly lighter, no pure black behind pure white text. | Inverted palettes glare and lose depth. | look |
| THM-09 | Filled icons use the same color for fill and outline. Icons are one color unless they carry data. | Two-tone accidental icons look off. | look |
| THM-10 | Check contrast in every look, not only the default (see ACC-05). | A green or yellow primary often fails contrast. | auto |
| THM-11 | Fonts come from tokens; the type scale has few sizes. Headings may use a second family, body stays one. | Too many sizes and families read as untidy. | code |
| THM-12 | Theme switches update live, including runtime-measured values (observe the root element for class and attribute changes). | Morphs and canvases keep the old theme otherwise. | look |
