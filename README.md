# skills

![Skills: checked before handover. Agent skills for Claude Code, Codex and Cursor, shown as a pricing card annotated like a technical drawing: 256 wide, padding 24, text contrast 7.8:1, a 44px target.](assets/social-preview.png)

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

## What each skill does

### `ui-quality`: make any page look finished and work everywhere

Start here. It works on landing pages, app screens and single components alike.

- Uses your design system, or sets up a small one (spacing, type, colors, corners, light and
  dark) when the project has none.
- Puts everything on one spacing scale, a few text sizes, one accent color and clean edges.
- Gives every button and field its states: hover, pressed, focus, disabled, loading, and every
  screen its empty, error and success states.
- Makes it work on phones and in dark mode: no sideways scroll, tables that restack, readable
  contrast, menus that fold.
- Checks the result in a real browser, fixes what fails, and tells you in plain words what it
  changed and what is still open.

### `ui-style`: give it a look

Nine ready styles, from calm to loud (see [Styles](#styles)), or the style of a reference you like.

- Applies one style as tokens and component looks, in light and dark.
- Keeps every style accessible: contrast, focus rings and phone layouts hold whatever the look.
- Picks a fitting style for you when you do not name one, and shows you the previews.
- Takes the style of a site or screenshot you like: it measures the colors, type, corners and
  spacing, keeps the character in your own tokens, and fixes what fails the checks (it never
  copies logos, images, text or paid fonts).

### `ui-landing`: plan and write a landing page

For landing, product, pricing and launch pages.

- Chooses the sections a visitor needs, in the order their questions arrive.
- Writes the title, the sentence under it, the calls to action, pricing and FAQ in plain,
  concrete words.
- Avoids the generated look: no label above titles, no numbered steps, no icon tiles, no
  gradient blobs.
- Never invents proof: no made-up customers, numbers or quotes; it marks placeholders instead.

The three work alone and better together: `ui-landing` decides what the page says, `ui-style` how
it looks, and `ui-quality` checks that it holds.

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

## What it does not do

- **It does not replace your design system.** If your project has one (Tailwind theme, shadcn/ui,
  your own tokens), the skills use it. If not, they give you a small starter one.
- **It does not build anything by itself.** Your agent builds; the skills guide it and check the
  result.
- **It does not invent content.** No fake customers, numbers or quotes; the agent marks
  placeholders for you to fill in.

## Status

**0.3.0, preview.** Usable, and still young:

- The scripts are tested with fixture pages in Chrome, Edge, Firefox and Safari on macOS.
  Windows and Linux are not tested yet.
- The checks have been run on one real component library so far. Expect some false alarms on your
  pages; please report them with the page and the selector.
- The Codex plugin manifests follow Codex's format but have not been tried in Codex yet.

## Advanced

Everything below is optional. `<skill>` is the installed `ui-quality` folder.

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

## Contributing

Bug reports, false alarms, new rules, new styles and new skills are all welcome. See
[CONTRIBUTING.md](CONTRIBUTING.md) for how to write a rule, add a style or a skill, and test it,
and [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

## License

MIT. See [LICENSE](LICENSE).
