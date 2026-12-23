# skills

Skills for coding agents that build product UI, by Hasral.

| Skill | What it does |
|---|---|
| `ui-quality` | Teaches the agent to build product UI that feels finished: app screens, forms, tables, dialogs and menus, motion, theming, accessibility and RTL. Checks the result in real browsers (Chrome, Edge, Firefox, Safari) and keeps the agent from finishing while checks still fail. |
| `ui-style` | Gives product UI a deliberate visual style: tokens for light and dark, type, spacing, component looks and motion, with the accessibility rules each style puts at risk and the values that keep them safe. Available: minimal, neo-brutalism, glassmorphism, neumorphism, claymorphism, editorial (Swiss grid), retro/Y2K. |
| `ui-landing` | Plans and writes landing and marketing pages: which sections and in what order, the hero, proof, pricing, FAQ and selling copy, without the generated look and without invented proof. The look comes from `ui-style`, the checks from `ui-quality`. |

More skills will join this repository.

## Status

**0.1.0, preview.** Usable, and still young:

- The scripts are tested with fixture pages in Chrome, Edge, Firefox and Safari on macOS.
  Windows and Linux are not tested yet.
- The checks have been run on one real component library so far. Expect false positives on
  your pages; please report them with the page and the selector, and waive them meanwhile
  (see [the finish gate](#the-finish-gate)).
- Focus rings (ACC-02) are not checked in Firefox, and reduced motion (MOT-13) is not checked
  in Safari: neither browser lets a script do it. The report always lists what was not checked.
- The Codex plugin manifests follow Codex's format but have not been tried in Codex yet.

## Requirements

- Node 22 or newer.
- Chrome, Edge or Firefox for the checks. Safari is optional (macOS only): run
  `safaridriver --enable` once, then turn on Develop > Allow Remote Automation in Safari.

## What it does not do

- **It does not choose a visual style or identity.** Colors, type, radius and the look of
  components come from the project's design system. These skills work on top of it and check
  that the result still holds in light, dark and a changed theme.
- **It does not design landing pages or marketing sites.** Its technical rules (phones,
  loading, accessibility, motion) still apply there, but composition, art direction and
  selling copy are outside its scope.
- **It does not replace a design system or a component library.** It asks the agent to reuse
  and extend what the project already has.
- **It does not build anything by itself.** The agent builds; the skills guide it, check the
  result in real browsers and keep it from finishing while checks still fail.

## Install

With the skills CLI, for Claude Code, Codex, Cursor and other agents that read SKILL.md:

```sh
npx skills add hasral/skills --skill ui-quality
npx skills add hasral/skills --skill ui-style
npx skills add hasral/skills --skill ui-landing
```

Without `--skill`, the CLI lists the skills in this repository and lets you pick.

Claude Code plugin (the skills show as `hasral:ui-quality`, `hasral:ui-style` and `hasral:ui-landing`):

```
/plugin marketplace add hasral/skills
/plugin install hasral@hasral-skills
```

Codex plugin:

```sh
codex plugin marketplace add hasral/skills
codex plugin add hasral@hasral-skills
```

Every method installs the same skill folders.

## Use

The agent runs these as the skill tells it to; you can run them yourself too. `<skill>` is the
installed `ui-quality` folder.

```sh
node <skill>/scripts/audit.mjs http://localhost:3000/settings          # check the scripted rules
node <skill>/scripts/audit.mjs http://localhost:3000 --browser all --look "dark:class=dark"
node <skill>/scripts/shoot.mjs http://localhost:3000 --open            # open every menu and dialog
node <skill>/scripts/shoot.mjs http://localhost:3000 --click "text=Save" --key Escape
```

Results go to `.ui-quality/` in your project, which keeps itself out of git.

## The finish gate

The gate is a Stop hook in `SKILL.md`, so it comes with every install method. It does nothing
until it is armed in a project:

```sh
node <skill>/scripts/gate.mjs --start http://localhost:3000/billing
```

While armed, an agent that tries to finish with failing rules is sent back with the list, for
at most three rounds; then it is told once to report what is still open and may finish. Local
pages only (a file, localhost, 127.0.0.1, *.localhost, *.test).

If a failing rule is wrong for your page, waive it in `.ui-quality/waivers.json` with a reason:

```json
[{ "rule": "ACC-05", "target": "part of the selector", "reason": "why this is not a problem here" }]
```

To turn the gate off at any time, run `node <skill>/scripts/gate.mjs --done "<why>"` or delete
`.ui-quality/gate.json`.

## Layout

```
skills/ui-landing/
  SKILL.md                 facts first, sections, copy, then the look and the checks
  references/              sections.md (page shape, sections, hero, what to avoid), copy.md
skills/ui-style/
  SKILL.md                 picks one style, maps its tokens onto the project, verifies
  references/              one file per style (seven styles): tokens, type,
                           components, motion, rules, guardrails
skills/ui-quality/
  SKILL.md                 short router: workflow + the core rules, points to references
  references/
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
    verification.md        the browser pass before handover
  scripts/
    audit.mjs              checks the `auto` rules in real browsers
    shoot.mjs              records frames of interactions, opens and checks every popup
    gate.mjs               the finish gate: blocks finishing while the audit fails (rounds, waivers)
    lib/                   drivers (CDP, WebDriver BiDi, safaridriver), checks, frames, PNG, server, report
.claude-plugin/              Claude Code plugin + marketplace manifests
.codex-plugin/               Codex plugin manifest
.agents/plugins/             Codex marketplace manifest
tests/
  fixtures/                clean.html (passes), bugs.html (one planted bug per rule),
                           overlays.html (good and broken overlays and motion),
                           style-*.html (one page per style, must pass in light and dark)
  check-fixtures.mjs       regression test for audit and shoot
  check-gate.mjs           regression test for the gate and the Stop hook command
  check-manifests.mjs      keeps the plugin manifests in step (name, version, skill paths)
```

## Development

```sh
node tests/check-fixtures.mjs                 # audit and shoot against the fixture pages
node tests/check-fixtures.mjs --only hero-   # only the fixtures whose name contains the text
node tests/check-gate.mjs                     # the gate and the Stop hook command
node tests/check-manifests.mjs                # plugin manifests agree, Node version guard
```

## Rule format

Every rule has an id (`LAY-01`), one imperative line, a short reason, and how it is checked:

- `auto`: checked by `scripts/audit.mjs` (ids not scripted yet are listed in its report)
- `look`: needs a screenshot or recorded frames reviewed by the agent
- `code`: verified by reading the code

The ids are stable: scripts, reports and docs refer to them.

## License

MIT. See [LICENSE](LICENSE).
