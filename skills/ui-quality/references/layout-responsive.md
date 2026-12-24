# Layout and responsive

Check at least a desktop width (1440) and a phone width (390); the full pass adds 820 and 320
(the WCAG 1.4.10 reflow width). Against the default breakpoints (LAY-17) these land in every
range that matters: 320 and 390 below `sm`, 820 between `md` and `lg`, 1440 above `xl`. A phone is the strictest judge; desktop screenshots hide most bugs.

## Start here

| id | rule | why | check |
|---|---|---|---|
| LAY-01 | Give every child of a grid or flex row `min-width: 0` (`min-w-0`). | A grid item's default `min-width: auto` lets a wide table or code block stretch the whole track, pushing neighbours off screen. | auto |
| LAY-02 | At 320px (the WCAG 1.4.10 reflow width) and at 390px, `document.documentElement.scrollWidth` equals the viewport width, with every popup and drawer open too. | A page that scrolls sideways on a phone reads as broken. | auto |
| LAY-03 | Rows restack on phones; do not truncate essential text or let rows overflow. | Truncated names and amounts hide the content the row exists for. | look |
| LAY-04 | Toolbars stay one row on phones: search fills the space, filters collapse to icon buttons (a dot marks an active filter). | Wrapped toolbars push content down and look accidental. | look |
| LAY-05 | Nothing touches a container edge on phones (320–390px), and no text sits closer than 8px to a border drawn around it (a card, a section divider) at any width; keep the same inner padding on all sides of a card. | Content against a border looks clipped. | auto |
| LAY-06 | Buttons in a row of cards align at the bottom (card is a flex column, action gets `margin-top: auto`). | Uneven CTAs make equal options look unequal. | look |
| LAY-07 | Card footers under a divider are tight: small buttons, about 12px padding. | A tall footer outweighs the content. | look |
| LAY-08 | Concentric corners: outer radius = inner radius + padding (+ border). | Mismatched nested corners are the most visible sign of hand-tuned UI. | auto |
| LAY-10 | A fixed-height area keeps `overflow: hidden` or its own scroll; content must never spill out of it on phones. | Spilled content overlaps the next section. | auto |
| LAY-11 | Interacting must never shift layout: no reflow on press, focus, hover, or when a hint or error appears (reserve its space or overlay it). | A shift under the pointer makes the first click miss. | look |
| LAY-13 | App screens start inside the task: the main content is above the fold, no hero banner on a tool. | People open a tool to work, not to be welcomed. | look |
| LAY-15 | Floating buttons at the foot of a scrolling area leave room so the last item clears them. | The last row hidden under a button is unreachable on phones. | auto |
| LAY-17 | Breakpoints come from one scale. Use the project's own (its Tailwind config, its `--breakpoint-*` variables); with none, use Tailwind's: 40rem (640px, `sm`), 48rem (768px, `md`), 64rem (1024px, `lg`), 80rem (1280px, `xl`), 96rem (1536px, `2xl`). Write them in rem, mobile-first (`@media (width >= 48rem)`), never ad hoc values like 600 or 900px. | One scale keeps every screen changing layout at the same widths; rem follows the person's text size. | auto |
| LAY-18 | A component that can sit in places of different widths (a card in a sidebar or in the main area) adapts to its container, not to the screen: `container-type: inline-size` with `@container (width >= 28rem)`, or Tailwind's `@container` with `@sm:`, `@md:`. | A screen breakpoint cannot know a card is in a narrow sidebar on a wide screen. | look |
| LAY-19 | The header and footer content line up with one of the page's edges: the container, or the full-width frame that hero panels use. Pick one for both; never a third edge. Their background and border may run the full width. | A logo on its own edge breaks the one line the eye follows down the page. | auto |
| LAY-20 | One width model, three widths per page. **Full** (fluid, edge to edge minus the page gutter): only for the header bar, the footer bar, hero panels and colored bands, and only their background and frame. **Container** (one max width for the whole page, about 1040–1200px, set once as a token): the content of every section, grids, cards, plans, product frames, all fill it. **Narrow** (about 60–72ch, centred or at the container's start): reading text and FAQ-style lists. A section never sets a max width of its own; anything with visible edges fills the container or is narrow and centred, never pinned to one side. FRM-18 is this rule for forms. | Sections that each pick their own width look unrelated and messy even when every block is centred. | auto |
| LAY-21 | The content blocks of all sections on a page share at most two widths: the container and the narrow width (LAY-20). | A page whose sections are 1400, 1040, 880 and 720px wide reads as four different pages stacked. | auto |
| LAY-22 | One alignment axis per page: section titles (and their intros) are either all centred or all start-aligned. The content under a title may be left-aligned inside a centred block. | A centred section between start-aligned ones looks like it came from another page. | auto |

## For polished products

Load this part for list-and-detail screens, fixed bars on phones, or panels whose content changes while they are open.

| id | rule | why | check |
|---|---|---|---|
| LAY-09 | Use media queries and intrinsic CSS for responsive layout; use JS measurement only when CSS truly cannot, and say why. | Measure-then-relayout visibly settles after a delay. | code |
| LAY-12 | A panel whose content changes holds a stable height while it plays (reserve the tallest state or animate the height). | Frames that grow and shrink pull the page around. | look |
| LAY-14 | Sticky detail beside a list: the list scrolls, the detail of the picked row stays in view. | Picking a row and losing its detail breaks the flow. | look |
| LAY-16 | Safe areas on phones: fixed bars respect `env(safe-area-inset-*)`, with `viewport-fit=cover` in the viewport meta tag (without it the insets are 0). | Notches and home indicators cover controls. | code |
