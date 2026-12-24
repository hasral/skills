# Basics

Load this file for every screen and component. These rules decide most of whether UI looks
professional or hand-made, and they are not a matter of taste: a few fixed choices, applied the
same way everywhere. The values come from the project's tokens, or from `starter-system.md` when it
has none.

| id | rule | why | check |
|---|---|---|---|
| BAS-01 | Every margin, padding and gap comes from one spacing scale on a 4px base (4, 8, 12, 16, 24, 32, 48, 64). No 5, 7, 13 or 18px. | Values off the scale make nothing line up, and the eye notices even when it cannot say why. | auto |
| BAS-02 | Group by space: the gap between groups is clearly larger than the gap inside a group (a label sits 4–8px from its field, fields 16px apart, sections 32–48px apart). | Equal gaps everywhere make a screen read as one undivided list. | look |
| BAS-03 | Controls and cards get room inside: buttons about 8–10px by 16px, inputs the same height as buttons, cards 16–24px padding (16px on phones). | Cramped padding is the most common sign of hand-made UI. | look |
| BAS-04 | Few text sizes: one size per role (meta, UI text, body, section title, page title), so about four or five on a screen; a display title on a landing page may add one more. Show hierarchy with weight and color before adding another size. | Many sizes look untidy and blur what matters most. | auto |
| BAS-05 | Body text 14–16px with line height about 1.5; headings tighter (about 1.2). Paragraphs no wider than about 65 characters (`max-width: 65ch`). | Small, tight or very wide text tires people quickly. | look |
| BAS-06 | Two text colors carry most of the screen: the main color for content, a muted one for secondary text. Both pass contrast (ACC-05). | Five shades of grey text make a screen look washed out and hard to scan. | look |
| BAS-07 | One accent color, used for the primary action, links, the selected item and focus. Everything else is neutral greys. Red, amber and green only for status. When the accent is a light fill that cannot be read as text on white (a yellow), links take one darker text color, and the two count as one accent. | A screen with many colors has no focus and looks loud. | auto |
| BAS-08 | One corner radius for controls and one for cards and panels, used everywhere. Nested corners follow LAY-08. | Mixed corners look like parts from different kits. | look |
| BAS-09 | Depth stays quiet: borders one step darker than the surface, at most one soft shadow for floating things (menus, dialogs). No heavy shadows on cards in a list. | Heavy borders and shadows look dated and crowd the content. | look |
| BAS-10 | Every interactive element has all its states: rest, hover, pressed, focus (`:focus-visible` ring), disabled, and loading when it waits. The states look different from each other. | A button that does not react when pointed at or pressed feels broken. | auto |
| BAS-11 | One button style per job: one primary (filled with the accent) per area, secondary as outline or soft, quiet actions as text or icon. Never two filled primaries side by side. | Several loud buttons make people stop and guess which one to press. | look |
| BAS-12 | Align to a few edges. Text, fields and buttons inside a card share one left edge (start edge in RTL); a table's first column lines up with the title above it; a nav row under the logo starts at the logo's edge; stacked bars and cards share their outer edges. Two edges are either the same or clearly different (16px or more): never almost the same. | Edges a few pixels apart read as mistakes; aligned edges are what make a screen look tidy. | auto |
| BAS-13 | Icons come from one set, at one stroke width, sized to the text beside them (16px next to 14px text, 20px next to 16px), centred on the text, with no colored tile behind them. The full rules are in `icons.md`. | Mixed, oversized or boxed icons look pasted on. | look |
| BAS-14 | Size controls on one scale: small, default and large have fixed heights (for example 32, 36 and 40px), and a row of controls shares one height. | Inputs and buttons of different heights in one row look broken. | auto |
| BAS-15 | Numbers that are compared or that change use tabular figures (`font-variant-numeric: tabular-nums`). | Digits of different widths make columns and counters wobble. | code |
| BAS-16 | Content gets a width limit: reading text about 65ch, a settings column about 640–720px (the form inside fills it, FRM-18), app content up to about 1200–1440px, centred or in a layout. Nothing stretches edge to edge on a wide screen. | Stretched lines and fields look empty and are hard to follow. | look |

## Common fixes

| Looks wrong | Usually because | Fix |
|---|---|---|
| "Looks cheap" or "looks like a template" | Random spacing, many text sizes, several colors | BAS-01, BAS-04, BAS-07 |
| "Looks cramped" | Small padding, equal gaps | BAS-02, BAS-03 |
| "Looks messy" | Ragged edges, mixed heights | BAS-12, BAS-14 |
| "Looks flat" or "feels dead" | Missing hover, pressed and focus states | BAS-10 |
| "I do not know where to click" | Several filled buttons, accent used for decoration | BAS-07, BAS-11 |
| "Looks old" | Heavy borders and shadows, very round or mixed corners | BAS-08, BAS-09 |
