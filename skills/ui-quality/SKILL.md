---
name: ui-quality
description: >-
  Make UI look and feel finished: landing pages, app screens and components that are
  consistent, clear, work on phones and in dark mode, and react to every click. Works with the
  project's design system, or sets up a small one when there is none. Use when building or fixing
  landing, product and pricing pages, app screens, dashboards, settings, forms, tables, dialogs,
  menus or single components, and when UI looks messy, cramped, cheap, generic or broken on phones.
# The finish gate. Silent until `scripts/gate.mjs --start` arms it in a project. If this folder
# is renamed, rename ui-quality in the paths below too.
hooks:
  Stop:
    - hooks:
        - type: command
          command: 'for f in "${CLAUDE_SKILL_DIR:+$CLAUDE_SKILL_DIR/scripts/gate.mjs}" "${CLAUDE_PLUGIN_ROOT:+$CLAUDE_PLUGIN_ROOT/skills/ui-quality/scripts/gate.mjs}" "${CLAUDE_PROJECT_DIR:+$CLAUDE_PROJECT_DIR/.claude/skills/ui-quality/scripts/gate.mjs}" "${CLAUDE_PROJECT_DIR:+$CLAUDE_PROJECT_DIR/.agents/skills/ui-quality/scripts/gate.mjs}" "${HOME:+$HOME/.claude/skills/ui-quality/scripts/gate.mjs}" "${HOME:+$HOME/.agents/skills/ui-quality/scripts/gate.mjs}"; do if [ -n "$f" ] && [ -f "$f" ] && command -v node >/dev/null 2>&1; then exec node "$f" --hook claude; fi; done; exit 0'
          timeout: 300
---

# ui-quality

Make the UI look finished, whoever asks. Many users cannot name what is wrong, only that it
looks off or not professional yet. Your job is to make the right choices for them, apply them the
same way everywhere, check the result in a browser, and explain what you changed in plain words.

## Workflow

1. **Read before building.** Open the closest existing screens and components. Reuse their parts,
   prop names and behaviour. A new piece must feel like a sibling, not a guest.
2. **Find the system.** Look for tokens: CSS variables for colors, a Tailwind theme, a token
   file, a component library with a theme (shadcn/ui, MUI, Chakra…). If there is one, use it and
   never hand-roll a second version of a component it already has. If there is none, set up
   `references/starter-system.md` first, in one global place, and say so in the handover.
3. **Name the job.** What does the person do here, what do they see first, what happens after the
   main action. Start the screen inside that task.
4. **Build with the basics.** Always load `references/basics.md`. Then only the references the
   work needs:
   - any screen: `layout-responsive.md`, `states-loading.md`, `accessibility.md`
   - inputs: `forms.md` · rows of data: `tables-lists.md` · popups and routes: `overlays-navigation.md`
   - anything that moves: `motion.md` · colors, corners, dark mode: `theming.md`
   - any visible text: `copy.md` · charts: `data-viz.md` · more than one language: `i18n-rtl.md`
   - landing, product, pricing and personal pages: `marketing-pages.md` · any icons: `icons.md`

   Each reference starts with **Start here**: those rules apply to every project. Its
   **For polished products** part says when to load it; skip it otherwise.
5. **Build every state**, not only the happy path: empty, loading, error, success, disabled.
6. **Check in a browser** with the quick pass in `references/verification.md` (`<skill>` is
   this folder): run `node "<skill>/scripts/audit.mjs" <url or file> --full`, plus
   `--look "dark:class=dark"` (or the project's own dark switch, `scheme=dark` when it follows
   the system setting) when there is a dark mode. Fix every FAIL, then look at the whole-page
   screenshots, top to bottom at both widths, against `basics.md`. Add `--thorough` for the full
   pass when the user asks for a thorough check or the work is a component for other people.
   Never report done from a typecheck alone.
7. **Hand over in plain words**, as `verification.md` describes: what you improved and why a
   person would notice, what you checked, what is still open.

## Core rules (always on)

- Spacing from one 4px-based scale; larger gaps between groups than inside them.
- One text size per role (about five on a screen); hierarchy by weight and color first.
- One accent color, for the primary action, links, selection and focus. One filled primary
  button per area.
- One corner radius for controls, one for cards. Colors and corners come from tokens only.
- Every control shows rest, hover, pressed, focus and disabled; a click that waits shows it at once.
- Text contrast at least 4.5:1, in light and in dark.
- No sideways scroll on phones (390px, and 320px in the full pass); rows restack instead of
  overflowing.
- Breakpoints from one scale, mobile-first in rem: the project's, or Tailwind's `sm`–`2xl`.
  Components that move between wide and narrow places use container queries.
- Nothing sits blank and nothing pops in. Empty states say what the place is for and offer the
  first action.
- Motion is short and eased (about 150–300 ms); animate only what changed.
- Realistic sample content, no lorem ipsum, no emoji (use the project's icon set or an SVG).
- Never invent features, numbers or claims. Label samples as samples.

## For larger builds

The finish gate keeps the build from finishing while the audit still fails. Arm it when the user
asks for it or the work is a whole new screen or page:
`node "<skill>/scripts/gate.mjs" --start <url or file>`. If the user tells you to stop or ship as
it is, run `node "<skill>/scripts/gate.mjs" --done "<their words>"`. Details are in
`verification.md`.
