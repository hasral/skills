# Contributing

Thanks for helping. These skills are read by coding agents and used by people who want their UI
to look professional, often without design experience. Every change should make the agent's
output better for them, and the rules easier for an agent to follow.

## Ways to help

- **Report a false alarm.** The audit flagged something that is fine. Open a "False alarm" issue
  with the page (a URL or a minimal HTML file), the rule id, the selector from
  `.ui-quality/audit/report.json`, and why it is fine. Until it is fixed, waive it in
  `.ui-quality/waivers.json`.
- **Report a miss.** The skill let through something that looks wrong. A screenshot and a
  minimal HTML file that reproduces it are the most useful things you can send.
- **Propose a rule** ("Rule proposal" issue), **a style** ("Style proposal" issue) or **a new
  skill** ("Skill proposal" issue): a design approach that is not covered yet, or a new job such
  as email templates, mobile app screens or charts.
- **Send a pull request** for any of the above.

## Before you start

- Node 22 or newer, and Chrome (Edge and Firefox are used by the full test run).
- No dependencies to install. Everything runs with `node`.

## Repository layout

The skills live in `skills/<name>/`; that folder is what people install. Anything outside it
(README, `assets/`, `examples/`, `tests/`, `docs/`) stays in this repository only.

```
skills/ui-landing/
  SKILL.md                 facts first, sections, copy, then the look and the checks
  references/              sections.md (page shape, sections, hero, what to avoid), copy.md
skills/ui-style/
  SKILL.md                 picks one style, maps its tokens onto the project, verifies
  references/              one file per style (nine styles) and from-reference.md: tokens, type,
                           components, motion, rules, guardrails
skills/ui-quality/
  SKILL.md                 short router: workflow + the core rules, points to references
  references/
    basics.md              spacing, type, color, corners, states, alignment (always loaded)
    marketing-pages.md     landing pages: image sizes, hero on phones, section rhythm, anchors, nav
    icons.md               one icon set, size and stroke, no icon tiles, the feature list pattern
    starter-system.md      tokens for projects without a design system (CSS, Tailwind, shadcn/ui),
                           with a display scale and section rhythm for marketing pages
    layout-responsive.md   grids, phones, no sideways scroll
    states-loading.md      empty, loading, error, success, waits
    forms.md               fields, validation, submit
    tables-lists.md        tables, lists, pick-one lists, toolbars
    overlays-navigation.md dialogs, menus, popovers, tooltips, routes
    motion.md              timing, easing, morphs, what never to animate
    theming.md             tokens, radius, color, dark mode
    accessibility.md       keyboard, focus, screen readers, contrast, targets
    i18n-rtl.md            translation, plurals, logical sides, mirroring
    copy.md                labels, messages, sample content
    data-viz.md            charts, numbers, readings
    verification.md        the quick pass and the full pass before handover
  scripts/
    audit.mjs              checks the `auto` rules in real browsers
    shoot.mjs              records frames of interactions, opens and checks every popup
    gate.mjs               the finish gate: blocks finishing while the audit fails (rounds, waivers)
    extract.mjs            measures a reference page and proposes tokens (ui-style from-reference)
    lib/                   drivers (CDP, WebDriver BiDi, safaridriver), checks, frames, PNG, server, report
examples/landing/          before.html and after.html, the landing page in the first image
examples/billing/          before.html and after.html, the billing page in the second image
assets/styles/             one preview per style (from tests/fixtures/hero-* and style-*)
assets/                    images for this README
.claude-plugin/              Claude Code plugin + marketplace manifests
.codex-plugin/               Codex plugin manifest
.agents/plugins/             Codex marketplace manifest
tests/
  fixtures/                clean.html (passes), bugs.html (one planted bug per rule),
                           overlays.html (good and broken overlays and motion),
                           marketing-bugs.html (one planted bug per marketing rule),
                           style-*.html (one page per style, must pass in light and dark)
  check-fixtures.mjs       regression test for audit and shoot
  check-gate.mjs           regression test for the gate and the Stop hook command
  check-manifests.mjs      keeps the plugin manifests in step (name, version, skill paths)
  check-extract.mjs        regression test for extract.mjs (fixtures/reference-source.html)
.github/                   issue forms and the pull request checklist
README.md                  for people who use the skills
CONTRIBUTING.md, CHANGELOG.md, CODE_OF_CONDUCT.md
```

### Rule levels

Every rules file in `ui-quality` starts with **Start here**: rules for every project. Its
**For polished products** part holds the rules that matter for themeable products, component
libraries and large data apps (theme customizers, morphing panels, URL state, RTL); the agent
loads it only when the work needs it.

### Rule format

Every rule has an id (`LAY-01`), one imperative line, a short reason, and how it is checked:

- `auto`: checked by `scripts/audit.mjs` (ids not scripted yet are listed in its report)
- `look`: needs a screenshot or recorded frames reviewed by the agent
- `code`: verified by reading the code

The ids are stable: scripts, reports and docs refer to them.

### Running the checks yourself

`<skill>` is the `ui-quality` folder (`skills/ui-quality` in this repository).

```sh
# quick check (the default): one browser, desktop and phone, light and dark
node <skill>/scripts/audit.mjs http://localhost:3000/settings --look "dark:class=dark"

# dark mode that follows the system setting (prefers-color-scheme)
node <skill>/scripts/audit.mjs http://localhost:3000/settings --look "dark:scheme=dark"

# full check: every installed browser, four widths, the advanced rules too
node <skill>/scripts/audit.mjs http://localhost:3000 --thorough --look "dark:class=dark"

# open every menu and dialog, record what moves
node <skill>/scripts/shoot.mjs http://localhost:3000 --open
node <skill>/scripts/shoot.mjs http://localhost:3000 --click "text=Save" --key Escape
```

