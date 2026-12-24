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
| Focus (every control) | `outline: 2px solid var(--ring); outline-offset: 2px` on `:focus-visible`. |
| Card | `--background`, 1px `--border`, `--radius-card`, 24px padding (16px on phones), no shadow. |
| Menu, popover, dialog | `--background`, `--shadow-overlay`, `--radius-card`; the only parts with a shadow. |
| Label | `--text-ui`, 500 weight, 8px above its field. |
| Hint, meta | `--text-meta` or `--text-ui`, `--muted-foreground`. |
| Page title | `--text-title`, 600 weight, line height 1.2. |
| Transitions | `transition: background-color var(--duration-fast) var(--ease), color var(--duration-fast) var(--ease)`. |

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

## With shadcn/ui

shadcn/ui already uses tokens of this shape in its global CSS. Do not add a second set: change
the values of its variables. Two names differ:

- Our one accent is shadcn's `--primary`. shadcn's `--accent` is a subtle hover fill: give it
  the `--muted` value, not a bright color.
- Our `--input-border` is shadcn's `--input`.

Then use its components (`Button`, `Input`, `Card`…) with their variants instead of styling
elements by hand (THM-05).
