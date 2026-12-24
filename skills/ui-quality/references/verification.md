# Verification

Check the work in a real browser before reporting a screen or component as done. Typecheck and
lint passing is not done. There are two passes:

- **Quick pass**: the default, for every screen and component. One browser, a desktop and a
  phone width, light and dark. A few minutes.
- **Full pass**: when the user asks for a thorough check, when the work is a reusable component
  for other people (a library, a kit), or before a release. Everything below "Full pass".

## Quick pass

1. Run the audit. By default it is the quick pass: one browser (Chrome, else Edge, else
   Firefox), 1440 and 390 wide, and only the "Start here" rules. Add a dark look with the switch
   the project uses: a class or attribute (`class=dark`, `data-theme=dark`), or
   `scheme=dark` when the page follows the system setting (`prefers-color-scheme`; Chrome and
   Edge only):

   ```sh
   node "<skill>/scripts/audit.mjs" http://localhost:3000/settings --full --look "dark:class=dark"
   node "<skill>/scripts/audit.mjs" index.html --full --look "dark:scheme=dark"
   ```

   For a page without a dark mode, leave out `--look`. Only audit pages you trust: the page
   runs its own scripts.
2. Read `.ui-quality/audit/report.json` and look at the screenshots. Fix every FAIL, judge each
   WARN, run it again. `--full` takes whole-page screenshots: look at every page from top to
   bottom at both widths, not only the first screen. Most layout mistakes (a section on its own
   width, a block pinned to one side, edges a few pixels apart, a shrunk screenshot on the phone)
   sit below the fold.
3. If the screen has menus, dialogs or popovers: `node "<skill>/scripts/shoot.mjs" <url> --open`
   and look at each `open.png`.
4. Check the `basics.md` rules on the screenshots: one spacing scale, one text size per role, one accent,
   aligned edges, every state there.
5. Tab through the screen once: every control is reachable and shows a focus ring.
6. Slow the network once (DevTools, "Slow 4G") and click the main actions: each one shows that
   it is working.

## Reporting

Write the handover for the person who asked, in plain words that anyone can follow.

