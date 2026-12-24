---
name: ui-landing
description: >-
  Plan and write landing and marketing pages for a product: which sections, in what order, the
  hero, proof, pricing, FAQ and the selling copy, without the generated look. Use when building or
  rewriting a landing page, a product page, a pricing page or a launch page. Pairs with
  ui-style for the look and ui-quality for the checks.
---

# ui-landing

A landing page has one job: help a visitor decide, then take one action. Every section answers a
question the visitor has on the way to that decision. This skill decides the structure and the
words; the look comes from the project's design system or from `ui-style`.

## Workflow

1. **Get the facts first.** What the product does, for whom, the one action (sign up, book a
   call, buy), the price, and the proof that really exists: customers who agreed to be named,
   quotes, numbers with a source. Ask for what is missing. Never invent proof, numbers, logos or
   quotes; use a clearly marked placeholder instead (`[customer quote]`).
2. **Choose the sections** from `references/sections.md` by the questions this visitor has. A
   short page with the right sections beats a long page with every section.
3. **Write the copy** with `references/copy.md`, section by section, title first.
4. **Apply the look.** Follow the project's design system when it has one. Otherwise, with
   `ui-style` installed, follow the chosen style file (minimal when the user has no preference),
   including its "Display and hero" section; without it, use `ui-quality`'s starter system.
5. **Check.** With `ui-quality` installed, build with its `marketing-pages.md` rules and the
   "Marketing pages" part of `starter-system.md`, then follow its quick pass (one browser, desktop and phone,
   light and dark) and fix every FAIL; run `shoot.mjs --open` if the page has menus or dialogs.
   Report in plain words what you built, which checks ran, and every placeholder still on the
   page that the user must replace with real content.

## Rules that hold on every landing page

| id | rule | check |
|---|---|---|
| LND-01 | One primary action for the whole page; every call to action leads to it (a secondary link may lead to a sample or a demo). | look |
| LND-02 | The first screen answers four questions: what it is, who it is for, why it is better, what to do next. | look |
| LND-03 | Nothing on the page is invented: proof, numbers, logos, quotes and claims are real or marked as placeholders. | code |
| LND-04 | No generated-look patterns (see "Avoid" in `references/sections.md`), eyebrows above titles included. | auto |
| LND-05 | Show the real product (a screen, a photo, a short clip) early; illustrations of abstract shapes do not explain anything. | look |
| LND-06 | Every section earns its place by answering a visitor's question; cut the ones that do not. | look |

## What this skill does not do

- It does not choose colors, type or component looks: that is `ui-style` or the project's
  design system.
- It does not check the page in browsers: that is `ui-quality`.
- It does not write proof that does not exist.
