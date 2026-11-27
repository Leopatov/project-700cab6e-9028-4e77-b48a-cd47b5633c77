# Scene improvement
- [x] Add soft lower-right contact shadows beneath the animal pen, pond bank and bridge; preserve scene layering and static motion behavior. Cover filter, opacity, offsets and paint order with regression tests.
- [ ] Visually review contact shadows in the Lovable preview on desktop and mobile; confirm softness, placement and overlap.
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
- Figma inspection: file `Y0ObzhL9AFxB5Rs99zHgYc`, page `0:1`; metadata identifies `2:2` (01 — Главная ферма Desktop, 1440×900), `2:1028` (06 — UI Kit, 900×900), and `27:1444` (Willowbrook · A morning on the farm, 1600×1000). The account is Starter with a View seat. Screenshot and motion-context calls were blocked by the Figma MCP Starter rate limit; no animation tracks or editable layers were retrieved and no Figma edits were made.
- Limitation: Lovable reports the project ready at `1f6ff8e`, but a read-only preview review was rejected with `Your workspace is out of credits, so Lovable can't send this message.` The screenshot URL could not be fetched in this runtime, so no live visual inspection was completed.


# Watering FX continuity — 2026-11-21
- [x] Match the watering-can tilt/fade animation to the staggered water-drop timeline; keep the can visible through 90% of its 2.3s motion.
- [x] Keep only watering FX mounted for 2.4s so the latest shower drop (1.16s delay + 1.1s fall) is not removed early; other action FX retain their 1.6s lifetime.
- [x] Add regression coverage for the rendered can, CSS animation durations, and FX lifetime.
- [ ] Verify the animation in the live Lovable preview at desktop and mobile widths.
- Limitation: Figma's Starter MCP rate limit blocked screenshots and motion tracks after metadata inspection; Lovable's workspace is out of credits. Code-level timing analysis and automated tests are the available verification path for this cycle.


# Planting-cell affordance — 2026-11-22
- [x] Reuse the existing 3 × 6 plant-position grid to show 18 shallow seed pockets only after composting, when sowing is the next valid action.
- [x] Align the pockets to the isometric furrow direction, clip them to the soil inset, and keep them non-interactive so they do not intercept watering or other gestures.
- [x] Add an accessible scene description and regression coverage for count, unique positions, clipping, and visibility by growth stage.
- [ ] Visually review pocket size, contrast and overlap against the Figma main-farm frame and the live Lovable preview on desktop/mobile.
- Limitation: Figma MCP calls are still blocked by the Starter plan rate limit (confirmed by whoami: Starter tier, View seat). Lovable preview and screenshot URLs are inaccessible to the available browser/download path. Implementation uses the existing crop-position grid, soil palette and furrow geometry; no new image assets or external design dependencies were introduced.

# Mobile watering gesture — 2026-11-25
- [x] Move watering pointer listeners and pointer capture from the SVG soil polygon to the root SVG so a captured drag continues when the finger leaves the polygon.
- [x] Apply `touch-action: none` to the scene only while watering is active and make the soil polygon explicitly hit-testable.
- [x] Add regression tests for touch drag/tap, desktop mouse drag, cancellation, lost capture, duplicate completion, keyboard activation, and a letterboxed mobile viewport.
- [ ] Verify a real touch gesture in iOS Safari and Android Chrome, including scrolling before and after watering mode.
- Code review finding: the previous implementation placed touch-action and pointer capture on an SVG graphics child while all gesture listeners were attached to that child. The revised implementation owns the active gesture at the root SVG. This is a targeted compatibility fix; physical-device reproduction is still required to confirm the exact browser-specific failure.
- Verification boundary: jsdom tests and GitHub Actions can verify event routing contracts and coordinate math, but cannot prove native iOS/Android touch behavior. Do not mark mobile visual/interaction acceptance complete until a real-device check is performed.


