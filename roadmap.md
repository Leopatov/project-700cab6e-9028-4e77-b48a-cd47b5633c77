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


# Distinct lower garden beds — 2026-11-22
- [x] Give the two lower decorative beds distinct purposes: seedling nursery and pollinator flower garden.
- [x] Preserve existing coordinates, raised-bed geometry, soil palette, foreground SVG layer and non-interactive behavior.
- [x] Add small perspective-aligned wooden labels ("РАССАДА" and "ЦВЕТНИК") and differentiate plant silhouettes without external image assets.
- [x] Add regression coverage for unique purposes, Russian labels, and absence of interactive roles/handlers.
- [ ] Visually inspect the updated scene in the Lovable preview at desktop and mobile widths; compare sign legibility, plant density and composition with the visual reference.
- Limitation: implemented through GitHub because Lovable AI credits are unavailable. Figma was not used; visual acceptance remains pending and is not inferred from code tests.
