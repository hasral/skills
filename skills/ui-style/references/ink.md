# Ink

Ink and paper with one blue. Near-black for type and the primary action, quiet neutrals for
everything else, and a single accent that appears only where it means something: the key phrase
of a headline, a link, the focus ring. Very large, tightly set headlines, generous space, hairline
borders and one framed hero panel. It reads as a confident, premium product.

**Fits:** developer tools, SaaS and AI products, component libraries, launch and pricing pages,
dashboards that should feel premium.
**Does not fit:** playful consumer apps, kids' products, brands that need many colors.

## Tokens

Map these onto the project's token names. Contrast ratios are against the surface they sit on.

```css
:root {
  --background: #fafafa;          /* the page */
  --surface: #ffffff;             /* cards, panels, inputs, menus */
  --foreground: #0a0a0a;          /* 19.0:1 on background */
  --muted: #f4f4f5;               /* subtle fills: hover, the selected tab, table header */
  --muted-foreground: #52525b;    /* 7.4:1 on background, 7.0:1 on muted */
  --border: #e4e4e7;              /* decorative hairlines: cards, dividers, the panel */
  --input-border: #8a8a93;        /* controls: inputs, selects, checkboxes (3.4:1) */
  --primary: #0a0a0a;             /* the primary button: ink */
  --primary-foreground: #ffffff;  /* 19.8:1 */
  --accent: #2563eb;              /* links and small highlights (5.2:1) */
  --accent-from: #0284c7;         /* headline phrase gradient start (4.1:1, display text only) */
  --accent-to: #3730a3;           /* headline phrase gradient end (9.9:1) */
  --ring: #2563eb;
  --radius: 10px;                 /* controls */
  --radius-card: 16px;            /* cards, the product frame */
  --radius-panel: 32px;           /* the hero panel */
  --glow: radial-gradient(60% 60% at 90% 0%, rgb(37 99 235 / 0.10), transparent 70%);
  --grid-line: rgb(10 10 10 / 0.04);
  --shadow-overlay: 0 12px 32px rgb(0 0 0 / 0.08), 0 1px 2px rgb(0 0 0 / 0.06);
  --font-sans: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.dark {
  --background: #09090b;
  --surface: #111113;
  --foreground: #fafafa;          /* 19.1:1 */
  --muted: #18181b;
  --muted-foreground: #a1a1aa;    /* 7.8:1 on background, 6.9:1 on muted */
  --border: #27272a;
  --input-border: #63636e;        /* 3.4:1 */
  --primary: #fafafa;
  --primary-foreground: #09090b;
  --accent: #60a5fa;              /* 7.8:1 */
  --accent-from: #7dd3fc;         /* 11.9:1 */
  --accent-to: #818cf8;           /* 6.7:1 */
  --ring: #60a5fa;
  --glow: radial-gradient(60% 60% at 90% 0%, rgb(96 165 250 / 0.12), transparent 70%);
  --grid-line: rgb(250 250 250 / 0.04);
  --shadow-overlay: 0 12px 32px rgb(0 0 0 / 0.5), 0 0 0 1px #27272a;
}
```

Inter is free (SIL Open Font License); without it the system stack works. Change only `--accent`,
`--accent-from` and `--accent-to` to brand the product, and measure the new values (INK-03).

## Type

- One sans family. Weights 400, 500 and 600; never 800 or 900.
- Sizes: 14px meta and small UI, 16px body, 20px deck and section intros, 32px section titles,
  the display size for the one hero headline.
- Headlines set tight: `letter-spacing: -0.04em` on display, `-0.02em` on section titles,
  line height 1.0–1.1. Body line height 1.6.
- Numbers in tables and stats use `font-variant-numeric: tabular-nums`.

## Space and layout

- 4px base, used generously: 96–128px between sections on desktop, 48–64px on phones.
- Section titles and their intros are centred, like the hero (INK-06); the text people read at
  length under them (steps, plans, FAQ answers) is left-aligned inside a centred or full block.
- Widths (LAY-20): the header, footer and hero panels are full width with the page gutter, and
  the header lines up with the panel edges; every section's content uses one container (about
  1040px for this style); FAQ lists and reading text use the narrow width, centred.
- Content column about 1200px; reading text at most 60ch.
- Separate with space first, a hairline second. Fills only for hover and selection.

## Components

