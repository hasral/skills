# Neumorphism (soft UI)

Shapes pressed out of, or into, one continuous surface. Everything shares the background color;
depth comes from a pair of soft shadows, one light and one dark. Calm, tactile and quiet. Its
weak point is that edges made only of shadow are hard to see, so this file adds the minimum
contrast that keeps controls findable.

**Fits:** small dashboards and control panels, smart-home and device apps, music and timer
apps, settings screens with few controls.
**Does not fit:** dense data tools, long forms, products used in bright sunlight or by people
with low vision unless the guardrails below are kept strictly.

## Tokens

Map these onto the project's token names. Contrast ratios are against `--background`.

```css
:root {
  --background: #e8ecf2;                    /* also the surface of every raised shape */
  --foreground: #1f2937;                    /* 12.4:1 */
  --muted-foreground: #4b5563;              /* 6.4:1 */
  --shadow-dark: rgb(163 177 198 / 0.65);
  --shadow-light: rgb(255 255 255 / 0.9);
  --raised: 6px 6px 14px var(--shadow-dark), -6px -6px 14px var(--shadow-light);
  --raised-sm: 3px 3px 8px var(--shadow-dark), -3px -3px 8px var(--shadow-light);
  --inset: inset 3px 3px 7px var(--shadow-dark), inset -3px -3px 7px var(--shadow-light);
  --input-border: #7b8794;                  /* 3.1:1: the edge shadows cannot give */
  --primary: #3b5bdb;                       /* white text 5.7:1 */
  --primary-foreground: #ffffff;
  --ring: #3b5bdb;                          /* 4.8:1 */
  --destructive: #b42318;                   /* 5.5:1 */
  --radius: 16px;
  --radius-control: calc(var(--radius) * 0.75);
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.dark {
  --background: #23272f;
  --foreground: #e5e7eb;                    /* 12.1:1 */
  --muted-foreground: #b6bdc8;              /* 7.9:1 */
  --shadow-dark: rgb(0 0 0 / 0.5);
  --shadow-light: rgb(255 255 255 / 0.06);
  --input-border: #6b7480;                  /* 3.2:1 */
  --primary: #8ea2ff;                       /* dark text 7.6:1 */
  --primary-foreground: #11151c;
  --ring: #8ea2ff;                          /* 6.3:1 */
  --destructive: #f97066;                   /* 5.4:1 */
}
```

## Type

- One sans family, 400 body at 15–16px, 500 labels, 600 titles. Soft surfaces need solid text:
  no light weights, no grey-on-grey below `--muted-foreground`.
- Numbers in `tabular-nums`.

## Space and layout

- Shadows need room: at least 24px between raised shapes, 24px inside cards.
- Few shapes per screen. When everything is raised, nothing is.

## Components

| Part | Look |
|---|---|
| Card | `--background` fill, `--raised`, `--radius` corners, no border. |
| Primary button | `--primary` fill (the one non-surface color), `--primary-foreground` text, `--raised-sm`, `--radius-control`, 44px high. Press: `--inset` with no movement. |
| Secondary button | `--background` fill, `--raised-sm`, 1px `--input-border` edge, press `--inset`. |
| Input, textarea | `--background` fill with `--inset`, plus a 1px `--input-border`; `--radius-control`; 44px high (textarea 96px minimum). Focus: the border turns `--ring` with a 3px `--ring` halo at 35%, no gap (FRM-20). |
| Select | Same as input, `appearance: none`, 40px right padding, a 16px chevron with a 1.5px stroke in `--muted-foreground`, 12px from the edge, drawn as a CSS mask on a wrapper. |
| Checkbox, radio, switch | `appearance: none`, `--inset` with a 1px `--input-border` when off; `--primary` fill with a `--primary-foreground` mark when on. |
| Table | On a raised card; no row shadows; 1px rows in a color 1.3:1 from the surface for rhythm only; header in `--muted-foreground` at 500. First and last cells have no outer padding, so the text lines up with the title above (BAS-12). |
| Dialog, menu, popover | `--background` with a larger `--raised` (12px offset, 28px blur) and a dim veil behind. |
| Navigation | Items flat; the current one `--inset` with `aria-current="page"` and 600 weight. |
| Hover and press | Buttons rise from `--raised-sm` to `--raised`; the press sinks to `--inset`. Navigation items: `--foreground` text. No color change: depth is the feedback. Hover keeps the text contrast of the rest state (ACC-05). Touch screens get the press only. |
| Badge | `--inset` pill with the label in `--foreground`; a status dot plus the label. |

## Display and hero

For landing and marketing pages. The structure of the page is not this file's job; this is how
its largest type and its opening look in this style.

- **Display type:** 600, `letter-spacing: -0.02em`, line height 1.1;
  `font-size: clamp(2.25rem, 3.5vw + 1rem, 4rem)`; `text-wrap: balance`. Soft UI stays calm:
  the title is the loudest thing, but not by much.
- **Deck:** 18px in `--muted-foreground`, at most 44ch.
- **Layout:** text on the left; on the right one large raised shape showing the product (a
  dial, a control card, a device panel) with real values, with an inset well inside it.
- **Surface:** the hero shares the page color; no image behind the text.
- **Actions:** primary in `--primary` with `--raised-sm`; secondary raised with its 1px edge.
- **Motion:** the visual's shadow may deepen once over 400ms. Reduced motion: none.

## Motion

Slow and soft: shadows change between raised and inset over 150–200ms; no movement on press.
Reduced motion: switch instantly.

## Rules

| id | rule | check |
|---|---|---|
| NEU-01 | One surface color for the page and every raised or inset shape; the only other fill is `--primary`. | look |
| NEU-02 | Depth is always the pair of shadows (dark one way, light the other), never a single drop shadow. | code |
| NEU-03 | Controls are never shadow-only: inputs, selects, checkboxes and secondary buttons carry the 1px `--input-border` (3:1). | look |
| NEU-04 | The primary action is filled with `--primary`; a raised grey button alone does not read as the main action. | look |
| NEU-05 | Pressed and selected states use `--inset` plus a second cue (weight, color or a mark), never the shadow change alone. | look |
| NEU-06 | Buttons show focus with a 2px `--ring` outline and 2px offset; fields turn their border `--ring` with a touching halo on top of `--inset` (FRM-20). Depth shadows alone do not count as focus. | auto |
| NEU-07 | Text never lighter than `--muted-foreground`. | auto |
| NEU-08 | On phones shadows shrink (`--raised-sm`), gaps stay at least 16px, nothing scrolls sideways at 320px. | auto |
| NEU-09 | Native controls (select, checkbox, radio, date, file) are restyled with `appearance: none` and the style's chevron and marks. | look |

## Guardrails

| Risk | Rule | Keep it safe |
|---|---|---|
| Controls with no visible edge | ACC-05 (WCAG 1.4.11) | NEU-03, `--input-border` 3.1:1 light, 3.2:1 dark |
| State shown only by shadow | ACC-10 | NEU-05 |
| Grey-on-grey text | ACC-05 | NEU-07 |
| Focus confused with depth | ACC-02 | NEU-06 |
| Shadows crowding small screens | LAY-02 | NEU-08 |

## Check

```sh
node "<ui-quality>/scripts/audit.mjs" <url> --look "dark:class=dark"
```

NEU-06 is ACC-02, NEU-07 is ACC-05 and NEU-08 is LAY-02 in that audit.
