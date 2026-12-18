# ScopeGuard UI review · 19 December 2026

The review covered the homepage, Features, Samples, How It Works, the unavailable-page view, all four workspace tabs, custom rules, saved briefs and a shared brief. The main focus was continuity between the original client message and the generated brief.

## Findings and changes

| Observation | Implementation | Verification |
| --- | --- | --- |
| The old results column collapsed while analysis ran. | Keep the layout in place, dim previous results, disable stale actions and show a checking state. | With an extra 430 ms of response delay, the desktop readiness panel measured 196 px before and during analysis. Rapid input finished with the last request. |
| Uneven cards left gaps between related findings. | Use six rows with distinct icons, status labels, quotes and questions. Link each source phrase to its row. | Selecting a confirmed quote with the Unclear filter active revealed the correct phrase. |
| The source could leave the screen during review. | Use a sticky inspector on larger screens and a returnable citation sheet on smaller ones. | Mobile opening, returning and resizing across the layout breakpoint worked. |
| Navigation was easy to lose when switching tasks. | Move a single selection indicator between tabs and provide keyboard navigation. Display checklist progress and edited fields. | Rapidly switched 24 times, checked the final selection and tested keyboard navigation. |
| Scope buttons and the rule entry field were cramped on narrow screens. | Use a two-row scope grid and put the rule input on its own line. | Checked button and document widths at 320, 375, 390, 540, 768, 1001, 1040, 1150, 1250 and 1440 CSS pixels. |
| The initial screen gave little indication of the result. | Add an illustrated sample invitation, explicit paste control, segmented dial and animated wave. | Clipboard denial left the field available for manual paste. Reduced motion recorded zero active animations. |

## Test notes

- Edge browser automation used simulated viewport sizes. Physical phones and screen-reader testing remain unverified.
- Tested the local Vite frontend with the Rust API and the production build on a separate local Rust test server. Saved a sample, reloaded, reopened it and verified the edited text, checked item and shared view.
- The production build completed. All 21 frontend tests passed. The existing homepage 3D bundle still triggers Vite’s size warning and is loaded separately from the workspace.
- Use **Save brief** and confirm **Save** in the drawer before refreshing. The redesigned interface retains the existing explicit save flow.
