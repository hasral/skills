# Tables, lists and toolbars

## Start here

| id | rule | why | check |
|---|---|---|---|
| TBL-01 | Prefer restacking tables on phones: hide secondary columns, fold the essentials under the main cell (status under amount), tighten cell padding. If a table must keep its columns, let it scroll inside its own box (WCAG 1.4.10 allows this for data tables), never the page. | Wide tables are the most common cause of sideways scroll. | auto |
| TBL-02 | Numbers align right with tabular figures (`font-variant-numeric: tabular-nums`); text aligns left (start in RTL). | Columns of numbers must be comparable at a glance. | auto |
| TBL-03 | Headers stay visible on long tables (sticky header). | People lose which column is which. | look |
| TBL-04 | Sortable headers are buttons; the column sorted now carries `aria-sort` on its header cell (one header only; with several sorted columns, the first) and a visible direction icon. | Sorting must be discoverable and announced. | auto |
| TBL-07 | Empty results after filtering say so and offer to clear filters; this is different from "no data yet". | Two different situations need two different ways out. | look |
| TBL-08 | Row actions: one visible primary action, the rest in a menu. Hover-only actions must also be reachable by keyboard and on touch. | Hover-only controls do not exist on phones. | look |
| TBL-12 | Toolbars: secondary controls rest muted; only the primary action carries color. | Many colored buttons compete for attention. | look |
| TBL-14 | Bulk selection shows a count and the bulk actions in place of the toolbar, with a clear way out. | Hidden bulk state leads to accidental mass actions. | look |

## For polished products

Load this part for large or shared data views: state in the URL, gliding highlights, filter chips, thousands of rows.

| id | rule | why | check |
|---|---|---|---|
| TBL-05 | Filtering and paging keep scroll position and selection where it makes sense; totals reconcile after filtering. | Jumping to the top or wrong totals destroy trust. | look |
| TBL-06 | Filter, sort and page state lives in the URL. | Back, refresh and sharing should restore the view. | code |
| TBL-09 | Pick-one lists use one highlight frame that glides to the picked row and one soft hover layer that glides between rows; reduced motion jumps instead. | One moving highlight reads calm; per-row flashes read busy. | look |
| TBL-10 | A list's gliding highlight shares one paint layer for the whole list (no isolation per item). | Per-item layers paint the highlight over neighbouring text while it glides. | look |
| TBL-11 | Hover feedback never drops across gaps between rows (rows touch, or the handler sits on the container). | Flickering hover when crossing gaps looks broken. | look |
| TBL-13 | Chips and active filters sit on their own line or in a horizontal scroller with edge shadows; they never push the toolbar's buttons. | Buttons that move as filters change are hard to hit. | look |
| TBL-15 | Large lists virtualize or paginate; never render thousands of rows at once. | Slow scroll and input lag. | code |
