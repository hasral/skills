# Starter system

Use this file only when the project has no tokens of its own: no CSS variables for colors, no
Tailwind theme, no token file, no component library with a theme. If the project has any of
those, use them and skip this file. If the user named a style, use its file in `ui-style`
instead; its tokens have the same shape.

A small set of fixed values, applied everywhere, is what makes UI look consistent. Set them up
once, before building, in one place (a global CSS file or the Tailwind theme), then use only
these values in components. All contrast ratios below were measured against the surface each
color sits on and pass WCAG AA.

## Tokens

```css
:root {
  /* color */
  --background: #ffffff;
  --foreground: #171717;          /* main text, 17.9:1 */
  --muted: #f5f5f5;               /* subtle fills: hover, table header, code */
  --muted-foreground: #666666;    /* secondary text, 5.7:1 */
  --border: #e5e5e5;              /* cards and dividers only */
  --input-border: #8f8f8f;        /* inputs, selects, checkboxes, 3.2:1 */
  --primary: #2563eb;             /* the one accent: primary button, links, selected, focus, 5.2:1 */
  --primary-foreground: #ffffff;  /* text on primary, 5.2:1 */
  --destructive: #c62828;         /* errors and delete, 5.6:1 */
  --success: #15803d;             /* status only, 5.0:1 */
  --warning: #a16207;             /* status only, 4.9:1 */
  --ring: #2563eb;

  /* shape and depth */
  --radius: 8px;                  /* controls */
  --radius-card: 12px;            /* cards, panels, dialogs */
  --shadow-overlay: 0 8px 24px rgb(0 0 0 / 0.08), 0 1px 2px rgb(0 0 0 / 0.06);

  /* type */
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --text-meta: 0.75rem;   /* 12px: meta, badges */
  --text-ui: 0.875rem;    /* 14px: UI text, labels, tables */
  --text-body: 1rem;      /* 16px: body text, section titles */
  --text-title: 1.5rem;   /* 24px: page title */

  /* space: 4px base, use only these */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-6: 24px; --space-8: 32px; --space-12: 48px; --space-16: 64px;

  /* control heights */
  --control-sm: 32px; --control: 36px; --control-lg: 40px;

  /* motion */
  --ease: cubic-bezier(0.4, 0, 0.2, 1);
  --duration-fast: 150ms;         /* hover, press, menus */
  --duration: 250ms;              /* panels, dialogs */
}

.dark {
  --background: #0a0a0a;
  --foreground: #ededed;          /* 16.9:1 */
  --muted: #171717;
  --muted-foreground: #a1a1a1;    /* 7.7:1 */
  --border: #262626;
  --input-border: #6e6e6e;        /* 3.9:1 */
  --primary: #60a5fa;             /* 7.8:1 */
  --primary-foreground: #0a0a0a;  /* 7.8:1 on primary */
  --destructive: #f87171;         /* 7.2:1 */
  --success: #4ade80;             /* 11.4:1 */
  --warning: #facc15;             /* 12.9:1 */
  --ring: #60a5fa;
  --shadow-overlay: 0 8px 24px rgb(0 0 0 / 0.5), 0 0 0 1px #262626;
}
```

## Breakpoints

Use Tailwind's scale, in rem and mobile-first (LAY-17). CSS variables cannot be used inside a
media query, so write the values in the queries and declare them once on `:root` as the
project's scale:

```css
:root {
  --breakpoint-sm: 40rem;   /* 640px */
  --breakpoint-md: 48rem;   /* 768px */
  --breakpoint-lg: 64rem;   /* 1024px */
  --breakpoint-xl: 80rem;   /* 1280px */
  --breakpoint-2xl: 96rem;  /* 1536px */
}

.grid { display: grid; gap: 16px; }
@media (width >= 48rem) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (width >= 64rem) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
```

For components that sit in places of different widths, use container queries (LAY-18).

Change only `--primary` (and its dark value) to brand the product. Check the new color against
white or black text for 4.5:1 before using it (ACC-05).

## How components use them

| Part | Values |
|---|---|
| Page | `--background`, `--foreground`, `--font-sans`, `--text-ui`, line height 1.5 |
| Primary button | `--primary` fill, `--primary-foreground` text, `--control` high, 16px side padding, `--radius`, 500 weight. Hover: slightly darker (`color-mix(in oklab, var(--primary), black 10%)`); pressed: `scale(0.98)`. One per area. |
| Secondary button | Transparent, 1px `--input-border`, `--foreground` text; hover `--muted` fill. |
| Quiet button | No border, `--muted-foreground` text; hover `--muted` fill and `--foreground` text. |
| Input, select | `--background` fill, 1px `--input-border`, `--control` high, 12px side padding, `--radius`. |
| Select chevron | `appearance: none` and 36px end padding on the select; a 16px chevron in `--muted-foreground`, 12px from the end edge, drawn on a wrapper so it follows light and dark (FRM-19). See the snippet below. |
| Focus: buttons, links, checkboxes | `outline: 2px solid var(--ring); outline-offset: 2px` on `:focus-visible`. |
| Focus: fields | No gap (FRM-20): `outline: none; border-color: var(--ring); box-shadow: 0 0 0 3px color-mix(in oklab, var(--ring), transparent 65%)`. A field whose box is a wrapper gets this on the wrapper with `:focus-within`, and the input inside draws nothing (`outline: none; box-shadow: none`), or the two rings stack (FRM-17). Write the field rule with `:where()` so the wrapper rule can override it. |
| Card | `--background`, 1px `--border`, `--radius-card`, 24px padding (16px on phones), no shadow. |
| Menu, popover, dialog | `--background`, `--shadow-overlay`, `--radius-card`; the only parts with a shadow. |
| Label | `--text-ui`, 500 weight, 8px above its field. |
| Hint, meta | `--text-meta` or `--text-ui`, `--muted-foreground`. |
| Page title | `--text-title`, 600 weight, line height 1.2. |
| Icons | Lucide (ISC) when the project has no set: inline SVG, 16px in UI and 20px beside titles, stroke 1.5, `currentColor`, `aria-hidden` beside text (`icons.md`). |
| Transitions | `transition: background-color var(--duration-fast) var(--ease), color var(--duration-fast) var(--ease)`. |

