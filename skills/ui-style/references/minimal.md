# Minimal

Content first. Space, type and alignment do the work that color, borders and shadows do in other
styles. Almost monochrome, with one accent for actions and focus. Calm, fast, easy to scan.

**Fits:** tools, dashboards, settings, documentation, content-first products.
**Does not fit:** brands that need a loud personality, playful consumer apps, marketing pages
that must stand out in a crowd.

## Tokens

Map these onto the project's token names. Contrast ratios are against the background they sit on.

```css
:root {
  --background: #ffffff;
  --foreground: #171717;          /* 17.9:1 */
  --muted: #f5f5f5;               /* subtle fills: table header, hover, code */
  --muted-foreground: #666666;    /* 5.7:1 on background, 5.3:1 on muted */
  --border: #e5e5e5;              /* decorative only: cards, dividers (1.3:1) */
  --input-border: #8f8f8f;        /* controls: inputs, selects, checkboxes (3.2:1) */
  --primary: #171717;             /* primary buttons */
  --primary-foreground: #ffffff;
  --accent: #2563eb;              /* links, focus ring, the one highlighted thing (5.2:1) */
  --accent-foreground: #ffffff;   /* 5.2:1 on accent */
  --destructive: #c62828;         /* 5.6:1 */
  --ring: #2563eb;
  --radius: 8px;
  --shadow-overlay: 0 8px 24px rgb(0 0 0 / 0.08), 0 1px 2px rgb(0 0 0 / 0.06);
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.dark {
  --background: #0a0a0a;
  --foreground: #ededed;          /* 16.9:1 */
  --muted: #171717;
  --muted-foreground: #a1a1a1;    /* 7.7:1 on background, 6.9:1 on muted */
  --border: #262626;              /* decorative only */
  --input-border: #6e6e6e;        /* 3.9:1 */
  --primary: #ededed;
  --primary-foreground: #0a0a0a;
  --accent: #60a5fa;              /* 7.8:1 */
  --accent-foreground: #0a0a0a;
  --destructive: #f87171;         /* 7.2:1 */
  --ring: #60a5fa;
  --shadow-overlay: 0 8px 24px rgb(0 0 0 / 0.5), 0 0 0 1px #262626;
}
```

## Type

- One family for everything (`--font-sans`). Hierarchy comes from size and weight, not from a
  second typeface.
- Sizes: 13px meta, 14px dense UI, 16px body, 20px section title, 24–28px page title. Weights
  400 and 500, 600 for titles only.
- Line height 1.5 for body, 1.2–1.3 for titles; titles get `letter-spacing: -0.01em`.
- Numbers in tables and stats use `font-variant-numeric: tabular-nums`.

## Space and layout

- 4px base, used generously: 16–24px inside cards, 32–48px between sections, 64px+ around page
  titles on wide screens.
- Separate with space first, a hairline second, a fill third. Most groups need no box at all.
- Align everything to a few strong edges; ragged edges are what make minimal look unfinished.

## Components

| Part | Look |
|---|---|
| Primary button | `--primary` fill, `--primary-foreground` text, 40px high (36px dense), `--radius` corners, no shadow, no gradient. One per view. |
| Secondary button | Transparent with a 1px `--input-border` border, or a ghost button (no border) with `--muted` on hover. |
| Link | `--accent` text, underline on hover and always inside paragraphs. |
| Input | `--background` fill, 1px `--input-border`, `--radius` corners, 40px high, 12px side padding. Focus: the border turns `--ring` with a 3px `--ring` halo at 35%, no gap (FRM-20). |
| Select | Same as input, plus `appearance: none`, 36px right padding, and the style's own chevron: 16px, 1.5px stroke, in `--muted-foreground`, 12px from the right edge so it lines up with the text padding. Draw it as a CSS mask on a wrapper (or an icon from the set) so it takes the token color in light and dark. |
| Checkbox, radio, switch | `appearance: none`; 1px `--input-border` when off; `--primary` fill with a `--primary-foreground` check or dot when on. |
| Card | No shadow. A 1px `--border` hairline, or no border and a `--muted` fill. |
| Table | No zebra stripes. Header row on `--muted` or plain with 500 weight; 1px `--border` row dividers; rows 44–48px (36px dense). First and last cells have no outer padding, so the text lines up with the title above (BAS-12). |
| Dialog, menu, popover | `--background` surface with `--shadow-overlay`; the only components that get a shadow. |
| Navigation | Text items; the current one in `--foreground` and 500 weight with `aria-current="page"`, the rest in `--muted-foreground`. |
| Hover and press | Primary: fill moves 12% toward the background (`color-mix(in oklab, var(--primary), var(--background) 12%)`). Secondary and ghost: `--muted` fill. Navigation items: `--foreground` text. Press: `scale(0.98)` for 100ms. Hover keeps the text contrast of the rest state (ACC-05). Touch screens get the press only. |
| Badge | `--muted` fill, `--foreground` text, 12–13px, small radius. Status colors only where the status matters. |
| Icons | One outline set, 1.5px stroke, 16px in UI, `currentColor`. |

