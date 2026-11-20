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
- Limitation: the Figma account is connected on a Starter plan with a View seat, but no project-specific Figma file URL/key or node reference is available in this context. No Figma layers or assets were inspected or edited.
- Limitation: the current Lovable project is ready, but the hosted preview has not yet been visually inspected in this cycle.
