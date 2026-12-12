<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep decorative farm surroundings in a separate browser-safe SVG component with background/foreground layers; GardenScene owns the existing dynamic bed and action effects so scenery cannot alter game rules.
- Watering is a two-step UI flow (choose volume/method, then a ≥MIN_WATER_STROKE drag on GardenScene's soil zone); rules live in logic.applyWater so applyAction('water') stays the 4 l default for compatibility.
- Keep stage-based watering guidance in a browser-safe presentation module consumed by the method picker, never by game rules; recommendations must not affect stats or saved state.
- Main bed box geometry, four posts, mitred caps, inner lining and soil insets live in pure bed-geometry.ts; BedFrame renders rear/front layers around GardenScene's soil and plants so the nearer wood correctly occludes the contents without changing game state.
- Plant owns exposed root shoulders and soil contact; keep foliage translation outside its existing sway group so reduced motion preserves attachment, and leave stage-entry animation in GardenScene.
- Keep soil furrow relief in GardenScene as inset-clipped presentation derived from its existing rows and soil palette, so channel depth cannot change planting coordinates or moisture rules.
