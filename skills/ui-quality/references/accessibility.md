# Accessibility

Do not claim a screen reader was tested unless it actually was, and name which one.

## Start here

| id | rule | why | check |
|---|---|---|---|
| ACC-01 | Every interactive element is reachable and usable by keyboard, in a logical order, with no traps. | Many people never use a pointer. | auto |
| ACC-02 | Visible focus indicator on `:focus-visible` (WCAG 2.4.7, AA); aim for at least 3:1 contrast between the focused and unfocused states (2.4.13, AAA). | Without it, keyboard users are lost. | auto |
| ACC-03 | Use native elements first (button, a, input, dialog); ARIA only to fill gaps, following the APG pattern for composite widgets. | Native elements bring behaviour for free. | code |
| ACC-05 | Text contrast at least 4.5:1 (3:1 for large text and UI parts). | Readability for low vision and bright screens. | auto |
| ACC-06 | Touch targets at least 24×24px, 44×44px for primary controls on phones. | Small targets cause mis-taps. | auto |
| ACC-07 | Icon-only buttons have an accessible name. Decorative SVG gets `aria-hidden="true"`. | Unnamed buttons are announced as "button". | auto |
| ACC-08 | Prefer one `h1` per page, headings without skipped levels, and landmarks (header, nav, main, footer). WCAG does not require these exactly; they are strong practice. | Screen reader users navigate by headings and landmarks. | auto |
| ACC-10 | Color is never the only signal: pair it with text, icon or pattern. | Color blindness and grayscale displays. | look |
| ACC-11 | Images have meaningful `alt`, or empty `alt` when decorative. | Missing alt reads the file name. | auto |
| ACC-14 | Paragraph slots contain phrasing content only (no div inside p). | Invalid nesting breaks hydration and reading order. | auto |

## For polished products

Load this part for composite widgets (tabs, menus, listboxes, trees, toolbars), results that arrive while the person waits, or a product that promises a formal accessibility level.

| id | rule | why | check |
|---|---|---|---|
| ACC-04 | Composite widgets (tabs, menus, listboxes, trees, toolbars, grids) keep one Tab stop and move between items with the arrow keys (roving focus or `aria-activedescendant`); support Home and End where the APG pattern lists them. | Tabbing through every item is exhausting. | auto |
| ACC-09 | Async results are announced politely (`aria-live="polite"` or `role="status"`). Never put `aria-live` on a value that counts up; announce the final value instead. | Unannounced changes go unnoticed; counting values spam. | code |
| ACC-12 | Zoom to 200% and text spacing overrides do not break layout or hide content. | Required by many users and by WCAG. | look |
| ACC-13 | Disabled-but-focusable items for menus and trees where discovery matters; announce why they are disabled. | Skipped items hide that an option exists. | code |
