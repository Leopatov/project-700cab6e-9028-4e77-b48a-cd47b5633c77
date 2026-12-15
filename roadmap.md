# Pen, pond bank and bridge visual acceptance — 2026-12-15

- [x] Inspect actual localhost scene screenshots at 1280×1800 and 360×1800: pen-ground, pond-bank and bridge shadows stay soft, anchored beneath their surfaces and free of objectionable intersections. No horizontal overflow or page exceptions; no visible defect warrants a geometry or effect change.
- [x] Review existing regression coverage for shared blur, low opacity, offsets and shadow-before-surface order. Graphics and tests remain unchanged; no redundant decorative effect or test added.
- [x] Full Vitest: 167/167 tests across 14 files, exit 0. Full ESLint: exit 0, 0 errors and 7 existing Fast Refresh warnings, with the existing generated-cache exclusion. Production build: exit 0, existing tsconfig-paths and inlineDynamicImports/codeSplitting tool warnings.
- Console limitation: both widths report the existing test-mode checkbox hydration attribute mismatch (`caret-color: transparent`). An error-free console is not claimed; the unrelated control remains unchanged.
- Reference limitation: no new Figma layers or screenshots were obtained and no Figma tool was called. Y0ObzhL9AFxB5Rs99zHgYc / 2:2 and Willowbrook / 27:1444 remain orientation references only.
- No standalone typecheck script exists in package.json; none was run. Screenshot evidence: `/tmp/browser/pen-pond-review/scene-1280.png` and `scene-360.png` (session-local).
- Checkpoint: 311a7f483a07d68d45375627b8595772f468b1ca; working tree was clean. No publication.
- Next separate task: review the central bed's planting-cell interaction affordances at desktop/mobile widths before choosing any correction.

# Tree and building ground contact — 2026-12-14

- [x] Add faint local trunk-foot and wall-base AO using the existing shadow token and shared blur, behind the unchanged silhouettes and above the unchanged broad shadows.
- [x] Preserve all five tree positions/scales, both building footprints, background/foreground ordering, decorative semantics, palette and game rules.
- [x] Full Vitest: 167/167 tests across 14 files, exit 0. Full ESLint: exit 0, 0 errors and 7 existing Fast Refresh warnings; existing generated `.oj-cache/**` exclusion unchanged. Production `bun run build`: exit 0, two existing tool warnings (native tsconfig paths and inlineDynamicImports/codeSplitting). Automatic TypeScript/build diagnostics report build OK; no standalone typecheck was run.
- [x] Inspect localhost before/after screenshots at 1280px and 360px: subtly tighter trunk/wall contact, no dirty patches or new overlaps, 7 local AO elements and no horizontal overflow. Preview script exits 0; no page exceptions.
- Preview limitation: the existing test-mode checkbox reports React hydration attribute mismatch (`caret-color: transparent`), also observed before the edits. This unrelated control was not changed; an error-free console is not claimed.
- Reference limitation: no fresh Figma context, screenshots or layers are available this cycle; file Y0ObzhL9AFxB5Rs99zHgYc, frame 2:2 and Willowbrook 27:1444 are only previously known orientation references. No Figma tool was called.
- Checkpoint: 1e18c9b2c7a6ca582e507525c1a55b315d5bda9e (clean working tree).
- Next separate task: review the existing animal-pen, pond-bank and bridge shadows for contact and overlap at desktop/mobile widths.

# Auxiliary bed soil depth — 2026-12-13

- [x] Add inset-clipped soil volume, soft wall contact, shallow continuous furrows and fading plant contact shadows to РАССАДА and ЦВЕТНИК only.
- [x] Preserve both bed positions, outer dimensions, all 24 plant positions, signs, palette, foreground ordering and decorative semantics; GardenScene and game rules unchanged.
- [x] Full Vitest: 166/166 tests across 14 files, exit 0. Production `bun run build`: exit 0; two build-tool warnings (native tsconfig paths and inlineDynamicImports/codeSplitting).
- [x] Inspect before/after localhost screenshots at desktop 1280px and mobile 360px: subtle soil volume and softer contacts, both signs visible, 24 plant contacts, no horizontal overflow.
- Preview limitation: React reports a hydration attribute mismatch on the existing test-mode checkbox (`caret-color: transparent`, outside this change). No page exceptions occurred; an error-free console is not claimed.
- [x] Final full ESLint: exit 0, no errors, 7 existing Fast Refresh warnings; only generated `.oj-cache/**` added to existing exclusions. The first lint found one new optional-chain assertion error, fixed before the successful rerun. Final full Vitest rerun: 166/166, exit 0. `git diff --check`: exit 0.
- [x] Automatic TypeScript/build diagnostics after the final test edit report build OK. No standalone typecheck was run; production build was run successfully above.
- Checkpoint: 35fa665cc25fe15b4652eeba409f5e9bd3e2bd1f (clean working tree).
- Next separate task: review grounding and overlap of the existing building and tree contact shadows.