## Select

```css
.select { position: relative; }
.select select { appearance: none; width: 100%; padding-inline: 12px 36px; }
.select::after {
  content: ""; position: absolute; inset-inline-end: 12px; top: 50%; width: 16px; height: 16px;
  translate: 0 -50%; pointer-events: none; background: var(--muted-foreground);
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E") center / contain no-repeat;
}
```

```html
<div class="select"><select id="country">…</select></div>
```

## Marketing pages

Landing, product and pricing pages use the same tokens plus a display scale and a section
rhythm. The app sizes above stay for everything that is not a headline.

```css
:root {
  --text-display: clamp(2.5rem, 4vw + 1rem, 4.5rem); /* 40px on phones to 72px: the one hero title */
  --text-h2: 2rem;                                   /* 32px section titles, the same on every screen */
  --text-deck: 1.25rem;                              /* 20px: the sentence under a title */
  --section: 96px;                                   /* space between sections on desktop */
  --content: 1200px;                                 /* the container: every section's content (LAY-20) */
  --narrow: 68ch;                                    /* reading text and FAQ lists */
  --measure: 60ch;                                   /* longest line of a deck or paragraph */
}
@media (width < 48rem) { :root { --section: 64px; } }
@media (width < 40rem) { :root { --section: 48px; } }

h1.display { font-size: var(--text-display); line-height: 1.05; letter-spacing: -0.03em; text-wrap: balance; }
section { padding-block: var(--section); }
.wrap { max-width: var(--content); margin-inline: auto; padding-inline: 16px; }
@media (width >= 40rem) { .wrap { padding-inline: 32px; } }
.deck { font-size: var(--text-deck); color: var(--muted-foreground); max-width: var(--measure); }
.cta .btn { height: var(--control-lg); padding-inline: 20px; }
[id] { scroll-margin-top: 80px; }                    /* at least the sticky header's height (MKT-05) */
```

| Part | Values |
|---|---|
| Hero | Title in `--text-display`, one deck sentence, the primary action and at most one secondary link, all in the first screen on a phone (MKT-04). A real product image beside it on desktop, under it on phones. |
| Section | `--section` above and below, the same for every section (MKT-03); a title in `--text-h2`, then the content. The content fills the container (`.wrap`) or sits in `--narrow`; a section never sets a max width of its own (LAY-20, LAY-21). No eyebrow above titles (CPY-11). |
| Navigation | Up to four links in a row; five or more fold into a menu button on phones (MKT-06). The header content sits in `.wrap`, in line with the page (LAY-19). |
| Images | `width` and `height` on every `img` (MKT-01); the hero image loads at once with `fetchpriority="high"` (MKT-02); the rest `loading="lazy"`; files about twice the shown width (MKT-07). |
| Text sizes | Display, `--text-h2`, `--text-deck`, body 16px, small 14px: five sizes on the page (BAS-04 allows the display title as one more). |

## With Tailwind v4

Keep the variables above in the global CSS file, then map them into the theme so the utilities
use them:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);
  --color-input: var(--input-border);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-destructive: var(--destructive);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-ring: var(--ring);
  --radius-md: var(--radius);
  --radius-xl: var(--radius-card);
}
```

Tailwind's own `font-sans` is already a system font stack, so the font needs no mapping.

Then, in components, use only:

- colors: `bg-background`, `text-foreground`, `bg-muted`, `text-muted-foreground`, `border-border`,
  `border-input`, `bg-primary`, `text-primary-foreground`, `text-destructive`. No `bg-blue-500`
  or other palette colors in components.
- text: `text-xs`, `text-sm`, `text-base`, `text-2xl` (12, 14, 16, 24px).
- space: `1`, `2`, `3`, `4`, `6`, `8`, `12`, `16` (Tailwind's spacing is already 4px based).
- corners: `rounded-md` for controls, `rounded-xl` for cards and overlays.
- heights: `h-8`, `h-9`, `h-10` for controls.
- breakpoints: Tailwind's default `sm`, `md`, `lg`, `xl`, `2xl`; never arbitrary ones like
  `min-[900px]:`. Container queries with `@container` and `@sm:`, `@md:`.

## With shadcn/ui

shadcn/ui already uses tokens of this shape in its global CSS. Do not add a second set: change
the values of its variables. Two names differ:

- Our one accent is shadcn's `--primary`. shadcn's `--accent` is a subtle hover fill: give it
  the `--muted` value, not a bright color.
- Our `--input-border` is shadcn's `--input`.

Then use its components (`Button`, `Input`, `Card`…) with their variants instead of styling
elements by hand (THM-05).
