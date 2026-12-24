# Overlays and navigation

## Start here

| id | rule | why | check |
|---|---|---|---|
| OVL-01 | Dialogs trap focus, close on Esc and on the close button, and return focus to the control that opened them. | Lost focus strands keyboard and screen reader users. | auto |
| OVL-02 | A modal locks page scroll without shifting the page (compensate the scrollbar width). | Background scroll and a 15px jump both feel broken. | look |
| OVL-03 | Menus and popovers open fast: fade + slight zoom (95%→100%) + 8px slide, about 150 ms; close with fade + zoom out. | Slower, softer popups feel sluggish. | look |
| OVL-04 | Popups open on the first click and stay anchored when the page scrolls or resizes; they flip or shift to stay on screen on phones (320–390px). | A popup that needs two clicks or opens off screen is broken. | look |
| OVL-05 | Tooltips open on hover and on `:focus-visible`, not on mouse focus or click. Escape closes them, the pointer can move onto them, and they stay until moved away or dismissed (WCAG 1.4.13). Never put essential information only in a tooltip. | Tooltips firing on click cover what the person just pressed. | code |
| OVL-08 | Nested overlays: at most one modal at a time; a confirmation replaces or sits inside the current dialog. | Stacked modals confuse focus and Esc. | look |
| OVL-09 | On phones, large menus and filters become bottom sheets with a visible handle and a close action. | Tiny desktop popovers are hard to use by thumb. | look |
| OVL-11 | Navigation shows where you are (active item with `aria-current="page"`). | People must know their location. | auto |
| OVL-12 | Back restores the previous view: scroll position, filters, open tab. | Losing place on back is a top complaint. | look |
| OVL-14 | Toasts: one message, an action when useful, auto-dismiss pauses on hover and focus, `role="status"` (or `alert` for errors). | Toasts that vanish while being read are useless. | code |

## For polished products

Load this part when a button morphs into a panel, an overlay sits inside a scrolling area, or the screen has keyboard shortcuts.

| id | rule | why | check |
|---|---|---|---|
| OVL-06 | A button that opens a related panel can morph into it: the surface grows from the button's rect and radius to the panel's, content fades in after the surface, the container's other content steps back. Closing reverses it. | It reads as the interface changing shape, not a box popping up. | look |
| OVL-07 | When a morphing surface closes onto a button of another color, keep the button hidden while the surface shrinks, then crossfade on its place. Never tint the surface. | Tinting changes the opening look; overlap shows a double. | look |
| OVL-10 | Veils inside a scrolling area are positioned in that area, not `fixed`, or the wheel stops scrolling it. | A dead wheel feels like a frozen page. | code |
| OVL-13 | Shortcuts never collide with the browser or host page (avoid ⌘K inside embedded demos, ⌘W, ⌘T…). Single-key shortcuts can be turned off or remapped, or act only while their control has focus (WCAG 2.1.4). Document keys in docs, not as a guide overlaid on the UI. | Collisions break expected behaviour; overlays clutter. | code |