# Soil furrow relief — 2026-12-12

- [x] Replace flat lines with three shallow continuous channels, soft depression gradients, narrow lower contact occlusion, warm upper ridges and sparse edge clods in the existing soil inset.
- [x] Preserve bed geometry, planting coordinates, all 18 cells, paint order, moisture effects, game rules and animations.
- [x] Full Vitest: 165/165 tests across 14 files pass (exit 0). Full-source ESLint with only the generated `.oj-cache/**` excluded: exit 0, no errors, 7 existing Fast Refresh warnings. The initial unfiltered `eslint .` was cancelled after it did not finish; no success is claimed for that invocation.
- [x] Automatic preview TypeScript/build diagnostics report build OK after the final edit. Standalone typecheck and production build were not run: this environment delegates those checks to its harness.
- [x] Inspect desktop 1280px and mobile 360px screenshots for both crops, composted/root stages and moisture 10/65/95: three readable shallow channels, 18 cells, no horizontal overflow or runtime errors. Preparation through the actual weed/loosen/compost buttons reaches composted on both viewports. No publication.
- Reference limitation: no active desktop-local Figma MCP is exposed in this session. Only the previously recorded frame overview (2:2 and Willowbrook 27:1444) is available; no fresh screenshot or layer comparison is claimed.

# Root shoulder contact shadow — 2026-12-11

- [x] Add a separate softly fading contact shadow inside RootShoulder before the body, using the existing soil palette without changing crop geometry or animation.
- [x] Verify 32/32 targeted and 161/161 total tests; changed-file ESLint exits 0 without warnings/errors; automatic TypeScript/build diagnostics report build OK. Manual typecheck/build are not run because the environment delegates them to the harness.
- [x] Compare both crops at root/mature with and without the shadow in the localhost preview at 1280px and 360px using prepared saved states: the contact is subtly darker with a fading edge, without a hard outline. All 18 shadows render, no horizontal overflow or runtime errors; no publication.

# Root visibility on the active bed — 2026-12-10

- [x] Refine rounded tapered radish shoulders and elongated carrot shoulders; draw only the exposed portion, larger at maturity.
- [x] Preserve GardenScene stage keys, entry animation, perspective scaling, timber occlusion, game rules and watering.
- [x] Verify all five stages for both crops: 151/151 Vitest tests pass; changed-file ESLint exits 0 without warnings/errors; automatic preview TypeScript/build reports build OK. No manual typecheck or production build was run because this environment delegates those checks to the harness.
- [x] Inspect root/mature plants at 1280px and 360px, advance each crop from root to mature through “Следующее утро”, confirm all 18 roots increase in size, timber occlusion and no horizontal overflow.
- [x] Verify existing rise-in/sway animations run normally and both resolve to none with reduced motion; foliage remains attached to the shoulder. No runtime errors; no publication.

# JSON progress backup

- [x] Add validated JSON export/import with restore confirmation in the journal.
- [x] Add automated coverage for backup serialization/parsing, version/schema rejection, file-size rejection, confirmation-before-restore and no-change-on-invalid-file behavior.
- [ ] Verify actual JSON download/upload in the live Lovable preview at desktop and mobile widths.
- [x] GitHub Actions run #176 passed: 120 tests across 12 files, ESLint (0 errors; 7 existing React Fast Refresh warnings), and production build.
- Verification limitation: the Lovable project currently reports `needs_attention / out_of_credits`; the preview URL and latest screenshot URL could not be opened in the available browser runtime. Automated tests pass, but visual/live-browser acceptance is not claimed.
- TypeScript note: the repository workflow has no standalone `tsgo -b --noEmit` step; the production build passed, but a separate TypeScript-only check was not run.