- **What I improved**: each change in one line, with the reason a person would notice ("the
  Save button had too little contrast to read in dark mode; it now uses the primary color").
  Put a rule id in brackets at the end if useful (`ACC-05`), never as the explanation itself.
- **What I checked**: browser, widths, light and dark, keyboard, slow network.
- **What is still open or not checked**, and why. Never claim a check that was not run.
- Point to the screenshots in `.ui-quality/audit/` so they can see the result.

## Full pass

Everything above, plus the steps below. The audit then runs in every browser at four widths and
in every theme look.

### The full audit

With `--thorough`, `scripts/audit.mjs` checks every rule tagged `auto`, the "For polished
products" ones included, in every installed browser except Safari, at 1440, 820, 390 and 320,
and saves a screenshot per run. Node 22+, no install.

```sh
node "<skill>/scripts/audit.mjs" http://localhost:3000/settings --thorough
node "<skill>/scripts/audit.mjs" index.html --thorough --browser all
node "<skill>/scripts/audit.mjs" http://localhost:3000 --thorough \
  --look "dark:class=dark" --look "square:--radius=0px,data-primary=green"
```

- Safari opens a window and needs a one-time `safaridriver --enable`. Use `--browser all`
  for all four. `--browser` and `--width` override the defaults in either pass.
- `--look` sets classes, attributes and CSS variables on `<html>`, so VER-03 runs with the
  project's own theme switches.
- Read `.ui-quality/audit/report.json` and look at the screenshots. Fix every FAIL; judge each WARN.
- The report lists what was not checked (a browser that could not start, a width a window could
  not reach, ACC-02 in Firefox, reduced motion in Safari). Say so in the handover.
- The audit covers only `auto` rules. The `look` steps below still need your eyes.
- Only audit pages you trust: the page runs its own scripts in a real browser.

### The finish gate

Use the gate for larger builds, or when the user asks for it. `scripts/gate.mjs` keeps a build
from finishing while the audit still fails. The Stop hook in SKILL.md calls it every time the
agent tries to finish; it does nothing until it is armed.

```sh
node "<skill>/scripts/gate.mjs" --start http://localhost:3000/billing   # arm it before building
node "<skill>/scripts/gate.mjs"                                         # check now, spends no round
node "<skill>/scripts/gate.mjs" --done "<the user's words>"             # the user said stop or ship
```

- While armed, a finish with failing rules is blocked and the agent gets the list. At most
  3 rounds (`--rounds`); after the last one the agent is told once to report what is still open,
  then it may finish. Other sessions, a gate idle for 24 hours and checks that cannot run twice
  are never blocked.
- The hook checks one browser at 1440 and 390, to stay fast. Run the full audit across browsers
  yourself before handover.
- A failing rule judged wrong goes in `.ui-quality/waivers.json` with a reason (at most 5). List
  every waiver in your report.
- Local pages only: a file, or localhost, 127.0.0.1, [::1], *.localhost, *.test.
- `.ui-quality/` holds a `.gitignore` of its own, so its files stay out of the project's git.

### Record what moves and what opens

`scripts/shoot.mjs` records frames while it interacts, and opens every menu, dialog and popover.

```sh
node "<skill>/scripts/shoot.mjs" http://localhost:3000 --open
node "<skill>/scripts/shoot.mjs" http://localhost:3000/billing \
  --click "text=Upgrade" --key Escape --click "#plan-yearly"
```

- Each action gets `frame-*.png` and one `sheet.png` with every frame in order. Read the sheet.
- Seek mode pauses the animations the action started and steps through their time, so frames
  land at exact moments in every browser. Animations a script drives frame by frame fall back to
  real-time screenshots (fewer frames; say so if motion matters there).
- It flags blank frames (STA-04), blinks where a frame jumps out and back (MOT-03) and changes
  that land in one frame (STA-05). A flag is a lead: confirm it on the sheet.
- `--open` checks OVL-01 (focus moves into dialogs, Tab stays inside, Escape closes, focus
  returns), OVL-04 (nothing opens past the screen edge) and sideways scroll while open, and
  photographs each open state (`open.png`).

| id | step | covers |
|---|---|---|
| VER-01 | Screenshot at 1440, 820, 390 and 320 wide, with menus, dialogs and drawers open as well as closed. | layout, overlays |
| VER-02 | At 320 (WCAG reflow) and 390: `scrollWidth` equals the viewport width; list every element past the right edge. Pass = empty list. | LAY-01, LAY-02, TBL-01 |
| VER-03 | Light and dark; when people can change the theme, also radius 0 + another primary and large radius + dark. Measure computed radii and contrast in each. | THM-*, ACC-05 |
| VER-04 | Slowed network with cache off (e.g. DevTools network emulation): every click shows feedback, every image breathes then fades, nothing sits blank. | STA-* |
| VER-05 | Record frames (motion not reduced) through every open, close, hover glide, value change and morph with `shoot.mjs`. Look for blinks, slides, rewraps and blank frames. | MOT-*, STA-03/04 |
| VER-06 | Keyboard pass: Tab through the whole screen, open and close every overlay with the keyboard, confirm focus returns. | ACC-01/02/04, OVL-01 |
| VER-07 | Reduced motion on: everything still works and jumps to end states. | MOT-13 |
| VER-08 | RTL locale (when the app ships one): layout mirrors, directional icons flip, nothing overlaps. | I18-* |
| VER-09 | First click on each main control works without layout shift (popups open on the first click). | LAY-11, OVL-04 |
| VER-10 | Compare the new piece against its closest existing sibling in the project: same feel, spacing and motion. | consistency |

Report the full pass the same way as the quick pass, with every width, browser and look
that ran.
