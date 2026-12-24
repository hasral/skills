# Blueprint

A technical drawing turned into an interface. A big grotesk headline set flush left on a Swiss
grid, square corners everywhere, hard 1px lines, solid color blocks for actions, and one blue.
Small monospaced labels annotate the product like a working drawing: measurements, callouts,
numbered parts. It reads as precise, engineered and confident.

**Fits:** developer tools, SDKs and APIs, infrastructure, design systems and component libraries,
technical documentation, AI tooling.
**Does not fit:** consumer and lifestyle brands, playful or soft products, anything that should feel
warm rather than exact.

## Tokens

Map these onto the project's token names. Contrast ratios are against the surface they sit on.

```css
:root {
  --background: #f7f7f5;          /* paper */
  --surface: #ffffff;             /* inputs, frames */
  --panel: #efefed;               /* tinted blocks: a text panel, table header */
  --foreground: #0a0a0a;          /* 18.5:1 on background */
  --muted-foreground: #525252;    /* 7.3:1 on background, 6.8:1 on panel */
  --line: #0a0a0a;                /* controls, frames, the header rule: 18.5:1 */
  --hairline: #d4d4d4;            /* decorative dividers only (1.4:1) */
  --grid-line: rgb(10 10 10 / 0.05);
  --primary: #0a0a0a;             /* the ink block */
  --primary-foreground: #ffffff;
  --accent: #2563eb;              /* the one blue: a block, callouts, links, focus (4.8:1) */
  --accent-foreground: #ffffff;   /* 5.2:1 on accent */
  --accent-text: #2563eb;
  --ring: #2563eb;
  --radius: 0px;
  --font-sans: "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
}

.dark {
  --background: #0b0b0c;
  --surface: #111113;
  --panel: #161618;
  --foreground: #f5f5f5;          /* 18.1:1 */
  --muted-foreground: #a3a3a3;    /* 7.8:1 on background, 7.2:1 on panel */
  --line: #f5f5f5;
  --hairline: #2a2a2d;
  --grid-line: rgb(245 245 245 / 0.05);
  --primary: #f5f5f5;
  --primary-foreground: #0b0b0c;
  --accent: #2563eb;              /* blocks keep the same blue: white text 5.2:1 */
  --accent-foreground: #ffffff;
  --accent-text: #60a5fa;         /* blue as text on dark: 7.7:1 */
  --ring: #60a5fa;
}
```

Inter is free (SIL Open Font License); without it the Helvetica stack works. Rebrand by changing
`--accent` and `--accent-text`, and measure both (BP-03).

## Type

- One grotesk for everything people read; the mono only for labels, annotations, numbers in
  diagrams and code.
- Sizes: 12px mono labels (uppercase, `letter-spacing: 0.08em`), 14px small UI, 16px body, 24px
  block buttons and panel titles, 40px section titles, the display size for the hero.
- Display and section titles: 500 weight, `letter-spacing: -0.045em` on display, `-0.03em` on
  section titles, line height 0.95–1.05. Body line height 1.55.

## Space and layout

- A visible 12-column grid: content snaps to columns, gutters 16–24px. Everything flush left.
- 4px base; generous: 96–128px between sections on desktop, 48–64px on phones.
- Blocks sit edge to edge in the grid: a text panel, two action blocks and a diagram share the
  same row lines and the same gutter.

## Components