# Scene improvement

- [x] Add soft lower-right contact shadows beneath the animal pen, pond bank and bridge; preserve scene layering and static motion behavior. Cover filter, opacity, offsets and paint order with regression tests.
- [x] Visually review pen, pond-bank and bridge contact shadows in the localhost preview on desktop and mobile; confirm softness, placement and overlap (2026-12-15).
- [x] Complete four-corner frame, mitred caps, continuous inner lining and inset soil; verify tests and desktop/mobile corners.
- [x] Expand the SVG environment without modifying game mechanics.
- [x] Check tests, lint, automatic build output, and desktop/mobile preview with cultivation actions.
- [x] Report changed files and reference comparison; do not publish.

# Watering method guidance

- [x] Add compact stage-aware method cards without changing balance or saves.
- [x] Verify stage recommendations, equal method effects, lint, automatic TypeScript/build checks, and desktop/mobile selection.
- [x] Report changed files and exact verification results; do not publish.

# Visual review — 2026-11-18

- [x] Review the user-provided desktop preview screenshot (2048×1199); record findings without claiming a live browser inspection.
- [ ] Verify that the screenshot corresponds to the current main revision in the live preview.
- [ ] Review contact-shadow visibility and overlap at desktop and mobile widths.
- [x] Simplify the tree canopy after design review: restore the previous restrained, layered silhouette and remove added circular clusters and leaf-spray decoration.
- [ ] Verify the restored tree silhouette in the live preview at desktop and mobile widths; check overlap, color balance and scale against the rest of the scene.
- [ ] Improve the visual grounding and depth consistency of buildings, animals and small scenery details while preserving the existing palette and isometric camera.
- [ ] Clarify the role of the two lower decorative beds relative to the active central bed.
- [ ] Reassess the central bed's interaction affordances: individual planting cells should read as actionable rather than only decorative.
- [ ] Run visual regression checks after the first scene change; do not mark visual acceptance complete from code tests alone.

## Screenshot findings

- Strengths: coherent warm/olive palette, strong central raised-bed silhouette, readable right-hand crop information panel, and a clear path connecting the scene elements.
- Issues to investigate: tree canopies and several props still read as flat cut-out illustrations at the displayed scale; lighting/contact grounding is less consistent outside the central bed; the two lower beds look decorative and their gameplay role is unclear; planting-cell affordances are not immediately obvious from the screenshot.
- Limitation: this review is based on the user-uploaded desktop screenshot only. Mobile layout, current live preview state, animation behavior and interactive hit areas have not been visually verified.
- Tool block: Lovable agent invocation returned a workspace-out-of-credits error. No Lovable code edits were made in this cycle.

# Tree canopy regression guard — 2026-11-19

- [x] Add automated coverage for the restored five-mass canopy, restrained highlights, trunk/branch structure, ground shadow, and absence of the rejected cluster/detail/gradient treatment.
- [ ] Visually inspect the current Lovable preview at desktop and mobile widths before making further canopy changes.
- Visual review is blocked in this cycle: Lovable rejected a single read-only review request because the free workspace is out of credits. No visual claims or speculative tree edits were made.

# Scene contact-shadow consistency — 2026-11-20

- [x] Reuse the existing soft contact-shadow filter beneath all five tree bases and both buildings; preserve their geometry, scale, paint order and foliage.
- [ ] Visually verify shadow softness and overlap in the refreshed desktop and mobile preview before accepting the scene change.
- Earlier design-reference retrieval was rate-limited; no animation tracks or editable layers were retrieved. Existing user screenshots and project assets remain the visual reference.
- Limitation: Lovable reports the project ready at `1f6ff8e`, but a read-only preview review was rejected with `Your workspace is out of credits, so Lovable can't send this message.` The screenshot URL could not be fetched in this runtime, so no live visual inspection was completed.

# Watering FX continuity — 2026-11-21

