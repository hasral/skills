# Marketing pages

Load this file for landing pages, product pages, pricing pages, launch pages and personal
sites. What a page says and in what order is `ui-landing`'s job; this file covers how it loads,
reads and behaves on every screen. Everything in `basics.md` still holds; the display sizes and
section spacing for these pages are in `starter-system.md` under "Marketing pages".

## Start here

| id | rule | why | check |
|---|---|---|---|
| MKT-01 | Every image has its size before it loads: `width` and `height` attributes (or a CSS `aspect-ratio`), so the browser reserves its box. | Images without a size push the text down as they arrive; people lose their place and tap the wrong thing (layout shift). | auto |
| MKT-02 | Images in the first screen load at once: never `loading="lazy"` on the hero; add `fetchpriority="high"` to the main hero image. Lazy-load the ones further down. | A lazy hero arrives last, so the first thing people see is an empty frame. | auto |
| MKT-03 | Sections share one vertical rhythm: the same space between every section (one value, about 64–96px on desktop and 48px on phones), with at most one tighter variant for bands such as a logo row. | Uneven gaps read as accidental and break the page into unrelated pieces. | auto |
| MKT-04 | On a phone (390px), the first screen shows the title, one sentence, and the primary call to action without scrolling. | Most visitors arrive on a phone; a button below the fold is a button many never see. | auto |
| MKT-05 | With a sticky or fixed header, in-page anchors land below it: `scroll-margin-top` on the targets (or `scroll-padding-top` on `html`) at least the header's height. | Otherwise every "Pricing" or "FAQ" link scrolls the title under the header. | auto |
| MKT-06 | On phones, a navigation of five links or more folds into a menu button (a disclosure or a sheet); four or fewer may stay in one row. Never let nav links wrap into several rows. | Wrapped nav rows push the hero down and look broken. | auto |
| MKT-07 | Images are not much larger than they are shown: about twice the displayed width at most (for sharp screens), with `srcset` and `sizes` when the page serves several widths. | Oversized images are the main reason marketing pages load slowly on phones. | auto |
| MKT-08 | Text over an image or gradient sits on a scrim or surface and passes contrast at the worst spot of the backdrop (see STY-05 in `ui-style`). | ACC-05 cannot measure text on images; a headline that vanishes over a bright part of a photo is common. | look |
| MKT-09 | The page works without its animations: content is visible when scripts run late or motion is reduced; scroll-triggered reveals never hide content by default. | Content that waits for an animation to appear is blank on slow phones and for reduced motion. | look |
| MKT-10 | One primary action style across the page (LND-01): the same button for every "Start" or "Sign up"; secondary links look secondary. | Several competing button styles make people hesitate. | look |
| MKT-11 | Every product screenshot or large image has its own title and one sentence right above or beside it, saying what it shows and why it matters. A hero image counts as titled by the hero. | A bare screenshot makes visitors guess what they are looking at; the title is what they remember. | auto |
| MKT-12 | The hero title takes at most three lines on a desktop screen (1440px); four or more means its column is too narrow or the size too large. | A title stacked word by word leaves the rest of the first screen empty and lopsided. | auto |
| MKT-13 | On phones, a product screenshot is readable: show the product's phone view, or crop to the part that matters, through `<picture>` with a `media` source. Never the whole desktop screen shrunk until its text is a few pixels tall. | A shrunk desktop screenshot is a grey rectangle on a phone; it proves nothing. | look |
