# Neo-brutalism

Structure on show. Thick dark borders around every surface, hard offset shadows with no blur, flat
bright fills, heavy titles. Bold and direct, with a physical press: things move into their
shadow when you push them. Loud on purpose, so the craft is in keeping it orderly.

**Fits:** products that want a strong, friendly personality: creator tools, indie SaaS,
education, community apps, landing pages that must stand out.
**Does not fit:** dense data tools used all day, finance or health products that need a quiet,
trustworthy tone, interfaces where many colors already carry meaning.

## Tokens

Map these onto the project's token names. Contrast ratios are against the background they sit on.

```css
:root {
  --background: #fffdf7;
  --surface: #ffffff;                  /* cards, inputs, menus */
  --foreground: #111111;               /* 18.6:1 */
  --muted: #f3efe6;
  --muted-foreground: #4b4b4b;         /* 8.6:1 on background, 7.6:1 on muted */
  --border: #111111;                   /* every surface; also the shadow color */
  --border-width: 2px;
  --shadow: 4px 4px 0 var(--border);   /* hard, no blur */
  --shadow-sm: 2px 2px 0 var(--border);
  --primary: #ffd23f;                  /* yellow fill, dark text 13.1:1 */
  --primary-foreground: #111111;
  --secondary: #ff90bc;                /* pink fill, dark text 9.0:1 */
  --secondary-foreground: #111111;
  --tertiary: #7fd8be;                 /* mint fill, dark text 11.2:1 */
  --tertiary-foreground: #111111;
  --destructive: #ff6b5b;              /* coral fill, dark text 6.8:1 */
  --destructive-foreground: #111111;
  --destructive-text: #b42318;         /* error text on background, 6.5:1 */
  --link: #2d5bff;                     /* 5.1:1 */
  --ring: #2d5bff;                     /* 5.1:1 on background */
  --radius: 4px;
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.dark {
  --background: #141414;
  --surface: #1e1e1e;
  --foreground: #f6f6f6;               /* 17.1:1; 15.4:1 on surface */
  --muted: #262626;
  --muted-foreground: #c7c7c7;         /* 10.9:1 on background, 9.0:1 on muted */
  --border: #f6f6f6;                   /* light borders and shadows on dark */
  --destructive-text: #ff8a80;         /* 8.1:1 */
  --link: #8ea8ff;                     /* 8.1:1 */
  --ring: #8ea8ff;                     /* 8.1:1 on background */
  /* fills keep their light values and their dark text */
}
```

## Type

- Titles heavy (700–800), tight (`letter-spacing: -0.02em`, line height 1.1). Body regular
  (400) at 15–16px, line height 1.5. Labels and buttons 600–700.
- A grotesk or a mono for small labels fits the style when the project already loads one; the
  system stack works without loading anything.
- Large titles scale down on phones (see NB-08).

## Space and layout

- 4px base. Bordered blocks need air between them: 16–24px gaps, 20–24px inside cards.
- Blocks align to a clear grid; the thick borders make every misalignment visible.
- Use fills to group, not more borders: one colored block per group at most.

## Components

| Part | Look |
|---|---|
| Primary button | `--primary` fill, `--primary-foreground` text at 700, `--border-width` border, `--shadow-sm`, `--radius` corners, 44px high. Press: `transform: translate(2px, 2px)` with the shadow removed. |
| Secondary button | `--surface` fill with the same border, shadow and press. |
| Link | `--link` text, always underlined (2px, offset 2px). |
| Input, textarea | `--surface` fill, `--border-width` `--border`, `--radius` corners, 44px high (textarea 96px minimum), 12px side padding, no shadow at rest. Focus: no outline halo; the field lifts with `--shadow` (the hard 4px offset). |
| Select | Same as input, including the focus shadow, plus `appearance: none`, 40px right padding, a 16px chevron with a 2px stroke in `--foreground`, 12px from the right edge, drawn as a CSS mask on a wrapper. |
| Checkbox, radio, switch | `appearance: none`, 20px, `--border-width` border; on: `--primary` fill with a 2px `--foreground` check, or a solid dot for radio. |
| Card | `--surface` fill, `--border-width` border, `--shadow`, `--radius` corners. Optional colored header band in one fill color. |
| Table | `--surface` with a full `--border-width` outer border; header row on `--primary` or `--muted` at 700; 2px row dividers; numbers in `tabular-nums`. |
| Dialog, menu, popover | `--surface`, `--border-width` border, `--shadow` (6px offset for dialogs). No blur behind; a flat dim veil (`rgb(0 0 0 / 0.4)`). |
| Navigation | Bordered pills or tabs; the current one in `--primary` fill with `aria-current="page"`. |
| Hover and press | Buttons lift on hover: `translate(-1px, -1px)` with the shadow growing to `--shadow`; the press then sinks as described above. Navigation items: `--muted` fill. Links: underline thickens to 3px. Hover keeps the text contrast of the rest state (ACC-05). Touch screens get the press only. |
| Badge | `--border-width` border, a fill from the palette with dark text, 12–13px at 700, uppercase allowed for one-word labels. |
| Icons | Bold outline set, 2px stroke, `currentColor`. |

