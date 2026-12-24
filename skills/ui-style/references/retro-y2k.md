# Retro / Y2K

The desktop of around 2000: windows with title bars, beveled buttons that look pressable, a
solid desktop color, saturated title-bar gradients, monospace labels and a little chrome shine.
Nostalgic and fun, with real affordance: every button looks like a button.

**Fits:** creative tools, games and fan communities, music and media apps, personal sites,
campaigns that want a playful, memorable identity.
**Does not fit:** serious enterprise or finance tools, products whose audience reads the style as
a joke, dense reading.

## Tokens

Map these onto the project's token names. Contrast ratios are against the surface they sit on.

```css
:root {
  --desktop: #008080;                       /* solid page background */
  --on-desktop: #ffffff;                    /* text straight on the desktop, 4.8:1 (the window color is only 3.9:1) */
  --window: #e9e9ef;                        /* window and panel surface (3.9:1 against the desktop) */
  --field: #ffffff;
  --foreground: #111111;                    /* 15.6:1 on window */
  --muted-foreground: #3f3f46;              /* 8.6:1 on window */
  --bevel-light: #ffffff;
  --bevel-dark: #6e6e7a;                    /* 4.2:1 on window, 5.0:1 on field */
  --titlebar: linear-gradient(90deg, #1e3cb4, #6a3cc8);
  --titlebar-foreground: #ffffff;           /* 8.9:1 and 6.8:1 at the two ends */
  --accent: #c2006e;                        /* hot pink, white text 6.0:1 */
  --accent-foreground: #ffffff;
  --link: #1e3cb4;                          /* 7.4:1 on window */
  --ring: #111111;                          /* dotted focus rectangle */
  --radius: 0px;
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, "Courier New", monospace;
}

.dark {
  --desktop: #14142b;
  --on-desktop: #f0f0f8;
  --window: #2a2a40;                        /* 1.3:1 against the desktop: the bevel draws the edge */
  --field: #1b1b2e;
  --foreground: #f0f0f8;                    /* 12.3:1 */
  --muted-foreground: #c2c2d6;              /* 8.0:1 */
  --bevel-light: #8a8aa8;                   /* 4.2:1 on window */
  --bevel-dark: #0b0b18;
  --titlebar: linear-gradient(90deg, #b0127c, #5b21b6);
  --titlebar-foreground: #ffffff;           /* 6.5:1 and 9.0:1 */
  --accent: #b8f25a;                        /* lime, dark text 14.3:1 */
  --accent-foreground: #111111;
  --link: #9bb8ff;                          /* 7.1:1 */
  --ring: #f0f0f8;
}
```

## Type

- Body in `--font-sans` at 15–16px; titles, title bars, labels and numbers in `--font-mono`.
  Pixel fonts are fine for large display text only, never for body or form labels.
- Title bars 13–14px at 700 in `--titlebar-foreground`, with at least 12px of padding so the text clears the window edge.

## Space and layout

- Content lives in windows on the desktop: 16–24px gaps between windows, 16px inside.
- Windows align to a grid; overlapping windows only as decoration, never over content people
  must read.

## Components

