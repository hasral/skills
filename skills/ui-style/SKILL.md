---
name: ui-style
description: >-
  Give a website or app a deliberate visual style while keeping it accessible: tokens, type,
  spacing, component looks and motion. Nine ready styles (minimal, ink, blueprint, neo-brutalism,
  glassmorphism, neumorphism, claymorphism, editorial, retro/Y2K), or the style of a reference:
  a site, a screenshot or a brand's look the user likes. Use when the user names a style, asks to
  restyle an app or component, asks which style fits, or says "make it look like this".
---

# ui-style

A style is a set of decisions: colors, type, spacing, corners, depth, motion and how each
component looks. This skill gives those decisions for one style at a time, with the places
where the style tends to break accessibility and how to keep it from doing so.

## Styles

| Style | File | Fits |
|---|---|---|
| Minimal | `references/minimal.md` | tools, dashboards, documentation, content-first products |
| Blueprint | `references/blueprint.md` | developer tools, SDKs and APIs, infrastructure, design systems, technical docs: a flush-left grotesk headline, square corners, solid blocks, one blue, annotated drawings |
| Ink | `references/ink.md` | developer tools, SaaS and AI products, launch and pricing pages that should feel premium: near-black type, one blue accent, large tight headlines |
| Neo-brutalism | `references/neo-brutalism.md` | products with a strong, friendly personality: creator tools, indie SaaS, education, community |
| Glassmorphism (frost) | `references/glassmorphism.md` | overview screens and panels over an ambient backdrop or imagery: home screens, media, personal finance |
| Neumorphism (soft UI) | `references/neumorphism.md` | small control panels and device apps with few controls: smart home, timers, music, settings |
| Claymorphism | `references/claymorphism.md` | friendly consumer products: onboarding, education, kids, rewards and progress |
| Editorial (Swiss grid) | `references/editorial.md` | reports read like articles, documentation, publishing, portfolios, data stories |
| Retro / Y2K | `references/retro-y2k.md` | playful identities: creative tools, games, fan communities, music, personal sites |

Previews of every style, as a landing hero and an app screen: https://github.com/hasral/skills#styles.
When you propose a style, point the user there so they can see it.

Use a style from this table, or a reference: when the user points at a site or a screenshot they
like, or names a brand's look, follow `references/from-reference.md`. It measures the reference,
keeps its character in the user's own tokens and applies the guardrails. Never improvise a named
style that is in neither.

## Workflow

1. **Pick one style.** Use the style the user names. If none is named and the user only wants it
   to look good, use **minimal** without asking, and say so in the handover. If the product
   clearly needs a personality (a game, a kids' app, a creative tool), propose one style from the
   table with a sentence on why it fits, and wait for a yes. Do not mix styles.
2. **Read its file** in `references/`. Read only that file.
3. **Change tokens before components.** If the project has a design system (CSS variables, a
   Tailwind theme, a token file, a themed component library), restyle by changing token values:
   map the style's tokens onto the project's names. Keep the project's components and their
   props. If the project has no tokens yet, create them from the style file in one global place,
   wired up as `ui-quality`'s `references/starter-system.md` shows (plain CSS, Tailwind v4 or
   shadcn/ui), and use only those values in components. Only where a token cannot express it,
   follow the style file's component notes.
4. **Keep both themes.** Every style file gives light and dark values. Ship both when the
   project has dark mode.
5. **Respect the guardrails.** Each style file lists the accessibility rules it puts at risk and
   the values that keep them safe. Those values are not optional.
6. **Verify.** If the `ui-quality` skill is installed, run its audit in light and dark, for
   example `node "<ui-quality>/scripts/audit.mjs" <url> --look "dark:class=dark"`, and fix
   every FAIL. Without it, check text contrast (4.5:1), control borders and focus rings (3:1) by
   hand. Report in plain words which style you used and why, which checks ran, and what changed.

## Rules for every style

These hold in every style file, on top of its own rules.

| id | rule | check |
|---|---|---|
| STY-01 | Form fields (input, select, textarea, date, file, combobox) fill the width of the form, and the form fills its column or card (FRM-18 in `ui-quality`): to make a form narrower, size the column or card, never cap the form inside a wider one (it leaves an empty strip beside the fields and the actions miss the edge). Only a lone form centred on its own page (sign in) gets its own width, about 400–480px. | auto |
| STY-02 | Form actions sit under the fields, aligned to the end of the row (right in LTR, left in RTL: `justify-content: flex-end`), with the primary button last so it lands on the outer edge. Keep the DOM order the same as the visual order. On phones the buttons share the row in equal widths when their labels fit on one line; otherwise each takes a full row. A label never wraps inside a button (`white-space: nowrap`). | look |
| STY-03 | Every interactive element shows focus. The look may follow the style (an outline, a hard shadow, a border change), but it must be clearly visible and never removed without a replacement. | auto |
| STY-04 | A textarea grows with its content (`field-sizing: content`) between a minimum (about 96px) and a maximum (about 240px, then it scrolls inside), with `resize: none`: the browser's resize grip sits in a square corner and clashes with rounded corners. Its side padding equals the inputs', so the text lines up. Where `field-sizing` is not supported it stays at the minimum height and scrolls. | look |
| STY-05 | Display titles size with `clamp()` from a phone minimum to a desktop maximum, wrap with `text-wrap: balance`, and never scroll sideways at 320px. Hero text over an image or gradient sits on a surface or scrim and is checked at the worst case. Each style file's "Display and hero" section gives the values. | auto |
| STY-06 | No eyebrow or kicker (a small label above a title) on heroes, pages or sections, in any style; see CPY-11 in `ui-quality`. A label stays only when it carries needed information (a breadcrumb, a status) and then looks like that thing, not like decoration. | auto |
| STY-07 | Every style keeps the basics of `ui-quality` (BAS-01 to BAS-16): spacing on the 4px scale, one text size per role, every control with its hover and press (each style file's "Hover and press" row), one accent. A style changes how those choices look, never whether they are made. The one exception is written in BAS-07: a light accent fill may come with a separate link color. | auto |

## What this skill does not do

- It does not decide structure, flows or content; it changes how the existing UI looks.
- It does not copy a real product or brand. Styles, and styles taken from a reference, are
  described by their principles; logos, images, copy text and paid fonts are never taken (REF-01).
- It does not lower accessibility for the sake of a look. Where a style and a rule conflict, the
  rule wins and the style file says how to keep the look anyway.