## Display and hero

For landing and marketing pages. The structure of the page is not this file's job; this is how
its largest type and its opening look in this style.

- **Display type:** 800, `letter-spacing: -0.03em`, line height 1.0;
  `font-size: clamp(2.75rem, 5vw + 1rem, 5.5rem)` (44px on phones, 88px wide);
  `text-wrap: balance`. One phrase may sit in a highlight block: `--primary` fill behind dark
  text, 0 8px padding, `box-decoration-break: clone` so it wraps cleanly.
- **Deck:** 18–20px regular in `--foreground`, at most 44ch.
- **Layout:** title and actions on the left; on the right a bordered card with `--shadow`
  holding a real product view, slightly overlapping a second colored block. Stacks on phones.
- **Decoration:** stickers (a starburst, a tilted label) may sit on the visual, `aria-hidden`
  and never over text people must read (NB-09). Marquees only with a pause control, and never
  longer than 5 seconds without one (WCAG 2.2.2).
- **Actions:** large buttons (52px high) with `--shadow-sm` and the press; primary in
  `--primary`, secondary in `--surface`.
- **Motion:** stickers may drop in once over 200ms; buttons press. Reduced motion: none.

## Motion

Snappy and physical: presses 80–120ms (translate into the shadow), panels 150–200ms with a
plain ease-out. No blur, no bounce, no rotation on interaction. Reduced motion: no translate,
change the fill or shadow instantly instead.

## Rules

| id | rule | check |
|---|---|---|
| NB-01 | Every surface (cards, controls, overlays, tables) has the `--border-width` border in `--border`; no hairlines and no soft shadows. | look |
| NB-02 | Shadows are hard offsets in the border color with no blur, only on raised things (cards, buttons, overlays); never on text. | code |
| NB-03 | Bright fills carry dark text (`--primary-foreground` and friends). White text on yellow (1.4:1) or pink (2.1:1) fails. | auto |
| NB-04 | A press moves the element into its shadow with `transform` only, so nothing around it moves. | look |
| NB-05 | Buttons, links and checkboxes show focus with a 3px `--ring` outline and 2px offset (a color, not black, so it stands apart from the borders). Fields (input, select, textarea) show it by lifting with `--shadow` instead of an outline halo. | auto |
| NB-06 | At most three fill colors besides the neutrals on one screen; any status color has a text label. | look |
| NB-07 | Heavy weights for titles, buttons and labels only; body text stays regular. | look |
| NB-08 | On phones borders stay 2px, shadows shrink to 3px, titles scale down (about 28–32px for a page title) and nothing scrolls sideways at 320px. | auto |
| NB-09 | No rotation or skew on controls or on text people must read; tilted decoration only on stickers and illustrations. | look |
| NB-10 | Native controls (select, checkbox, radio, date, file) are restyled with `appearance: none`, the thick border, a 2px chevron and a square check; never the browser's default look. | look |

## Guardrails

The accessibility rules this style puts at risk, and what keeps them safe. Rule ids refer to
`ui-quality`.

| Risk | Rule | Keep it safe |
|---|---|---|
| White text on bright fills | ACC-05 | dark text on every fill (6.8:1 to 13.1:1) |
| A black focus ring lost among black borders | ACC-02 | the 3px colored `--ring` with 2px offset on buttons and links (5.1:1 light, 8.1:1 dark against the background); the hard `--shadow` lift on fields |
| Many colors carrying meaning | ACC-10 | a text label or icon with every status color |
| Big titles and thick borders on small screens | LAY-02 | NB-08 |
| Press moving neighbours | LAY-11 | NB-04, transform only |
| Rotated text | ACC-12 (readability) | NB-09 |

## Check

With `ui-quality` installed:

```sh
node "<ui-quality>/scripts/audit.mjs" <url> --look "dark:class=dark"
```

NB-03 is ACC-05, NB-05 is ACC-02 and NB-08 is LAY-02 in that audit.
