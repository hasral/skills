# States and loading

A screen is not done until its states are: at least empty, loading, error, success and disabled.
Add partial, read-only, offline and no-permission when the screen can reach them. Test on a
slowed network; a fast local one hides every problem in this file.

## Start here

| id | rule | why | check |
|---|---|---|---|
| STA-01 | A click that waits responds in the same frame: pressed state, spinner on the control, or a progress line. | A click with no sign reads as broken and invites double submits. | look |
| STA-02 | A loader that only bridges a short wait appears after about 200 ms, so fast responses never flash it. When the person expects an instant result (picking an image), show it at once. | Flashing loaders look like flicker; delayed feedback on a direct action looks dead. | look |
| STA-03 | Images: the slot breathes (soft pulse) at its final size until loaded, then the image fades in. Never a raw image that pops in. | A dark or empty frame that suddenly fills looks unfinished. | look |
| STA-05 | Results arrive with a fade, not a jump; skeletons match the real layout's size. | Size jumps when content lands shift everything below. | look |
| STA-06 | Routes have a loading state (route-level loader or progress line). | Navigations that freeze the old page look stuck. | look |
| STA-07 | Fields start neutral. Show errors on blur or submit, never while the person is still typing for the first time. | Red before acting feels like scolding. | look |
| STA-08 | Empty states say what this place is for and offer the first action. | A bare "No data" gives no way forward. | look |
| STA-09 | Error states say what happened and what to do, keep the person's input, and offer retry. | Losing input on error is the most hated failure. | look |
| STA-10 | Success is confirmed where the action happened (inline or a toast), then the UI returns to rest. | Silent success makes people repeat the action. | look |
| STA-11 | Disabled controls say why (hint or tooltip on a focusable wrapper), or stay enabled and explain on press. | A greyed button with no reason is a dead end. | look |

## For polished products

Load this part when a screen swaps images or views, updates optimistically, renders on the server, or shows a long feed.

| id | rule | why | check |
|---|---|---|---|
| STA-04 | Swapping to an image or view not yet loaded: keep the old one, show a spinner over it, then crossfade. Never a blank frame between. | Blank in-between frames read as glitches. | look |
| STA-12 | Optimistic updates roll back visibly with a message if the server rejects them. | Silent rollback looks like the app forgot. | code |
| STA-13 | Never compute "today", random values or locale formats at module scope in server-rendered UI; compute them in the browser. | Server and viewer differ, causing hydration mismatches. | code |
| STA-14 | Long lists and feeds show loading at the end, and an end-of-list state. | Infinite spinners and abrupt endings both confuse. | look |
