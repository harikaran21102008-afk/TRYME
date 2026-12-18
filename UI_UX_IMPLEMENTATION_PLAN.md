# ScopeGuard · Light UI and 3D implementation plan

**Design proposal for GitHub revision `355f421`** · React 19, Vite 6, Tailwind 4, Rust Axum

[Open the interactive motion study](docs/scopeguard-motion.html) · [Desktop frame](docs/scopeguard-light.png) · [Mobile frame](docs/scopeguard-mobile.png)

Open the HTML file locally and choose **Booking form**, **Quickly** or **Budget**. Replay repeats the movement. This standalone SVG study tests the art direction and timing. The production design below adds working navigation, audit actions and real 3D geometry.

![ScopeGuard light homepage study with three suspended glass panels and a highlighted booking form requirement](docs/scopeguard-light.png)

## 1. What the first screen should accomplish

**Clear scope. Fewer surprises.** Within five seconds, a freelancer should understand what ScopeGuard makes, spot an example of an unclear request and know where to paste a message.

Use a bright, almost white canvas. Let daylight catch the edges of three suspended glass plates. The ScopeGuard brackets frame a single symbol on the top plate. Selecting a phrase changes that symbol and the evidence beneath it. This gives the hero a specific job — showing how a message becomes a defensible brief.

- **Primary action** — Start an audit. Open the existing workspace and focus the message field. If an unfinished brief exists, offer Resume and New brief before replacing it.
- **Secondary action** — Try this sample. Load the exact wellness studio email through the existing sample handler. Preserve any active draft. Keep Browse samples available in navigation.
- **Design rule** — Put both actions immediately below the subheading, ahead of the sample excerpt. Replace the study header and Replay control with product navigation. All actions work on the first painted frame.
- **Scope** — Keep the current parser, rules, routes and Rust API contracts. Use public sample data in the hero. Never render a visitor’s previous client message there.

## 2. Light design system

| Role | Specification | Use |
| --- | --- | --- |
| Page | Pearl `#FFFFFF` to ice `#F0F6FF` | Broad wash of sky blue behind the object, white reading surfaces |
| Text | Navy `#101F3B`, secondary `#435673` | Titles, body and helper copy |
| Action | Cobalt `#254DE5` | Primary button with white text, links, active navigation and focus |
| Confirmed | Teal `#006F65` on `#E4FAF5` | Check, exact quote and deliverable |
| Unclear | Burnt orange `#A44A08` on `#FFF2E2` | Question mark, fuzzy phrase and clarification |
| Missing | Violet `#7140C3` on `#F3EDFF` | Ellipsis, missing field and next question |
| Depth | Hairline `#C8D9EF`, shadow `0 16px 40px #254D951A` | Raised finding, drawers and menus. Use stronger borders on interactive controls. |

Use Inter for the interface, Fraunces italic for “Fewer surprises.” and JetBrains Mono for short metadata. Reuse the project font families, check the italic face and provide system fallbacks. The offline study uses local system fonts. Set desktop headlines to 64–96 px, mobile to 40–56 px, body to 16–20 px and labels to 12–14 px. Use an 8 px spacing scale, 12 px control corners, 16 px panel corners and a maximum 1280 px content width. Keep glass and glow inside the illustration. Use solid white behind client text.

### Layout by screen size

| Width | Homepage | Workspace |
| --- | --- | --- |
| 1024 px and up | Twelve columns. Five for text and actions, seven for the scene and finding. Three equal finding buttons below. | Source and result side by side. Keep tabs and the selected source citation visible. |
| 768–1023 px | Reduce scene height first. Stack when the title or action row wraps awkwardly. | Switch to a single column if either pane would be narrower than 360 px. |
| 320–767 px | Compact logo and menu, title, actions, excerpt, shallow scene, result and finding controls. Aim to keep Start an audit visible at 320 × 568. | One column. A citation opens a source sheet with a return control. Keep primary actions above the keyboard and safe area. |

Make the mobile menu keyboard accessible. Keep all route links and History reachable. Let text grow at 200% zoom, wrap long client URLs and allow panels to expand. Reserve enough finding height for the longest example.

## 3. How the scene tells the story

Use `SAMPLE_REQUESTS` from `src/data/samples.js` and the default `analyzeRequest` result. Select by sample ID and pillar or exact span, independent of array order. Analyze the complete message even when the hero shows only its first sentence. These examples were checked against this revision.