| Part | Look |
|---|---|
| Primary button | `--primary` fill, `--primary-foreground` text at 500, square, 44px high (UI), 16px side padding. No shadow. |
| Accent block | `--accent` fill, `--accent-foreground` text; the one blue action per page (the most important one). |
| Secondary button | `--surface` fill, 1px `--line`, square, the same height. |
| Link | `--accent-text`, underline 1px offset 3px; always underlined in text. |
| Input, textarea | `--surface` fill, 1px `--line`, square, 44px high, 12px side padding. Focus: the border turns `--ring` with a 3px `--ring` halo at 25%, no gap (FRM-20). |
| Select | Same as input, `appearance: none`, 40px end padding, a 16px chevron with a 1.5px stroke in `--foreground`, 12px from the end edge (FRM-19). |
| Checkbox, radio | Square for both (radio keeps a round dot inside a square frame only if the project's radio must look round), 1px `--line`, `--primary` fill when on. |
| Card, panel | No radius, no shadow: 1px `--line` frame, or a `--panel` fill without a frame. |
| Table | 1px `--line` under the header, `--hairline` between rows, header in mono labels; first and last cells without outer padding when the table has no frame (BAS-12). |
| Navigation | Text items in `--muted-foreground`, the current one in `--foreground` with a 1px underline; one solid `--primary` action on the right. A 1px `--line` rule under the header, in the content's column. |
| Label | 12px mono, uppercase, `--muted-foreground`. |
| Annotation | A thin measure line (1px `--line` with end ticks) or a callout (a small `--accent` square with a mono number and a 1px `--accent` leader), with a 12px mono label. Decorative: `aria-hidden="true"`; real values (sizes, names) only. |
| Hover and press | Ink block: fill moves 12% toward the background. Accent block: 12% toward black. Secondary and nav: `--panel` fill or `--foreground` text. Links: underline 2px. Press: `translateY(1px)` for 100ms, no scale. Hover keeps the text contrast of the rest state (ACC-05). |
| Badge | 1px `--line` frame, 12px mono uppercase, square. |
| Icons | One outline set, 1.5px stroke, square caps; 16px in UI, 20px inline before feature titles (ICO-04). |

## Display and hero

For landing and marketing pages. The structure of the page is not this file's job; this is how
its largest type and its opening look in this style.

- **Display type:** 500, `letter-spacing: -0.045em`, line height 0.95;
  `font-size: clamp(2.75rem, 5.5vw + 1rem, 6.5rem)`; flush left across 9 to 12 of 12 columns;
  `text-wrap: balance`; at most three lines on desktop (MKT-12).
- **The row under it:** three grid cells on one row line: a `--panel` text block (the deck at 20px
  with a short paragraph, inline code in mono with a 1px frame), then the two actions as large
  blocks (ink and accent, 72–96px tall, 24px label, text at the block's start).
- **Visual:** the product inside a 1px `--line` frame on the grid, annotated: one or two measure
  lines and one or two numbered callouts that point at real parts, each with a mono label.
  Under the frame, a title and one sentence (MKT-11).
- **Background:** the grid (`--grid-line`, 32px cells) behind the visual only, never behind body
  text.
- **Motion:** none on load; callouts may draw their leader once over 300ms. Reduced motion: none.

## Motion

- Short and exact: 100ms for press, 150ms for hover, eased `cubic-bezier(0.4, 0, 0.2, 1)`.
- Nothing bounces, nothing scales. Annotations never move once drawn.

## Rules

| id | rule | check |
|---|---|---|
| BP-01 | Square corners on every control, card, frame and block; only avatars and status dots stay round. | auto |
| BP-02 | One accent: the blue block, callouts, links and focus. Everything else is ink, paper and grey. | look |
| BP-03 | The accent passes as a fill (white text 4.5:1) and as text on the background (4.5:1) in light and dark; dark mode uses a lighter `--accent-text` for links and labels. | auto |
| BP-04 | The mono face is for labels, annotations, numbers in diagrams and code only; body text and buttons use the grotesk. | look |
| BP-05 | Controls and frames use the 1px `--line` (3:1 or more); `--hairline` is only for decorative dividers and the grid. | auto |
| BP-06 | Annotations show real values or real part names, are `aria-hidden`, and never cover text or controls people use. | look |
| BP-07 | The grid stays at 5% or less and never sits behind paragraphs. | look |
| BP-08 | Everything is flush left on one axis (LAY-22); centre nothing except icons inside buttons. | auto |

## Guardrails

The accessibility rules this style puts at risk, and what keeps them safe. Rule ids refer to
`ui-quality`.

| Risk | Rule | Keep it safe |
|---|---|---|
| Small grey mono labels | ACC-05 | `--muted-foreground` at 7.3:1 light, 7.8:1 dark; labels at 12px minimum |
| Blue as text on dark | ACC-05 | `--accent-text` #60a5fa (7.7:1), never the fill blue as text on dark |
| Hairlines on controls | ACC-02, non-text contrast | controls use `--line`, never `--hairline` |
| A huge flush-left title on phones | LAY-02 | the display clamp starts at 44px; `overflow-wrap: break-word` |
| Annotations read as content | ACC-07 | `aria-hidden="true"` on the drawing; the real information is in text |

## Check

With `ui-quality` installed:

```sh
node "<ui-quality>/scripts/audit.mjs" <url> --full --look "dark:class=dark"
```

BP-01 is THM-02/THM-03 with `--radius: 0`, BP-03 and BP-05 are ACC-05 and ACC-02, BP-08 is LAY-22.
