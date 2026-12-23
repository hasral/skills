---
name: ui-quality
description: >-
  Build or review product UI that feels finished: app screens, dashboards, settings, forms,
  tables, dialogs, menus and their motion, theming, accessibility and RTL. Use for new screens,
  new components, redesigns, or UI that feels stiff, jumpy, generic or broken on phones.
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

Respect the project's stack, design system, tokens, language and existing components. Extend
what exists; never hand-roll a second version of a component the project already has.

## Workflow

1. **Read before building.** Open the closest existing screens and components. Reuse their parts,
   prop names, tokens and behaviour. A new piece must feel like a sibling, not a guest.
2. **Name the job.** What does the person do here, what do they see first, what happens after the
   main action. Start the screen inside that task.
3. **Load only the references you need** from `references/`:
   - any screen: `layout-responsive.md`, `states-loading.md`, `accessibility.md`
   - inputs: `forms.md` · rows of data: `tables-lists.md` · popups and routes: `overlays-navigation.md`
   - anything that moves: `motion.md` · colors, radius, dark: `theming.md`
   - translated or RTL apps: `i18n-rtl.md` · any visible text: `copy.md` · charts: `data-viz.md`
4. **Arm the gate, then build.** For a new screen or page, run
   `node "<skill>/scripts/gate.mjs" --start <url or file>` first. While armed, finishing is
   blocked until the audit has no failing rules (at most 3 rounds). Build every state, not only
   the happy path. If the user tells you to stop or ship as it is, run
   `node "<skill>/scripts/gate.mjs" --done "<their words>"`.
5. **Verify in a browser** following `verification.md`: run
   `node "<skill>/scripts/audit.mjs" <url or file>` (`<skill>` is this folder), fix every FAIL,
   then `node "<skill>/scripts/shoot.mjs" <url> --open` plus the actions you built
   (`--click`, `--key`…) and read each `sheet.png`, then do the remaining `look` steps. Report what you checked and what you could not check. Never report
   done from a typecheck alone.

## Core rules (always on)

- Nothing sits blank and nothing pops in. Every wait shows a sign; every arrival fades.
- No sideways scroll on phones (320px, the WCAG reflow width, and 390px). Grid and flex children get `min-width: 0`.
- Rows restack on phones instead of truncating or overflowing.
- States look intentional: neutral until there is a value, no error before the person acts.
- Only the primary action carries color. Secondary controls rest muted.
- Colors and corners come from theme tokens only. It must hold in light, dark and a changed radius.
- Motion is smooth eased tweens (about 150–500 ms). Animate only what changed. No key-remount blinks.
- Full keyboard path; focus returns where it came from; visible focus ring on `:focus-visible`.
- Layout is deterministic CSS. Do not measure, wait and then relayout if CSS can do it.
- Realistic sample content, no lorem ipsum, no emoji (use the project's icon set or an SVG).
- Never invent features, numbers or claims. Label samples as samples.