| Selection | Evidence | Visible response |
| --- | --- | --- |
| Booking form | `text.slice(59, 71)` equals “booking form” in the sample | Teal check. Show the Features deliverable “Booking form functionality”. |
| Quickly | `text.slice(44, 51)` equals “quickly” | Amber question mark. Show the parser’s Timeline question about a hard launch date. |
| Budget | Budget has status `MISSING` and a null source quote | Violet ellipsis. Clear the source highlight and show the approved budget and constraints question. |

The offsets above are test fixtures. Read live offsets from the analyzer. Replace `PREVIEW_FINDINGS` in `LandingPage.jsx` with a small derived view model. If rules change and a match disappears, omit that selection and preserve the sample action. A confirmed feature must never imply confirmation of the whole brief.

### Motion direction

| Trigger | Timing | Choreography |
| --- | --- | --- |
| First paint | 0 ms | Render the full heading, buttons, readable finding and a static poster at the final aspect ratio. |
| Scene ready | 0–740 ms | Separate the plates along the vertical axis. A slim white reflection follows the upper bevel. Ease out to a still pose. |
| Scan | 230–830 ms | Sweep a narrow band across the top face once. Light the middle edge and settle on the active symbol. |
| Choose a finding | Immediate, then 280–420 ms | Update text, selected state and quote together. Shift the light and replace the symbol. Interrupt any earlier movement from its current pose. |
| Fine pointer movement | Up to 3° yaw and 2° pitch | Dampen the tilt. Return to neutral on pointer exit. Stop drawing when settled. Keep all text still. |
| Start an audit | 160–220 ms | Navigate immediately. Fade in the workspace header and focus the input. Preserve native Back and modified links. |
| Tabs, checklist, drawer | 120–220 ms | Move an active underline, draw one check or slide the drawer 12 px. Keep edits and cursor position intact. |

Use `cubic-bezier(.2,.8,.2,1)` for entrances and ease-in-out for light sweeps. Use CSS transitions or the Web Animations API for the interface. Avoid forced scrolling, cursor replacement, looping particles and splash screens. In reduced motion, show a static illustration and immediate state changes. Touch users tap the same finding controls without dragging the scene.

### Rendering approach

1. Add `HeroEvidence.jsx` for real text, pressed buttons, the live result and a decorative SVG poster. Keep HTML identical on the server and the first client render. Retain the prerendered heading, links, canonical metadata and structured data.
2. Add a small `ScopeScene.jsx` client wrapper. Import a separate `scopeScene.js` module with Three.js inside an effect after first paint, only when the hero is visible and motion is allowed. Keep the heavy module out of the initial route bundle. Wait for the first successful draw before fading out the poster.
3. Use an orthographic camera looking down at 45° yaw and about 26° elevation. Build three rounded, beveled square plates with shared geometry, narrow polished rims and small gaps. Extrude the existing bracket paths from `ScopeGuardLogo.jsx`. Swap the center glyph by state. Light from upper left with a cool rim opposite. Use a simple gradient environment, a soft contact shadow and a masked emissive strip. Test depth sorting, bright edges and silhouette on white.
4. Use one render loop for the scene, with references for animation values. Stop it when the scene settles, leaves the viewport or the document is hidden. Remove the old hero cursor wash where it overlaps. Keep `AmbientBackground.jsx` out of the hero.
5. On unmount, cancel pending frames and imports’ callbacks, detach observers and listeners, and dispose of geometry, materials, textures and renderer. Verify React StrictMode remounts. On context loss or failed import, restore the poster and retain the active result.

## 4. Carry the design through the product

| Surface | Changes to make | Acceptance check |
| --- | --- | --- |
| `SiteChrome.jsx`, `MarketingPages.jsx`, `NotFoundPage.jsx` | Use the light header, clear menu and a consistent action. Follow the hero with the six audit pillars, one example journey and a final start button. | Features, How it works, Samples, History, workspace and recovery links work with keyboard, touch and Back. |
| `App.jsx`, `HeaderBar.jsx` | Carry the cobalt action and white surface into the workspace. Distinguish server availability from successful save. Show an actionable empty state and inline validation. | Empty or whitespace input, double-clicks, disconnects and retries preserve typed text. |
| `SourceInspector.jsx`, `PillarAudit.jsx`, `ScoreBreakdown.jsx` | Keep status labels and icons consistent. Let a finding reveal its exact quote. Explain missing items with a question. | A user can reach a source and return to the same finding. Missing items never highlight unrelated text. |
| `DraftBriefEditor.jsx`, `DeliverablesChecklist.jsx`, `ClarificationQuestions.jsx` | Keep the existing Scope Check, Project Summary, Deliverables and Questions sequence. Put each view’s main action beside its title. | Edit, switch tabs, check an item and copy questions without losing work or resetting scroll. |
| `HistoryDrawer.jsx`, `CustomRulesModal.jsx` | Use an opaque sheet with a named heading, visible close control, focus containment and focus return. | Escape closes safely. Destructive actions identify the affected brief. |
| `SharedBriefView.jsx`, `PrintableBrief.jsx` | Keep client pages bright and restrained. Remove navigation, visual effects and irrelevant controls from print. | Existing answer flow works. Long quotes and checklist rows remain legible across page breaks. |

