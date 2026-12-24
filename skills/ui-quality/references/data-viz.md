# Data visualization

## Start here

| id | rule | why | check |
|---|---|---|---|
| VIZ-01 | Pick the chart from the question: change over time = line, compare categories = bar, part of whole (few parts) = bar or donut, distribution = histogram. | The wrong form hides the answer. | look |
| VIZ-03 | Values, labels and units are readable at normal size; tabular figures for numbers. | Squinting at tiny ticks. | look |
| VIZ-04 | Hover reading never drops across gaps between bars or points (handler on the plot, nearest point wins). | Flicker between marks. | look |
| VIZ-05 | Charts are readable by keyboard (arrow through points) and have a text summary or table for screen readers. | Charts are otherwise invisible to assistive tech. | auto |
| VIZ-06 | Color is not the only way to tell series apart; direct labels beat legends when there are few series. | Color blindness and print. | look |
| VIZ-07 | Charts follow theme tokens in light and dark, and mirror in RTL where time runs right-to-left. | Hardcoded colors fail in dark mode. | look |
| VIZ-09 | Show "no data" and loading states at the chart's final size. | Charts collapsing to zero height shift the page. | look |

## For polished products

Load this part when the project already has chart primitives, when values update live, or when a chart sits beside a table of the same numbers.

| id | rule | why | check |
|---|---|---|---|
| VIZ-02 | Reuse the project's chart primitives (axes, legend, tooltip, keyboard reading) for a new chart instead of new geometry. | Charts must feel like one family. | code |
| VIZ-08 | Numbers that change count to the new value; screen readers get only the final value. | Smooth updates without announcement spam. | code |
| VIZ-10 | Totals and shares reconcile with the table beside them, including after filtering and rounding. | Mismatched numbers destroy trust. | code |
