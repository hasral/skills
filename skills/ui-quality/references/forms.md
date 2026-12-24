# Forms

## Start here

| id | rule | why | check |
|---|---|---|---|
| FRM-01 | Every field has a visible label tied to it (`for`/`id` or wrapping). Placeholder is an example, never the label. | Placeholders vanish on typing and fail screen readers. | auto |
| FRM-02 | Hint and error text are linked with `aria-describedby`; an invalid field has `aria-invalid="true"`. | Otherwise assistive tech never announces them. | auto |
| FRM-03 | Validate on blur and on submit. After the first error, revalidate on input so the error clears as soon as it is fixed. | Early errors scold; stale errors confuse. | look |
| FRM-04 | On submit with errors, move focus to the first invalid field and keep all input. | People should not hunt for what failed. | look |
| FRM-05 | Use the right input attributes: `type`, `inputmode`, `autocomplete`, `enterkeyhint`, `autocapitalize`. | Correct phone keyboards and autofill save real time. | auto |
| FRM-07 | The submit button shows loading in place and blocks double submits; its width does not change while loading. | Width jumps and duplicate requests. | look |
| FRM-08 | Required vs optional: mark the minority. If most fields are required, mark the optional ones. | Asterisks on everything are noise. | look |
| FRM-09 | Read-only and disabled are different: read-only stays focusable and copyable; disabled is skipped. Style them differently. | Read-only data that cannot be selected is frustrating. | code |
| FRM-10 | Follow the project's select component in app screens; a native `select` is a valid choice, especially on phones and for assistive technology. | Mixed select styles break the visual system. | code |
| FRM-12 | Group related fields (fieldset + legend for radio and checkbox groups). | Screen readers need the group's question. | auto |
| FRM-13 | Destructive actions confirm with the object's name, or offer undo instead. Undo is better when possible. | Confirm dialogs get clicked through; undo forgives. | look |
| FRM-14 | Unsaved changes: warn before leaving, or autosave and say so. | Silent loss of work. | code |
| FRM-16 | Long forms are split into labelled sections; multi-step forms show where you are and keep earlier answers. | A wall of fields is abandoned. | look |
| FRM-17 | When the box people see as the field is a wrapper (a field with an icon, a clear button or a key hint inside), the focus ring goes on that wrapper (`:focus-within`) and follows its corners; the inner input draws no ring of its own. | A ring on the inner input cuts across the wrapper's border with corners that do not match: a double, lopsided outline. | auto |
| FRM-18 | A form takes the width of its column or card, like the content around it: to make it narrower, narrow the column or the card, never cap the form inside a wider one. Only a lone form centred on its own page (sign in, sign up) gets its own width, about 400–480px. | A capped form in a wide column leaves an empty strip beside the fields and looks unfinished. | auto |
| FRM-19 | A styled select (its own border, radius or padding) draws its own chevron: `appearance: none`, room on the end side (about 36px), and the chevron as far from the edge as the text is from the other edge (12px for 12px padding), in a token color. An unstyled native select may keep the browser's arrow. | The browser's arrow ignores the padding and sits against the edge, so a styled field looks lopsided. | auto |
| FRM-20 | Fields show focus on their own edge, with no gap: the border takes the ring color and a soft halo touches it (`border-color: var(--ring); box-shadow: 0 0 0 3px` the ring at about 35%). The border change alone reaches 3:1 against the surface. A ring with a gap (`outline-offset`) is for buttons, links and checkboxes, not for fields. | A gap ring around a bordered field draws two outlines, the grey border and the ring, and looks doubled. | auto |
| FRM-21 | Text in every field starts at the same distance from the edge of the box people see, wrapped fields (search with an icon or a key hint) included: the wrapper carries the side padding and the input inside has none, or the other way round, never both. | Doubled padding pushes one field's text in further than the rest, and the column of fields stops lining up. | auto |

## For polished products

Load this part for search fields with their own clear button, keyboard hints inside fields, or numbers, dates and money in several locales.

| id | rule | why | check |
|---|---|---|---|
| FRM-06 | A search field with its own clear button uses `type="text"` with `role="searchbox"`, so the browser does not add a second clear button. | Two × buttons look broken. | code |
| FRM-11 | Keyboard hints inside a field sit with equal inset on all sides; their radius = field radius − inset. | Off-centre hints look pasted on. | auto |
| FRM-15 | Numbers, dates and money accept the person's locale format and show it back the same way. | "1.000" means a thousand or one, depending on locale. | code |
