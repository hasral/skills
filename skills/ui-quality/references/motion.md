# Motion

Ask of every moving thing: would this feel calm and smooth to a person watching? Small, quick
transitions on hover, press and open are enough for most screens; leave out motion that does not
explain a change. Static screenshots cannot judge motion: for anything larger than a fade, record
frames (see `verification.md`).

## Defaults

- Easing: standard `cubic-bezier(0.4, 0, 0.2, 1)`; entering `cubic-bezier(0, 0, 0.2, 1)`.
- Durations: micro feedback 100–150 ms, popups ~150 ms, panels and morphs 250–450 ms,
  gliding highlights ~300–480 ms. Read them from the project's tokens when it has them.

## Start here

| id | rule | why | check |
|---|---|---|---|
| MOT-01 | Default to eased tweens for moves (a house preference, not a standard). If you use springs, keep them long and low-bounce; avoid short, stiff springs and rubber-band snap-backs. | Stiff springs read as jerky; tweens read as premium. | code |
| MOT-02 | A small press scale on tap (about 0.985) is fine. | Press feedback feels physical without bouncing the layout. | look |
| MOT-03 | Animate only what changed. Never key-remount a whole value or block to animate it. | Remounts blink: the whole thing fades out and in. | look |
| MOT-09 | Never animate `filter: blur` on large areas or `backdrop-filter`. Animate opacity and transform. | Expensive repaints drop frames, especially on phones. | code |
| MOT-12 | Collapsing content animates its height; it never clips hard on close. | A hard clip looks like a bug. | look |
| MOT-13 | Honour `prefers-reduced-motion`: jump straight to the end state, keep opacity fades short or off. | Motion can cause real discomfort. | auto |
| MOT-14 | Plain (non-library) components still move: CSS transitions or the Web Animations API on tokens. A motion library is an addition, not a requirement. | A static default edition feels unfinished. | code |

## For polished products

Load this part for changing numbers, morphs, drags, and surfaces that grow and shrink.

| id | rule | why | check |
|---|---|---|---|
| MOT-04 | Changing values (counters, digits) animate per digit with the old leaving and the new entering in the same cell, overlapping. | Replacing the whole number flickers on every tick. | look |
| MOT-05 | Content inside a growing surface never slides: small states are centred, the open state anchors at the top; content waits for room on open and leaves before the shrink on close. | Sliding text inside a resizing box looks seasick. | look |
| MOT-06 | Swap states in place (stacked layers crossfading), not by moving elements out and in. | Moves between states add travel the eye must follow. | look |
| MOT-07 | Flex children of a surface animating its width get `flex-shrink: 0` (or fixed width) so text does not rewrap mid-animation. | Rewrapping text jitters every frame. | look |
| MOT-08 | Morph radii come from the theme at runtime (read the computed radius of the trigger), never a hardcoded number. | Hardcoded radii break as soon as the theme changes. | code |
| MOT-10 | Drags follow the pointer 1:1 and settle home on a tween. | Elastic drags feel loose. | look |
| MOT-11 | A there-and-back move eases out to a stop, then returns eased in-out, so the turn is still. | A sharp reversal looks like a glitch. | look |
| MOT-15 | Focus rings appear after a shrink or morph finishes, not during it. | A ring stretched across frames looks broken. | look |
| MOT-16 | A new event during an expanded state replays cleanly (gather back, then expand), never jumps. | Interrupted motion reveals the seams. | look |
