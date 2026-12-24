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

## For polished products

Load this part for search fields with their own clear button, keyboard hints inside fields, or numbers, dates and money in several locales.

| id | rule | why | check |
|---|---|---|---|
| FRM-06 | A search field with its own clear button uses `type="text"` with `role="searchbox"`, so the browser does not add a second clear button. | Two × buttons look broken. | code |
| FRM-11 | Keyboard hints inside a field sit with equal inset on all sides; their radius = field radius − inset. | Off-centre hints look pasted on. | auto |
| FRM-15 | Numbers, dates and money accept the person's locale format and show it back the same way. | "1.000" means a thousand or one, depending on locale. | code |