## Display and hero

For landing and marketing pages. The structure of the page is not this file's job; this is how
its largest type and its opening look in this style.

- **Display type:** one family, 600, `letter-spacing: -0.03em`, line height 1.05;
  `font-size: clamp(2.5rem, 4vw + 1rem, 4.5rem)` (40px on phones, 72px on wide screens);
  `text-wrap: balance`; at most two lines on desktop.
- **Deck (the sentence under the title):** 18–20px in `--muted-foreground`, at most 48ch.
- **Layout:** text left-aligned in a column of about 7 of 12 columns; the visual to the right,
  or below on phones. 96–160px above the title on desktop, 48–64px on phones.
- **Visual:** a real product screen or a real photo in a 1px `--border` frame with `--radius`;
  no illustrations of abstract shapes, no gradients behind the text.
- **Actions:** one primary button and one secondary (or a text link), side by side; a short
  reassurance line under them in `--muted-foreground`.
- **Motion:** none on load, or one fade of the visual over 300ms. Reduced motion: none.

## Motion

Quick and quiet: opacity and small transforms, 120–200ms, ease-out to enter. No bounce, no
parallax, no decorative loops. Honour reduced motion.

## Rules

| id | rule | check |
|---|---|---|
| MIN-01 | Color has one job: neutrals for everything, `--accent` for links, focus and the single highlighted thing, status colors only for status. | look |
| MIN-02 | Shadows only on overlays (dialogs, menus, popovers). Cards and controls stay flat. | code |
| MIN-03 | Muted text never lighter than `--muted-foreground`; light grey text below 4.5:1 is the most common way this style fails. | auto |
| MIN-04 | Control boundaries (inputs, selects, checkboxes, secondary buttons) use `--input-border` (3:1); `--border` is for decoration only. | look |
| MIN-05 | Removing default outlines requires the 2px `--ring` focus outline in its place. | auto |
| MIN-06 | Ghost and text buttons keep a 24×24px target at least (40px tall in practice) even when they look like plain text. | auto |
| MIN-07 | White space shrinks on phones: section gaps 24–32px, card padding 16px, and nothing scrolls sideways at 320px. | auto |
| MIN-08 | One primary button per view; everything else is secondary, ghost or in a menu. | look |
| MIN-09 | No decoration that carries no information: no gradients, glows, patterns, ornaments or emoji. | look |
| MIN-10 | Native controls (select, checkbox, radio, date, file) are restyled with `appearance: none` and the style's own chevron, check and dot; never left with the browser's default look, which differs per browser and breaks a quiet style first. | look |

## Guardrails

The accessibility rules this style puts at risk, and what keeps them safe. Rule ids refer to
`ui-quality`.

| Risk | Rule | Keep it safe |
|---|---|---|
| Pale grey text | ACC-05 | `--muted-foreground` (5.7:1 light, 7.7:1 dark), never lighter |
| Hairline input borders | ACC-05 (WCAG 1.4.11) | `--input-border` (3.2:1 light, 3.9:1 dark) for every control boundary |
| Outlines removed for a clean look | ACC-02 | the `--ring` outline, 2px with 2px offset |
| Text-only buttons that are hard to hit | ACC-06 | 40px tall buttons, 24px minimum |
| Color-only status | ACC-10 | a text label or icon beside every status color |
| Large spacing on small screens | LAY-02 | the phone spacing in MIN-07 |

## Check

With `ui-quality` installed:

```sh
node "<ui-quality>/scripts/audit.mjs" <url> --look "dark:class=dark"
```

MIN-03 is ACC-05, MIN-05 is ACC-02, MIN-06 is ACC-06 and MIN-07 is LAY-02 in that audit.
