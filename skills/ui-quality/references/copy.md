# Copy

| id | rule | why | check |
|---|---|---|---|
| CPY-01 | Buttons say what happens, verb first ("Save changes", "Send invite"), not "OK" or "Submit". | The label is the promise of the action. | look |
| CPY-02 | Errors say what happened and what to do next, in plain words, without blame. | "Invalid input" helps no one. | look |
| CPY-03 | Sample content is realistic: plausible names, amounts, dates and statuses. No lorem ipsum, no "Item 1". | Fake-looking data hides layout problems and looks unfinished. | look |
| CPY-04 | Sample brands and people are fictional; never imitate a real company or person. | Avoids implied endorsement and legal trouble. | code |
| CPY-05 | Never invent features, numbers, testimonials or claims; mark proposals and placeholders as such. | False content ships by accident. | code |
| CPY-06 | No emoji in UI, samples or docs. Use the project's icon set, or an inline SVG. | Emoji render differently per system and look cheap next to icons. | auto |
| CPY-07 | Sentence case for labels and headings; consistent terms for the same thing everywhere. | "Delete" here and "Remove" there suggests two different actions. | look |
| CPY-08 | Short helper text under fields only when it prevents a mistake. | Helper text on every field becomes noise. | look |
| CPY-09 | Numbers carry units and context ("12 of 40 seats", "+8% vs last week"). | A bare number means nothing. | look |
| CPY-10 | Empty and onboarding text explains the place in one line and names the first action. | Long explanations are skipped. | look |
| CPY-11 | Page and section titles open with the title itself: no small label above them (an "eyebrow" or "kicker") unless it carries information people need, such as a breadcrumb or a status. | A decorative label over every title is one of the most common marks of generated pages, and it repeats what the title says. | auto |
| CPY-12 | No decorative numbers: steps, features and sections are not labelled "01", "02", "03" or "Step 1" above their titles. Number only what people refer to by number (an ordered procedure in docs, a plan tier, a version). | Big numbers over every block are one of the clearest marks of a generated page; they add a label and no information. | auto |