- [x] Match the watering-can tilt/fade animation to the staggered water-drop timeline; keep the can visible through 90% of its 2.3s motion.
- [x] Keep only watering FX mounted for 2.4s so the latest shower drop (1.16s delay + 1.1s fall) is not removed early; other action FX retain their 1.6s lifetime.
- [x] Add regression coverage for the rendered can, CSS animation durations, and FX lifetime.
- [ ] Verify the animation in the live Lovable preview at desktop and mobile widths.
- Limitation: visual-reference retrieval and the live preview were unavailable in that cycle. Code-level timing analysis and automated tests were the available verification path.

# Planting-cell affordance — 2026-11-22

- [x] Reuse the existing 3 × 6 plant-position grid to show 18 shallow seed pockets only after composting, when sowing is the next valid action.
- [x] Align the pockets to the isometric furrow direction, clip them to the soil inset, and keep them non-interactive so they do not intercept watering or other gestures.
- [x] Add an accessible scene description and regression coverage for count, unique positions, clipping, and visibility by growth stage.
- [ ] Visually review pocket size, contrast and overlap against the existing user-provided main-farm reference and the live Lovable preview on desktop/mobile.
- Limitation: the live Lovable preview and screenshot URLs were inaccessible in that cycle. Implementation uses the existing crop-position grid, soil palette and furrow geometry; no new image assets or external design dependencies were introduced.

# Mobile watering gesture — 2026-11-25

