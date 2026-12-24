# Glassmorphism (frost)

Frosted, translucent panels floating over a soft colorful backdrop. Depth comes from blur, a
light edge and a soft shadow; the color comes from what shows through. Airy and modern, and the
most demanding style for contrast: text sits on a surface whose color depends on what is behind
it.

**Fits:** overview dashboards and home screens with an ambient backdrop, media and personal
finance apps, panels and toolbars over imagery, onboarding and landing sections.
**Does not fit:** dense tables read all day, pages on a flat white background (glass needs
something behind it), low-end devices where blur is slow, print.

## Tokens

Map these onto the project's token names.

```css
:root {
  --backdrop: linear-gradient(135deg, #c7d2fe 0%, #fbcfe8 50%, #a5f3fc 100%);
  --glass: rgb(255 255 255 / 0.72);          /* panels, header, cards */
  --glass-strong: rgb(255 255 255 / 0.86);   /* inputs, tables, long text */
  --glass-edge: rgb(255 255 255 / 0.65);     /* 1px panel border */
  --blur: 16px;
  --glass-filter: blur(var(--blur)) saturate(1.4);
  --shadow: 0 8px 32px rgb(15 23 42 / 0.12);
  --foreground: #0f172a;
  --muted-foreground: #475569;
  --input-border: #64748b;
  --primary: #4f46e5;                        /* white text 6.3:1 */
  --primary-foreground: #ffffff;
  --ring: #4338ca;
  --destructive: #b91c1c;
  --radius: 16px;
  --radius-control: calc(var(--radius) * 0.625);   /* 10px at a 16px radius; follows the theme */
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.dark {
  --backdrop: linear-gradient(135deg, #1e1b4b 0%, #4c1d95 50%, #164e63 100%);
  --glass: rgb(15 23 42 / 0.6);
  --glass-strong: rgb(15 23 42 / 0.78);
  --glass-edge: rgb(255 255 255 / 0.12);
  --shadow: 0 8px 32px rgb(0 0 0 / 0.35);
  --foreground: #f1f5f9;
  --muted-foreground: #cbd5e1;
  --input-border: #94a3b8;
  --primary: #a5b4fc;                        /* dark text 9.0:1 */
  --primary-foreground: #0f172a;
  --ring: #a5b4fc;
  --destructive: #fca5a5;
}

/* No blur available, or the person asked for less transparency: turn the glass nearly solid. */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  :root { --glass: rgb(255 255 255 / 0.92); --glass-strong: rgb(255 255 255 / 0.96); }
  .dark { --glass: rgb(15 23 42 / 0.9); --glass-strong: rgb(15 23 42 / 0.94); }
}
@media (prefers-reduced-transparency: reduce) {
  :root { --glass: rgb(255 255 255 / 0.92); --glass-strong: rgb(255 255 255 / 0.96); }
  .dark { --glass: rgb(15 23 42 / 0.9); --glass-strong: rgb(15 23 42 / 0.94); }
}
```

## Contrast

Glass has no fixed color, so contrast is measured at the worst case: the glass composited over
each color that can sit behind it. The values below were computed over every backdrop stop and
over pure white or black and a mid slate standing in for a photo.

| Pair | Light, worst | Dark, worst |
|---|---|---|
| `--foreground` on `--glass` | 14.1:1 | 13.0:1 |
| `--muted-foreground` on `--glass` | 6.0:1 | 9.6:1 |
| `--input-border` against `--glass` | 3.8:1 | 5.6:1 |
| `--ring` on `--glass` | 6.3:1 | 7.1:1 |

If you change the backdrop or lower the glass opacity, compute these again the same way. The
`ui-quality` audit cannot measure text over gradients or images: it lists such text under
"Not checked" instead of passing or failing it.

## Type

- One sans family; 400 body at 15–16px, 500 labels, 600 titles. Light weights (300) disappear on
  glass: avoid them.
- Titles 24–32px with `letter-spacing: -0.01em`. Numbers in `tabular-nums`.

## Space and layout

- Panels float: 16–24px gaps between them, 20–24px inside, generous outer margins so the
  backdrop shows around the edges.
- Keep it to two depths: the backdrop and one layer of glass, plus overlays. Glass on glass on
  glass turns muddy and slow.

## Components

