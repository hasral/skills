# Claymorphism

Soft, puffy, colored shapes that look molded from clay: large radii, pastel fills, an inner
highlight and an inner shade, and a soft drop shadow underneath. Friendly and playful, closer to
a toy than to a tool.

**Fits:** onboarding, education and kids' products, consumer apps with a friendly voice,
rewards and progress screens, playful dashboards with few numbers.
**Does not fit:** dense data, finance and health products that need a sober tone, enterprise
tools.

## Tokens

Map these onto the project's token names. Contrast ratios are against the surface they sit on.

```css
:root {
  --background: #f6f1ea;
  --foreground: #1e1b2e;                    /* 14.9:1 */
  --muted-foreground: #5a5470;              /* 6.4:1 */
  --surface: #ffffff;                       /* inputs, tables */
  --clay-lilac: #d9ccff;                    /* foreground on it 11.2:1, muted #4a4460 6.1:1 */
  --clay-peach: #ffd3b5;                    /* 12.2:1 */
  --clay-mint: #c6f0dc;                     /* 13.5:1 */
  --on-clay-muted: #4a4460;                 /* secondary text on clay fills, 6.1:1 on lilac */
  --clay: inset -6px -6px 12px rgb(30 27 46 / 0.08), inset 6px 6px 12px rgb(255 255 255 / 0.7),
          0 12px 24px rgb(30 27 46 / 0.12);
  --clay-sm: inset -3px -3px 6px rgb(30 27 46 / 0.08), inset 3px 3px 6px rgb(255 255 255 / 0.7),
             0 6px 12px rgb(30 27 46 / 0.1);
  --input-border: #857d9e;                  /* 3.9:1 on surface */
  --primary: #6d4ae0;                       /* white text 5.7:1 */
  --primary-foreground: #ffffff;
  --ring: #6d4ae0;                          /* 5.0:1 */
  --destructive: #b42318;
  --radius: 24px;
  --radius-control: calc(var(--radius) * 0.6);
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.dark {
  --background: #1c1a26;
  --foreground: #f4f0ff;                    /* 15.3:1 */
  --muted-foreground: #c9c2e0;              /* 10.0:1 */
  --surface: #2a2638;                       /* foreground 13.1:1 */
  --clay-lilac: #b8a6ff;                    /* dark text #1e1b2e 7.9:1 */
  --clay-peach: #ffb98a;                    /* dark text 10.0:1 */
  --clay-mint: #8fe0bd;                     /* dark text 10.8:1 */
  --on-clay-muted: #1e1b2e;                 /* dark lilac is too dark for #4a4460 (4.3:1); use full text color */
  --clay: inset -6px -6px 12px rgb(0 0 0 / 0.25), inset 6px 6px 12px rgb(255 255 255 / 0.25),
          0 12px 24px rgb(0 0 0 / 0.4);
  --clay-sm: inset -3px -3px 6px rgb(0 0 0 / 0.25), inset 3px 3px 6px rgb(255 255 255 / 0.25),
             0 6px 12px rgb(0 0 0 / 0.35);
  --input-border: #8a83a8;                  /* 4.1:1 on surface */
  --primary: #b8a6ff;                       /* dark text 7.9:1 */
  --primary-foreground: #1e1b2e;
  --ring: #b8a6ff;                          /* 8.1:1 */
  --destructive: #f97066;
}
```

Text on a clay fill is always dark (`#1e1b2e`) in both themes; the fills are light in both. Secondary text on a fill uses `--on-clay-muted`, never `--muted-foreground`.

## Type

- A rounded or friendly sans fits when the project loads one; otherwise the system stack. 400
  body at 16px, 600 labels and buttons, 700 titles. Numbers in `tabular-nums`.

## Space and layout

- Big radii need big padding: 24px inside cards, 20–24px gaps.
- Few shapes, each with one job. Alternate fills to group; do not put clay inside clay.

## Components

