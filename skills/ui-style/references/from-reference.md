# From a reference

Use this when the user points at a site or a screenshot they like ("make it look like this",
"in the style of example.com"), or names a brand's look. The goal is the reference's design
system in the user's own tokens: how it feels, not a copy of it.

## Workflow

1. **Get the reference.** A public URL is best; a screenshot works. If the user names a brand,
   use that brand's public site as the URL. Only measure pages the user is allowed to view; the
   page runs its own scripts in a real browser.
2. **Measure it.**
   - **A URL**, with `ui-quality` installed:
     `node "<ui-quality>/scripts/extract.mjs" <url>` (add `--dark class=dark` when the site
     switches dark mode with a class). It writes `report.json`, a `tokens.css` proposal and
     screenshots to `.ui-quality/reference/`, and prints what it changed for the guardrails.
     Without `ui-quality`, read the computed styles of the page's body text, headings, buttons,
     inputs and cards yourself.
   - **A screenshot:** estimate the same roles from the image, and say that the values are
     estimates (REF-06).
3. **Write the style.** In the same shape as the other style files: tokens for light and dark
   mapped onto the project's names, type, space, corners and depth, components including
   "Hover and press", and the hero. Keep the reference's character (its type, its corners, its
   density, where it uses color) and change only what the guardrails require.
4. **Apply it** as the style files do: tokens first, then the component notes.
5. **Check** with `ui-quality` (`audit.mjs --full`, light and dark), and look at the reference
   and the result side by side.
6. **Hand over** with REF-07: what was taken, what was changed and why.

## Rules

| id | rule | check |
|---|---|---|
| REF-01 | Take principles and values, never assets: no logos, product images, illustrations, signature icons or copy text from the reference. | code |
| REF-02 | Paid or proprietary fonts are replaced by the closest free font (for example a system grotesk or Inter for a brand sans); open fonts the reference uses (OFL, such as Geist or Inter) may be used as they are. | code |
| REF-03 | Colors are taken by role (background, surface, text, secondary text, borders, primary, accent). The accent becomes the user's brand color unless the reference is the user's own product. | look |
| REF-04 | The guardrails win over likeness: text contrast at least 4.5:1, control borders 3:1, spacing on the 4px scale, one text size per role, every control with hover and press, field focus without a gap (BAS-*, FRM-20). | auto |
| REF-05 | When the reference has no dark mode, design one from the same principles: the same roles, surfaces a step lighter, lower-contrast borders, the accent adjusted for dark (THM-08). Never just invert. | look |
| REF-06 | Values from a screenshot are estimates and are reported as such; values from a URL are measured from the page's computed styles. | code |
| REF-07 | The handover lists, in plain words, what was taken (type, corners, spacing, color roles), what was changed for the guardrails with the numbers ("their grey text was 2.6:1; it is now 4.6:1"), and what was left out (logos, images, paid fonts). | code |

REF-04 is checked by the `ui-quality` audit on the result; `extract.mjs` applies the color and
spacing parts of it to its proposal and lists every change.
