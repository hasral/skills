# skills

Agent skills that make coding agents ship UI that looks professional: one design system, every state, phones and dark mode, and a browser check before handover.

You ask your agent for a screen or a component as usual; these skills make it choose consistent
spacing, type and colors, give every button and field its states, make the result work on phones
and in dark mode, check it in a real browser, and tell you in plain words what it changed.

![A landing page before and after: on the left a first pass with gradient blobs, a label above the title, made-up numbers and a title that runs off the phone screen; on the right the same product in the ink style: near-black type with one blue phrase, a framed hero panel, the real product screen and a page that fits the phone.](assets/before-after-landing.png)

A landing page, desktop and phone (dark mode). **Before:** a first pass without the skills,
written the way coding agents usually write one. The audit finds 3 failing rules and 12
warnings: the title runs off the phone screen, text is too faint, the hero image loads last and
the sections have five different spacings. It also claims "10,000+ teams" and quotes a customer
who does not exist. **After:** `ui-landing` for the sections and the words (no made-up proof),
`ui-style` ink (near-black type, one blue accent), checked by `ui-quality`: 0 and 0. Both pages are in
[examples/landing](examples/landing).

![A billing page before and after: on the left an agent's first pass with a cramped layout, a table that runs off the phone screen and faint text in dark mode; on the right the same page with the skills, in the neo-brutalism style, every card and table fitting the phone.](assets/before-after.png)

One billing page, desktop and phone (dark mode). **Before:** a first pass without the skills,
written the way coding agents usually write one. The audit finds 6 failing rules and 10
warnings: the page scrolls sideways on a phone, text is too faint in dark mode, fields have no
labels. **After:** the same page with `ui-quality` and `ui-style` (neo-brutalism): 0 and 0.
Both pages are in [examples/billing](examples/billing).

## What you get

- **Consistent look.** One spacing scale, a few text sizes, one accent color, the same corners
  everywhere. No design system yet? The agent sets up a small one for you.
- **Controls that react.** Hover, pressed, focus, disabled and loading on every button and field.
- **Every state.** Empty, loading, error and success screens, not only the happy path.
- **Works on phones and in dark mode.** No sideways scroll, rows that restack, readable contrast.
- **Checked, not guessed.** The agent opens your page in a browser, finds what is broken, fixes it,
  and shows you the screenshots.

## The skills

| Skill | Use it for |
|---|---|
| `ui-quality` | Any page or component: landing and pricing pages, settings, dashboards, forms, tables, dialogs, menus. Start here. |
| `ui-style` | Giving the UI a look: minimal, ink, blueprint, neo-brutalism, glassmorphism, neumorphism, claymorphism, editorial (Swiss grid) or retro/Y2K. |
| `ui-landing` | Landing, product and pricing pages: which sections, in what order, and the words, without made-up proof. |

They work alone and better together: `ui-landing` and `ui-style` use `ui-quality` for the checks.

## Styles

Every style in `ui-style`, each shown as a landing page hero and an app screen. All of them are
built from the style files and pass the same checks, in light and dark. Pick the one that looks
like your product, then ask your agent for it.

<table>
<tr>
<td width="50%" valign="top">
<a href="assets/styles/minimal.png"><img src="assets/styles/minimal.png" alt="Minimal style: a landing page hero and a billing screen"></a>
<br><b>Minimal</b><br>Tools, dashboards and documentation: almost monochrome, space and type do the work.<br><code>Restyle my app in minimal.</code>
</td>
<td width="50%" valign="top">
<a href="assets/styles/ink.png"><img src="assets/styles/ink.png" alt="Ink style: a landing page hero and a billing screen"></a>
<br><b>Ink</b><br>Developer tools, SaaS and AI products: near-black type, one blue accent, large tight headlines.<br><code>Restyle my app in ink.</code>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="assets/styles/blueprint.png"><img src="assets/styles/blueprint.png" alt="Blueprint style: a landing page hero and a billing screen"></a>
<br><b>Blueprint</b><br>Developer tools, SDKs and technical products: a flush-left grotesk headline, square corners, solid blocks and annotated drawings.<br><code>Restyle my app in blueprint.</code>
</td>
<td width="50%" valign="top">
<a href="assets/styles/neo-brutalism.png"><img src="assets/styles/neo-brutalism.png" alt="Neo-brutalism style: a landing page hero and a billing screen"></a>
<br><b>Neo-brutalism</b><br>Products with a loud, friendly personality: thick borders, hard shadows, bright fills.<br><code>Restyle my app in neo-brutalism.</code>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="assets/styles/glassmorphism.png"><img src="assets/styles/glassmorphism.png" alt="Glassmorphism style: a landing page hero and a billing screen"></a>
<br><b>Glassmorphism</b><br>Overview screens over a colorful backdrop: frosted panels, soft depth.<br><code>Restyle my app in glassmorphism.</code>
</td>
<td width="50%" valign="top">
<a href="assets/styles/neumorphism.png"><img src="assets/styles/neumorphism.png" alt="Neumorphism style: a landing page hero and a billing screen"></a>
<br><b>Neumorphism</b><br>Small control panels and device apps: shapes pressed out of one surface.<br><code>Restyle my app in neumorphism.</code>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="assets/styles/claymorphism.png"><img src="assets/styles/claymorphism.png" alt="Claymorphism style: a landing page hero and a billing screen"></a>
<br><b>Claymorphism</b><br>Friendly consumer products: soft pastel clay, rounded and playful.<br><code>Restyle my app in claymorphism.</code>
</td>
<td width="50%" valign="top">
<a href="assets/styles/editorial.png"><img src="assets/styles/editorial.png" alt="Editorial style: a landing page hero and a billing screen"></a>
<br><b>Editorial</b><br>Reports, publishing and portfolios: a Swiss grid and big serif headlines.<br><code>Restyle my app in editorial.</code>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="assets/styles/retro-y2k.png"><img src="assets/styles/retro-y2k.png" alt="Retro / Y2K style: a landing page hero and a billing screen"></a>
<br><b>Retro / Y2K</b><br>Playful identities: bevelled windows, mono type, bold color.<br><code>Restyle my app in retro.</code>
</td>
<td width="50%"></td>
</tr>
</table>

## Install

```sh
npx skills add hasral/skills
```

The CLI lists the skills and lets you pick. It works with Claude Code, Codex, Cursor and other
agents that read SKILL.md. Other ways to install are under [Advanced](#advanced).

You need Node 22 or newer, and Chrome, Edge or Firefox for the browser checks.

## Use

Ask your agent as you normally would. The skill loads when the request is about UI:

- "Build a settings page with a profile form and a danger zone."
- "This table looks messy on my phone, fix it."
- "Make this dashboard look more professional."
- "Restyle the app in neo-brutalism."
- "Write a landing page for my habit tracker app."

At the end the agent tells you what it improved, what it checked, and what is still open.

## What it does not do

- **It does not replace your design system.** If your project has one (Tailwind theme, shadcn/ui,
  your own tokens), the skills use it. If not, they give you a small starter one.
- **It does not build anything by itself.** Your agent builds; the skills guide it and check the
  result.
- **It does not invent content.** No fake customers, numbers or quotes; the agent marks
  placeholders for you to fill in.

## Status

**0.2.0, preview.** Usable, and still young:

- The scripts are tested with fixture pages in Chrome, Edge, Firefox and Safari on macOS.
  Windows and Linux are not tested yet.
- The checks have been run on one real component library so far. Expect some false alarms on your
  pages; please report them with the page and the selector.
- The Codex plugin manifests follow Codex's format but have not been tried in Codex yet.

## Advanced

Everything below is optional. The agent runs these on its own as the skills tell it to.

### Other ways to install

One skill at a time:

```sh
npx skills add hasral/skills --skill ui-quality
npx skills add hasral/skills --skill ui-style
npx skills add hasral/skills --skill ui-landing
```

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

### Running the checks yourself

`<skill>` is the installed `ui-quality` folder.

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

### The finish gate

For larger builds, the agent can arm a gate that keeps it from finishing while checks still
fail. It is a Stop hook in `SKILL.md`, so it comes with every install method, and does nothing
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

### Layout

```
skills/ui-landing/
  SKILL.md                 facts first, sections, copy, then the look and the checks
  references/              sections.md (page shape, sections, hero, what to avoid), copy.md
skills/ui-style/
  SKILL.md                 picks one style, maps its tokens onto the project, verifies
  references/              one file per style (nine styles): tokens, type,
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
```

### Development

```sh
node tests/check-fixtures.mjs                 # audit and shoot against the fixture pages
node tests/check-fixtures.mjs --only hero-   # only the fixtures whose name contains the text
node tests/check-gate.mjs                     # the gate and the Stop hook command
node tests/check-manifests.mjs                # plugin manifests agree, Node version guard
```

## Contributing

Bug reports, false alarms, new rules, new styles and new skills are all welcome. See
[CONTRIBUTING.md](CONTRIBUTING.md) for how to write a rule, add a style or a skill, and test it,
and [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

## License

MIT. See [LICENSE](LICENSE).