# Lower garden bed roles — 2026-11-26
- [x] Give the left lower bed the role of a seedling nursery and the right lower bed the role of a pollinator flower garden.
- [x] Preserve the existing bed positions, isometric geometry, palette and non-interactive foreground layer.
- [x] Add perspective-aligned Russian timber signs and distinct plant silhouettes.
- [x] Add regression tests for purpose labels and non-interactive semantics.
- [ ] Visually verify the two beds in the live preview on desktop and mobile; no visual acceptance is claimed until that check is completed.
- Figma is not used in this project workflow. No Figma files, layers or integrations were accessed or changed.


# Stage-aware crop guide — 2026-11-26
- [x] Pass the current crop stage into the crop information card.
- [x] Show “Перед посевом” before sowing, “Уход за культурой” from sowing through active growth, and “О культуре” after harvest.
- [x] Preserve crop facts, moisture thresholds, weed penalties, card styling and crop-switch behavior.
- [x] Add regression tests for the three headings and the existing radish/carrot values.
- [ ] Verify the changing heading in the live desktop/mobile preview; no visual acceptance is claimed before preview review.
- Figma is not used in this workflow and no Figma files or integrations were accessed or changed.


# Watering can visibility continuity — 2026-11-26
- [x] Keep the permanent can at the front-right of the bed visible while watering FX is active.
- [x] Remove the second animated can instance from the FX layer so the tool is not duplicated or moved to a detached position.
- [x] Anchor the animated water stream to the visible can's spout; leave water volume, moisture calculation and pointer gesture logic unchanged.
- [x] Add a regression test for persistent can visibility, single instance, and stream origin.
- [ ] Verify can/stream alignment and motion on the live desktop/mobile preview; code tests do not establish visual acceptance.
- Figma is not used in this workflow and no Figma files or integrations were accessed or changed.


# Remove superseded watering-can animation code — 2026-11-26
- [x] Remove the unused `.fx-can` keyframes, animation rule and reduced-motion override after moving to one persistent visible can.
- [x] Simplify the remaining WateringCan component now that no enlarged animated duplicate is rendered.
- [x] Keep the persistent can, stream/drop animations and 2.4s water-FX lifetime unchanged.
- [x] Remove the obsolete reduced-motion CSS assertion; dedicated tests continue to guard one visible can and stream origin.
- Figma is not used in this workflow. Live preview visual review remains pending.


# Save restoration hardening — 2026-11-26
- [x] Validate persisted v1 save shape, crop/stage values, booleans, bounded moisture/health/compost and safe integer counters before restoring.
- [x] Rebuild the returned state from known fields rather than spreading arbitrary stored properties into live game state.
- [x] Filter malformed/duplicate log entries, cap the retained log at 80 entries, and advance nextId beyond retained IDs.
- [x] Keep older partial v1 saves compatible by filling omitted fields from createInitialState().
- [x] Catch localStorage write failures so quota/privacy restrictions do not break the in-memory game session.
- [x] Add tests for valid restoration, legacy defaults, malformed values, unsafe log entries, nextId collisions and unknown properties.
- [ ] Verify restore and write failure behavior in a real browser with corrupted/blocked localStorage; automated unit tests alone do not prove browser storage quota behavior.
- Figma is not used in this workflow and no Figma files or integrations were accessed or changed.


# Watering can tilt and mature crop clearance — 2026-11-26
- [x] Animate the one permanent watering can by rotating its body around the spout tip during can-based water FX; keep the stream origin anchored and do not render a duplicate can.
- [x] Keep the tilt inactive for shower watering and outside the water FX window.
- [x] Respect prefers-reduced-motion for the can animation.
- [x] Move the 18 planting positions inward and clip mature foliage to a dedicated inset soil polygon so leaves cannot overlap the inner timber walls.
- [x] Add regression coverage for can tilt activation, watering method, reduced-motion CSS and all 18 protected planting positions.
- [ ] Verify the actual tilt direction, timing and crop/wall clearance in the live mobile preview; automated tests do not replace visual review.
- Figma is not used in this workflow.