### Round 3 delivery boundary

The latest GitHub checkout and the earlier local Round 3 build have separate histories. Compare behavior before carrying any changes across. Keep the three commitments as separate release checks.

- **Local save and history** — Verify an unfinished paste, edits, checklist state and audit results survive reload. Check switching, renaming, deletion and unavailable storage. This revision uses local storage and API history. Establish when client content leaves the device before promising device-only privacy.
- **One-click PDF** — The reviewed workspace calls `window.print()`. Keep the label “Print / Save as PDF” until a direct download is implemented and verified with the edited brief, checklist and prioritized questions.
- **Follow-up messages** — Verify a second message updates the affected field, cites that reply verbatim and preserves prior messages and manual edits. Check duplicate replies. Treat any missing behavior as a separate functional task.

## 5. Delivery sequence

Indicative engineering effort for one contributor, excluding separate feature recovery. Record the available event time before scheduling the optional 3D work.

| Order | Estimate | Output and gate |
| --- | --- | --- |
| 1 · Baseline | 45 min | Capture the current journeys, production bundle sizes, screenshots and parity gaps. Prioritize unresolved Round 3 requirements. |
| 2 · Light foundation | 1.5–2 h | Define semantic tokens in `src/index.css`, update shared logo and chrome, verify text contrast and mobile navigation. |
| 3 · Working homepage | 2–3 h | Wire real sample findings, static glass illustration, both actions and responsive layout. Verify the complete path without WebGL. |
| 4 · Workspace continuity | 2–3 h | Apply light surfaces, citation focus, feedback and touch states. Verify editor state and print layout. |
| 5 · 3D enhancement | 3–5 h | Add the lazy scene, light sweep, pointer response and fallbacks. Enable only after performance checks. |
| 6 · Release checks | 1.5–2 h | Run the following checks, record evidence and resolve regressions. Reserve this time even if the scene is deferred. |

**Fallback decision** — If time or performance runs short, ship the interactive DOM and SVG version with the full audit journey. Keep a single scene enable switch so disabling WebGL leaves the content and controls intact.

## 6. Verification before release

- Run `npm ci`, `npm test`, `npm run build` and `npm run preview` in the checkout. Inspect prerendered routes and check for hydration errors, duplicate canvases or broken direct links. Exercise both the Rust-connected and offline paths.
- Add tests for the three sample cases, absent spans and missing questions. Exercise Start an audit, Try this sample, repeated selections, all four tabs, history, refresh, export, share and Back. Test with an active draft before choosing a sample.
- Check 320, 390, 768, 1024 and 1440 px widths, touch, keyboard, 200% zoom, reduced motion and forced WebGL failure. Use visible focus, at least 44 px targets, 4.5:1 normal text contrast and 3:1 for meaningful controls. Announce changes once via a polite live region. Mark the canvas decorative.
- **Proposed budgets** — Target LCP ≤ 2.5 s, CLS ≤ 0.1 and INP ≤ 200 ms in use. During development, measure cold-load lab runs and interaction traces separately. Aim for 60 fps on desktop and at least 30 fps on supported phones. Cap pixel ratio at 1.5 on desktop and 1 on mobile. If sustained frame times exceed 33 ms, reduce detail, then use the poster.
- Confirm the 3D chunk is absent from initial HTML dependencies and direct workspace loads. Check for idle frames and growing memory after ten route changes. Record test device, browser, viewport, build revision and any deferred effects.
- Ask a first-time user to identify the missing budget, open the sample and locate the launch-date question without coaching. If they miss the primary action or lose the source, fix the layout before adding further effects.

**Study checks completed** — The separate HTML study was exercised in Edge at the five widths above. All three selections fit horizontally, reduced motion suppressed animation and rapid selections settled on the last result. Production WebGL, application integration, real-device performance and release testing remain future work.