| Part | Look |
|---|---|
| Primary button | `--primary` fill (ink), `--primary-foreground` text at 500, `--radius` corners, 44px high (48px in the hero), 20px side padding, an optional 16px arrow after the label. No shadow, no gradient. |
| Secondary button | `--surface` fill, 1px `--border` hairline plus a soft 1px shadow, `--foreground` text, the same height and arrow as the primary. |
| Link | `--accent` text; underline on hover and always inside paragraphs. |
| Input, textarea | `--surface` fill, 1px `--input-border`, `--radius`, 44px high (textarea 96px minimum), 12px side padding. Focus: the border turns `--ring` with a 3px `--ring` halo at 30%, no gap (FRM-20). |
| Select | Same as input, `appearance: none`, 36px end padding, a 16px chevron with a 1.5px stroke in `--muted-foreground`, 12px from the end edge, drawn as a CSS mask on a wrapper (FRM-19). |
| Checkbox, radio, switch | `appearance: none`; 1px `--input-border` when off; `--primary` fill with a `--primary-foreground` check or dot when on. |
| Card | `--surface` fill, 1px `--border`, `--radius-card`, no shadow at rest. |
| Tabs (segmented) | Text items in `--muted-foreground`; the selected one in `--foreground` on a `--muted` pill (`--radius` × 1.4), with `aria-selected`. The pill glides between items over 250ms. |
| Table | No zebra stripes; header row in `--muted-foreground` at 500, 14px; 1px `--border` row dividers; rows 48px. First and last cells have no outer padding, so the text lines up with the title above (BAS-12). |
| Dialog, menu, popover | `--surface` with `--shadow-overlay` and `--radius-card`; the only parts with a shadow. |
| Navigation | Text items in `--muted-foreground`, the current one in `--foreground` with `aria-current="page"`. On the right: one outline action ("Try the demo ↗"), icon buttons for GitHub and the theme, all 36px. |
| Facts line | One line of small `--muted-foreground` text with real facts separated by ` · ` (license, stack, size): proof without claims. |
| Product frame | The real product in a `--surface` frame with 1px `--border`, `--radius-card` and `--shadow-overlay`; an optional window bar with three 8px dots and the page address in `--muted-foreground`. |
| Hover and press | Primary: fill moves 12% toward the background. Secondary, tabs and nav items: `--muted` fill or `--foreground` text. Links: underline. Press: `scale(0.98)` for 100ms. Hover keeps the text contrast of the rest state (ACC-05). Touch screens get the press only. |
| Badge | `--muted` fill, `--foreground` text, 12px at 500, `--radius` corners. |
| Icons | One outline set (Lucide when the project has none), 1.5px stroke, 16px in UI and 20px inline before feature titles, `currentColor`, never in a tile (ICO-03, ICO-04). |

## Display and hero

For landing and marketing pages. The structure of the page is not this file's job; this is how
its largest type and its opening look in this style.

- **Display type:** 600, `letter-spacing: -0.04em`, line height 1.0;
  `font-size: clamp(2.75rem, 6vw + 1rem, 6rem)` (44px on phones, 96px on wide screens);
  `text-wrap: balance`; two lines on desktop.
- **The accent phrase:** the words that carry the promise (usually the second line) in a
  gradient from `--accent-from` to `--accent-to`, left to right, with `background-clip: text`.
  Only those words, only once on the page. Everything else stays `--foreground`.
- **Deck:** 20px in `--muted-foreground`, centred, at most 60ch, under the title.
- **Panel:** the hero sits in one large panel: `--surface` fill, 1px `--border`,
  `--radius-panel`, with `--glow` in one corner and a faint grid (`--grid-line`, 48px cells)
  that fades out toward the centre. The panel keeps 16px of page margin on phones (24px on
  desktop) and its radius drops to 24px on phones. The header content lines up with the panel's edges.
- **Actions:** the primary and the secondary button side by side, both 48px high with an arrow;
  under them the facts line. On phones they share the row in equal widths, or stack.
- **Visual:** under the panel, not inside it: the panel holds only the headline, deck, actions and
  facts line. Below it, the product frame (optionally with a segmented tab bar above it that
  switches between real product screens), filling the container, with its own short title
  and one sentence above it (MKT-11). The screens are the real
  product, never a mockup of nothing.
- **Motion:** the product frame may fade and rise 8px once over 400ms; tabs glide; nothing else
  moves on load. Reduced motion: none.

## Motion

- Eased tweens only: `cubic-bezier(0.4, 0, 0.2, 1)`, 150ms for hover and press, 250ms for the
  tab pill, 400ms for the one entrance of the product frame.
- Never animate the glow, the grid or the gradient.

## Rules

| id | rule | check |
|---|---|---|
| INK-01 | One accent hue on the page: the gradient phrase, links, the focus ring and small highlights use it; nothing else is colored except status. | look |
| INK-02 | The primary action is ink (`--primary`), not the accent: the accent is for meaning, ink for action. | look |
| INK-03 | Both ends of the accent gradient pass contrast on the panel: at least 3:1 for display text, measured at each stop (the audit cannot measure gradient text). | code |
| INK-04 | The gradient phrase is display text only (at least 32px); never on body text, buttons or labels. | look |
| INK-05 | The glow and the grid sit away from the text or stay faint enough that text contrast holds over them (the grid at 4% opacity, the glow at 10–12%). | look |
| INK-06 | One axis per page: the hero, every section title with its intro, and the final call to action are centred; what sits under a title (steps, cards, plans, FAQ answers, app screens) is left-aligned inside a block that fills the column or is centred (LAY-20). Never a left-aligned section between centred ones. | look |
| INK-07 | The hero panel keeps page margin on every screen and never scrolls sideways at 320px (LAY-02); its radius drops to 24px on phones. | auto |
| INK-08 | The facts line holds real facts only (license, versions, counts that are true today), never claims or customer numbers without a source (LND-03). | look |
| INK-09 | The hero panel holds text and actions only; the product frame sits below it, never crowded inside. | look |

## Guardrails

The accessibility rules this style puts at risk, and what keeps them safe. Rule ids refer to
`ui-quality`.

| Risk | Rule | Keep it safe |
|---|---|---|
| Gradient text the audit cannot measure | ACC-05 | INK-03: measure both stops; the values above pass in light and dark |
| Light grey text on near-white | ACC-05 | `--muted-foreground` at 7.4:1, never lighter |
| Hairline control borders | ACC-02, non-text contrast | `--input-border` at 3.4:1 for controls; `--border` only for decoration |
| A huge headline on small screens | LAY-02 | the display clamp starts at 44px, `text-wrap: balance`, `overflow-wrap: break-word` |
| Text over the glow or grid | ACC-05 | INK-05 |

## Check

With `ui-quality` installed:

```sh
node "<ui-quality>/scripts/audit.mjs" <url> --look "dark:class=dark"
```

INK-07 is LAY-02 in that audit. Measure INK-03 by hand with the stop colors.
