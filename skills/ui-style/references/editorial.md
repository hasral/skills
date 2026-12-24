# Editorial (Swiss grid)

A page set like a well-made magazine or a Swiss poster: a strict grid, strong typographic
hierarchy, rules (lines) as structure, black on paper with one decisive accent. Information
first, decoration last, and the layout itself is the ornament.

**Fits:** reports and analytics read like articles, documentation, publishing and news tools,
portfolios, data stories, products with a serious, confident voice.
**Does not fit:** playful consumer apps, image-light products that need warmth, very dense
control panels where every pixel is a control.

## Tokens

Map these onto the project's token names. Contrast ratios are against `--background`.

```css
:root {
  --background: #fafaf7;                    /* paper */
  --foreground: #141414;                    /* 17.6:1 */
  --muted-foreground: #5c5c5c;              /* 6.4:1 */
  --rule: #141414;                          /* structural rules, 2px */
  --hairline: #d6d6d2;                      /* decorative thin rules */
  --input-border: #6b6b6b;                  /* 5.1:1 */
  --accent: #c8102e;                        /* the one color: 5.6:1; white text on it 5.9:1 */
  --accent-foreground: #ffffff;
  --ring: #c8102e;
  --radius: 0px;
  --font-display: Georgia, "Iowan Old Style", "Times New Roman", serif;
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --measure: 68ch;                          /* the longest line of running text */
}

.dark {
  --background: #121212;
  --foreground: #f2f2ee;                    /* 16.7:1 */
  --muted-foreground: #b0b0aa;              /* 8.6:1 */
  --rule: #f2f2ee;
  --hairline: #333330;
  --input-border: #8a8a84;                  /* 5.4:1 */
  --accent: #ff6b6b;                        /* 6.8:1; dark text on it 6.8:1 */
  --accent-foreground: #121212;
  --ring: #ff6b6b;
}
```

## Type

- Display and titles in `--font-display` (a serif) at 700; body, labels and data in
  `--font-sans`. Two families, never three.
- A clear scale: page title 40–56px, section title 24–28px, body 16–17px with line height 1.55,
  labels 12–13px uppercase with `letter-spacing: 0.08em`.
- Running text stays within `--measure`; left-aligned, never justified.
- Numbers in `tabular-nums`; figures right-aligned in tables.

## Space and layout

- A 12-column grid (4 on phones) with 24px gutters; everything starts on a column line.
- Structure with rules: a 2px `--rule` above each section, hairlines between rows. Space between
  sections 48–64px.
- Asymmetry is welcome: a narrow label column beside a wide content column.

## Components

| Part | Look |
|---|---|
| Section | A 2px `--rule` across the top and the serif title under it, with no label above the title. |
| Primary button | `--foreground` fill, `--background` text, square corners (`--radius`), 44px high, 600 weight. |
| Secondary button | Transparent with a 2px `--rule` border. |
| Link | `--foreground` with a 1px underline; `--accent` on hover. |
| Input, textarea | Transparent, square, 1px `--input-border` all round, 44px high (textarea 96px minimum). Focus: no outline halo; the border turns 2px `--accent`. |
| Select | Same as input, `appearance: none`, 36px right padding, a 12px chevron with a 1.5px stroke in `--foreground`, 12px from the edge, drawn as a CSS mask on a wrapper. |
| Checkbox, radio | `appearance: none`, square (checkbox) or round (radio), 1px `--input-border`; checked: `--foreground` fill with a `--background` mark. |
| Table | No outer box; a 2px `--rule` above the header, hairlines between rows, uppercase 12px headers in `--muted-foreground`. First and last cells have no outer padding, so the text lines up with the title above (BAS-12). |
| Dialog, menu, popover | `--background`, 2px `--rule` border, no shadow, square. |
| Navigation | Text items; the current one underlined with a 2px `--accent` bar and `aria-current="page"`. |
| Hover and press | Primary: `--accent` fill with `--accent-foreground` text. Secondary: label underlined. Navigation items: a 2px `--rule` bar under the item. Press: no movement, the hover colors stay (the style has no motion). Hover keeps the text contrast of the rest state (ACC-05). Touch screens get the press only. |
| Badge | Uppercase 11–12px label in a 1px `--input-border` box; `--accent` only for the status that needs attention, always with its word. |

## Display and hero

For landing and marketing pages. The structure of the page is not this file's job; this is how
its largest type and its opening look in this style.

- **Display type:** `--font-display` at 700, line height 1.0, `letter-spacing: -0.02em`;
  `font-size: clamp(3rem, 7vw + 1rem, 7.5rem)` (48px on phones, 120px wide);
  `text-wrap: balance`. The title may run across 10 of 12 columns.
- **Deck (standfirst):** 20–22px in `--font-sans`, at most 52ch, under the title.
- **Layout:** like a front page: a 2px `--rule` above, the giant
  title, the deck, then a meta row (date, reading time or a small fact) between hairlines. The
  visual is a photo or a figure with a caption under it, on the grid.
- **Actions:** one primary button and a text link with the underline; never more.
- **Accent:** at most one word or rule in `--accent`.
- **Motion:** none. Reduced motion: none.

## Motion

Almost none: 120–160ms fades for overlays and state changes. Content does not slide in.

## Rules

| id | rule | check |
|---|---|---|
| ED-01 | One accent color, used rarely: the current place, the one alert, hover on links. | look |
| ED-02 | Every block starts on a grid column; ragged starts are not allowed. | look |
| ED-03 | Rules structure the page: 2px `--rule` for sections, hairlines for rows; no boxes with shadows. | look |
| ED-04 | Running text within `--measure`, left-aligned, never justified. | look |
| ED-05 | Two families: serif for display and titles, sans for everything else. | code |
| ED-06 | Buttons and links show focus with a 2px `--ring` outline (2px offset); fields with a 2px `--accent` border. | auto |
| ED-07 | Uppercase only for short labels (one to three words), never for sentences. | look |
| ED-08 | On phones the grid drops to 4 columns, page titles to about 32px, and nothing scrolls sideways at 320px. | auto |
| ED-09 | Native controls are restyled with `appearance: none` and the style's square chevron and marks. | look |

## Guardrails

| Risk | Rule | Keep it safe |
|---|---|---|
| Hairlines used as control edges | ACC-05 (WCAG 1.4.11) | `--input-border` (5.1:1 light, 5.4:1 dark) for every control, never `--hairline` |
| Red that means both "brand" and "error" | ACC-10 | ED-01: the word always travels with the color |
| Long, justified lines | ACC-12 | ED-04 |
| Big serif titles on small screens | LAY-02 | ED-08 |
| Focus lost in a minimal look | ACC-02 | ED-06 |

## Check

```sh
node "<ui-quality>/scripts/audit.mjs" <url> --look "dark:class=dark"
```

ED-06 is ACC-02 and ED-08 is LAY-02 in that audit.