| Part | Look |
|---|---|
| Card | A clay fill (`--clay-lilac`, `--clay-peach` or `--clay-mint`) with `--clay`, `--radius` corners, dark text. |
| Primary button | `--primary` fill, `--primary-foreground` text at 600, `--clay-sm`, `--radius-control`, 48px high. Press: scale to 0.97 for 100ms. |
| Secondary button | `--surface` fill, `--clay-sm`, 1px `--input-border`. |
| Input, textarea | `--surface` fill, 1px `--input-border`, `--radius-control`, 48px high (textarea 96px minimum), no clay shadow. Focus: the border turns `--ring` with a 3px `--ring` halo at 35%, no gap (FRM-20). |
| Select | Same as input, `appearance: none`, 40px right padding, a 16px chevron with a 2px rounded stroke in `--muted-foreground`, 14px from the edge, drawn as a CSS mask on a wrapper. |
| Checkbox, radio, switch | `appearance: none`, rounded, `--surface` with a 1px `--input-border` when off; `--primary` with a `--primary-foreground` mark when on. |
| Table | On a `--surface` card with `--clay`; rows separated by space or a soft 1px line; header in `--muted-foreground` at 600. First and last cells have no outer padding, so the text lines up with the title above (BAS-12). |
| Dialog, menu, popover | `--surface` with `--clay` and a dim veil. |
| Navigation | Pills; the current one in a clay fill with `aria-current="page"`. |
| Hover and press | Buttons rise: `translateY(-1px)` with `--clay` instead of `--clay-sm`; the press then scales to 0.97. Navigation items: `--surface` fill. Hover keeps the text contrast of the rest state (ACC-05). Touch screens get the press only. |
| Badge | A clay fill pill with dark text and a status dot. |

## Display and hero

For landing and marketing pages. The structure of the page is not this file's job; this is how
its largest type and its opening look in this style.

- **Display type:** 800, line height 1.05;
  `font-size: clamp(2.5rem, 4.5vw + 1rem, 4.75rem)`; `text-wrap: balance`. A rounded face fits
  when the project loads one.
- **Deck:** 18–20px in `--muted-foreground`, at most 44ch.
- **Layout:** text on the left; on the right a cluster of two or three clay cards in different
  fills with real content (a progress ring, a reward, a message), overlapping a little.
- **Decoration:** soft clay blobs behind the cluster, `aria-hidden`, never behind text.
- **Actions:** large primary pill (52px high) in `--primary` with `--clay-sm`; secondary on
  `--surface`.
- **Motion:** cards rise 16px and fade in over 300ms, staggered; a press scales to 0.97.
  Reduced motion: fade only.

## Motion

Bouncy feelings without bounce: presses scale to 0.97, panels rise 12px and fade over
200–250ms with ease-out. Reduced motion: fade only.

## Rules

| id | rule | check |
|---|---|---|
| CLAY-01 | Clay (inner highlight, inner shade, soft drop) only on cards, buttons and overlays; inputs and tables stay flat on `--surface` so they read as fields. | look |
| CLAY-02 | Text on clay fills is dark in both themes; the fills stay light in dark mode. | auto |
| CLAY-03 | Controls carry the 1px `--input-border` (3:1); the clay shading is not an edge. | look |
| CLAY-04 | One primary button per view in `--primary`; clay fills are for grouping, not for actions. | look |
| CLAY-05 | Buttons and links show focus with a 2px `--ring` outline and 2px offset; fields turn their border `--ring` with a touching halo (FRM-20). | auto |
| CLAY-06 | Status colors come with a label; three clay fills at most on one screen. | look |
| CLAY-07 | On phones radii and shadows shrink a step, cards stack, nothing scrolls sideways at 320px. | auto |
| CLAY-08 | Native controls are restyled with `appearance: none` and the style's chevron and marks. | look |

## Guardrails

| Risk | Rule | Keep it safe |
|---|---|---|
| Pastel fills with light text | ACC-05 | CLAY-02, dark text 7.9:1 to 13.5:1 |
| Controls that look like decoration | ACC-05 (WCAG 1.4.11) | CLAY-03 |
| Many cheerful colors carrying meaning | ACC-10 | CLAY-06 |
| Big radii and padding on small screens | LAY-02 | CLAY-07 |

## Check

```sh
node "<ui-quality>/scripts/audit.mjs" <url> --look "dark:class=dark"
```

CLAY-02 is ACC-05, CLAY-05 is ACC-02 and CLAY-07 is LAY-02 in that audit.
