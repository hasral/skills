# Internationalization and RTL

Load this file only when the app ships more than one language or a right-to-left one (Arabic,
Hebrew, Persian, Urdu). A single-language app needs only I18-06 (format dates, numbers and money
with `Intl`) and I18-07 (`lang` on the root).

| id | rule | why | check |
|---|---|---|---|
| I18-01 | Use logical properties and utilities (`margin-inline-start`, `ps-*`, `start-*`, `text-start`). No physical left/right in components. | RTL layouts mirror for free. | code |
| I18-02 | Mirror directional icons (arrows, chevrons) and progress in RTL, except media playback controls and media timelines; never mirror logos or checkmarks. | Arrows pointing the wrong way mislead. | look |
| I18-03 | Every visible string goes through the translation layer, with the same keys in every locale. | Missing keys show raw ids in production. | auto |
| I18-04 | Never build sentences by concatenation; use messages with placeholders and the locale's plural rules (some languages have six forms). | Word order and plurals differ between languages. | code |
| I18-05 | Leave room for 30–40% longer text; buttons and tabs must not clip translated labels. | German and Indonesian labels run long. | look |
| I18-06 | Format dates, numbers, currency and lists with `Intl` for the active locale. | Hand-formatted values are wrong in most locales. | code |
| I18-07 | Set `lang` and `dir` on the root, and on any inline passage in another language. | Fonts, hyphenation and screen readers depend on it. | auto |
| I18-08 | Product names in messages use a placeholder (e.g. `{brand}`), never a literal name. | Rebrands and white-label apps need one change. | code |
| I18-09 | Server errors return translated messages, not raw codes. | A translated UI with English errors feels broken. | code |
| I18-10 | Pick fonts that cover every script you ship (Arabic, Thai, CJK) and check line height with them. | Fallback fonts misalign baselines. | look |
