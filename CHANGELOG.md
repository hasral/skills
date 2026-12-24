# Changelog

All notable changes to these skills. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/). Rule ids never change meaning once released; a rule
may be reworded, moved between "Start here" and "For polished products", or retired, and each
of those is listed here.

## 0.3.0 (2026-12-24)

### Added

- `ui-style` from a reference: `references/from-reference.md` (REF-01..07) takes the style of a
  site, a screenshot or a brand's look into the user's own tokens, with the guardrails applied
  and every change explained.
- `ui-quality/scripts/extract.mjs`: measures a reference page in Chrome or Edge (colors by role,
  type, corners, shadows, spacing, motion, column width, breakpoints, light and dark) and writes
  a `tokens.css` proposal with contrast raised to AA and spacing snapped to 4px.
- `tests/check-extract.mjs` and `tests/fixtures/reference-source.html`.

## 0.2.0 (2026-12-24)

### Added

- `ui-quality/references/basics.md`: BAS-01..16, the rules that decide most of whether UI looks
  finished (spacing scale, text sizes, one accent, corners, depth, control states, alignment,
  icons, control heights, width limits).
- `ui-quality/references/starter-system.md`: light and dark tokens for projects without a design
  system, with plain CSS, Tailwind v4 and shadcn/ui mappings, breakpoints, a select chevron,
  field focus, and a display scale and section rhythm for marketing pages.
- `ui-quality/references/marketing-pages.md`: MKT-01..13 for landing, product and pricing pages.
- `ui-quality/references/icons.md`: ICO-01..07, one icon set, size and stroke, no icon tiles, the
  feature list pattern.
- New rules: FRM-17..21 (focus ring on a field's wrapper, forms fill their column, select
  chevron, field focus without a gap, one text inset), LAY-17..22 (one breakpoint scale,
  container queries, header in the content's column, one width model, two content widths,
  one alignment axis), CPY-12 (no decorative step numbers).
- Audit checks for BAS-01, 04, 07, 10, 12, 14, FRM-17..21, LAY-17, 19..22, MKT-01..07, 11, 12,
  CPY-12 and ICO-01..03.
- `audit.mjs`: a quick pass by default (one browser, 1440 and 390, "Start here" rules),
  `--thorough` for the full pass, and `--look "dark:scheme=dark"` for pages that follow
  `prefers-color-scheme` (Chrome and Edge).
- `ui-style`: the ink and blueprint styles, a "Hover and press" row in every style file, STY-07
  (every style keeps the basics).
- `ui-landing`: SEC-10 (every product view has a title and a sentence).
- README: before and after examples (`examples/landing`, `examples/billing`) and a styles gallery
  (`assets/styles`).
- `tests/fixtures/marketing-bugs.html` and fixtures for the new styles.

### Changed

- Every rules file is split into "Start here" and "For polished products"; ids are unchanged.
- `verification.md`: a quick pass (default) and a full pass; whole-page screenshots reviewed top
  to bottom at both widths; a plain-language handover.
- BAS-04 counts one text size per role (about five); BAS-07 allows a light accent fill with one
  separate link color; BAS-12 says edges are the same or clearly different, never almost the same.
- STY-01 follows FRM-18; LAY-19 lines the header up with the container or the full frame.
- `ui-style` defaults to minimal when no style is named and builds tokens when the project has
  none; it links to the styles gallery.
- `ui-landing` no longer asks for numbered steps.
- README, descriptions and plugin manifests rewritten around what people get.

### Fixed

- LAY-05 measured text cut off by an ellipsis as if it were whole.
- Style and hero fixtures: hover states, spacing on the 4px scale, type sizes, full-width forms,
  header alignment, field focus, unboxed tables lined up with their titles, phone nav rows.

## 0.1.0 (2026-12-24)

First public preview: `ui-quality` (rules, `audit.mjs`, `shoot.mjs`, the finish gate),
`ui-style` (seven styles) and `ui-landing`.