| Part | Look |
|---|---|
| Panel, card | `--glass` with `backdrop-filter: var(--glass-filter)` (and `-webkit-backdrop-filter`), 1px `--glass-edge` border, `--shadow`, `--radius` corners. |
| Header, toolbar | A sticky `--glass` bar over the content, same edge and blur. |
| Primary button | `--primary` fill (solid, not glass), `--primary-foreground` text, `--radius-control` corners, 40px high. |
| Secondary button | `--glass-strong` fill, 1px `--input-border` border. |
| Input | `--glass-strong` fill, 1px `--input-border`, `--radius-control` corners, 40px high. Focus: the border turns `--ring` with a 3px `--ring` halo at 35%, no gap (FRM-20). |
| Select | Same as input, `appearance: none`, 36px right padding, a 16px chevron with a 1.5px stroke in `--muted-foreground`, 12px from the right edge, drawn as a CSS mask on a wrapper. |
| Checkbox, radio, switch | `appearance: none`, `--glass-strong` with a 1px `--input-border` when off; `--primary` fill with a `--primary-foreground` check or dot when on. |
| Table | On a `--glass-strong` panel; header 500 weight in `--muted-foreground`; 1px `--glass-edge` row dividers; numbers `tabular-nums`. First and last cells have no outer padding, so the text lines up with the title above (BAS-12). |
| Dialog, menu, popover | `--glass-strong` with the blur and a deeper shadow; the veil behind a dialog is a plain dim (`rgb(15 23 42 / 0.3)`), not more blur. |
| Navigation | Items on the bar; the current one on a `--glass-strong` pill with `aria-current="page"`. |
| Hover and press | Primary: gains `--shadow`. Secondary: border to `--muted-foreground`. Navigation items: a `--glass` pill. Press: `scale(0.98)` for 100ms. Never animate the blur on hover (MOT-09). Hover keeps the text contrast of the rest state (ACC-05). Touch screens get the press only. |
| Badge | `--glass-strong` fill, 1px `--glass-edge`, text in `--foreground`; a status dot plus the label, with lighter dot colors in dark so they stay visible. |
| Icons | Outline set, 1.5px stroke, `currentColor`. |

## Display and hero

For landing and marketing pages. The structure of the page is not this file's job; this is how
its largest type and its opening look in this style.

- **Display type:** 600, `letter-spacing: -0.02em`, line height 1.05;
  `font-size: clamp(2.5rem, 4.5vw + 1rem, 5rem)`; `text-wrap: balance`.
- **Deck:** 18–20px in `--muted-foreground`, at most 46ch.
- **Layout:** the backdrop fills the hero; title, deck and actions sit in one `--glass` panel
  (never straight on the backdrop); the visual is two or three floating glass cards with real
  product data, overlapping slightly. Stacks on phones with one card.
- **Backdrop:** the gradient may gain soft, static color shapes behind the cards; nothing moves
  behind text.
- **Actions:** primary solid in `--primary`, secondary on `--glass-strong`.
- **Contrast:** check the hero panel at the worst case, as in the Contrast section, over the
  brightest and darkest part of the hero backdrop.
- **Motion:** cards rise 12px and fade in over 300ms, staggered by 60ms; the blur never
  animates. Reduced motion: fade only.

## Motion

Soft and slow enough to read the depth: panels fade and rise 8px over 200–250ms, ease-out.
Animate opacity and transform only; the blur stays still. Reduced motion: fade only.

## Rules

| id | rule | check |
|---|---|---|
| GL-01 | Glass needs something behind it: a soft gradient or an image. On a flat background use solid surfaces instead. | look |
| GL-02 | Text sits on glass of at least `--glass` opacity; inputs, tables and long text on `--glass-strong`. Never on a bare backdrop. | code |
| GL-03 | Contrast is checked at the worst case: the glass composited over the lightest and darkest colors that can sit behind it (see Contrast). The audit cannot do this. | look |
| GL-04 | Without `backdrop-filter`, or with `prefers-reduced-transparency`, surfaces turn nearly solid (see the token fallbacks). | code |
| GL-05 | Never animate `backdrop-filter` or blur; at most two or three blurred layers on screen at once. | code |
| GL-06 | Every panel has the 1px `--glass-edge` and the soft shadow, so its edge is visible; control boundaries use `--input-border`. | look |
| GL-07 | Buttons and links show focus with a 2px `--ring` outline and 2px offset; fields turn their border `--ring` with a touching halo (FRM-20). Never only a glow. | auto |
| GL-08 | Photos behind text get a scrim or the strong glass, chosen from the darkest or lightest part of the photo. | look |
| GL-09 | On phones the blur drops to 12px, panels stack, and nothing scrolls sideways at 320px. | auto |
| GL-10 | Native controls (select, checkbox, radio, date, file) are restyled with `appearance: none` and the style's chevron, check and dot. | look |

## Guardrails

The accessibility rules this style puts at risk, and what keeps them safe. Rule ids refer to
`ui-quality`.

| Risk | Rule | Keep it safe |
|---|---|---|
| Text over a backdrop that shows through | ACC-05 | GL-02 and the worst-case table; the audit marks this text "not measured" |
| Faint panel and control edges | ACC-05 (WCAG 1.4.11) | `--input-border` (3.8:1 light, 5.6:1 dark at worst) |
| Transparency some people cannot read through | ACC-12 | GL-04, `prefers-reduced-transparency` |
| Slow, janky blur | MOT-09 | GL-05 |
| Focus lost in a glow | ACC-02 | GL-07 |
| Panels too wide on small screens | LAY-02 | GL-09 |

## Check

With `ui-quality` installed:

```sh
node "<ui-quality>/scripts/audit.mjs" <url> --look "dark:class=dark"
```

GL-07 is ACC-02 and GL-09 is LAY-02 in that audit. Text contrast on glass shows under "Not
checked": confirm it with the worst-case method in the Contrast section.
