# Icons

Load this file whenever the screen or page shows icons. An icon helps when it lets people
recognise something faster than its words; otherwise it is decoration and should go.

## Start here

| id | rule | why | check |
|---|---|---|---|
| ICO-01 | One icon set for the whole product: the project's own, or, when it has none, Lucide (lucide.dev, ISC license, outline icons on a 24px grid). Never mix sets, never use emoji as icons (CPY-06), never icon fonts. | Two sets disagree in stroke, corners and size, and the screen looks assembled from parts. | auto |
| ICO-02 | Size icons to the text beside them and keep one stroke: 16px next to 14px text, 20px next to 16–20px titles, 24px only for standalone controls; stroke 1.5px (2px only if the set is drawn for it). | Oversized icons shout over the words; small ones look like noise. | auto |
| ICO-03 | Icons take the color of their text (`currentColor`): `--foreground` beside titles, `--muted-foreground` in secondary text. No colored tile, gradient square, circle or glow behind an icon; the accent colors an icon only to show a state (selected, active). | Icons in colored tiles are one of the clearest marks of a generated page and pull the eye away from the words. | auto |
| ICO-04 | In feature lists, the icon sits inline before the title on the same line (12px gap, centred on the first line); the text under it starts at the same left edge as the icon, not indented under the title. | One clear left edge reads calmly; icons stacked above titles turn every item into a poster. | look |
| ICO-05 | Every icon means its item: a different, literal icon per item (a terminal for a command, a database for data, a palette for themes). If no icon fits, use none for the whole list; never repeat one icon or use sparkles and checkmarks as filler. | A generic icon on every item says nothing and makes the items look the same. | look |
| ICO-06 | Decorative icons beside text get `aria-hidden="true"`; icon-only buttons have an accessible name (ACC-07), a tooltip on hover and focus, and a target of at least 24px, 44px for main controls on phones (ACC-06). | Screen readers otherwise read the file name or nothing at all. | code |
| ICO-07 | Icons are inline SVG from the set (or the set's component, such as `lucide-react`), at the set's own grid size, scaled with `width`/`height`; never a raster image or a stretched SVG. | Raster icons blur on sharp screens and cannot follow the text color in dark mode. | code |

## Feature list pattern

```html
<li class="feature">
  <h3><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">…</svg>
    One command to add</h3>
  <p>Every component is in a registry with the parts it builds on. Or copy the file.</p>
</li>
```

```css
.feature { border-top: 1px solid var(--border); padding-top: 24px; }
.feature h3 { display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 500; }
.feature h3 svg { flex: none; }
.feature p { color: var(--muted-foreground); margin-top: 12px; }
```