Results go to `.ui-quality/` in your project, which keeps itself out of git. Safari is optional
(macOS only): run `safaridriver --enable` once, then turn on Develop > Allow Remote Automation in
Safari. Focus rings (ACC-02) are not checked in Firefox, and reduced motion (MOT-13) is not
checked in Safari: neither browser lets a script do it. The report always lists what was not
checked.

## Writing rules

A rule is one row: `| id | rule | why | check |`.

- **One principle, not one case.** Write the rule so it covers every element it applies to.
  "A block narrower than its column fills it or is centred" is a rule; "the pricing grid is
  centred" is a fix for one page. Most of the rules here started as a single complaint and were
  rewritten as the principle behind it.
- **Imperative and concrete.** Give the values an agent can use (`16px`, `4.5:1`,
  `outline-offset: 2px`), and the reason a person would notice.
- **Place it.** "Start here" for rules every project needs; "For polished products" for rules
  only themeable products, component libraries or large data apps need.
- **Check.** `auto` only when `scripts/lib/checks.mjs` tests it; otherwise `look` (judged on
  screenshots) or `code` (judged by reading the code).
- **Ids are permanent.** Never reuse or renumber an id. A retired rule keeps its id and says so.
- **Warn, don't fail, on heuristics.** A check that can be wrong reports `warn`; `fail` is for
  things that are always wrong (contrast, sideways scroll, missing labels).

## Adding or changing an automatic check

1. Add the check to `skills/ui-quality/scripts/lib/checks.mjs` (it runs inside the page, so it
   must be self-contained) and its id to `SCRIPTED`.
2. Plant one bug for it in `tests/fixtures/bugs.html` (app screens) or
   `tests/fixtures/marketing-bugs.html` (marketing pages), and add the id to the expected list in
   `tests/check-fixtures.mjs`.
3. Make sure the clean pages stay clean: `clean.html`, every `style-*`, `hero-*` and
   `landing-*` fixture, and the pages in `examples/`.
4. Keep false alarms rare: test the check on a real page or two, and narrow it until it only
   fires on what the rule describes.

## Adding a style

1. `skills/ui-style/references/<style>.md` with the same sections as the others: Tokens (light
   and dark, with every contrast ratio measured), Type, Space and layout, Components (including
   "Hover and press"), Display and hero, Motion, Rules, Guardrails, Check.
2. `tests/fixtures/style-<style>.html` (the billing page) and `tests/fixtures/hero-<style>.html`,
   built only from the style file. Both must pass the audit in light and dark.
3. A preview in `assets/styles/<style>.png` (the hero beside the billing page) and an entry in the
   README's Styles gallery.
4. Register it in `skills/ui-style/SKILL.md` (description and table), the README and the plugin
   manifests.

Styles are described by their principles. Never name a real product or brand, and never copy a
site's logo, images, copy text or paid fonts.

## Adding a skill

A new skill covers a job the existing ones do not, for example `ui-email` for email templates or
`ui-mobile` for native-feeling mobile screens. Open a "Skill proposal" issue first: say what the
agent will do with it, who it is for, and how it relates to the existing skills, so the scope is
agreed before the work starts.

1. **One folder, self-contained:** `skills/ui-<job>/SKILL.md` plus `references/` (and `scripts/`
   if it ships any). It must work on its own, with no imports from another skill's folder. It may
   name another skill as optional ("with `ui-quality` installed, run its audit").
2. **The frontmatter:** `name` equals the folder name; `description` says what it does and when
   to use it, in the words a user would type, because the agent picks skills by it.
3. **The shape:** a short `SKILL.md` (workflow, the rules that always hold, what it does not do)
   that points to references the agent loads only when needed; rules in the same table format,
   with their own id prefix.
4. **No hooks.** Only `ui-quality` owns the finish gate.
5. **Register it** in `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` (the
   `skills` lists), the README's skills table and layout, and the plugin descriptions;
   `node tests/check-manifests.mjs` checks that they agree.
6. **Prove it:** a fixture or an example page built with it, and a short before and after in the
   pull request.

## Content rules

- English in the skills, the docs and the fixtures.
- Fictional names only (Northwind, Maya Hart Studio, Juniper & Co.); never imitate a real company
  or person.
- No emoji anywhere; icons are inline SVG.
- Never invent proof, numbers or quotes in examples; mark placeholders as placeholders.

## Testing

```sh
node tests/check-manifests.mjs                          # manifests agree, Node guard
node tests/check-fixtures.mjs --only <name> --browser chrome   # the fixture your change touches
node tests/check-gate.mjs                               # when you touch the gate or the hook
node tests/check-extract.mjs                            # when you touch extract.mjs
node tests/check-fixtures.mjs                           # everything, once, before you open the PR
```

Run only what your change touches while you work; run the full suite once before the pull request.

## Pull requests

- One topic per pull request, with a short description of what changes for the person using
  the skill.
- Add a line to `CHANGELOG.md` under the unreleased version (Added, Changed or Fixed).
- Screenshots for anything visual: before and after, desktop and phone.
- By contributing you agree that your work is released under the MIT license of this repository.

## Code of conduct

Be kind and specific. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