- [x] Move watering pointer listeners and pointer capture from the SVG soil polygon to the root SVG so a captured drag continues when the finger leaves the polygon.
- [x] Apply `touch-action: none` to the scene only while watering is active and make the soil polygon explicitly hit-testable.
- [x] Add regression tests for touch drag/tap, desktop mouse drag, cancellation, lost capture, duplicate completion, keyboard activation, and a letterboxed mobile viewport.
- [x] Physical-device check: the user confirmed that a continuous watering drag registers on a real phone (PR #24).
- Code review finding: the previous implementation placed touch-action and pointer capture on an SVG graphics child while all gesture listeners were attached to that child. The revised implementation owns the active gesture at the root HTML gesture surface.
- Verification boundary: jsdom tests and GitHub Actions cover event routing contracts and coordinate math; the physical-phone check is user-confirmed in PR #24. Behavior across other devices/browsers and scroll behavior outside the tested phone remain unverified.

# Lower garden bed roles — 2026-11-26

- [x] Give the left lower bed the role of a seedling nursery and the right lower bed the role of a pollinator flower garden.
- [x] Preserve the existing bed positions, isometric geometry, palette and non-interactive foreground layer.
- [x] Add perspective-aligned Russian timber signs and distinct plant silhouettes.
- [x] Add regression tests for purpose labels and non-interactive semantics.
- [ ] Visually verify the two beds in the live preview on desktop and mobile; no visual acceptance is claimed until that check is completed.

# Stage-aware crop guide — 2026-11-26

- [x] Pass the current crop stage into the crop information card.
- [x] Show “Перед посевом” before sowing, “Уход за культурой” from sowing through active growth, and “О культуре” after harvest.
- [x] Preserve crop facts, moisture thresholds, weed penalties, card styling and crop-switch behavior.
- [x] Add regression tests for the three headings and the existing radish/carrot values.
- [ ] Verify the changing heading in the live desktop/mobile preview; no visual acceptance is claimed before preview review.

# Watering can visibility continuity — 2026-11-26

- [x] Keep the permanent can at the front-right of the bed visible while watering FX is active.
- [x] Remove the second animated can instance from the FX layer so the tool is not duplicated or moved to a detached position.
- [x] Anchor the animated water stream to the visible can's spout; leave water volume, moisture calculation and pointer gesture logic unchanged.
- [x] Add a regression test for persistent can visibility, single instance, and stream origin.
- [ ] Verify can/stream alignment and motion on the live desktop/mobile preview; code tests do not establish visual acceptance.

# Remove superseded watering-can animation code — 2026-11-26

- [x] Remove the unused `.fx-can` keyframes, animation rule and reduced-motion override after moving to one persistent visible can.
- [x] Simplify the remaining WateringCan component now that no enlarged animated duplicate is rendered.
- [x] Keep the persistent can, stream/drop animations and 2.4s water-FX lifetime unchanged.
- [x] Remove the obsolete reduced-motion CSS assertion; dedicated tests continue to guard one visible can and stream origin.

# Save restoration hardening — 2026-11-26

- [x] Validate persisted v1 save shape, crop/stage values, booleans, bounded moisture/health/compost and safe integer counters before restoring.
- [x] Rebuild the returned state from known fields rather than spreading arbitrary stored properties into live game state.
- [x] Filter malformed/duplicate log entries, cap the retained log at 80 entries, and advance nextId beyond retained IDs.
- [x] Keep older partial v1 saves compatible by filling omitted fields from createInitialState().
- [x] Catch localStorage write failures so quota/privacy restrictions do not break the in-memory game session.
- [x] Add tests for valid restoration, legacy defaults, malformed values, unsafe log entries, nextId collisions and unknown properties.
- [ ] Verify restore and write failure behavior in a real browser with corrupted/blocked localStorage; automated unit tests alone do not prove browser storage quota behavior.

# Watering can tilt and mature crop clearance — 2026-11-26

- [x] Animate the one permanent watering can by rotating its body around the spout tip during can-based water FX; keep the stream origin anchored and do not render a duplicate can.
- [x] Keep the tilt inactive for shower watering and outside the water FX window.
- [x] Respect prefers-reduced-motion for the can animation.
- [x] Move the 18 planting positions inward and clip mature foliage to a dedicated inset soil polygon so leaves cannot overlap the inner timber walls.
- [x] Add regression coverage for can tilt activation, watering method, reduced-motion CSS and all 18 protected planting positions.
- [ ] Verify the actual tilt direction, timing and crop/wall clearance in the live mobile preview; automated tests do not replace visual review.

# Restore mature crop height above bed rim — 2026-11-26

- [x] Remove the foliage clip-path that cut the leaves at the projected soil plane and made mature plants appear lower than the timber walls.
- [x] Preserve the inset 18-cell planting grid so roots stay clear of the inner walls without clipping the foliage.
- [x] Remove the now-unused plant clipping geometry and add regression coverage that all 18 plant groups render without a foliage clip.
- [ ] Visually verify the mature crop stage on a phone; automated tests cannot confirm the final plant-to-rim height ratio or whether leaves overlap the timber in perspective.

# Natural crop size variation — 2026-11-26

- [x] Add deterministic per-plant canopy scale variation across the existing 18-cell grid.
- [x] Keep plants nearest the timber compact and let plants toward the centre grow fuller, with subtle variation so rows do not look cloned.
- [x] Keep foliage un-clipped and preserve the existing planting positions and watering behavior.
- [x] Add regression coverage for scale range, variation, and larger centre plants than edge plants.
- [ ] Visually verify mature plants on a phone; automated checks cannot prove the leaf-to-rim clearance in perspective.

# Foreground garden-bed grounding — 2026-11-26

- [x] Reuse the shared environment contact-shadow filter beneath both lower garden beds.
- [x] Keep each shadow behind its bed surface with a small groundward offset; preserve bed geometry, signs, plants and layer order.
- [x] Add regression coverage for both shadows, filter reuse and paint order; update the shared shadow count.
- [ ] Visually verify shadow softness and placement in the live desktop/mobile preview; screenshot retrieval was unavailable in this cycle.

# Meadow flower groundcover — 2026-11-27

- [x] Add four small meadow patches to open areas of the background scenery, using the existing farm palette and shared soft contact-shadow filter.
- [x] Give each patch six varied grass blades, three small cream flowers, and two understated stones; keep all details decorative and non-interactive.
- [x] Add regression coverage for patch count, detail counts, shadow placement, and non-interactive behavior; update the shared shadow total.
- [x] Compare the direction against the archived user concept board: it uses warm, dense groundcover, tiny flowers, stones, and soft natural lighting. The new patches are deliberately smaller and sparser so they enrich the current simpler scene without burying the raised bed.
- [ ] Revisit existing user-provided visual references for the farm scene when a live preview is available.
- [ ] Visually verify patch placement in the refreshed Lovable desktop/mobile preview; this run has code-level and CI verification only.
- The archived user concept board remains a visual fallback until the live application preview is available.

# Meadow patch visibility correction — 2026-11-27

- [x] Move the lower-right patch below and left of the foreground orchard crown so it is not hidden by the later foreground layer.
- [x] Assert the four intended patch positions in the scenery regression test.
- [ ] Recheck the rendered desktop/mobile scene when a fresh Lovable screenshot is available.

# Pre-sowing crop instructions — 2026-11-27

- [x] Add crop-specific sowing depth and final spacing to the crop guide while the bed is still before sowing.
- [x] Hide sowing-only measurements after seeds are planted; keep care, moisture and weed guidance visible throughout growth.
- [x] Add regression coverage for radish/carrot values and stage visibility.
- Source guidance: [Illinois Extension — Radish](https://extension.illinois.edu/gardening/radish) and [Utah State University Extension — Carrots](https://extension.usu.edu/yardandgarden/research/carrots-in-the-garden). Values are rounded for a home-garden guide.
- Automated verification is complete via GitHub Actions run #152; the change has been merged. Live visual preview review remains pending because Lovable credits are exhausted.

# Pre-sowing crop instructions — verified and merged 2026-11-27

- [x] Add crop-specific sowing depth and final spacing for radish and carrot before sowing.
- [x] Hide sowing-only measurements once seeds are planted; preserve existing care, moisture and weed guidance.
- [x] Add regression coverage for both crops and stage visibility.
- [x] Fix the Prettier formatting issue found by the first CI run.
- [x] GitHub Actions run #152 passed: 101 tests across 9 files, ESLint (0 errors; 7 existing React Fast Refresh warnings), and production build.
- [x] Merge PR #37 into main; merge commit: 056a1acf2be1bfc1e3512ad1c1ed811bb1893944.
- [ ] Verify the updated app visually in Lovable; the workspace currently reports insufficient credits and still reports the prior synced commit.

# Meadow breeze — 2026-11-28

- [x] Add a slow, low-amplitude breeze to the six grass blades in each of the four meadow patches, with 160 ms staggered starts.
- [x] Keep flowers, stones, patch placement, game state, hit areas and existing crop/water animations unchanged.
- [x] Respect `prefers-reduced-motion` by disabling the meadow animation.
- [x] Add regression coverage for all six blades per patch, staggered timing, animation amplitude and reduced-motion behavior.
- [ ] Visually verify the breeze in the refreshed desktop/mobile preview; this run could not retrieve a live Lovable screenshot, so only code-level verification is claimed.
- Design-source limitation: Figma Starter/View returned only the top-level page `0:1`; the next metadata request was blocked with the exact error `You've reached the Figma MCP tool call limit on the Starter plan.` No frame/layer details, reusable assets or animation tracks were retrieved. The meadow breeze is an original code-side motion using the existing SVG palette and CSS system, not a port of Figma keyframes.

# Meadow breeze phase variation — 2026-11-29

- [x] Desynchronize the four meadow patches with phase offsets of 0, -1200, -2600 and -4000 ms while retaining the 160 ms stagger between blades inside each patch.
- [x] Use negative animation delays so every patch is already moving on first paint instead of waiting for a delayed start.
- [x] Add regression coverage for all four patch phases and all six per-patch blade delays; preserve the existing 6.8 s cycle, low amplitude and reduced-motion behavior.
- [ ] Visually verify the staggered breeze in the live Lovable desktop/mobile preview; screenshot retrieval remains unavailable, so no visual acceptance is claimed.
- Figma metadata was available for the file overview: main desktop frame `2:2`, UI Kit `2:1028`, and the separate `Willowbrook · A morning on the farm` frame `27:1444`. The follow-up screenshot request was blocked by the Starter MCP call limit; no screenshot or animation tracks were retrieved in this cycle.
- The Lovable preview and its screenshot URL could not be opened from this runtime. Code and CI checks are the available verification path.
- Initial GitHub Actions run #159: all 102 tests passed; ESLint found one Prettier formatting error in the new phase-offset assertion. The assertion formatting has been corrected; full CI rerun is pending.
- [x] GitHub Actions run #160 passed: 102 tests across 9 files, ESLint, and production build.

# Visual crop growth stages — 2026-12-08

- [x] Show the five existing growth stages, exact stageDays durations and total cycle for radish and carrot in CropGuide.
- [x] Mark only the current stage after sowing; show a forecast before sowing and no current stage after harvest.
- [x] Pass 139 tests, TypeScript, production build and desktop/360px preview checks; do not publish.
- [ ] Complete a full-repository ESLint run: two attempts exceeded 240 and 600 seconds; changed-file ESLint is checked separately.
