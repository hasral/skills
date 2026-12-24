# Sections

## Page shape

Order sections the way a visitor's questions arrive. A common order, to cut down to what the
product needs:

1. **Hero**: what it is, for whom, the one action.
2. **Proof**: who already uses it (only if real).
3. **Outcome**: the problem it removes, shown as the result.
4. **How it works**: three to five steps.
5. **Features**: what it does, written as outcomes, each with the product in view.
6. **Pricing**: plans and what each includes.
7. **Objections (FAQ)**: the questions that stop people from acting.
8. **Final call to action**: the action again, with one line of reassurance.
9. **Footer**: links people look for (pricing, docs, contact, legal).

A small product may need only hero, how it works, pricing and the final call to action.

## Spacing

- One vertical rhythm for every section: 72–96px of space above and below each section on
  wide screens, 40–56px on phones. The hero may take a little more above it.
- Separate sections with space first. A divider line is optional; when used, it sits in the
  middle of that space, never against a title or a card: at least 40px on both sides (32px on
  phones).
- Inside a section: 16–24px between a title and its sub line, 32–48px between the title block
  and the content.
- Content keeps the page's side gutter on every section (16px on phones, 24–48px on wide
  screens).
- Set section spacing with `padding-block` and the gutter with `padding-inline`. A `padding`
  shorthand on a shared container class silently resets the other axis: the most common reason
  titles end up glued to the line above.

## Sections

| id | section | job | contents |
|---|---|---|---|
| SEC-HERO | Hero | Make the offer clear in a few seconds | Title (the outcome, for whom), deck (one or two sentences on how), the primary action, a secondary link to a sample or demo, the real product beside or below. One short reassurance line (no card needed, free plan) only if true. |
| SEC-PROOF | Proof | Show that people like the visitor use it | Customer names or logos with permission, one or two quotes with a name, role and company, or one number with its source. Nothing at all is better than fake proof. |
| SEC-OUTCOME | Outcome | Name the problem and the result | Before and after in plain words, ideally with the product showing the after. |
| SEC-HOW | How it works | Make the start feel small | Three to five steps, each a short title that says the action and one sentence, in reading order; no numbers or "Step 1" labels above them (the order is clear from the layout). A screen for the step that matters most. |
| SEC-FEATURES | Features | Show what it does | Rows that alternate text and product view, each title an outcome ("Clients get reminded for you"), not a feature name ("Automated reminders"). Four to six at most. A grid of short features may use one small line icon inline before each title (ICO-04, ICO-05), never icons in colored tiles. |
| SEC-PRICING | Pricing | Let people pick a plan | Two or three plans, the recommended one marked in words, the price with its period and currency, what each includes in short lines, the action per plan. Taxes and limits stated plainly. |
| SEC-FAQ | Objections | Remove the reasons not to act | Five to eight real questions (price changes, data, cancelling, setup time), short answers, native disclosure (`details`/`summary`) or an accessible accordion. |
| SEC-CTA | Final call to action | Ask once more | The title restated as an invitation, the primary action, one line of reassurance. |
| SEC-FOOTER | Footer | Help people find things | Grouped links, contact, legal, language. No repeated marketing. |

## Hero

- The title states the outcome and the audience in plain words; 4 to 10 words; no question, no
  pun the visitor must decode.
- The deck says how, in one or two sentences, at most about 45 words.
- Exactly one primary action; a secondary link only to a sample, a demo or the docs.
- The visual is the product doing its job with realistic content, not a mockup of nothing.
- No label above the title (CPY-11, STY-06). No auto-playing carousel.
- On phones the title, deck and primary action fit the first screen at 390px; the visual follows.

## Avoid: the generated look

These patterns mark a page as generated and add nothing. Do not use them.

| Pattern | Instead |
|---|---|
| An eyebrow or kicker above titles ("Introducing…", "Features") | Start with the title (CPY-11). |
| Three identical cards with an icon, a two-word title and a vague line | Feature rows with the product in view, or a short list of outcomes. |
| Decorative numbers above steps or features ("01", "02", "03", "Step 1") | Titles that say the action; the layout shows the order (CPY-12). |
| Vague titles: "Supercharge your workflow", "Unlock your potential", "The future of X" | The concrete outcome: "Send invoices that get paid on time". |
| Invented social proof: "Trusted by 10,000+ teams", made-up logos and quotes | Real proof with permission, or no proof section. |
| Gradient blobs, glows and floating shapes behind text | The style's own surfaces; decoration away from text. |
| Every section centred with the same rhythm | Vary width and alignment; left-align text people read. |
| Stats with no source ("99% faster") | A number with its source and period, or none. |
| Emoji as icons or bullets | The project's icon set (CPY-06). |
| Icons in colored or gradient tiles above every title | A small line icon inline before the title, in the text color (ICO-03, ICO-04). |
| A carousel of testimonials or features that moves on its own | Show the two best, still. |

## Rules

| id | rule | check |
|---|---|---|
| SEC-01 | Sections follow the visitor's questions; each has one job from the table above. | look |
| SEC-02 | Each section title is a statement a visitor could repeat, not a category name ("Pricing" is fine for pricing; "Features" is not a title). | look |
| SEC-03 | The product appears in the hero or the first section after it. | look |
| SEC-04 | Pricing shows the full price with currency, period and what is included; no hidden fees in small print. | look |
| SEC-05 | The FAQ uses native `details`/`summary` or an accessible disclosure; answers are visible text, not tooltips. | code |
| SEC-06 | Repeated calls to action use the same words for the same action. | look |
| SEC-07 | On phones nothing scrolls sideways at 320px and the hero's action is visible without scrolling at 390px. | auto |
| SEC-08 | Sections keep the spacing above: no title, text or card closer than 40px to a section divider (32px on phones), and no text closer than 8px to any border (LAY-05). | auto |
| SEC-10 | Every product view has a title and one sentence that say what it shows (MKT-11); no screenshot stands alone. | auto |
| SEC-09 | Section spacing uses `padding-block`, gutters use `padding-inline`; never a `padding` shorthand on a container that also sets the other axis. | code |