| Part | Look |
|---|---|
| Window, card | `--window` fill, raised bevel (2px: `--bevel-light` top and left, `--bevel-dark` bottom and right), a title bar on top: `--titlebar` gradient with `--titlebar-foreground` monospace text. |
| Primary button | `--accent` fill, `--accent-foreground` text, raised bevel, square, 40px high. Press: bevel flips to sunken, text moves 1px. |
| Secondary button | `--window` fill, raised bevel, `--foreground` text. |
| Input, textarea | `--field` fill, sunken bevel (`--bevel-dark` top and left, `--bevel-light` bottom and right), 40px high (textarea 96px minimum). Focus: a 1px dotted `--ring` rectangle inside the field plus the outline below. |
| Select | Same as input, `appearance: none`, a 28px raised bevel box at the end holding a 2px chevron. |
| Checkbox, radio | `appearance: none`, sunken bevel on `--field`, a bold check or dot in `--foreground`. |
| Table | On `--field` inside a window, sunken bevel around it, header row as raised bevel buttons in `--font-mono`. |
| Dialog | A window with its title bar and a close button with an accessible name. |
| Navigation | A row of raised bevel tabs; the current one sunken with `aria-current="page"`. |
| Hover and press | Buttons and tabs: a 1px dotted `--foreground` outline inside the face (`outline-offset: -4px`), the classic hover. The press flips the bevel to sunken as described above. Hover keeps the text contrast of the rest state (ACC-05). Touch screens get the press only. |
| Badge | Monospace uppercase label in a small sunken box; `--accent` for the status that needs attention, with its word. |

## Display and hero

For landing and marketing pages. The structure of the page is not this file's job; this is how
its largest type and its opening look in this style.

- **Display type:** `--font-mono` at 700 (a pixel face only if it stays readable at this size),
  line height 1.05; `font-size: clamp(2.25rem, 4vw + 1rem, 4.5rem)`; `text-wrap: balance`.
- **Deck:** body sans at 18px in `--muted-foreground`, at most 46ch.
- **Layout:** one large window on the desktop holds the hero: title bar on top, title, deck and
  actions inside. Beside it, a smaller window shows the product (a list, a player, a chat).
- **Decoration:** desktop icons and star stickers around the windows, `aria-hidden`, never over
  text. A chrome-shine gradient only on the title bar or a sticker.
- **Actions:** beveled buttons, 44px high, primary in `--accent`.
- **Motion:** windows may open once with a 120ms scale from 0.98; nothing blinks, nothing loops
  (Y2K-03). Reduced motion: none.

## Motion

Instant or stepped: state changes snap; windows open with a 120ms scale from 0.98 at most. No
blinking, flashing or marquee text. Reduced motion: no scale.

## Rules

| id | rule | check |
|---|---|---|
| Y2K-01 | Every raised thing (window, button, tab) has the 2px bevel; pressed and current things are sunken. The bevel is the affordance. | look |
| Y2K-02 | Body text in a readable sans at 15–16px; mono or pixel type only for titles, labels and numbers. | look |
| Y2K-03 | Nothing blinks or flashes, and nothing moves on its own for more than 5 seconds. | look |
| Y2K-04 | The desktop is a solid color behind windows; patterns and wallpapers never sit behind text. Text straight on the desktop (captions, icon labels) uses `--on-desktop`. | auto |
| Y2K-05 | Focus shows as a dotted `--ring` rectangle plus a 2px outline, visible on every control. | auto |
| Y2K-06 | Title-bar text is checked against both ends of the gradient (the audit cannot measure gradients). | look |
| Y2K-07 | On phones windows go full width, title bars stay one line, nothing scrolls sideways at 320px. | auto |
| Y2K-08 | Native controls are restyled with `appearance: none`, bevels and the style's marks. | look |

## Guardrails

| Risk | Rule | Keep it safe |
|---|---|---|
| Text on title-bar gradients | ACC-05 | Y2K-06, 6.5:1 at the weakest end |
| Blinking and flashing | WCAG 2.3.1, 2.2.2 | Y2K-03 |
| Pixel fonts for reading | ACC-12 | Y2K-02 |
| Low edge contrast in dark | ACC-05 (WCAG 1.4.11) | the light bevel (4.2:1) draws every window and control edge |
| Busy backgrounds | ACC-05 | Y2K-04 |
| Fixed-width windows on phones | LAY-02 | Y2K-07 |

## Check

```sh
node "<ui-quality>/scripts/audit.mjs" <url> --look "dark:class=dark"
```

Y2K-05 is ACC-02 and Y2K-07 is LAY-02 in that audit. Title-bar text over the gradient is listed
as not measured.