# Restore mature crop height above bed rim — 2026-11-26
- [x] Remove the foliage clip-path that cut the leaves at the projected soil plane and made mature plants appear lower than the timber walls.
- [x] Preserve the inset 18-cell planting grid so roots stay clear of the inner walls without clipping the foliage.
- [x] Remove the now-unused plant clipping geometry and add regression coverage that all 18 plant groups render without a foliage clip.
- [ ] Visually verify the mature crop stage on a phone; automated tests cannot confirm the final plant-to-rim height ratio or whether leaves overlap the timber in perspective.
- The earlier crop-clip implementation was too aggressive and is superseded by this correction. Figma is not used.


# Natural crop size variation — 2026-11-26
- [x] Add deterministic per-plant canopy scale variation across the existing 18-cell grid.
- [x] Keep plants nearest the timber compact and let plants toward the centre grow fuller, with subtle variation so rows do not look cloned.
- [x] Keep foliage un-clipped and preserve the existing planting positions and watering behavior.
- [x] Add regression coverage for scale range, variation, and larger centre plants than edge plants.
- [ ] Visually verify mature plants on a phone; automated checks cannot prove the leaf-to-rim clearance in perspective.
- Figma is not used.


# Foreground garden-bed grounding — 2026-11-26
- [x] Reuse the shared environment contact-shadow filter beneath both lower garden beds.
- [x] Keep each shadow behind its bed surface with a small groundward offset; preserve bed geometry, signs, plants and layer order.
- [x] Add regression coverage for both shadows, filter reuse and paint order; update the shared shadow count.
- [ ] Visually verify shadow softness and placement in the live desktop/mobile preview; screenshot retrieval was unavailable in this cycle.
- Figma is not used.


# Meadow flower groundcover — 2026-11-27
- [x] Add four small meadow patches to open areas of the background scenery, using the existing farm palette and shared soft contact-shadow filter.
- [x] Give each patch six varied grass blades, three small cream flowers, and two understated stones; keep all details decorative and non-interactive.
- [x] Add regression coverage for patch count, detail counts, shadow placement, and non-interactive behavior; update the shared shadow total.
- [x] Compare the direction against the archived user concept board: it uses warm, dense groundcover, tiny flowers, stones, and soft natural lighting. The new patches are deliberately smaller and sparser so they enrich the current simpler scene without burying the raised bed.
- [ ] Inspect Figma file Y0ObzhL9AFxB5Rs99zHgYc nodes 8:2, 11:2, and 12:2 after the Starter MCP call limit resets; this run's metadata request was blocked by the exact Starter-plan rate-limit error.
- [ ] Visually verify patch placement in the refreshed Lovable desktop/mobile preview; this run has code-level and CI verification only.
- Figma remains the design source; the archived user concept board is the visual fallback until the live Figma nodes can be inspected.


# Meadow patch visibility correction — 2026-11-27
- [x] Move the lower-right patch below and left of the foreground orchard crown so it is not hidden by the later foreground layer.
- [x] Assert the four intended patch positions in the scenery regression test.
- [ ] Recheck the rendered desktop/mobile scene when a fresh Lovable screenshot is available.


# Pre-sowing crop instructions — 2026-11-27
- [x] Add crop-specific sowing depth and final spacing to the crop guide while the bed is still before sowing.
- [x] Hide sowing-only measurements after seeds are planted; keep care, moisture and weed guidance visible throughout growth.
- [x] Add regression coverage for radish/carrot values and stage visibility.
- Source guidance: [Illinois Extension — Radish](https://extension.illinois.edu/gardening/radish) and [Utah State University Extension — Carrots](https://extension.usu.edu/yardandgarden/research/carrots-in-the-garden). Values are rounded for a home-garden guide.
- Verification pending: Lovable workspace has no credits; changes are isolated on a GitHub feature branch and require tests/build plus preview review before merge.
